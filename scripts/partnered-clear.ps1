# partnered-clear.ps1  (Dec 21, 2026)  Keeps the Outlook "Partnered" folder from piling up.
# A message leaves Partnered (moved, NEVER deleted, to the Outlook folder "Partnered - Done") only when
#   (a) it is at least 3 hours old (the hourly export has saved it), AND
#   (b) its Message-ID is proven logged in live Supabase (an email activity, or a partner/grant note), OR it is automated mail
#       (digests, calendar reminders, delivery and read receipts, Instagram, promo, bounce notices for sends already logged).
# Real mail from a person that is not logged yet STAYS in Partnered, unread, until Claude logs it.
# Default is a REPORT (changes nothing). -Move does the moving. Signs in ONLY as stephen@selassiefest.com. Recoverable: drag back from "Partnered - Done".
param([switch]$Move, [int]$Max = 400, [int]$MinAgeHours = 3)
$ErrorActionPreference = 'Stop'
$Mailbox = 'stephen@selassiefest.com'
$Repo = Split-Path -Parent $PSScriptRoot
$Pre = Join-Path $Repo 'Claude outputs\preflight'
$env:AI_AGENT = 'claude-code'
$DoneName = 'Partnered - Done'
$AutoSender = '(?i)(no-?reply|donotreply|mailer-daemon|postmaster|notification|newsletter|digest|marketing|@mail\.instagram|@facebookmail|dmarc|amazonses|help-messaging|human-i-t|raisingcanes|audima|@email\.|bounce|microsoftexchange)'
$AutoSubject = '(?i)^(automatic reply|auto-?reply|out of office|\[calendar\]|\[test\]|delivered:|relayed:|read:|expanded:|undeliverable|partner check-in|pac meetings|2nd ch inc\.|grant deadlines:|opportunity tracker|\d+ opportunity tracker|agenda answers from test|your selassiefest code)'

function Invoke-Sb([string]$Sql) {
    foreach ($try in 1..3) {
        Push-Location $Repo
        $prev = $ErrorActionPreference; $ErrorActionPreference = 'Continue'
        try { $o = ((supabase db query --linked --agent yes $Sql 2>&1) | ForEach-Object { "$_" }) -join "`n" } finally { $ErrorActionPreference = $prev; Pop-Location }
        $m = [regex]::Match($o, '\{.*\}', 'Singleline')
        if ($m.Success) { try { $d = $m.Value | ConvertFrom-Json; if ($d.PSObject.Properties.Name -contains 'rows' -and $d._tag -ne 'Error') { return @($d.rows) } } catch {} }
        Start-Sleep -Seconds 5
    }
    throw 'Supabase query failed 3 times.'
}
function Get-Pages([string]$Uri) { $all = @(); while ($Uri) { $r = Invoke-MgGraphRequest -Method GET -Uri $Uri -OutputType Hashtable; $all += @($r.value); $Uri = $r['@odata.nextLink'] }; $all }

Import-Module Microsoft.Graph.Authentication
Connect-MgGraph -Scopes 'User.Read', 'Mail.ReadWrite' -ContextScope CurrentUser -NoWelcome -LoginHint $Mailbox | Out-Null
$me = Invoke-MgGraphRequest -Method GET -Uri 'https://graph.microsoft.com/v1.0/me?$select=mail,userPrincipalName' -OutputType Hashtable
if ($me.mail -ine $Mailbox -and $me.userPrincipalName -ine $Mailbox) { throw "Graph connected as $($me.userPrincipalName), not $Mailbox. Nothing was touched." }

$folders = Get-Pages 'https://graph.microsoft.com/v1.0/me/mailFolders?$select=id,displayName&$top=100'
$part = @($folders | Where-Object { $_.displayName -ieq 'Partnered' })
if ($part.Count -ne 1) { Write-Output "PARTNERED-CLEAR: the Partnered folder was not found exactly once ($($part.Count)). Nothing done."; exit 0 }
$done = @($folders | Where-Object { $_.displayName -ieq $DoneName }) | Select-Object -First 1
$msgs = Get-Pages ('https://graph.microsoft.com/v1.0/me/mailFolders/' + [uri]::EscapeDataString($part[0].id) + '/messages?$select=id,internetMessageId,subject,from,receivedDateTime,isRead&$top=100')
$cut = (Get-Date).ToUniversalTime().AddHours(-$MinAgeHours)
$rows = @()
foreach ($m in $msgs) {
    $mid = ([string]$m.internetMessageId).Trim().Trim('<', '>').Trim()
    $addr = [string]$m.from.emailAddress.address
    $recv = [datetime]::Parse([string]$m.receivedDateTime, $null, 'RoundtripKind').ToUniversalTime()
    $rows += [pscustomobject]@{ Id = $m.id; Mid = $mid; From = $addr; Subject = [string]$m.subject; Recv = $recv; Old = ($recv -lt $cut); Auto = (($addr -match $AutoSender) -or ([string]$m.subject -match $AutoSubject)) }
}
$proven = @{}
$ids = @($rows | Where-Object { $_.Mid -match '^[A-Za-z0-9._@+=$%\-]+$' } | ForEach-Object { $_.Mid } | Select-Object -Unique)
for ($i = 0; $i -lt $ids.Count; $i += 40) {
    $chunk = $ids[$i..([Math]::Min($i + 39, $ids.Count - 1))]
    $vals = (($chunk | ForEach-Object { "('" + $_.Replace("'", "''") + "')" }) -join ',')
    $sql = "select v.mid from (values $vals) v(mid) where exists (select 1 from fs_partner_activity a where a.kind='email' and strpos(lower(a.summary), lower(v.mid))>0) or exists (select 1 from fs_partners p where strpos(lower(coalesce(p.notes,'')), lower(v.mid))>0) or exists (select 1 from fs_grant_deadlines g where strpos(lower(coalesce(g.notes,'')), lower(v.mid))>0)"
    foreach ($r in (Invoke-Sb $sql)) { $proven[[string]$r.mid] = $true }
}
# our OWN sends (copies from @selassiefest.com addresses) older than 14 days are done: the partner row and its last contact carry the send
$ownCut = (Get-Date).ToUniversalTime().AddDays(-14)
foreach ($r in $rows) { $r | Add-Member -NotePropertyName OwnOld -NotePropertyValue (($r.From -match '@selassiefest\.com$') -and ($r.Recv -lt $ownCut)) -Force }
$movable = @($rows | Where-Object { $_.Old -and ($proven.ContainsKey($_.Mid) -or $_.Auto -or $_.OwnOld) })
$stay = @($rows | Where-Object { -not ($_.Old -and ($proven.ContainsKey($_.Mid) -or $_.Auto -or $_.OwnOld)) })
$stayReal = @($stay | Where-Object { $_.Old -and -not $proven.ContainsKey($_.Mid) -and -not $_.Auto })
$report = Join-Path $Pre 'partnered-clear-report.md'
$lines = @("# Partnered folder report $(Get-Date -Format 'yyyy-MM-dd HH:mm')", "", "In Partnered: $($rows.Count). Movable now (proven logged or automated, 3+ hours old): $($movable.Count). Staying: $($stay.Count), of which real and NOT yet logged: $($stayReal.Count).", "", "## Staying because real and not logged (Claude must log these)")
$lines += @($stayReal | Sort-Object Recv | ForEach-Object { '- {0:yyyy-MM-dd HH:mm} | {1} | {2}' -f $_.Recv, $_.From, ($_.Subject -replace '\s+', ' ') })
Set-Content -LiteralPath $report -Value $lines -Encoding UTF8
$moved = 0; $failed = 0
if ($Move -and $movable.Count) {
    if (-not $done) { $done = Invoke-MgGraphRequest -Method POST -Uri 'https://graph.microsoft.com/v1.0/me/mailFolders' -Body (@{ displayName = $DoneName } | ConvertTo-Json) -ContentType 'application/json' -OutputType Hashtable }
    foreach ($x in ($movable | Sort-Object Recv | Select-Object -First $Max)) {
        try {
            Invoke-MgGraphRequest -Method POST -Uri ('https://graph.microsoft.com/v1.0/me/messages/{0}/move' -f [uri]::EscapeDataString($x.Id)) -Body (@{ destinationId = [string]$done.id } | ConvertTo-Json) -ContentType 'application/json' | Out-Null
            $moved++
        } catch { $failed++ }
    }
}
Write-Output ("PARTNERED-CLEAR: {0} in Partnered; movable {1}; {2}; staying {3} (real and unlogged {4}). Report: {5}" -f $rows.Count, $movable.Count, $(if ($Move) { "moved $moved, failed $failed to '$DoneName'" } else { 'REPORT ONLY, nothing moved' }), $stay.Count, $stayReal.Count, $report)
