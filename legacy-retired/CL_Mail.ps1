#requires -Version 7.4
<#
.SYNOPSIS
    CL_Mail.ps1: the ONE mail engine (Dec 8, 2026). Replaces Sort-Partner-Mail, Export-Partnered-Mail, 3_Approve_Reviewed_Mail_CL,
    3_File_Approved_Mail_CL, 3_File_Mail_CL and 4_Retire_Old_Folder_CL.
.DESCRIPTION
    Stages, in this order (each one logs RAN / SKIPPED / FAILED with the reason, and checks the exit code of everything it starts):
      Sort       Outlook Inbox -> Partnered (partner mail only, list rebuilt from live Supabase).
      Export     Partnered -> mail-store\incoming as .eml (saves only what is not already in incoming or archive).
      Integrity  two-method audit (bob-reconcile), verified vault copy (bob-vault), Windows protection (bob-protect), stray-mail check.
      File       files LAST RUN'S reviewed mail from incoming to archive\<today>. Gated by code (see below). Never in -Scheduled runs.
    Without -Go NOTHING is changed (plan only): no Outlook move, no .eml saved, no vault copy, no protection change, no filing.
    Plan mode writes only its own report files in Claude outputs\preflight.
    File gate (all must hold, else the stage is SKIPPED with the exact reason and nothing is touched):
      1. approved-batch-1.txt exists and has not been filed before (its SHA-256 is not in filed-list-sha.txt);
      2. the run that wrote it finished: TODAY.md starts with DONE and autopilot-progress.md ends with RUN COMPLETE;
      3. scripts\autopilot-verify.py proves each file's Message-ID is in LIVE Supabase and drops anything named in held-mail.txt.
    Your double-click (-Go) is the approval (Dec 7, 2026 decision recorded in DAILY-START.md). No approval file is written, so a stale
    one can never be reused. Every filing is logged (UTF-8) with its SHA-256, and a hash change aborts that file.
    Output: Claude outputs\preflight\mail-run.json (per-stage result) and mail-engine-log.txt.
    Exit codes: 0 all fine | 1 a stage failed | 2 EMERGENCY (a saved email is missing or the audit does not balance).
.PARAMETER Go            do the work (the .bat files pass it). Without it: plan only.
.PARAMETER Scheduled     quiet, non-interactive; runs Sort + Export only and never files mail.
.PARAMETER Stage         run only these stages.   .PARAMETER Skip   leave these stages out.
.PARAMETER Days          Sort looks only at the last N days of the Inbox (0 = whole Inbox).
.PARAMETER InstallSchedule  register the hourly task 'SelassieFest Mail Engine' and disable the two old tasks (with -Go).
#>
[CmdletBinding()]
param(
    [switch]$Go,
    [switch]$Scheduled,
    [ValidateSet('Sort', 'Export', 'Integrity', 'File', 'MarkRead', 'Ledger', 'Drafts')][string[]]$Stage,
    [string[]]$Skip = @(),
    [int]$Days = 0,
    [switch]$InstallSchedule,
    [int]$LockWaitSeconds = 300
)

$ErrorActionPreference = 'Stop'
$env:AI_AGENT = 'claude-code'            # the Supabase CLI prints JSON, not a drawn table
$Repo       = $PSScriptRoot
$Store      = Join-Path $Repo 'mail-store'
$Incoming   = Join-Path $Store 'incoming'
$Archive    = Join-Path $Store 'archive'
$Pre        = Join-Path $Repo 'Claude outputs\preflight'
$Scripts    = Join-Path $Repo 'scripts'
$Mailbox    = 'stephen@selassiefest.com'
$FolderName = 'Partnered'
$SortState  = Join-Path ([Environment]::GetFolderPath('LocalApplicationData')) 'SelassieFest\PartnerMailSort'   # keeps your domain lists
$EngState   = Join-Path ([Environment]::GetFolderPath('LocalApplicationData')) 'SelassieFest\MailEngine'
$PartnerFile = Join-Path $Repo 'Claude outputs\partner-sort\partner-senders.json'
$Compiler   = Join-Path $Repo 'Claude outputs\partner-sort\compile-partners.py'
$LogFile    = Join-Path $Pre 'mail-engine-log.txt'
$ResultFile = Join-Path $Pre $(if ($Stage) { 'mail-run-partial.json' } else { 'mail-run.json' })      # a partial run (for example -Stage Drafts after Claude) never overwrites the full run's record
$GraphHeaders = @{ Prefer = 'IdType="ImmutableId"' }
$TaskName   = 'SelassieFest Mail Engine'
$OldTasks   = @('SelassieFest Partner Mail Sort', 'SelassieFest Partnered Mail Export')

[void][IO.Directory]::CreateDirectory($Pre)
[void][IO.Directory]::CreateDirectory($EngState)
[void][IO.Directory]::CreateDirectory($SortState)

function Write-Log([string]$Message, [string]$Color = 'Gray') {
    $line = '{0:yyyy-MM-dd HH:mm:ss}  {1}' -f (Get-Date), $Message
    try { Add-Content -LiteralPath $LogFile -Value $line -Encoding utf8 } catch { }
    if (-not $Scheduled) { Write-Host $line -ForegroundColor $Color }
}
function New-Result([string]$Status, [string]$Detail) { [pscustomobject]@{ Status = $Status; Detail = $Detail } }

# ======================================================================================
# one-time: install the hourly task, retire the two old ones (reversible: they are only disabled)
# ======================================================================================
if ($InstallSchedule) {
    try {
        if (-not $Go) { Write-Host "PLAN: would register '$TaskName' (hourly, Sort + Export) and disable: $($OldTasks -join ', '). Re-run with -Go." -ForegroundColor Yellow; exit 0 }
        $service = New-Object -ComObject 'Schedule.Service'; $service.Connect(); $root = $service.GetFolder('\')
        $def = $service.NewTask(0)
        $def.RegistrationInfo.Description = 'SelassieFest mail engine: sort partner mail into Partnered and save new .eml files, every hour. Filing happens only when Stephen starts a session.'
        $def.Settings.StartWhenAvailable = $true; $def.Settings.DisallowStartIfOnBatteries = $false; $def.Settings.StopIfGoingOnBatteries = $false
        $def.Settings.MultipleInstances = 2; $def.Settings.ExecutionTimeLimit = 'PT1H'
        $user = [Security.Principal.WindowsIdentity]::GetCurrent().Name
        $def.Principal.UserId = $user; $def.Principal.LogonType = 3; $def.Principal.RunLevel = 0
        $trigger = $def.Triggers.Create(2); $trigger.DaysInterval = 1
        $trigger.StartBoundary = (Get-Date).Date.ToString('yyyy-MM-ddTHH:mm:ss', [Globalization.CultureInfo]::InvariantCulture)
        $trigger.Repetition.Interval = 'PT1H'; $trigger.Repetition.Duration = 'P1D'
        $action = $def.Actions.Create(0)
        $action.Path = Join-Path $PSHOME 'pwsh.exe'
        $action.Arguments = '-NoLogo -NoProfile -NonInteractive -WindowStyle Hidden -ExecutionPolicy Bypass -File "{0}" -Go -Scheduled' -f $PSCommandPath
        $action.WorkingDirectory = $PSScriptRoot
        $reg = $root.RegisterTaskDefinition($TaskName, $def, 6, $user, $null, 3, $null)
        Write-Host "Registered '$($reg.Name)'. Next run: $($reg.NextRunTime)" -ForegroundColor Green
        foreach ($n in $OldTasks) {
            try { $t = $root.GetTask($n); $t.Enabled = $false; Write-Host "Disabled old task '$n' (re-enable it in Task Scheduler if ever needed)." -ForegroundColor Green }
            catch { Write-Host "Old task '$n' not found or could not be disabled: $($_.Exception.Message)" -ForegroundColor Yellow }
        }
        exit 0
    } catch { Write-Host ("Install failed: " + $_.Exception.GetBaseException().Message) -ForegroundColor Red; exit 1 }
}

# ======================================================================================
# stage selection and one-run-at-a-time lock (shared by the hourly task and your session starts)
# ======================================================================================
$want = if ($Stage) { @($Stage) } elseif ($Scheduled) { @('Sort', 'Export') } else { @('Sort', 'Export', 'Integrity', 'File', 'MarkRead', 'Ledger', 'Drafts') }
$Skip = @($Skip | ForEach-Object { "$_" -split ',' } | ForEach-Object { $_.Trim() } | Where-Object { $_ })      # pwsh -File may deliver 'MarkRead,Ledger' as one string
$want = @($want | Where-Object { $_ -notin $Skip })
if ($Scheduled) { $want = @($want | Where-Object { $_ -in @('Sort', 'Export') }) }       # scheduled runs never touch the vault or file mail

$lock = $null
$deadline = (Get-Date).AddSeconds($(if ($Scheduled) { 0 } else { $LockWaitSeconds }))
while (-not $lock) {
    try { $lock = [IO.File]::Open((Join-Path $EngState 'engine.lock'), 'OpenOrCreate', 'ReadWrite', 'None') }
    catch [IO.IOException] {
        if ((Get-Date) -ge $deadline) {
            Write-Log 'Another mail run is still going (the hourly task or another window). Nothing was done this time.' 'Yellow'
            [IO.File]::WriteAllText($ResultFile, ([ordered]@{ finishedAt = (Get-Date -Format 's'); mode = 'busy'; ok = $false; emergency = $false; stages = @(@{ name = 'Lock'; status = 'skipped'; detail = 'another mail run holds the lock' }) } | ConvertTo-Json -Depth 5))
            exit $(if ($Scheduled) { 0 } else { 1 })
        }
        Start-Sleep -Seconds 5
    }
}

$results = [System.Collections.Generic.List[object]]::new()
$script:Emergency = $false
$script:GraphReady = $false; $script:GraphError = $null
$script:PartneredContext = $null
$started = Get-Date

# ======================================================================================
# helpers: tools, python, graph
# ======================================================================================
function Get-Python {
    $p = Join-Path $env:LOCALAPPDATA 'Python\bin\python.exe'
    if (Test-Path -LiteralPath $p) { return $p }
    $c = Get-Command python -ErrorAction SilentlyContinue
    if ($c) { return $c.Source }
    throw 'Python was not found.'
}
function Invoke-Py([string[]]$PyArgs) {
    $py = Get-Python
    $lines = @(& $py -X utf8 -I @PyArgs 2>&1)      # -X utf8: python -I ignores PYTHONUTF8, so a filename with an emoji would crash a print
    $code = $LASTEXITCODE
    $stdout = @($lines | Where-Object { $_ -isnot [System.Management.Automation.ErrorRecord] } | ForEach-Object { "$_" })
    $stderr = @($lines | Where-Object { $_ -is [System.Management.Automation.ErrorRecord] } | ForEach-Object { "$_" })
    [pscustomobject]@{ Code = $code; Out = ($stdout -join "`n"); Err = ($stderr -join "`n") }   # warnings on stderr never pollute the result line
}
function Get-Short([string]$s, [int]$n = 300) { $t = ($s -replace '\s+', ' ').Trim(); if ($t.Length -gt $n) { $t.Substring(0, $n) + '...' } else { $t } }
function Test-Needs([string[]]$Paths) {
    $missing = @($Paths | Where-Object { -not (Test-Path -LiteralPath $_) })
    if ($missing.Count) { throw ('Missing file(s): ' + ($missing -join '; ')) }
}

function Invoke-Graph {
    param([string]$Method = 'GET', [string]$Uri, [hashtable]$Headers = @{}, $Body = $null, [string]$OutFile = '')
    for ($try = 1; $try -le 4; $try++) {
        try {
            $p = @{ Method = $Method; Uri = $Uri; Headers = $Headers }
            if ($null -ne $Body) { $p.Body = $Body; $p.ContentType = 'application/json' }
            if ($OutFile) { $p.OutputFilePath = $OutFile } else { $p.OutputType = 'Hashtable' }
            return Invoke-MgGraphRequest @p
        } catch {
            if ($try -lt 4 -and $_.Exception.Message -match '429|502|503|504|TooManyRequests|timed out|temporar') { Start-Sleep -Seconds (3 * $try); continue }
            throw
        }
    }
}
function Get-GraphPage([string]$Uri) {
    $t = [uri]$Uri
    if ($t.Scheme -ne 'https' -or $t.Host -ne 'graph.microsoft.com' -or -not $t.IsDefaultPort -or $t.UserInfo -or -not $t.AbsolutePath.StartsWith('/v1.0/')) { throw 'Unexpected Graph paging URL.' }
    Invoke-Graph -Uri $t.AbsoluteUri -Headers $GraphHeaders
}
function Initialize-Graph {
    if ($script:GraphReady) { return }
    if ($script:GraphError) { throw $script:GraphError }
    try {
        if (-not (Get-Module -ListAvailable -Name Microsoft.Graph.Authentication)) {
            if ($Scheduled) { throw 'Microsoft.Graph.Authentication is missing. Double-click CL_Mail.bat once to repair setup.' }
            Write-Log 'Installing Microsoft.Graph.Authentication from the PowerShell Gallery.'
            Install-Module -Name Microsoft.Graph.Authentication -Repository PSGallery -Scope CurrentUser -Force
        }
        Import-Module Microsoft.Graph.Authentication
        $conn = @{ Scopes = $(if ($Go) { @('User.Read', 'Mail.ReadWrite') } else { @('User.Read', 'Mail.Read') }); ContextScope = 'CurrentUser'; NoWelcome = $true }
        if ((Get-Command Connect-MgGraph).Parameters.ContainsKey('LoginHint')) { $conn.LoginHint = $Mailbox }
        if (-not $Scheduled) { Write-Log "If Microsoft asks you to sign in, use $Mailbox." }
        Connect-MgGraph @conn | Out-Null
        $me = Invoke-Graph -Uri 'https://graph.microsoft.com/v1.0/me?$select=mail,userPrincipalName'
        if ($me.mail -ine $Mailbox -and $me.userPrincipalName -ine $Mailbox) { throw "Microsoft connected as $($me.userPrincipalName), not $Mailbox. Nothing was read." }
        $script:GraphReady = $true
    } catch {
        $script:GraphError = 'Microsoft sign-in problem: ' + $_.Exception.GetBaseException().Message + ' (double-click CL_Mail.bat and sign in as stephen@selassiefest.com)'
        throw $script:GraphError
    }
}
function Get-PartneredFolder([bool]$CreateIfMissing) {
    $uri = 'https://graph.microsoft.com/v1.0/me/mailFolders?$select=id,displayName&$top=100'
    $found = @(while ($uri) { $page = Get-GraphPage $uri; $page.value | Where-Object { $_.displayName -ieq $FolderName }; $uri = $page.'@odata.nextLink' })
    if ($found.Count -gt 1) { throw "More than one top-level folder named '$FolderName' in $Mailbox." }
    if ($found.Count -eq 1) { return $found[0] }
    if ($CreateIfMissing) {
        $f = Invoke-Graph -Method POST -Uri 'https://graph.microsoft.com/v1.0/me/mailFolders' -Body (@{ displayName = $FolderName } | ConvertTo-Json)
        Write-Log "Created Outlook folder $FolderName."
        return $f
    }
    $null
}

# ---------- saved-mail naming (identical to the old exporter and sorter, so nothing is ever saved twice) ----------
function Get-MessageKey([string]$MessageId) {
    [Convert]::ToHexString([Security.Cryptography.SHA256]::HashData([Text.Encoding]::UTF8.GetBytes("$Mailbox/$MessageId"))).Substring(0, 16).ToLowerInvariant()
}
function Get-ExportFileName($Subject, $Received, [string]$Key, [string]$Directory) {
    $title = ([string]$Subject -replace '[<>:"/\\|?*\x00-\x1f]', '_' -replace '\s+', ' ').Trim(' ', '.')
    if (-not $title) { $title = 'No subject' }
    $cap = [math]::Min(72, 220 - $Directory.Length - 37)
    if ($cap -lt 1) { throw 'The export folder path is too long.' }
    if ($title.Length -gt $cap) {
        $title = $title.Substring(0, $cap)
        if ([char]::IsHighSurrogate($title[$title.Length - 1])) { $title = $title.Substring(0, $title.Length - 1) }
        $title = $title.TrimEnd(' ', '.')
    }
    '{0:yyyyMMdd-HHmmss}Z - {1} [{2}].eml' -f ([datetimeoffset]$Received).UtcDateTime, $title, $Key
}
function Get-KnownKeys {
    $set = [Collections.Generic.HashSet[string]]::new([StringComparer]::OrdinalIgnoreCase)
    foreach ($r in @($Incoming, $Archive)) {
        if (-not (Test-Path -LiteralPath $r)) { continue }
        foreach ($f in (Get-ChildItem -LiteralPath $r -File -Filter '*.eml' -Recurse)) {
            if ($f.Length -gt 0 -and $f.Name -match '\[([a-f0-9]{16})\]\.eml$') { [void]$set.Add($Matches[1]) }
        }
    }
    , $set      # the comma keeps PowerShell from unrolling the set into an array
}

# ---------- the partner list and the matching rules (ported unchanged from Sort-Partner-Mail.ps1) ----------
$script:extraDomains = @()
$genericDomains = @(
    'gmail.com', 'googlemail.com', 'yahoo.com', 'ymail.com', 'outlook.com', 'hotmail.com', 'live.com', 'msn.com', 'aol.com',
    'icloud.com', 'me.com', 'mac.com', 'comcast.net', 'sbcglobal.net', 'att.net', 'bellsouth.net', 'verizon.net', 'protonmail.com',
    'proton.me', 'gmx.com', 'mail.com', 'zoho.com', 'selassiefest.com', 'facebook.com', 'instagram.com', 'linkedin.com', 'google.com',
    'wixsite.com', 'wix.com', 'squarespace.com', 'wordpress.com', 'weebly.com', 'godaddysites.com', 'linktr.ee', 'eventbrite.com',
    'youtube.com', 'tiktok.com', 'twitter.com', 'x.com', 'github.io', 'microsoft.com', 'office.com', 'sharepoint.com',
    'apple.com', 'aa.com', 'united.com', 'delta.com', 'southwest.com', 'uber.com', 'lyft.com', 'hilton.com', 'marriott.com', 'hyatt.com',
    'ihg.com', 'mcdonalds.com', 'mlb.com', 'whitesox.mlb.com', 'dell.com', 'samsung.com', 'lg.com', 'amazon.com', 'aboutamazon.com',
    'local.jewelosco.com', 'locations.tacobell.com', 'locations.53.com', 'globalgiving.org', 'idealist.org', 'joindeed.com', 'yamaha.com', 'comed.com'
)
foreach ($pair in @(@('exclude-partner-domains.txt', 'x'), @('extra-partner-domains.txt', 'e'))) {
    $f = Join-Path $SortState $pair[0]
    if (Test-Path -LiteralPath $f) {
        $lines = @(Get-Content -LiteralPath $f | ForEach-Object { $_.Trim().ToLowerInvariant() } | Where-Object { $_ -and -not $_.StartsWith('#') })
        if ($pair[1] -eq 'x') { $genericDomains += $lines } else { $script:extraDomains = $lines }
    }
}
function Update-PartnerList {
    try {
        Test-Needs @($Compiler)
        Write-Log 'Rebuilding the partner list from the live database...'
        $r = Invoke-Py @($Compiler)
        if ($r.Code -ne 0) { throw (Get-Short ($r.Out + ' ' + $r.Err) 200) }
        return 'refreshed from live database'
    } catch {
        Write-Log "WARNING: could not refresh the partner list; using the saved one. $($_.Exception.Message)" 'Yellow'
        return 'SAVED LIST (database refresh failed)'
    }
}
function Get-PartnerSenders {
    if (-not (Test-Path -LiteralPath $PartnerFile -PathType Leaf)) { throw "Partner list not found: $PartnerFile" }
    $saved = Get-Content -LiteralPath $PartnerFile -Raw | ConvertFrom-Json
    $emails = [Collections.Generic.HashSet[string]]::new([string[]]@($saved.emails), [StringComparer]::OrdinalIgnoreCase)
    $domains = [Collections.Generic.HashSet[string]]::new([string[]]@($saved.domains), [StringComparer]::OrdinalIgnoreCase)
    foreach ($x in @($script:extraDomains)) { if ($x) { [void]$domains.Add($x) } }
    foreach ($x in @($genericDomains)) { [void]$domains.Remove($x) }
    $aliases = [Collections.Generic.HashSet[string]]::new([string[]]@($saved.aliases), [StringComparer]::OrdinalIgnoreCase)
    $platform = @($saved.platformSenders | ForEach-Object { "$_".ToLowerInvariant() })
    @{ Emails = $emails; Domains = $domains; Aliases = $aliases; Platform = $platform; Saved = [string]$saved.savedAt }
}
function Test-PartnerSender($Partners, [string]$Address) {
    if (-not $Address -or $Address -notmatch '@') { return $null }
    $a = $Address.Trim().ToLowerInvariant()
    if ($Partners.Emails.Contains($a)) { return 'partner address' }
    $domain = $a.Split('@')[-1]
    if ($genericDomains -contains $domain) { return $null }
    foreach ($d in $Partners.Domains) { if ($domain -eq $d -or $domain.EndsWith(".$d")) { return "partner domain $d" } }
    $null
}
function Test-OwnAddress([string]$Address) { $a = $Address.Trim().ToLowerInvariant(); $a.EndsWith('@selassiefest.com') -or $a -eq 'selassiefest@gmail.com' }
function Test-PartnerMessage($Partners, $Message) {
    $from = [string]$Message.from.emailAddress.address
    $why = Test-PartnerSender $Partners $from
    if ($why) { return $why }
    if ($script:PartneredContext -and $Message.conversationId -and $script:PartneredContext.Contains([string]$Message.conversationId)) { return 'reply in a Partnered conversation' }
    if ($from -and (Test-OwnAddress $from)) {
        foreach ($r in @($Message.toRecipients) + @($Message.ccRecipients)) {
            $to = [string]$r.emailAddress.address
            if ($to -and -not (Test-OwnAddress $to)) { $w = Test-PartnerSender $Partners $to; if ($w) { return "sent to $to ($w)" } }
        }
        return $null
    }
    $fromDomain = $from.ToLowerInvariant().Split('@')[-1]
    $isPlatform = $false
    foreach ($p in $Partners.Platform) {
        if ($p -like '*@*') { if ($from.ToLowerInvariant() -eq $p) { $isPlatform = $true } }
        elseif ($fromDomain -eq $p -or $fromDomain.EndsWith(".$p")) { $isPlatform = $true }
    }
    if ($isPlatform) {
        $text = ' ' + (([string]$Message.from.emailAddress.name + ' ' + [string]$Message.subject + ' ' + [string]$Message.bodyPreview).ToLowerInvariant() -replace '[^a-z0-9]+', ' ') + ' '
        $best = $null
        foreach ($al in $Partners.Aliases) { if ($al.Length -ge 5 -and $text.Contains(' ' + $al + ' ')) { if (-not $best -or $al.Length -gt $best.Length) { $best = $al } } }
        if ($best) { return "platform mail naming '$best'" }
    }
    $null
}
function Get-PartneredConversations($Folder) {
    $set = [Collections.Generic.HashSet[string]]::new([StringComparer]::Ordinal)
    if (-not $Folder) { return , $set }
    $uri = 'https://graph.microsoft.com/v1.0/me/mailFolders/{0}/messages?$select=conversationId&$top=100' -f [uri]::EscapeDataString([string]$Folder.id)
    while ($uri) { $page = Get-GraphPage $uri; foreach ($m in $page.value) { if ($m.conversationId) { [void]$set.Add([string]$m.conversationId) } }; $uri = $page.'@odata.nextLink' }
    , $set
}
function Get-InboxMessages {
    $filter = ''
    if ($Days -gt 0) { $filter = '&$filter=receivedDateTime ge ' + (Get-Date).AddDays(-$Days).ToUniversalTime().ToString('yyyy-MM-ddTHH:mm:ssZ') }
    $uri = 'https://graph.microsoft.com/v1.0/me/mailFolders/inbox/messages?$select=id,subject,from,toRecipients,ccRecipients,bodyPreview,receivedDateTime,conversationId&$orderby=receivedDateTime desc&$top=100' + $filter
    while ($uri) { $page = Get-GraphPage $uri; foreach ($m in $page.value) { $m }; $uri = $page.'@odata.nextLink' }
}

# ======================================================================================
# STAGE: Sort
# ======================================================================================
function Stage-Sort {
    Initialize-Graph
    $listNote = Update-PartnerList
    $partners = Get-PartnerSenders
    $partnered = Get-PartneredFolder -CreateIfMissing:$Go
    $script:PartneredContext = Get-PartneredConversations $partnered
    $matched = [System.Collections.Generic.List[object]]::new(); $unmatched = [System.Collections.Generic.List[string]]::new(); $scanned = 0
    foreach ($m in Get-InboxMessages) {
        $scanned++
        $addr = [string]$m.from.emailAddress.address
        $why = Test-PartnerMessage $partners $m
        if ($why) { $matched.Add([pscustomobject]@{ Id = [string]$m.id; Subject = [string]$m.subject; From = $addr; Why = $why }) }
        else { $unmatched.Add(("{0}`t{1}`t{2}" -f $addr, [string]$m.from.emailAddress.name, [string]$m.subject)) }
    }
    Set-Content -LiteralPath (Join-Path $SortState 'not-matched.txt') -Value ($unmatched | Sort-Object) -Encoding utf8
    $head = "Inbox $scanned looked at, $($matched.Count) from partners (partner list: $listNote; saved $($partners.Saved))"
    if (-not $Go) {
        foreach ($x in ($matched | Select-Object -First 15)) { Write-Log ("   would move: {0}  [{1}]  {2}" -f $x.From, $x.Why, $x.Subject) }
        return (New-Result 'ok' "PLAN: $head; would move $($matched.Count)")
    }
    $moved = 0; $failed = 0
    foreach ($x in $matched) {
        try {
            Invoke-Graph -Method POST -Uri ('https://graph.microsoft.com/v1.0/me/messages/{0}/move' -f [uri]::EscapeDataString($x.Id)) -Headers $GraphHeaders -Body (@{ destinationId = [string]$partnered.id } | ConvertTo-Json) | Out-Null
            $moved++
        } catch { $failed++; Write-Log ("Could not sort '{0}' from {1}: {2}" -f $x.Subject, $x.From, $_.Exception.GetBaseException().Message) 'Yellow' }
    }
    $d = "$head; moved $moved, failed $failed. Unmatched list: $SortState\not-matched.txt"
    if ($failed) { return (New-Result 'failed' $d) }
    if ($listNote -like 'SAVED*') { return (New-Result 'warn' $d) }
    New-Result 'ok' $d
}

# ======================================================================================
# STAGE: Export
# ======================================================================================
function Stage-Export {
    Initialize-Graph
    $folder = Get-PartneredFolder -CreateIfMissing:$false
    if (-not $folder) { return (New-Result 'skipped' "No '$FolderName' folder in Outlook yet (the Sort stage creates it with -Go).") }
    [void][IO.Directory]::CreateDirectory($Incoming)
    $known = Get-KnownKeys
    $exported = 0; $skipped = 0; $failed = 0; $would = 0
    $uri = 'https://graph.microsoft.com/v1.0/me/mailFolders/{0}/messages?$select=id,subject,receivedDateTime&$top=100' -f [uri]::EscapeDataString([string]$folder.id)
    while ($uri) {
        $page = Get-GraphPage $uri
        foreach ($m in $page.value) {
            $key = $null; $temp = $null
            try {
                if (-not $m.id) { throw 'Graph returned a message without an ID.' }
                $key = Get-MessageKey ([string]$m.id)
                if ($known.Contains($key)) { $skipped++; continue }
                if (-not $Go) { $would++; continue }
                $dest = Join-Path $Incoming (Get-ExportFileName $m.subject $m.receivedDateTime $key $Incoming)
                $temp = Join-Path $Incoming ('.partnered-' + [guid]::NewGuid().ToString('N') + '.partial')
                Invoke-Graph -Uri ('https://graph.microsoft.com/v1.0/me/messages/{0}/$value' -f [uri]::EscapeDataString([string]$m.id)) -Headers $GraphHeaders -OutFile $temp | Out-Null
                if (-not (Test-Path -LiteralPath $temp -PathType Leaf) -or (Get-Item -LiteralPath $temp -Force).Length -eq 0) { throw 'Graph returned an empty message export.' }
                if ((Test-Path -LiteralPath $dest -PathType Leaf) -and (Get-Item -LiteralPath $dest).Length -eq 0) { [IO.File]::Move($temp, $dest, $true) } else { [IO.File]::Move($temp, $dest) }
                [void]$known.Add($key); $exported++
            } catch { $failed++; Write-Log "Could not save message [$key]: $($_.Exception.GetBaseException().Message)" 'Yellow' }
            finally { if ($temp -and (Test-Path -LiteralPath $temp -PathType Leaf)) { Remove-Item -LiteralPath $temp -Force -ErrorAction SilentlyContinue } }
        }
        $uri = $page.'@odata.nextLink'
    }
    if (-not $Go) { return (New-Result 'ok' "PLAN: $would not yet saved, $skipped already saved") }
    $d = "saved $exported new .eml to $Incoming, $skipped already saved, $failed failed"
    if ($failed) { return (New-Result 'failed' $d) }
    New-Result 'ok' $d
}

# ======================================================================================
# STAGE: Integrity
# ======================================================================================
function Stage-Integrity {
    Test-Needs @((Join-Path $Scripts 'bob-reconcile.py'), (Join-Path $Scripts 'bob-vault.py'), (Join-Path $Scripts 'bob-protect.ps1'), $Incoming)
    $notes = [System.Collections.Generic.List[string]]::new(); $status = 'ok'
    # 1. two-method audit (read-only on mail; writes only its report files). rc 1 = EMERGENCY, rc 2 = Supabase unreachable (retried)
    $r = $null
    foreach ($try in 1..4) { $r = Invoke-Py @((Join-Path $Scripts 'bob-reconcile.py'), '--quiet'); if ($r.Code -ne 2) { break }; if ($try -lt 4) { Start-Sleep -Seconds (6 * $try) } }
    if ($r.Code -eq 0) { $notes.Add('audit: ' + (Get-Short $r.Out 260)) }
    elseif ($r.Code -eq 1) { $script:Emergency = $true; return (New-Result 'emergency' ('A saved email is MISSING or the audit does not balance. Read ' + (Join-Path $Pre 'bob-coverage.md') + ' first. ' + (Get-Short $r.Out 260))) }
    else { $status = 'failed'; $notes.Add('audit could not run after 4 tries (Supabase): ' + (Get-Short ($r.Out + ' ' + $r.Err) 200)) }
    # 2. stray mail outside the store (the old Downloads folder was retired; anything saved there by habit is invisible to the audit)
    $dl = Join-Path $HOME 'Downloads'
    $stray = @(Get-ChildItem -LiteralPath $dl -Filter *.eml -File -ErrorAction SilentlyContinue) + @(Get-ChildItem -LiteralPath (Join-Path $dl 'BOB') -Filter *.eml -File -Recurse -ErrorAction SilentlyContinue)
    if ($stray.Count) { if ($status -eq 'ok') { $status = 'warn' }; $notes.Add("$($stray.Count) stray .eml outside the mail store, for example: " + (($stray | Select-Object -First 2 | ForEach-Object { $_.FullName }) -join '; ')) }
    if (-not $Go) { $notes.Add('PLAN: vault copy and Windows protection not run'); return (New-Result $status ($notes -join ' | ')) }
    # 3. verified vault copy (copy-only)
    $v = Invoke-Py @((Join-Path $Scripts 'bob-vault.py'))
    if ($v.Code -eq 0) { $notes.Add('vault: ' + (Get-Short $v.Out 200)) } else { $status = 'failed'; $notes.Add('vault problem (a missing email can be copied back from C:\Users\mkepr\Documents\BOB-vault): ' + (Get-Short ($v.Out + ' ' + $v.Err) 300)) }
    # 4. Windows protection (needs Windows PowerShell 5.1: the .NET ACL calls it uses do not exist in PowerShell 7)
    $pl = (& powershell.exe -NoProfile -ExecutionPolicy Bypass -File (Join-Path $Scripts 'bob-protect.ps1') -Apply 2>&1 | ForEach-Object { "$_" }) -join ' '
    if ($LASTEXITCODE -eq 0) { $notes.Add('protection: ' + (Get-Short $pl 200)) } else { $status = 'failed'; $notes.Add('protection did not fully apply: ' + (Get-Short $pl 300)) }
    New-Result $status ($notes -join ' | ')
}

# ======================================================================================
# STAGE: File  (last run's reviewed mail; gated by code, never by Claude's say-so)
# ======================================================================================
function Get-FirstLine([string]$Path) { if (Test-Path -LiteralPath $Path) { (Get-Content -LiteralPath $Path -Encoding utf8 | Where-Object { $_.Trim() } | Select-Object -First 1) } else { '' } }
function Get-LastLine([string]$Path) { if (Test-Path -LiteralPath $Path) { (Get-Content -LiteralPath $Path -Encoding utf8 | Where-Object { $_.Trim() } | Select-Object -Last 1) } else { '' } }
function Stage-File {
    if ($Scheduled) { return (New-Result 'skipped' 'Scheduled runs never file mail.') }
    $list = Join-Path $Pre 'approved-batch-1.txt'
    $verified = Join-Path $Pre 'approved-verified.txt'
    $today = Join-Path $Repo 'Claude outputs\TODAY.md'
    $progress = Join-Path $Pre 'autopilot-progress.md'
    $shaFile = Join-Path $Pre 'filed-list-sha.txt'
    $filingLog = Join-Path $Pre 'filing-log.txt'
    $protect = Join-Path $Scripts 'bob-protect.ps1'
    Test-Needs @((Join-Path $Scripts 'autopilot-verify.py'), (Join-Path $Scripts 'email-facts-check.py'), (Join-Path $Scripts 'email-facts-fetch.py'), (Join-Path $Scripts 'email-facts-run.ps1'), $protect)
    if (-not (Test-Path -LiteralPath $list)) { return (New-Result 'skipped' 'No filing list (approved-batch-1.txt): the last run has not queued any mail.') }
    $sha = (Get-FileHash -LiteralPath $list -Algorithm SHA256).Hash
    if ((Test-Path -LiteralPath $shaFile) -and ((Get-Content -LiteralPath $shaFile -TotalCount 1) -eq $sha)) { return (New-Result 'skipped' 'This filing list was already filed (same SHA-256 as the last filing). Waiting for the next run to write a new list.') }
    $top = Get-FirstLine $today
    if ($top -notmatch '^\W*(AUTOPILOT\s+)?DONE\b') { return (New-Result 'skipped' "The last run did not end DONE (TODAY.md starts: '$(Get-Short $top 90)'). Nothing filed.") }
    if ((Get-LastLine $progress) -notmatch 'RUN COMPLETE') { return (New-Result 'skipped' 'autopilot-progress.md does not end with RUN COMPLETE: the last run was cut off. Nothing filed.') }
    if ((Get-Item -LiteralPath $list).LastWriteTime -gt (Get-Item -LiteralPath $progress).LastWriteTime.AddMinutes(2)) { return (New-Result 'skipped' 'The filing list is newer than the end of the last run (edited after it finished). Nothing filed.') }
    if (((Get-Date) - (Get-Item -LiteralPath $list).LastWriteTime).TotalHours -gt 72) { return (New-Result 'skipped' 'The filing list is more than 72 hours old. Nothing filed; the next run writes a fresh one.') }

    # the code gate: Message-ID must be in LIVE Supabase; held mail is subtracted
    $vr = Invoke-Py @((Join-Path $Scripts 'autopilot-verify.py'), '--repo', $Repo, '--out', $verified, '--held', (Join-Path $Pre 'held-mail.txt'))
    if ($vr.Code -ne 0) { return (New-Result 'failed' ('The Supabase gate could not run, so NOTHING was filed. ' + (Get-Short ($vr.Out + ' ' + $vr.Err) 260))) }
    # the NO-SKIMMING gate: code reads each email and requires every amount, date, reference, phone and address in it to be in the log,
    # a verbatim quote of the ask, and who owes the next move (scripts\email-facts-check.py; facts written by Claude in email-facts.json)
    $factsOut = Join-Path $Pre 'approved-final.txt'
    $fc = Invoke-Child $WinPs @('-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', (Join-Path $Scripts 'email-facts-run.ps1'), '-In', $verified, '-Out', $factsOut) 600
    $fc | Add-Member -NotePropertyName Err -NotePropertyValue '' -Force
    if ($fc.Code -ne 0 -or $fc.TimedOut) { return (New-Result 'failed' ('The no-skimming gate could not run, so NOTHING was filed. ' + (Get-Short $fc.Out 260))) }
    $factsHeld = 0; if ($fc.Out -match '(\d+) HELD') { $factsHeld = [int]$Matches[1] }
    $vr.Out = $vr.Out + ' ' + (Get-Short $fc.Out 220)
    $names = @(Get-Content -LiteralPath $factsOut -Encoding utf8 | ForEach-Object { $_.Trim() } | Where-Object { $_ })
    if ($names.Count -eq 0) {
        if ($factsHeld -eq 0) { Set-Content -LiteralPath $shaFile -Value $sha -Encoding ascii }      # a list held back by the facts gate must be re-checked next run, never marked done
        return (New-Result $(if ($factsHeld) { 'warn' } else { 'ok' }) ('Nothing to file after the gates. ' + (Get-Short $vr.Out 360)))
    }

    $index = @{}
    foreach ($f in (Get-ChildItem -LiteralPath $Incoming -Filter *.eml -File -Recurse)) { if (-not $index.ContainsKey($f.Name.ToLowerInvariant())) { $index[$f.Name.ToLowerInvariant()] = $f } }
    $pick = @($names | Where-Object { $index.ContainsKey($_.ToLowerInvariant()) } | ForEach-Object { $index[$_.ToLowerInvariant()] })
    $gone = $names.Count - $pick.Count
    $target = Join-Path $Archive (Get-Date -Format 'yyyy-MM-dd')
    if (-not $Go) { return (New-Result 'ok' "PLAN: would file $($pick.Count) of $($names.Count) gate-verified emails to $target ($gone not in incoming). $(Get-Short $vr.Out 200)") }

    Write-Log ("Approval: -Go from the double-click by {0} at {1}. Filing {2} emails to {3}." -f $env:USERNAME, (Get-Date -Format 's'), $pick.Count, $target)
    $done = 0; $skippedN = 0; $failedN = 0; $firstError = ''
    $unlock = Start-Process -FilePath 'powershell.exe' -ArgumentList @('-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', ('"{0}"' -f $protect), '-Unlock', '-Roots', ('"{0}"' -f $Store), '-Quiet') -Wait -PassThru -WindowStyle Hidden
    try {
        if ($unlock.ExitCode -ne 0) { throw "Could not lift the Windows protection on the store (exit $($unlock.ExitCode)); nothing was filed." }
        [void][IO.Directory]::CreateDirectory($target)
        foreach ($f in $pick) {
            try {
                $dest = Join-Path $target $f.Name
                if (Test-Path -LiteralPath $dest) { $skippedN++; Write-Log "   already in archive, left alone: $($f.Name)" 'Yellow'; continue }
                $before = (Get-FileHash -LiteralPath $f.FullName -Algorithm SHA256).Hash
                [IO.File]::Move($f.FullName, $dest)
                $after = (Get-FileHash -LiteralPath $dest -Algorithm SHA256).Hash
                if ($before -ne $after) { throw 'SHA-256 changed while filing' }
                Add-Content -LiteralPath $filingLog -Value ('{0:yyyy-MM-dd HH:mm:ss}  filed  {1}  sha256 {2}' -f (Get-Date), $f.Name, $after) -Encoding utf8
                $done++
            } catch { $failedN++; if (-not $firstError) { $firstError = $_.Exception.Message }; Write-Log "   FAILED to file $($f.Name): $($_.Exception.Message)" 'Red' }
        }
    } catch { $failedN++; $firstError = $_.Exception.Message }
    finally {
        $re = Start-Process -FilePath 'powershell.exe' -ArgumentList @('-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', ('"{0}"' -f $protect), '-Apply', '-Roots', ('"{0}"' -f $Store), '-Quiet') -Wait -PassThru -WindowStyle Hidden
        if ($re.ExitCode -ne 0) { $failedN++; $firstError = "Windows protection was NOT re-applied (exit $($re.ExitCode)); run CL_Mail.bat again. $firstError" }
    }
    if ($failedN -eq 0 -and $factsHeld -eq 0) { Set-Content -LiteralPath $shaFile -Value $sha -Encoding ascii }       # emails held by the facts gate keep the list "not yet filed" so it is re-checked
    $d = "filed $done, left alone $skippedN, not in incoming $gone, failed $failedN. $(Get-Short $vr.Out 160) Log: $filingLog"
    if ($failedN) { return (New-Result 'failed' ($d + ' First error: ' + $firstError)) }
    New-Result 'ok' $d
}

# ======================================================================================
# STAGES: MarkRead and Ledger  (Outlook by code through scripts\outlook-ledger.ps1, Windows PowerShell 5.1)
# ======================================================================================
function Quote-Arg([string]$a) { if ($a -match '[\s"]') { '"' + ($a -replace '"', '\"') + '"' } else { $a } }
function Invoke-Child([string]$Exe, [string[]]$ArgList, [int]$TimeoutSec) {
    $psi = New-Object System.Diagnostics.ProcessStartInfo
    $psi.FileName = $Exe; $psi.Arguments = (($ArgList | ForEach-Object { Quote-Arg $_ }) -join ' ')
    $psi.UseShellExecute = $false; $psi.RedirectStandardOutput = $true; $psi.RedirectStandardError = $true; $psi.CreateNoWindow = $true
    $psi.StandardOutputEncoding = [Text.Encoding]::UTF8; $psi.StandardErrorEncoding = [Text.Encoding]::UTF8
    $p = [Diagnostics.Process]::Start($psi)
    $so = $p.StandardOutput.ReadToEndAsync(); $se = $p.StandardError.ReadToEndAsync()
    if (-not $p.WaitForExit($TimeoutSec * 1000)) { & taskkill.exe /PID $p.Id /T /F 2>&1 | Out-Null; return [pscustomobject]@{ Code = -1; Out = "TIMED OUT after $TimeoutSec s"; TimedOut = $true } }
    $p.WaitForExit()
    [pscustomobject]@{ Code = $p.ExitCode; Out = (($so.Result + "`n" + $se.Result).Trim()); TimedOut = $false }
}
$OlScript   = Join-Path $Scripts 'outlook-ledger.ps1'
$LedgerFile = Join-Path $Pre 'outlook-ledger.json'
$DecFile    = Join-Path $Pre 'outlook-decisions.json'
$WinPs      = Join-Path $env:SystemRoot 'System32\WindowsPowerShell\v1.0\powershell.exe'

function Stage-MarkRead {
    if ($Scheduled) { return (New-Result 'skipped' 'Scheduled runs never mark mail read.') }
    Test-Needs @($OlScript)
    if (-not ((Test-Path -LiteralPath $LedgerFile) -and (Test-Path -LiteralPath $DecFile))) { return (New-Result 'skipped' 'No previous ledger and decisions to apply.') }
    if (-not $Go) { return (New-Result 'ok' 'PLAN: would mark READ only the messages the last run proved logged or validly decided; held and undecided stay unread.') }
    $mr = Invoke-Child $WinPs @('-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', $OlScript, '-MarkRead') 240
    $lines = @($mr.Out -split "`n" | Where-Object { $_ -match '^(STATUS|MARKED READ|Watermark)' })
    $st = if ($lines) { Get-Short ($lines -join ' | ') 300 } else { Get-Short $mr.Out 200 }
    if ($mr.TimedOut) { return (New-Result 'warn' 'Timed out: the Microsoft sign-in may have expired. Double-click CL_Mail.bat once and sign in.') }
    if ($mr.Code -eq 0) { return (New-Result 'ok' $st) }
    if ($mr.Code -eq 4) { return (New-Result 'warn' ("Last run's decisions were INCOMPLETE; those messages stay unread and are covered again: " + $st)) }
    New-Result 'warn' ("exit code $($mr.Code): " + $st)
}
function Stage-Ledger {
    if ($Scheduled) { return (New-Result 'skipped' 'Scheduled runs never build the ledger.') }
    Test-Needs @($OlScript)
    if (-not $Go) { return (New-Result 'ok' 'PLAN: would delete any old ledger and build a fresh one for every Outlook folder.') }
    $t0 = Get-Date
    if (Test-Path -LiteralPath $LedgerFile) { [IO.File]::Delete($LedgerFile) }       # a failed build must never leave yesterday's ledger looking current
    $lg = Invoke-Child $WinPs @('-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', $OlScript, '-Ledger') 300
    $first = ($lg.Out -split "`n" | Where-Object { $_ -match '^LEDGER:' } | Select-Object -First 1)
    if ($lg.Code -eq 0 -and $first -and (Test-Path -LiteralPath $LedgerFile) -and ((Get-Item -LiteralPath $LedgerFile).LastWriteTime -ge $t0)) {
        return (New-Result 'ok' (Get-Short ($first -replace '^LEDGER:\s*', '') 380))
    }
    New-Result 'failed' ('Ledger not built (exit ' + $lg.Code + '); the old one was deleted. ' + (Get-Short $lg.Out 260))
}

# ======================================================================================
# STAGE: Drafts  (Claude writes outlook-drafts.json; CODE validates every draft against the standing rules, then creates them in Outlook Drafts. NEVER sends.)
# ======================================================================================
function Test-DraftItem($it) {
    $why = [System.Collections.Generic.List[string]]::new()
    $to = @($it.to | Where-Object { $_ })
    if ($to.Count -eq 0) { $why.Add('no "to" address') }
    foreach ($a in @($to) + @($it.cc | Where-Object { $_ })) { if ([string]$a -notmatch '^[^@\s<>]+@[^@\s<>]+\.[^@\s<>]+$') { $why.Add("not an email address: $a") } }
    $subject = [string]$it.subject; $html = [string]$it.html
    if (-not $subject.Trim()) { $why.Add('no subject') }
    if (-not $html.Trim()) { $why.Add('empty body'); return $why }
    $text = [System.Net.WebUtility]::HtmlDecode([regex]::Replace([regex]::Replace($html, '(?is)<(script|style).*?</\1>', ' '), '<[^>]+>', ' '))      # tags (and their href targets) removed: what a reader SEES
    $text = ($text -replace '\s+', ' ').Trim()
    if ($text -notmatch '^(\[send from [^\]]+\]\s*)?Greetings\b') { $why.Add('the body must open with "Greetings [Name]," (never Hello, Hi, Dear or Blessings)') }
    if ($text -match '(?i)https?://|www\.') { $why.Add('a URL is spelled out in the body: put the link under its words with <a href="...">words</a>') }
    if ($subject -match '^(?i)\s*re:' -and -not [string]$it.replyTo) { $why.Add('a "Re:" draft needs "replyTo" (the Message-ID of the mail it answers) so it threads') }
    if (($subject + ' ' + $text) -match '(?i)\bFOIA\b' -and $text -notmatch '\[send from [^\]]+\]') { $why.Add('FOIA reply: put "[send from <address of the FOIA email>]" at the top of the body (the reply goes from the address the FOIA was sent to)') }
    if ($text -match '(?i)\b(action required|date (is )?(tbd|not locked))\b') { $why.Add('forbidden wording (action required / date TBD)') }
    $why
}
function Stage-Drafts {
    if ($Scheduled) { return (New-Result 'skipped' 'Scheduled runs never create drafts.') }
    Test-Needs @($OlScript)
    $dirs = @(Get-ChildItem -LiteralPath (Join-Path $Repo 'Claude outputs') -Directory -Filter 'drafts-*' -ErrorAction SilentlyContinue | Sort-Object Name -Descending)
    $file = $null
    foreach ($d in $dirs) { $c = Join-Path $d.FullName 'outlook-drafts.json'; if (Test-Path -LiteralPath $c) { $file = $c; break } }
    if (-not $file) { return (New-Result 'skipped' 'No outlook-drafts.json in any Claude outputs\drafts-<date> folder: nothing to draft.') }
    $items = @(Get-Content -Raw -LiteralPath $file -Encoding utf8 | ConvertFrom-Json | ForEach-Object { $_ })
    if ($items.Count -eq 0) { return (New-Result 'skipped' "$file holds no drafts.") }
    $good = [System.Collections.Generic.List[object]]::new(); $bad = [System.Collections.Generic.List[string]]::new()
    foreach ($it in $items) {
        $w = @(Test-DraftItem $it)
        if ($w.Count) { $bad.Add(('"{0}": {1}' -f (Get-Short ([string]$it.subject) 60), ($w -join '; '))) } else { $good.Add($it) }
    }
    $note = if ($bad.Count) { " REJECTED $($bad.Count) (fix in $file): " + ($bad -join ' | ') } else { '' }
    if (-not $Go) { return (New-Result $(if ($bad.Count) { 'warn' } else { 'ok' }) ("PLAN: $($good.Count) of $($items.Count) drafts pass the rules and would be created in Outlook Drafts (unsent).$note")) }
    if ($good.Count -eq 0) { return (New-Result 'warn' ("No valid drafts in $file.$note")) }
    $tmp = Join-Path $EngState 'drafts-valid.json'
    [IO.File]::WriteAllText($tmp, (ConvertTo-Json -InputObject @($good) -Depth 8), (New-Object Text.UTF8Encoding($false)))
    $dr = Invoke-Child $WinPs @('-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', $OlScript, '-CreateDrafts', $tmp) 300
    $sum = ($dr.Out -split "`n" | Where-Object { $_ -match '^DRAFTS:' } | Select-Object -First 1)
    if ($dr.TimedOut -or -not $sum) { return (New-Result 'failed' ('Draft creation did not finish (exit ' + $dr.Code + '). ' + (Get-Short $dr.Out 260))) }
    if ($dr.Code -ne 0) { return (New-Result 'failed' ($sum + ' ' + (Get-Short $dr.Out 260) + $note)) }
    New-Result $(if ($bad.Count) { 'warn' } else { 'ok' }) ($sum + $note)
}

# ======================================================================================
# run the chosen stages, report, exit
# ======================================================================================
function Invoke-EngineStage([string]$Name, [scriptblock]$Body) {
    if ($Name -notin $want) { $results.Add([pscustomobject]@{ name = $Name; status = 'skipped'; detail = 'not selected for this run'; seconds = 0 }); return }
    $sw = [Diagnostics.Stopwatch]::StartNew()
    try { $r = @(& $Body)[-1] } catch { $r = New-Result 'failed' ($_.Exception.GetBaseException().Message) }
    if (-not $r -or -not $r.Status) { $r = New-Result 'failed' 'the stage returned no result' }
    $color = switch ($r.Status) { 'ok' { 'Green' } 'warn' { 'Yellow' } 'skipped' { 'Yellow' } default { 'Red' } }
    Write-Log ("[{0}] {1}: {2}" -f $r.Status.ToUpper(), $Name, $r.Detail) $color
    $results.Add([pscustomobject]@{ name = $Name; status = $r.Status; detail = $r.Detail; seconds = [int]$sw.Elapsed.TotalSeconds })
}

try {
    Write-Log ("Mail engine start. Mode: {0}. Stages: {1}." -f $(if ($Go) { 'GO (changes allowed)' } else { 'PLAN (nothing is changed)' }), ($want -join ', ')) 'Cyan'
    Invoke-EngineStage 'Sort'      { Stage-Sort }
    Invoke-EngineStage 'Export'    { Stage-Export }
    Invoke-EngineStage 'Integrity' { Stage-Integrity }
    if ($script:Emergency) { foreach ($n in 'File', 'MarkRead', 'Ledger', 'Drafts') { $results.Add([pscustomobject]@{ name = $n; status = 'skipped'; detail = 'EMERGENCY from the audit: nothing further is touched.'; seconds = 0 }) } }
    else {
        Invoke-EngineStage 'File'     { Stage-File }
        Invoke-EngineStage 'MarkRead' { Stage-MarkRead }
        Invoke-EngineStage 'Ledger'   { Stage-Ledger }
        Invoke-EngineStage 'Drafts'   { Stage-Drafts }
    }
} finally {
    $bad = @($results | Where-Object { $_.status -in @('failed', 'emergency') }).Count
    $doc = [ordered]@{
        startedAt = $started.ToString('s'); finishedAt = (Get-Date).ToString('s'); mode = $(if ($Go) { 'go' } else { 'plan' }); scheduled = [bool]$Scheduled
        ok = ($bad -eq 0); emergency = $script:Emergency; stages = @($results)
    }
    [IO.File]::WriteAllText($ResultFile, ($doc | ConvertTo-Json -Depth 5), (New-Object Text.UTF8Encoding($false)))
    if ($lock) { $lock.Dispose() }
}
if ($script:Emergency) { exit 2 }
if (@($results | Where-Object { $_.status -eq 'failed' }).Count) { exit 1 }
exit 0
