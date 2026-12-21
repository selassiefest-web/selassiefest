#requires -Version 7.4
<#
.SYNOPSIS
    CL_Mail_R.ps1: the rebuilt mail engine (rewritten from scratch, Dec 9, 2026). Does ALL mailbox work and nothing else.
.DESCRIPTION
    Stages, in this order. Every stage reports ok / warn / skipped / failed / emergency with the reason, and checks the exit code of everything it starts.
      Sort       Outlook Inbox -> Partnered (partner mail only; partner list rebuilt from live Supabase).
      Export     Partnered -> mail-store\incoming as .eml (saves only what is not already in incoming or archive; each saved file is checked).
      Integrity  two-method audit (bob-reconcile), verified vault copy (bob-vault), Windows protection (bob-protect), stray-mail check.
      File       files the last run's reviewed mail from incoming to archive\<today>. Gated by code. Never in -Scheduled runs.
                 After filing, the audit runs again; if any saved email went missing the run stops with EMERGENCY.
      MarkRead   marks READ only the Outlook messages the last run proved logged or validly decided (scripts\outlook-ledger.ps1).
      Ledger     deletes the old Outlook ledger and builds a fresh one for every folder.
      Drafts     validates drafts written by Claude against the standing rules and creates them UNSENT in Outlook Drafts. Never sends.
    Without -Go NOTHING is changed (plan only). Plan mode writes only its own report files in Claude outputs\preflight.
    File gate (all must hold, else File is SKIPPED with the exact reason and nothing is touched):
      1. approved-batch-1.txt exists and its SHA-256 is not in filed-list-sha.txt (never filed twice);
      2. run-complete.json (written by the autopilot run) says status DONE, a completion time that is not in the future and under $MaxListAgeHours (36) hours old, and the
         SHA-256 of THIS list; TODAY.md starts with DONE (no EXCEPT / INCOMPLETE / FAILED) and autopilot-progress.md ends exactly with RUN COMPLETE;
         the list is not newer than the run end and not dated in the future (a run that ended DONE EXCEPT files nothing unless $AcceptDoneExcept is set);
      3. the list is under $MaxListAgeHours (36) hours old;
      3b. scripts\run-verify.ps1 (code) wrote verify-result.json after the run's completion time with verdict DONE (not INCOMPLETE, not a dry run);
      4. scripts\autopilot-verify.py proves each Message-ID is in LIVE Supabase and drops anything in held-mail.txt;
      5. scripts\email-facts-run.ps1 (the no-skimming gate) holds back any email whose facts, sender or send date are not logged;
      6. every gate works on an immutable per-run copy of the list in Claude outputs\preflight\runs\<run id>\, may only return names that were on that list,
         and every candidate is hashed into a manifest. The preview writes file-preview-<PreviewId>.json (one per launcher window); filing with the same -PreviewId (or -DirectApproval, CL_Go only) is refused if the
         list, a file or the manifest changed since the preview, or the preview is over 60 minutes old.
    Your double-click (-Go) is the approval (Stephen's Dec 7-8, 2026 decision). No approval file is written, so a stale one can never be reused.
    Shares the lock (engine.lock), the filed-list marker (filed-list-sha.txt) and the filing log with the old CL_Mail.ps1, so the two can never run
    together or file the same list twice. Output: Claude outputs\preflight\mail-run-r.json, mail-engine-r-log.txt and run-state-r.json.
    Exit codes: 0 fine | 1 a stage failed | 2 EMERGENCY (a saved email is missing or the audit does not balance) | 3 finished with warnings.
    -ApproveFiling (with -Go) is the explicit approval to file; without it File is skipped. CL_Mail_R.bat passes it only after you press F.
.PARAMETER Go               do the work (the .bat passes it). Without it: plan only.
.PARAMETER Scheduled        quiet, non-interactive; Sort + Export only; never files mail.
.PARAMETER Stage            run only these stages.   .PARAMETER Skip   leave these stages out.
.PARAMETER Days             Sort looks only at the last N days of the Inbox (0 = whole Inbox).
.PARAMETER InstallSchedule  with -Go: register the CANDIDATE hourly task 'SelassieFest Mail Engine R' (pointing at this file). It does NOT touch the two old tasks.
.PARAMETER CutoverSchedule  with -Go: only after the candidate has run by itself and its scheduled report shows Sort and Export worked, disable the two old tasks
                            (their definitions are saved first, each change is verified, and a failure puts everything back). -RollbackSchedule with -Go undoes it.
#>
[CmdletBinding()]
param(
    [switch]$Go,
    [switch]$ApproveFiling,
    [string]$PreviewId = '',
    [switch]$DirectApproval,
    [switch]$Scheduled,
    [ValidateSet('Sort', 'Export', 'Gmail', 'Triage', 'Clear', 'Integrity', 'File', 'MarkRead', 'Ledger', 'Drafts')][string[]]$Stage,
    [string[]]$Skip = @(),
    [int]$Days = 0,
    [switch]$InstallSchedule,
    [switch]$CutoverSchedule,
    [switch]$RollbackSchedule,
    [switch]$SelfTest,
    [switch]$AcknowledgeConflicts,
    [int]$LockWaitSeconds = 300
)

$ErrorActionPreference = 'Stop'
$env:AI_AGENT = 'claude-code'      # the Supabase CLI prints JSON, not a drawn table

# Switch rules (Dec 9, 2026): preview and self-test can never be escalated, and filing needs its own explicit switch.
if ($SelfTest -and ($Go -or $ApproveFiling -or $InstallSchedule -or $Scheduled -or $Stage)) { Write-Host 'Self-test takes no other switches. Nothing was done.' -ForegroundColor Red; exit 1 }
if ($ApproveFiling -and -not $Go) { Write-Host '-ApproveFiling is only valid together with -Go. Nothing was done.' -ForegroundColor Red; exit 1 }
if ($PreviewId -and $PreviewId -notmatch '^[A-Za-z0-9-]{8,64}$') { Write-Host '-PreviewId must be 8 to 64 letters, digits or dashes. Nothing was done.' -ForegroundColor Red; exit 1 }
if ($PreviewId -and $Go -and -not $ApproveFiling) { Write-Host '-PreviewId is only valid for a preview, or together with -Go -ApproveFiling. Nothing was done.' -ForegroundColor Red; exit 1 }
if ($DirectApproval -and (-not $ApproveFiling -or $PreviewId)) { Write-Host '-DirectApproval is only valid with -Go -ApproveFiling and without -PreviewId (it is the CL_Go.bat double-click route). Nothing was done.' -ForegroundColor Red; exit 1 }
if ($ApproveFiling -and -not $PreviewId -and -not $DirectApproval) { Write-Host '-ApproveFiling needs either -PreviewId (CL_Mail_R.bat: the preview you pressed F on) or -DirectApproval (CL_Go.bat). Nothing was done.' -ForegroundColor Red; exit 1 }
if (($CutoverSchedule -or $RollbackSchedule) -and (-not $Go -or $InstallSchedule -or $Scheduled -or $ApproveFiling -or $Stage -or ($CutoverSchedule -and $RollbackSchedule))) { Write-Host '-CutoverSchedule and -RollbackSchedule need -Go and nothing else (and never both). Nothing was done.' -ForegroundColor Red; exit 1 }
if ($ApproveFiling -and $Scheduled) { Write-Host 'Scheduled runs never file mail, so -ApproveFiling is refused. Nothing was done.' -ForegroundColor Red; exit 1 }
if ($Scheduled -and -not $Go) { Write-Host 'A scheduled run must be started with -Go. Nothing was done.' -ForegroundColor Red; exit 1 }
if ($AcknowledgeConflicts -and ($ApproveFiling -or $PreviewId -or $DirectApproval -or $Scheduled -or $Stage -or $Skip.Count -or $InstallSchedule -or $CutoverSchedule -or $RollbackSchedule -or $SelfTest)) { Write-Host '-AcknowledgeConflicts takes only -Go (or nothing, to list). Nothing was done.' -ForegroundColor Red; exit 1 }

# ---------------------------------------------------------------- configuration (the only place paths and names live)
$Repo      = $PSScriptRoot
$Store     = Join-Path $Repo 'mail-store'
$Incoming  = Join-Path $Store 'incoming'
$Archive   = Join-Path $Store 'archive'
$Pre       = Join-Path $Repo 'Claude outputs\preflight'
$Scripts   = Join-Path $Repo 'scripts'
$Mailbox   = 'stephen@selassiefest.com'
$FolderName = 'Partnered'
$Local     = [Environment]::GetFolderPath('LocalApplicationData')
$SortState = Join-Path $Local 'SelassieFest\PartnerMailSort'      # your exclude / extra domain lists live here
$EngState  = Join-Path $Local 'SelassieFest\MailEngine'
$PartnerFile = Join-Path $Repo 'Claude outputs\partner-sort\partner-senders.json'
$Compiler  = Join-Path $Repo 'Claude outputs\partner-sort\compile-partners.py'
$LogFile   = Join-Path $Pre 'mail-engine-r-log.txt'
$ResultFile = Join-Path $Pre $(if ($Scheduled) { 'mail-run-r-scheduled.json' } elseif (-not $Go) { if ($Stage) { 'mail-run-r-preview-partial.json' } else { 'mail-run-r-preview.json' } } elseif ($Stage) { 'mail-run-r-partial.json' } else { 'mail-run-r.json' })      # a preview never overwrites the report of a real run
$StateFile = Join-Path $Pre $(if ($Scheduled) { 'run-state-r-scheduled.json' } elseif ($Go) { 'run-state-r.json' } else { 'run-state-r-preview.json' })
$AcceptDoneExcept = $false      # Stephen's decision (Dec 9, 2026): stays $false = a run that ended "DONE EXCEPT ..." files nothing. An unreadable account that touches no listed email is written as plain DONE by the autopilot (CL_Autopilot.md 5b).
$MaxListAgeHours = 36           # Stephen's decision (Dec 9, 2026): how old the run's completion and the filing list may be (was 24)
$TaskName  = 'SelassieFest Mail Engine R'      # a name of its own: the older CL_Mail.ps1 registers 'SelassieFest Mail Engine', and the two must never overwrite each other
$OldTasks = @('SelassieFest Partner Mail Sort', 'SelassieFest Partnered Mail Export')
$PwshExe   = @((Join-Path $env:ProgramFiles 'PowerShell\7\pwsh.exe'), (Join-Path $env:LOCALAPPDATA 'Microsoft\WindowsApps\pwsh.exe'), (Join-Path $PSHOME 'pwsh.exe')) | Where-Object { Test-Path -LiteralPath $_ } | Select-Object -First 1      # the hourly task needs a path that survives updates: the MSI path, else the Store alias. A Store build's $PSHOME is versioned and broke the task after Dec 9, 2026.
$SignInMarker = Join-Path $Pre 'needs-signin.txt'; $FailFile = Join-Path $Pre 'scheduled-failures.json'
$SentItemsSince = [datetime]::new(2026, 12, 9, 0, 0, 0, [DateTimeKind]::Utc)      # Stephen, Dec 9, 2026: mail he SENDS to a partner is saved too, from this date on (older sent mail is not swept into the store)
$StrayFile = Join-Path $EngState 'stray-reported.txt'; $LegacyKeyFile = Join-Path $EngState 'legacy-matched-keys.txt'
$WinPs     = Join-Path $env:SystemRoot 'System32\WindowsPowerShell\v1.0\powershell.exe'
$OlScript  = Join-Path $Scripts 'outlook-ledger.ps1'
$LedgerFile = Join-Path $Pre 'outlook-ledger.json'
$DecFile   = Join-Path $Pre 'outlook-decisions.json'
$GraphHeaders = @{ Prefer = 'IdType="ImmutableId"' }
$RunId     = '{0:yyyyMMdd-HHmmss}-{1}' -f (Get-Date), [guid]::NewGuid().ToString('N').Substring(0, 6)

foreach ($d in @($Pre, $EngState, $SortState)) { [void][IO.Directory]::CreateDirectory($d) }

function Write-Log([string]$Message, [string]$Color = 'Gray') {
    $line = '{0:yyyy-MM-dd HH:mm:ss}  {1}' -f (Get-Date), $Message
    try { Add-Content -LiteralPath $LogFile -Value $line -Encoding utf8 } catch { }
    if (-not $Scheduled) { Write-Host $line -ForegroundColor $Color }
}
function New-Result([string]$Status, [string]$Detail) { [pscustomobject]@{ Status = $Status; Detail = $Detail } }
function Get-Short([string]$s, [int]$n = 300) { $t = ($s -replace '\s+', ' ').Trim(); if ($t.Length -gt $n) { $t.Substring(0, $n) + '...' } else { $t } }
function Test-Needs([string[]]$Paths) {
    $missing = @($Paths | Where-Object { -not (Test-Path -LiteralPath $_) })
    if ($missing.Count) { throw ('Missing file(s): ' + ($missing -join '; ')) }
}
function ConvertTo-UtcDto($Value) {      # PowerShell 7 turns an ISO string read from JSON into a LOCAL DateTime: convert it back to the real UTC instant
    if ($Value -is [datetime]) { return [datetimeoffset]($Value.ToUniversalTime()) }
    $o = [datetimeoffset]::MinValue
    if ([datetimeoffset]::TryParse([string]$Value, [Globalization.CultureInfo]::InvariantCulture, [Globalization.DateTimeStyles]::AssumeUniversal, [ref]$o)) { return $o }
    $null
}
function Save-Json([string]$Path, $Object) {
    $tmp = "$Path.tmp"
    [IO.File]::WriteAllText($tmp, ($Object | ConvertTo-Json -Depth 6), (New-Object Text.UTF8Encoding($false)))
    [IO.File]::Move($tmp, $Path, $true)
}

# ---------------------------------------------------------------- child processes (python, Windows PowerShell 5.1)
function Get-Python {
    $p = Join-Path $env:LOCALAPPDATA 'Python\bin\python.exe'
    if (Test-Path -LiteralPath $p) { return $p }
    $c = Get-Command python -ErrorAction SilentlyContinue
    if ($c) { return $c.Source }
    throw 'Python was not found.'
}
function Invoke-Py([string[]]$PyArgs) {
    $lines = @(& (Get-Python) -X utf8 -I @PyArgs 2>&1)      # -X utf8 because python -I ignores PYTHONUTF8
    $code = $LASTEXITCODE
    $out = @($lines | Where-Object { $_ -isnot [Management.Automation.ErrorRecord] } | ForEach-Object { "$_" })
    $err = @($lines | Where-Object { $_ -is [Management.Automation.ErrorRecord] } | ForEach-Object { "$_" })
    [pscustomobject]@{ Code = $code; Out = ($out -join "`n"); Err = ($err -join "`n") }
}
function Quote-Arg([string]$a) { if ($a -match '[\s"]') { '"' + ($a -replace '"', '\"') + '"' } else { $a } }
function Invoke-Child([string]$Exe, [string[]]$ArgList, [int]$TimeoutSec) {
    $psi = New-Object Diagnostics.ProcessStartInfo
    $psi.FileName = $Exe; $psi.Arguments = (($ArgList | ForEach-Object { Quote-Arg $_ }) -join ' ')
    $psi.UseShellExecute = $false; $psi.RedirectStandardOutput = $true; $psi.RedirectStandardError = $true; $psi.CreateNoWindow = $true
    $psi.StandardOutputEncoding = [Text.Encoding]::UTF8; $psi.StandardErrorEncoding = [Text.Encoding]::UTF8
    $p = [Diagnostics.Process]::Start($psi)
    $so = $p.StandardOutput.ReadToEndAsync(); $se = $p.StandardError.ReadToEndAsync()
    if (-not $p.WaitForExit($TimeoutSec * 1000)) {
        & taskkill.exe /PID $p.Id /T /F 2>&1 | Out-Null
        return [pscustomobject]@{ Code = -1; Out = "TIMED OUT after $TimeoutSec s"; TimedOut = $true }
    }
    $p.WaitForExit()
    [pscustomobject]@{ Code = $p.ExitCode; Out = (($so.Result + "`n" + $se.Result).Trim()); TimedOut = $false }
}
function Invoke-Protect([string]$Mode, [switch]$StoreOnly) {      # Mode: -Apply or -Unlock. Needs Windows PowerShell 5.1 (the ACL calls do not exist in 7).
    # No -Roots = bob-protect's default = the vault AND the store (Integrity uses this). -StoreOnly is for filing, which must never touch the vault.
    $a = @('-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', (Join-Path $Scripts 'bob-protect.ps1'), $Mode, '-Quiet')
    if ($StoreOnly) { $a += @('-Roots', $Store) }
    Invoke-Child $WinPs $a 300
}

# ---------------------------------------------------------------- one-time: install the candidate hourly task
function Save-TaskBackup([string]$Name) {      # the full definition (XML) of a task, kept so it can be rebuilt exactly
    $svc = New-Object -ComObject 'Schedule.Service'; $svc.Connect()
    $t = $svc.GetFolder('\').GetTask($Name)
    $dir = Join-Path $Pre 'task-backup'; [void][IO.Directory]::CreateDirectory($dir)
    $f = Join-Path $dir ('{0}-{1:yyyyMMdd-HHmmss}.xml' -f ($Name -replace '[^A-Za-z0-9]+', '_'), (Get-Date))
    [IO.File]::WriteAllText($f, [string]$t.Xml, (New-Object Text.UTF8Encoding($false)))
    Write-Host "Saved the definition of '$Name' to $f"
}
if ($InstallSchedule) {
    try {
        if (-not $Go) { Write-Host "PLAN: would register the candidate '$TaskName' (hourly, Sort + Export, pointing at CL_Mail_R.ps1). The old tasks ($($OldTasks -join ', ')) are NOT touched; that is a separate step after the candidate has run. Run again with Go." -ForegroundColor Yellow; exit 0 }
        foreach ($n in $OldTasks) { try { Save-TaskBackup $n } catch { Write-Host "Could not save the definition of '$n' (it may not exist): $($_.Exception.Message)" -ForegroundColor Yellow } }
        $service = New-Object -ComObject 'Schedule.Service'; $service.Connect(); $root = $service.GetFolder('\')
        $def = $service.NewTask(0)
        $def.RegistrationInfo.Description = 'SelassieFest mail engine (CL_Mail_R): sort partner mail into Partnered and save new .eml files every hour. Filing only happens when Stephen starts a session.'
        $def.Settings.StartWhenAvailable = $true; $def.Settings.DisallowStartIfOnBatteries = $false; $def.Settings.StopIfGoingOnBatteries = $false
        $def.Settings.MultipleInstances = 2; $def.Settings.ExecutionTimeLimit = 'PT1H'
        $user = [Security.Principal.WindowsIdentity]::GetCurrent().Name
        $def.Principal.UserId = $user; $def.Principal.LogonType = 3; $def.Principal.RunLevel = 0
        $trigger = $def.Triggers.Create(2); $trigger.DaysInterval = 1
        $trigger.StartBoundary = (Get-Date).Date.ToString('yyyy-MM-ddTHH:mm:ss', [Globalization.CultureInfo]::InvariantCulture)
        $trigger.Repetition.Interval = 'PT1H'; $trigger.Repetition.Duration = 'P1D'
        $action = $def.Actions.Create(0)
        $action.Path = $PwshExe
        $action.Arguments = '-NoLogo -NoProfile -NonInteractive -WindowStyle Hidden -ExecutionPolicy Bypass -File "{0}" -Go -Scheduled' -f $PSCommandPath
        $action.WorkingDirectory = $PSScriptRoot
        $reg = $root.RegisterTaskDefinition($TaskName, $def, 6, $user, $null, 3, $null)
        Write-Host "Registered the candidate '$($reg.Name)'. Next run: $($reg.NextRunTime). The two old tasks are still running and were not changed." -ForegroundColor Green
        Write-Host 'Next: let the candidate run by itself once (wait for its next hour), then press K in CL_Mail_R.bat to switch over.' -ForegroundColor Green
        exit 0
    } catch { Write-Host ('Install failed: ' + $_.Exception.GetBaseException().Message) -ForegroundColor Red; exit 1 }
}

# ---------------------------------------------------------------- cutover and rollback of the hourly tasks (every change is verified; a failure restores the previous state)
if ($CutoverSchedule -or $RollbackSchedule) {
    $orig = [ordered]@{}      # the enabled state of every task this run may touch, captured BEFORE any change; a failure puts all of them back
    try {
        $service = New-Object -ComObject 'Schedule.Service'; $service.Connect(); $root = $service.GetFolder('\')
        $cand = $root.GetTask($TaskName)      # throws when the candidate has not been installed
        foreach ($tn in (@($OldTasks) + @($TaskName))) { try { $orig[$tn] = [bool]$root.GetTask($tn).Enabled } catch { } }
        if ($CutoverSchedule) {
            $actionOk = $false
            foreach ($a in $cand.Definition.Actions) { if (($a.Path -ieq $PwshExe) -and ($a.Arguments -like "*$PSCommandPath*") -and ($a.Arguments -like '*-Go -Scheduled*')) { $actionOk = $true } }
            if (-not $actionOk) { throw "The candidate task's action does not run this script with -Go -Scheduled. Press I again. Nothing was changed." }
            if (-not $cand.Enabled) { throw 'The candidate task is disabled. Nothing was changed.' }
            if ($cand.LastRunTime -lt (Get-Date).AddHours(-3)) { throw "The candidate has not run in the last 3 hours (last run: $($cand.LastRunTime)). Let it run once by itself, then press K again. Nothing was changed." }
            if ($cand.LastTaskResult -notin @(0, 3)) { throw "The candidate's last result was $($cand.LastTaskResult), not 0 (fine) or 3 (finished with warnings). Nothing was changed." }
            $repFile = Join-Path $Pre 'mail-run-r-scheduled.json'
            if (-not (Test-Path -LiteralPath $repFile)) { throw 'There is no scheduled report (mail-run-r-scheduled.json): the candidate has not completed a run. Nothing was changed.' }
            $rep = Get-Content -Raw -LiteralPath $repFile -Encoding utf8 | ConvertFrom-Json
            $began = if ($rep.startedAt -is [datetime]) { $rep.startedAt } else { [datetime]::Parse([string]$rep.startedAt) }
            $stOk = @($rep.stages | Where-Object { $_.name -in @('Sort', 'Export') -and $_.status -in @('ok', 'warn') }).Count -eq 2
            # the report must be THIS task run's: it began within two minutes of the moment Task Scheduler started the task (a busy skip, an older run or a hand-started -Scheduled run begins at another time)
            $sameRun = ([math]::Abs(($began - $cand.LastRunTime).TotalSeconds) -le 120)
            if (-not ($rep.scheduled -and $rep.mode -eq 'go' -and $rep.ok -and -not $rep.emergency -and $stOk -and $sameRun)) { throw "The scheduled report is not a good run of both Sort and Export that began when Task Scheduler last started the task (task started $($cand.LastRunTime), report began $began). Nothing was changed." }
            foreach ($n in $OldTasks) { [void]$root.GetTask($n) }      # both old tasks must exist before anything is disabled
            foreach ($n in $OldTasks) { Save-TaskBackup $n }
            foreach ($n in $OldTasks) {
                $t = $root.GetTask($n)
                if ($t.Enabled) { $t.Enabled = $false }
                if ($root.GetTask($n).Enabled) { throw "The old task '$n' is still enabled after disabling it." }
                Write-Host "Disabled old task '$n' (verified)." -ForegroundColor Green
            }
            Write-Host "Cutover done. '$TaskName' now does the hourly work. To undo: press B in CL_Mail_R.bat. Definitions of the old tasks are saved in $(Join-Path $Pre 'task-backup')." -ForegroundColor Green
        } else {
            foreach ($n in $OldTasks) {      # the old scripts must still exist, or re-enabling their tasks would fail silently every hour
                $t = $root.GetTask($n)
                foreach ($a in $t.Definition.Actions) { $m = [regex]::Match([string]$a.Arguments, '-File\s+"([^"]+)"'); if (-not $m.Success -or -not (Test-Path -LiteralPath $m.Groups[1].Value)) { throw "The old task '$n' points at a script that no longer exists ($($m.Groups[1].Value)). Nothing was changed." } }
            }
            foreach ($n in $OldTasks) {
                $t = $root.GetTask($n)
                if (-not $t.Enabled) { $t.Enabled = $true }
                if (-not $root.GetTask($n).Enabled) { throw "The old task '$n' is still disabled after enabling it." }
                Write-Host "Re-enabled old task '$n' (verified)." -ForegroundColor Green
            }
            $cand.Enabled = $false
            if ($root.GetTask($TaskName).Enabled) { throw "The candidate '$TaskName' is still enabled after disabling it." }
            Write-Host "Rollback done: the old hourly tasks run again and '$TaskName' is disabled." -ForegroundColor Green
        }
        exit 0
    } catch {
        $msg = $_.Exception.GetBaseException().Message
        foreach ($n in @($orig.Keys)) {      # put EVERY captured task (both old tasks and the candidate) back to its original state, whichever step threw
            try { $t = $root.GetTask($n); if ([bool]$t.Enabled -ne $orig[$n]) { $t.Enabled = $orig[$n] }; if ([bool]$root.GetTask($n).Enabled -ne $orig[$n]) { $msg += " | '$n' IS NOT BACK TO ITS ORIGINAL STATE: check Task Scheduler by hand" } }
            catch { $msg += " | COULD NOT RESTORE '$n': check Task Scheduler by hand" }
        }
        Write-Host ('Schedule change failed: ' + $msg) -ForegroundColor Red; exit 1
    }
}

# ---------------------------------------------------------------- stage selection and the one-run-at-a-time lock
$all = @('Sort', 'Export', 'Gmail', 'Triage', 'Clear', 'Integrity', 'File', 'MarkRead', 'Ledger', 'Drafts')
$want = if ($Stage) { @($Stage) } elseif ($Scheduled) { @('Sort', 'Export', 'Gmail', 'Triage', 'Clear') } else { $all }
$Skip = @($Skip | ForEach-Object { "$_" -split ',' } | ForEach-Object { $_.Trim() } | Where-Object { $_ })     # pwsh -File may deliver 'A,B' as one string
$badSkip = @($Skip | Where-Object { $_ -notin $all })
if ($badSkip.Count) { Write-Host ("-Skip names a stage that does not exist: {0}. Valid stages: {1}. Nothing was done." -f ($badSkip -join ', '), ($all -join ', ')) -ForegroundColor Red; exit 1 }
$want = @($want | Where-Object { $_ -notin $Skip })
if ($Scheduled) { $want = @($want | Where-Object { $_ -in @('Sort', 'Export', 'Gmail', 'Triage', 'Clear') }) }
if ($want.Count -eq 0) { Write-Host 'The -Stage / -Skip / -Scheduled combination leaves no stage to run. Nothing was done.' -ForegroundColor Red; exit 1 }

function Get-Lock([string]$Path, [datetime]$Deadline) {
    [void][IO.Directory]::CreateDirectory((Split-Path $Path -Parent))
    while ($true) {
        try { return [IO.File]::Open($Path, 'OpenOrCreate', 'ReadWrite', 'None') }
        catch [IO.IOException], [UnauthorizedAccessException] { if ((Get-Date) -ge $Deadline) { return $null }; Start-Sleep -Seconds 5 }      # a lock file another process holds can also surface as "access denied": treated as busy, never as a crash without a report
    }
}
# engine.lock is shared with CL_Mail.ps1. sort.lock and export.lock are the OLD sorter's and exporter's locks: holding them too means the old
# hourly tasks (until they are disabled by the install) can never save the same mail at the same moment as this engine.
$lockPaths = @((Join-Path $EngState 'engine.lock'))
if ($Go -and ($want -contains 'Sort' -or $want -contains 'Export')) {
    $lockPaths += (Join-Path $Local 'SelassieFest\PartnerMailSort\sort.lock')
    $lockPaths += (Join-Path $Local 'SelassieFest\PartneredMailExport\export.lock')
}
$locks = [Collections.Generic.List[object]]::new()
$deadline = (Get-Date).AddSeconds($(if ($Scheduled) { 0 } else { $LockWaitSeconds }))
foreach ($lp in $lockPaths) {
    $h = Get-Lock $lp $deadline
    if (-not $h) {
        foreach ($x in $locks) { $x.Dispose() }
        Write-Log "Another mail run is still going (the hourly task or another window; lock $(Split-Path $lp -Leaf)). Nothing was done this time." 'Yellow'
        Save-Json (Join-Path $Pre 'mail-run-r-busy.json') ([ordered]@{ runId = $RunId; finishedAt = (Get-Date -Format 's'); mode = 'busy'; ok = $false; emergency = $false; stages = @(@{ name = 'Lock'; status = 'skipped'; detail = "another mail run holds $(Split-Path $lp -Leaf)" }) })
        exit $(if ($Scheduled) { 0 } else { 1 })
    }
    $locks.Add($h)
}
$lock = $locks[0]

$results = [Collections.Generic.List[object]]::new()
$script:Emergency = $false
$script:IntegrityOk = $null      # $null = the Integrity stage was not selected in this run; $false = started and not (yet) proven good; $true = verified
$script:Recovery = $null         # result of the start-of-run recovery (protection and filing journal), set before any stage runs
$script:GraphReady = $false; $script:GraphError = $null
$script:PartneredContext = $null
$started = Get-Date

# ---------------------------------------------------------------- Microsoft Graph (Outlook on the web), read/write only what each stage needs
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
    $t = [uri]$Uri      # paging links come from the server: accept only Microsoft Graph v1.0 over https
    if ($t.Scheme -ne 'https' -or $t.Host -ne 'graph.microsoft.com' -or -not $t.IsDefaultPort -or $t.UserInfo -or -not $t.AbsolutePath.StartsWith('/v1.0/')) { throw 'Unexpected Graph paging URL.' }
    Invoke-Graph -Uri $t.AbsoluteUri -Headers $GraphHeaders
}
function Initialize-Graph {
    if ($script:GraphReady) { return }
    if ($script:GraphError) { throw $script:GraphError }
    try {
        if (-not (Get-Module -ListAvailable -Name Microsoft.Graph.Authentication)) {
            if ($Scheduled -or -not $Go) { throw 'Microsoft.Graph.Authentication is missing. Double-click CL_Mail_R.bat and press G once to install it (previews and scheduled runs never install modules).' }
            Write-Log 'Installing Microsoft.Graph.Authentication from the PowerShell Gallery.'
            Install-Module -Name Microsoft.Graph.Authentication -Repository PSGallery -Scope CurrentUser -Force
        }
        Import-Module Microsoft.Graph.Authentication
        $conn = @{ Scopes = $(if ($Go -and ($want -contains 'Sort')) { @('User.Read', 'Mail.ReadWrite') } else { @('User.Read', 'Mail.Read') });      # only Sort moves mail; Export reads, so it asks for read access only
 ContextScope = 'CurrentUser'; NoWelcome = $true }
        if ((Get-Command Connect-MgGraph).Parameters.ContainsKey('LoginHint')) { $conn.LoginHint = $Mailbox }
        if (-not $Scheduled) { Write-Log "If Microsoft asks you to sign in, use $Mailbox." }
        if ($Scheduled) {      # nobody is watching: prove in a child process, with a 90 second limit, that the sign-in is valid without a prompt, so a sign-in window can never hold the locks for an hour
            $scopeList = ($conn.Scopes | ForEach-Object { "'$_'" }) -join ','
            $probe = Invoke-Child $PwshExe @('-NoLogo', '-NoProfile', '-NonInteractive', '-Command', "Import-Module Microsoft.Graph.Authentication; Connect-MgGraph -Scopes $scopeList -ContextScope CurrentUser -NoWelcome | Out-Null; exit 0") 90
            if ($probe.TimedOut -or $probe.Code -ne 0) {
                [IO.File]::WriteAllText($SignInMarker, "Microsoft sign-in needed as $Mailbox since $(Get-Date -Format 's'). The hourly mail run cannot sign in by itself. Double-click CL_Mail_R.bat, press G once and sign in.`r`n", (New-Object Text.UTF8Encoding($false)))
                throw 'the Microsoft sign-in is not valid and cannot be renewed without you (the sign-in prompt was stopped after 90 seconds)'
            }
        }
        Connect-MgGraph @conn | Out-Null
        $me = Invoke-Graph -Uri 'https://graph.microsoft.com/v1.0/me?$select=mail,userPrincipalName'
        if ($me.mail -ine $Mailbox -and $me.userPrincipalName -ine $Mailbox) { throw "Microsoft connected as $($me.userPrincipalName), not $Mailbox. Nothing was read." }
        $script:GraphReady = $true
        if (Test-Path -LiteralPath $SignInMarker) { Remove-Item -LiteralPath $SignInMarker -Force -ErrorAction SilentlyContinue }      # the sign-in works again
    } catch {
        $script:GraphError = 'Microsoft sign-in problem: ' + $_.Exception.GetBaseException().Message + " (double-click CL_Mail_R.bat and sign in as $Mailbox)"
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

# ---------------------------------------------------------------- saved-mail naming (identical to the old engine, so nothing is ever saved twice)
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
function Get-KnownKeys {      # keys of every mail already in incoming OR archive
    $set = [Collections.Generic.HashSet[string]]::new([StringComparer]::OrdinalIgnoreCase)
    foreach ($r in @($Incoming, $Archive)) {
        if (-not (Test-Path -LiteralPath $r)) { continue }
        foreach ($f in (Get-ChildItem -LiteralPath $r -File -Filter '*.eml' -Recurse)) {
            if ($f.Length -gt 0 -and $f.Name -match '\[([a-f0-9]{16})\]\.eml$') { [void]$set.Add($Matches[1]) }
        }
    }
    , $set
}

# ---------------------------------------------------------------- who counts as a partner
$genericDomains = [Collections.Generic.HashSet[string]]::new([string[]]@(
    'gmail.com', 'googlemail.com', 'yahoo.com', 'ymail.com', 'outlook.com', 'hotmail.com', 'live.com', 'msn.com', 'aol.com',
    'icloud.com', 'me.com', 'mac.com', 'comcast.net', 'sbcglobal.net', 'att.net', 'bellsouth.net', 'verizon.net', 'protonmail.com',
    'proton.me', 'gmx.com', 'mail.com', 'zoho.com', 'selassiefest.com', 'facebook.com', 'instagram.com', 'linkedin.com', 'google.com',
    'wixsite.com', 'wix.com', 'squarespace.com', 'wordpress.com', 'weebly.com', 'godaddysites.com', 'linktr.ee', 'eventbrite.com',
    'youtube.com', 'tiktok.com', 'twitter.com', 'x.com', 'github.io', 'microsoft.com', 'office.com', 'sharepoint.com',
    'apple.com', 'aa.com', 'united.com', 'delta.com', 'southwest.com', 'uber.com', 'lyft.com', 'hilton.com', 'marriott.com', 'hyatt.com',
    'ihg.com', 'mcdonalds.com', 'mlb.com', 'whitesox.mlb.com', 'dell.com', 'samsung.com', 'lg.com', 'amazon.com', 'aboutamazon.com',
    'local.jewelosco.com', 'locations.tacobell.com', 'locations.53.com', 'globalgiving.org', 'idealist.org', 'joindeed.com', 'yamaha.com', 'comed.com'
), [StringComparer]::OrdinalIgnoreCase)
$extraDomains = @()
foreach ($pair in @(@('exclude-partner-domains.txt', 'x'), @('extra-partner-domains.txt', 'e'))) {
    $f = Join-Path $SortState $pair[0]
    if (-not (Test-Path -LiteralPath $f)) { continue }
    $lines = @(Get-Content -LiteralPath $f | ForEach-Object { $_.Trim().ToLowerInvariant() } | Where-Object { $_ -and -not $_.StartsWith('#') })
    if ($pair[1] -eq 'x') { foreach ($l in $lines) { [void]$genericDomains.Add($l) } } else { $extraDomains = $lines }
}
function Update-PartnerList {
    if (-not $Go) { return 'SAVED LIST (a preview or self-test never refreshes the partner list)' }
    try {
        Test-Needs @($Compiler)
        Write-Log 'Rebuilding the partner list from the live database...'
        $r = Invoke-Py @($Compiler)
        if ($r.Code -ne 0) { throw (Get-Short ($r.Out + ' ' + $r.Err) 200) }
        'refreshed from live database'
    } catch {
        Write-Log "WARNING: could not refresh the partner list; using the saved one. $($_.Exception.Message)" 'Yellow'
        'SAVED LIST (database refresh failed)'
    }
}
function Get-PartnerSenders {
    if (-not (Test-Path -LiteralPath $PartnerFile -PathType Leaf)) { throw "Partner list not found: $PartnerFile" }
    $saved = Get-Content -LiteralPath $PartnerFile -Raw | ConvertFrom-Json
    $domains = [Collections.Generic.HashSet[string]]::new([string[]]@($saved.domains), [StringComparer]::OrdinalIgnoreCase)
    foreach ($x in $extraDomains) { if ($x) { [void]$domains.Add($x) } }
    foreach ($x in $genericDomains) { [void]$domains.Remove($x) }
    $svAt = [datetime]::MinValue; $ageHours = -1.0      # -1 = the saved time cannot be read
    if ([datetime]::TryParse([string]$saved.savedAt, [Globalization.CultureInfo]::InvariantCulture, [Globalization.DateTimeStyles]::None, [ref]$svAt)) { $ageHours = ((Get-Date) - $svAt).TotalHours }
    @{
        AgeHours = $ageHours
        Emails   = [Collections.Generic.HashSet[string]]::new([string[]]@($saved.emails), [StringComparer]::OrdinalIgnoreCase)
        Domains  = $domains
        Aliases  = [Collections.Generic.HashSet[string]]::new([string[]]@($saved.aliases), [StringComparer]::OrdinalIgnoreCase)
        Platform = @($saved.platformSenders | ForEach-Object { "$_".ToLowerInvariant() })
        Saved    = [string]$saved.savedAt
    }
}
function Test-PartnerSender($Partners, [string]$Address) {
    if (-not $Address -or $Address -notmatch '@') { return $null }
    $a = $Address.Trim().ToLowerInvariant()
    if ($Partners.Emails.Contains($a)) { return 'partner address' }
    $domain = $a.Split('@')[-1]
    if ($genericDomains.Contains($domain)) { return $null }
    foreach ($d in $Partners.Domains) { if ($domain -eq $d -or $domain.EndsWith(".$d")) { return "partner domain $d" } }
    $null
}
function Test-OwnAddress([string]$Address) { $a = $Address.Trim().ToLowerInvariant(); $a.EndsWith('@selassiefest.com') -or $a -eq 'selassiefest@gmail.com' }
function Test-PartnerMessage($Partners, $Message) {
    $from = [string]$Message.from.emailAddress.address
    $why = Test-PartnerSender $Partners $from
    if ($why) { return $why }
    if ($script:PartneredContext -and $Message.conversationId -and $script:PartneredContext.Contains([string]$Message.conversationId)) { return 'reply in a Partnered conversation' }
    if ($from -and (Test-OwnAddress $from)) {      # our own outgoing mail counts when it was sent to a partner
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
    if ($isPlatform) {      # platform mail (a form tool, a payment service) counts only when it names a partner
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
function Get-InboxMessages {      # despite the name: any of the three well-known folders; -Since limits the scan to mail on or after a date (used for Sent Items)
    param([ValidateSet('inbox', 'junkemail', 'sentitems')][string]$Folder = 'inbox', [datetime]$Since = [datetime]::MinValue)
    $filter = ''
    if ($Since -gt [datetime]::MinValue) { $filter = '&$filter=receivedDateTime ge ' + $Since.ToUniversalTime().ToString('yyyy-MM-ddTHH:mm:ssZ') }
    elseif ($Days -gt 0) { $filter = '&$filter=receivedDateTime ge ' + (Get-Date).AddDays(-$Days).ToUniversalTime().ToString('yyyy-MM-ddTHH:mm:ssZ') }
    $uri = ('https://graph.microsoft.com/v1.0/me/mailFolders/{0}/messages?$select=' -f $Folder) + 'id,subject,from,toRecipients,ccRecipients,bodyPreview,receivedDateTime,conversationId&$orderby=receivedDateTime desc&$top=100' + $filter
    while ($uri) { $page = Get-GraphPage $uri; foreach ($m in $page.value) { $m }; $uri = $page.'@odata.nextLink' }
}

# ================================================================ STAGE Sort
function Stage-Sort {
    Initialize-Graph
    $listNote = Update-PartnerList
    $partners = Get-PartnerSenders
    if ($partners.AgeHours -gt 168) { throw ('the partner list is {0:N0} days old and could not be refreshed, so new partners are not being sorted. Fix the refresh (is the supabase CLI on PATH for the hourly task?) or double-click CL_Mail_R.bat and press G.' -f ($partners.AgeHours / 24)) }
    $partnered = Get-PartneredFolder -CreateIfMissing:$Go
    $script:PartneredContext = Get-PartneredConversations $partnered
    $matched = [Collections.Generic.List[object]]::new(); $unmatched = [Collections.Generic.List[string]]::new(); $scanned = 0
    $junkMsgs = @(); try { $junkMsgs = @(Get-InboxMessages -Folder 'junkemail') } catch { Write-Log ('Junk folder not scanned this time: ' + $_.Exception.GetBaseException().Message) 'Yellow' }      # partner mail the filter wrongly put in Junk (Stephen, Dec 9, 2026); it is moved to Partnered like Inbox mail
    foreach ($m in @(Get-InboxMessages -Folder 'inbox') + $junkMsgs) {
        $scanned++
        $addr = [string]$m.from.emailAddress.address
        $why = Test-PartnerMessage $partners $m
        if ($why) { $matched.Add([pscustomobject]@{ Id = [string]$m.id; Subject = [string]$m.subject; From = $addr; Why = $why }) }
        else { $unmatched.Add(("{0}`t{1}`t{2}" -f $addr, [string]$m.from.emailAddress.name, [string]$m.subject)) }
    }
    $unmatchedName = if ($Go) { 'not-matched.txt' } else { 'not-matched-preview.txt' }
    Set-Content -LiteralPath (Join-Path $SortState $unmatchedName) -Value ($unmatched | Sort-Object) -Encoding utf8
    $head = "Inbox and Junk $scanned looked at, $($matched.Count) from partners (partner list: $listNote; saved $($partners.Saved))"
    if (-not $Go) {
        foreach ($x in ($matched | Select-Object -First 15)) { Write-Log ('   would move: {0}  [{1}]  {2}' -f $x.From, $x.Why, $x.Subject) }
        return (New-Result 'ok' "PLAN: $head; would move $($matched.Count)")
    }
    $moved = 0; $failed = 0
    foreach ($x in $matched) {
        try {
            Invoke-Graph -Method POST -Uri ('https://graph.microsoft.com/v1.0/me/messages/{0}/move' -f [uri]::EscapeDataString($x.Id)) -Headers $GraphHeaders -Body (@{ destinationId = [string]$partnered.id } | ConvertTo-Json) | Out-Null
            $moved++
        } catch { $failed++; Write-Log ("Could not sort '{0}' from {1}: {2}" -f $x.Subject, $x.From, $_.Exception.GetBaseException().Message) 'Yellow' }
    }
    $d = "$head; moved $moved, failed $failed. Unmatched list: $SortState\$unmatchedName"
    if ($failed) { return (New-Result 'failed' $d) }
    if ($listNote -like 'SAVED*') { return (New-Result 'warn' $d) }
    New-Result 'ok' $d
}

# ================================================================ STAGE Export
function Test-SavedEml([string]$Path) {      # a saved message must be non-empty MIME that carries a Message-ID, or it cannot be proven logged later
    $fs = [IO.File]::OpenRead($Path)
    try {
        $buf = New-Object byte[] ([int][math]::Min(65536, $fs.Length)); [void]$fs.Read($buf, 0, $buf.Length)
    } finally { $fs.Dispose() }
    $head = [Text.Encoding]::Latin1.GetString($buf)
    $head -match '(?im)^message-id:\s*\S'
}
function Get-EmlHead([string]$Path) {
    $fs = [IO.File]::OpenRead($Path)
    try { $buf = New-Object byte[] ([int][math]::Min(65536, $fs.Length)); [void]$fs.Read($buf, 0, $buf.Length) } finally { $fs.Dispose() }
    [Text.Encoding]::Latin1.GetString($buf)
}
function Get-EmlMessageId([string]$Path) { $m = [regex]::Match((Get-EmlHead $Path), '(?im)^message-id:\s*<?([^>\s]+)>?'); if ($m.Success) { $m.Groups[1].Value.ToLowerInvariant() } else { '' } }
function Test-EmlShape([string]$Path) { ([regex]::Matches((Get-EmlHead $Path), '(?im)^(from|date|subject|message-id|mime-version|received):[ \t]*\S')).Count -ge 2 }      # a complete e-mail has several real headers; a cut-off or garbled export does not
function Get-UnkeyedMessageIds {      # older saved mail without a [key] in its name (for example the Shure reply): identified by its Message-ID so it is never saved a second time
    $map = @{}
    foreach ($r in @($Incoming, $Archive)) {
        if (-not (Test-Path -LiteralPath $r)) { continue }
        foreach ($f in (Get-ChildItem -LiteralPath $r -File -Filter '*.eml' -Recurse)) {
            if ($f.Length -gt 0 -and $f.Name -notmatch '\[[a-f0-9]{16}\]\.eml$') { $id = Get-EmlMessageId $f.FullName; if ($id -and -not $map.ContainsKey($id)) { $map[$id] = $f.Name } }
        }
    }
    $map
}
function Stage-Clear {      # Dec 21, 2026 (Stephen): Partnered must not pile up. Logged or automated mail (3+ hours old) moves to the Outlook folder "Partnered - Done" (never deleted); real unlogged mail stays.
    $clr = Join-Path $Scripts 'partnered-clear.ps1'
    if (-not (Test-Path -LiteralPath $clr)) { return (New-Result 'failed' "the clear script is missing: $clr") }
    $r = Invoke-Child $PwshExe @('-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', $clr, '-Move') 600
    $line = (($r.Out -split "`n" | Where-Object { $_ -match 'PARTNERED-CLEAR' }) -join ' | ')
    if ($r.TimedOut -or $r.Code -ne 0 -or -not $line) { return (New-Result 'warn' ('Partnered clear problem: ' + (Get-Short $r.Out 400))) }
    New-Result 'ok' $line
}
function Stage-Triage {      # Dec 21, 2026 (Stephen): every run sorts incoming mail into LOGGED / AUTOMATED / OWN_SENT / REAL and writes the work queue (read-only script, moves nothing)
    $tri = Join-Path $Scripts 'mail-triage.py'
    if (-not (Test-Path -LiteralPath $tri)) { return (New-Result 'failed' "the triage script is missing: $tri") }
    $r = Invoke-Py @($tri)
    $line = (($r.Out -split "`n" | Where-Object { $_ -match '^TRIAGE:|UNREACHABLE' }) -join ' | ')
    if ($r.Code -ne 0) { return (New-Result 'warn' ('Triage problem: ' + (Get-Short ($line + ' ' + $r.Err) 400))) }
    New-Result 'ok' ($line + ' | queue: ' + (Join-Path $Pre 'mail-queue.md'))
}
function Stage-Gmail {      # Dec 21, 2026 (Stephen): CODE downloads new Gmail as .eml into mail-store\incoming (read-only IMAP, BODY.PEEK, marks nothing read); Claude only processes the saved files.
    $settings = Join-Path ([Environment]::GetFolderPath('MyDocuments')) 'gmail-imap-settings.json'
    $reader = Join-Path $Scripts 'gmail-imap-read.py'
    if (-not (Test-Path -LiteralPath $reader)) { return (New-Result 'failed' "the reader script is missing: $reader") }
    if (-not (Test-Path -LiteralPath $settings)) { return (New-Result 'warn' "GMAIL NOT DOWNLOADED: $settings does not exist yet (needs one app password per account, steps in $Pre\GMAIL-STEP-SHEET.md). Gmail mail is not being saved until it does.") }
    $days = if ($Days -gt 0) { $Days } else { 7 }
    $r = Invoke-Py @($reader, '--settings', $settings, '--days', "$days", '--save')
    $tail = (($r.Out -split "`n" | Where-Object { $_ -match 'TOTAL NEW|LOGIN FAILED|REFUSED|cannot open' }) -join ' | ')
    if ($r.Code -ne 0 -or $tail -match 'LOGIN FAILED') { return (New-Result 'warn' ('Gmail download problem: ' + (Get-Short ($tail + ' ' + $r.Err) 400))) }
    New-Result 'ok' ('Gmail downloaded (read-only, nothing marked read): ' + $tail)
}
function Stage-Export {
    Initialize-Graph
    $folder = Get-PartneredFolder -CreateIfMissing:$false
    if (-not $folder) { return (New-Result 'skipped' "No '$FolderName' folder in Outlook yet (Sort creates it when run with Go).") }
    if ($Go) { [void][IO.Directory]::CreateDirectory($Incoming) }
    $known = Get-KnownKeys
    if (Test-Path -LiteralPath $LegacyKeyFile) { foreach ($lk in @(Get-Content -LiteralPath $LegacyKeyFile)) { if ($lk -match '^[a-f0-9]{16}$') { [void]$known.Add($lk) } } }      # messages already matched to an older unkeyed file: not downloaded again every hour
    $legacy = Get-UnkeyedMessageIds
    $suspect = @()      # a saved file whose name carries a key but whose content is not a complete e-mail: never overwritten, always reported
    if (Test-Path -LiteralPath $Incoming) { foreach ($sf in (Get-ChildItem -LiteralPath $Incoming -File -Filter '*.eml' -Recurse)) { if ($sf.Length -gt 0 -and $sf.Name -match '\[[a-f0-9]{16}\]\.eml$' -and -not (Test-EmlShape $sf.FullName)) { $suspect += $sf.Name } } }
    $exported = 0; $already = 0; $failed = 0; $would = 0; $noId = 0; $legacyDup = 0
    $uri = 'https://graph.microsoft.com/v1.0/me/mailFolders/{0}/messages?$select=id,subject,receivedDateTime,isDraft&$top=100' -f [uri]::EscapeDataString([string]$folder.id)
    while ($uri) {
        $page = Get-GraphPage $uri
        foreach ($m in $page.value) {
            $key = $null; $temp = $null
            if ($m.isDraft) { continue }      # an unsent draft is not mail: saving one once made the tracker record a reply that was never sent (Dec 14, 2026)
            try {
                if (-not $m.id) { throw 'Graph returned a message without an ID.' }
                $key = Get-MessageKey ([string]$m.id)
                if ($known.Contains($key)) { $already++; continue }
                if (-not $Go) { $would++; continue }
                $dest = Join-Path $Incoming (Get-ExportFileName $m.subject $m.receivedDateTime $key $Incoming)
                $temp = Join-Path $Incoming ('.partnered-' + [guid]::NewGuid().ToString('N') + '.partial')
                Invoke-Graph -Uri ('https://graph.microsoft.com/v1.0/me/messages/{0}/$value' -f [uri]::EscapeDataString([string]$m.id)) -Headers $GraphHeaders -OutFile $temp | Out-Null
                if (-not (Test-Path -LiteralPath $temp -PathType Leaf) -or (Get-Item -LiteralPath $temp -Force).Length -eq 0) { throw 'Graph returned an empty message export.' }
                if (-not (Test-EmlShape $temp)) { throw 'the exported message does not look like a complete e-mail (headers missing); it was not saved and is retried on the next run' }
                $tid = Get-EmlMessageId $temp
                if ($tid -and $legacy.ContainsKey($tid)) { $legacyDup++; [void]$known.Add($key); Add-Content -LiteralPath $LegacyKeyFile -Value $key -Encoding ascii; Write-Log "   not saved again: [$key] has the same Message-ID as the earlier file '$($legacy[$tid])'" 'Yellow'; continue }
                if (-not (Test-SavedEml $temp)) { $noId++; Write-Log "   saved but no Message-ID header found: [$key] $($m.subject)" 'Yellow' }
                if (Test-Path -LiteralPath $dest -PathType Leaf) { throw "a file already exists at the destination ($(Split-Path $dest -Leaf), $((Get-Item -LiteralPath $dest).Length) bytes): it is never overwritten. Look at it by hand (a zero-byte leftover has to be removed by you), then run again" }
                [IO.File]::Move($temp, $dest)
                [void]$known.Add($key); $exported++
            } catch { $failed++; Write-Log "Could not save message [$key]: $($_.Exception.GetBaseException().Message)" 'Yellow' }
            finally { if ($temp -and (Test-Path -LiteralPath $temp -PathType Leaf)) { Remove-Item -LiteralPath $temp -Force -ErrorAction SilentlyContinue } }
        }
        $uri = $page.'@odata.nextLink'
    }
    # Sent Items (Stephen, Dec 9, 2026): mail he SENT to a partner, or inside a partner conversation, is saved too, from $SentItemsSince on, as proof of what we sent. It is only READ: nothing is moved out of Sent Items.
    $sentSaved = 0; $sentFailed = 0; $sentWould = 0; $sentNote = ''
    try {
        $partnersS = Get-PartnerSenders
        if ($null -eq $script:PartneredContext) { $script:PartneredContext = Get-PartneredConversations $folder }
        foreach ($m in Get-InboxMessages -Folder 'sentitems' -Since $SentItemsSince) {
            if (-not (Test-PartnerMessage $partnersS $m)) { continue }
            $key = $null; $temp = $null
            try {
                if (-not $m.id) { throw 'Graph returned a message without an ID.' }
                $key = Get-MessageKey ([string]$m.id)
                if ($known.Contains($key)) { $already++; continue }
                if (-not $Go) { $sentWould++; continue }
                $dest = Join-Path $Incoming (Get-ExportFileName $m.subject $m.receivedDateTime $key $Incoming)
                $temp = Join-Path $Incoming ('.partnered-' + [guid]::NewGuid().ToString('N') + '.partial')
                Invoke-Graph -Uri ('https://graph.microsoft.com/v1.0/me/messages/{0}/$value' -f [uri]::EscapeDataString([string]$m.id)) -Headers $GraphHeaders -OutFile $temp | Out-Null
                if (-not (Test-Path -LiteralPath $temp -PathType Leaf) -or (Get-Item -LiteralPath $temp -Force).Length -eq 0) { throw 'Graph returned an empty message export.' }
                if (-not (Test-EmlShape $temp)) { throw 'the exported message does not look like a complete e-mail (headers missing); it is retried on the next run' }
                if (Test-Path -LiteralPath $dest -PathType Leaf) { throw "a file already exists at the destination ($(Split-Path $dest -Leaf)): it is never overwritten" }
                [IO.File]::Move($temp, $dest)
                [void]$known.Add($key); $sentSaved++
            } catch { $sentFailed++; Write-Log "Could not save sent message [$key]: $($_.Exception.GetBaseException().Message)" 'Yellow' }
            finally { if ($temp -and (Test-Path -LiteralPath $temp -PathType Leaf)) { Remove-Item -LiteralPath $temp -Force -ErrorAction SilentlyContinue } }
        }
    } catch { $sentNote = ' | Sent Items were not scanned this time: ' + $_.Exception.GetBaseException().Message }
    $exported += $sentSaved; $failed += $sentFailed; $would += $sentWould
    $extra = ''
    if ($sentSaved -or $sentWould) { $extra += " | $(if ($Go) { $sentSaved } else { $sentWould }) of those are mail you SENT to partners (Sent Items, from $($SentItemsSince.ToString('yyyy-MM-dd')) on)" }
    $extra += $sentNote
    if ($suspect.Count) { $extra += " | $($suspect.Count) saved file(s) do not look like complete e-mails (never overwritten; check by hand): " + (($suspect | Select-Object -First 2) -join '; ') }
    if ($legacy.Count) { $extra += " | $($legacy.Count) older file(s) have no [key] in the name and are matched by Message-ID" + $(if ($legacyDup) { " ($legacyDup would have been saved twice)" } else { '' }) }
    $stale = @(); if (Test-Path -LiteralPath $Incoming) { $stale = @(Get-ChildItem -LiteralPath $Incoming -File -Filter '.partnered-*.partial' -Force -ErrorAction SilentlyContinue | Where-Object { $_.LastWriteTime -lt (Get-Date).AddDays(-1) }) }      # temp files left by a killed run: reported, never deleted by the engine
    if ($stale.Count) { $extra += " | $($stale.Count) leftover temp file(s) (.partnered-*.partial) older than a day in incoming from a killed run; look at them by hand: " + (($stale | Select-Object -First 2 | ForEach-Object { $_.Name }) -join '; ') }
    if (-not $Go) { return (New-Result $(if ($suspect.Count -or $stale.Count -or $sentNote) { 'warn' } else { 'ok' }) "PLAN: $would not yet saved, $already already saved$extra") }
    $d = "saved $exported new .eml to $Incoming, $already already saved, $failed failed"
    if ($noId) { $d += ", $noId without a Message-ID header (check them by hand)" }
    if ($Scheduled -and $exported) { $d += " | $exported new file(s) are NOT yet vault-copied or protected: that happens at your next manual run (CL_Mail_R.bat G or S)" }
    $d += $extra
    if ($failed) { return (New-Result 'failed' ($d + ' | unsaved messages stay in Partnered and are retried on the next run')) }
    New-Result $(if ($noId -or $suspect.Count -or $stale.Count -or $sentNote) { 'warn' } else { 'ok' }) $d
}

# ================================================================ STAGE Integrity
function Invoke-Audit {      # bob-reconcile: rc 0 balanced, rc 1 a saved email is MISSING or the table does not balance, rc 2 Supabase unreachable (retried)
    $r = $null
    foreach ($try in 1..4) { $r = Invoke-Py @((Join-Path $Scripts 'bob-reconcile.py'), '--quiet'); if ($r.Code -ne 2) { break }; if ($try -lt 4) { Start-Sleep -Seconds (6 * $try) } }
    $r
}

# ---------------------------------------------------------------- filing journal and recovery (Phase 3, Dec 9, 2026)
# filing-journal.jsonl: one line before each move ("intent") and one after it is verified ("done"). filing-window.json exists only while the store's
# Windows protection is lifted. If a run is killed in between, the NEXT start (Integrity or File, with -Go) finishes the story from what is on disk.
$script:JournalNoted = @{}
function Add-Journal($Entry) {
    $Entry['ts'] = (Get-Date).ToUniversalTime().ToString('o'); $Entry['run'] = $RunId
    $jf = Join-Path $Pre 'filing-journal.jsonl'
    $prefix = ''
    if ((Test-Path -LiteralPath $jf) -and (Get-Item -LiteralPath $jf).Length -gt 0) {      # a run killed mid-write can leave a line without its newline: never glue the next entry onto it
        $fs = [IO.File]::OpenRead($jf)
        try { [void]$fs.Seek(-1, [IO.SeekOrigin]::End); $last = $fs.ReadByte() } finally { $fs.Dispose() }
        if ($last -ne 10) { $prefix = "`n" }
    }
    Add-Content -LiteralPath $jf -Value ($prefix + ($Entry | ConvertTo-Json -Compress)) -Encoding utf8
}
function Resolve-InterruptedFiling {
    $notes = [Collections.Generic.List[string]]::new(); $bad = $false; $conflicts = [Collections.Generic.List[object]]::new()
    $winFile = Join-Path $Pre 'filing-window.json'; $journal = Join-Path $Pre 'filing-journal.jsonl'
    if (Test-Path -LiteralPath $winFile) {
        $re = Invoke-Protect '-Apply' -StoreOnly
        if ($re.Code -eq 0) { [IO.File]::Delete($winFile); $notes.Add('an earlier filing run was interrupted while the store was unlocked: protection was re-applied') }
        else { $bad = $true; $notes.Add("an earlier filing run was interrupted while the store was unlocked and protection could NOT be re-applied (exit $($re.Code)); double-click CL_Mail_R.bat again") }
    }
    if (Test-Path -LiteralPath $journal) {
        $open = @{}; $conflictSeen = @{}; $conflicts = [Collections.Generic.List[object]]::new()
        $jl = @(Get-Content -LiteralPath $journal -Encoding utf8)
        for ($li = 0; $li -lt $jl.Count; $li++) {
            $line = $jl[$li]
            if (-not $line.Trim()) { continue }
            try { $j = $line | ConvertFrom-Json }
            catch {
                # an unreadable line is a fault, except the very LAST line, which a kill during the write can tear (a torn "intent" means the move never started; a torn "done" leaves its intent open and the disk decides)
                if ($li -lt $jl.Count - 1) { $bad = $true; $notes.Add("the filing journal has an unreadable line (line $($li + 1)); it cannot be trusted until it is looked at: $journal") }
                else { $notes.Add('the last filing-journal line was cut off (a run was killed while writing it); ignored') }
                continue
            }
            if (-not $j.name -or -not $j.run -or -not $j.state) { $bad = $true; $notes.Add("the filing journal line $($li + 1) is missing its name, run or state: $journal"); continue }
            $key = "$($j.run)|$($j.name)"
            if ($j.state -eq 'intent') { $open[$key] = $j }
            elseif ($j.state -eq 'conflict') { $conflictSeen["$($j.of)|$($j.name)"] = $true; continue }      # a conflict never closes an entry: it stays open, and is re-checked on every run, until the files on disk verify good OR Stephen acknowledges it (key A in CL_Mail_R.bat)
            elseif ($j.resolves) { $open.Remove("$($j.resolves)|$($j.name)") }      # only a VERIFIED resolution (abandoned / recovered) or Stephen's acknowledgement, written by a LATER run, closes the interrupted run's entry
            else { $open.Remove($key) }
        }
        foreach ($j in @($open.Values)) {
            $verdict = $null
            try {
                if (-not $j.src -or -not $j.dest -or -not $j.sha) { throw 'the intent record has no source, destination or SHA-256' }
                $want = [string]$j.sha
                $s = Test-Path -LiteralPath $j.src -PathType Leaf; $d = Test-Path -LiteralPath $j.dest -PathType Leaf
                if ($s -and -not $d) { $verdict = 'abandoned'; $notes.Add("interrupted filing: $($j.name) never moved (still in incoming)") }
                elseif ($d -and -not $s) {
                    if ((Get-FileHash -LiteralPath $j.dest -Algorithm SHA256).Hash -ieq $want) { $verdict = 'recovered'; $notes.Add("interrupted filing: $($j.name) had moved; the archive copy matches the recorded SHA-256") }
                    else { $verdict = 'conflict'; $notes.Add("interrupted filing: $($j.name) is in the archive but its SHA-256 differs from the one recorded before the move") }
                }
                elseif ($s -and $d) {      # both copies must equal the digest recorded BEFORE the move, not merely each other
                    $hs = (Get-FileHash -LiteralPath $j.src -Algorithm SHA256).Hash; $hd = (Get-FileHash -LiteralPath $j.dest -Algorithm SHA256).Hash
                    if ($hs -ieq $want -and $hd -ieq $want) { $verdict = 'recovered'; $notes.Add("interrupted filing: $($j.name) exists identically in incoming and the archive, both matching the recorded SHA-256 (both kept; reconcile later)") }
                    else { $verdict = 'conflict'; $notes.Add("interrupted filing: $($j.name) exists in incoming AND the archive and at least one differs from the SHA-256 recorded before the move (both kept)") }
                }
                else { $verdict = 'conflict'; $notes.Add("interrupted filing: $($j.name) is in NEITHER place: copy it back from C:\Users\mkepr\Documents\BOB-vault") }
            } catch { $verdict = 'conflict'; $notes.Add("interrupted filing: $($j.name) could not be checked: $($_.Exception.GetBaseException().Message)") }
            if ($verdict -eq 'conflict') { $bad = $true; $conflicts.Add($j) }
            $nk = "$RunId|$($j.name)|$verdict"
            if (-not $script:JournalNoted.ContainsKey($nk)) {      # written once per run however often recovery is re-checked
                $script:JournalNoted[$nk] = $true
                if ($verdict -eq 'conflict') { if (-not $conflictSeen.ContainsKey("$($j.run)|$($j.name)")) { Add-Journal @{ name = [string]$j.name; state = 'conflict'; sha = [string]$j.sha; of = [string]$j.run } } }      # once per conflict ('of' = the interrupted run it belongs to), not once per hourly run
                else { Add-Journal @{ name = [string]$j.name; state = $verdict; sha = [string]$j.sha; resolves = [string]$j.run } }
            }
        }
    }
    [pscustomobject]@{ Bad = $bad; Notes = @($notes); Conflicts = @($conflicts) }
}
function Test-FilingPrerequisites {      # used when File runs without an Integrity stage in the same run
    $r = Invoke-Audit
    if ($r.Code -eq 1) { return [pscustomobject]@{ Ok = $false; Emergency = $true; Detail = 'A saved email is MISSING or the audit does not balance. Read ' + (Join-Path $Pre 'bob-coverage.md') + ' first. ' + (Get-Short $r.Out 200) } }
    if ($r.Code -ne 0) { return [pscustomobject]@{ Ok = $false; Emergency = $false; Detail = 'the audit could not run: ' + (Get-Short ($r.Out + ' ' + $r.Err) 200) } }
    $v = Invoke-Py @((Join-Path $Scripts 'bob-vault.py'))
    if ($v.Code -ne 0) { return [pscustomobject]@{ Ok = $false; Emergency = $false; Detail = 'the vault copy is not verified: ' + (Get-Short ($v.Out + ' ' + $v.Err) 200) } }
    $pl = Invoke-Protect '-Apply'
    if ($pl.Code -ne 0) { return [pscustomobject]@{ Ok = $false; Emergency = $false; Detail = 'protection is not in its expected state: ' + (Get-Short $pl.Out 200) } }
    [pscustomobject]@{ Ok = $true; Emergency = $false; Detail = 'audit balanced, vault verified, protection applied' }
}
function Stage-Integrity {
    $script:IntegrityOk = $false      # "failed" until the stage proves otherwise: an exception anywhere below leaves File blocked in this run ($null still means "not selected")
    Test-Needs @((Join-Path $Scripts 'bob-reconcile.py'), (Join-Path $Scripts 'bob-vault.py'), (Join-Path $Scripts 'bob-protect.ps1'))
    if (-not (Test-Path -LiteralPath $Incoming)) {      # a clean store has no incoming folder until the first export saves something
        if (-not $Go) { return (New-Result 'skipped' "No mail store yet ($Incoming does not exist). Nothing to audit; Export creates it with Go.") }
        [void][IO.Directory]::CreateDirectory($Incoming)
    }
    $notes = [Collections.Generic.List[string]]::new(); $status = 'ok'
    $r = Invoke-Audit
    if ($r.Code -eq 0) { $notes.Add('audit: ' + (Get-Short $r.Out 260)) }
    elseif ($r.Code -eq 1) { $script:Emergency = $true; return (New-Result 'emergency' ('A saved email is MISSING or the audit does not balance. Read ' + (Join-Path $Pre 'bob-coverage.md') + ' first. ' + (Get-Short $r.Out 260))) }
    else { $status = 'failed'; $notes.Add('audit could not run after 4 tries (Supabase): ' + (Get-Short ($r.Out + ' ' + $r.Err) 200)) }
    $dl = Join-Path $HOME 'Downloads'      # mail saved outside the store by habit is invisible to the audit
    $stray = @(Get-ChildItem -LiteralPath $dl -Filter *.eml -File -ErrorAction SilentlyContinue) + @(Get-ChildItem -LiteralPath (Join-Path $dl 'BOB') -Filter *.eml -File -Recurse -ErrorAction SilentlyContinue)
    if ($stray.Count) {
        $sig = [Convert]::ToHexString([Security.Cryptography.SHA256]::HashData([Text.Encoding]::UTF8.GetBytes((($stray | ForEach-Object { $_.FullName.ToLowerInvariant() } | Sort-Object) -join '|'))))
        $seenBefore = (Test-Path -LiteralPath $StrayFile) -and ((Get-Content -LiteralPath $StrayFile -TotalCount 1) -eq $sig)
        if (-not $seenBefore -and $status -eq 'ok') { $status = 'warn' }      # a warning once per set of stray files, not every run; the note stays in the line every time
        if ($Go -and -not $seenBefore) { Set-Content -LiteralPath $StrayFile -Value $sig -Encoding ascii }
        $notes.Add("$($stray.Count) stray .eml outside the mail store" + $(if ($seenBefore) { ' (already reported and still there; the audit cannot see them)' } else { '' }) + ', for example: ' + (($stray | Select-Object -First 2 | ForEach-Object { $_.FullName }) -join '; '))
    } elseif ($Go -and (Test-Path -LiteralPath $StrayFile)) { Remove-Item -LiteralPath $StrayFile -Force -ErrorAction SilentlyContinue }
    if (-not $Go) { $notes.Add('PLAN: vault copy and Windows protection not run'); return (New-Result $status ($notes -join ' | ')) }
    $ri = if ($script:Recovery) { $script:Recovery } else { Resolve-InterruptedFiling }      # recovery already ran at the start of this run (see the Recovery line); never twice
    if ($ri.Bad) { $status = 'failed'; $notes.Add('an earlier interrupted filing is still unresolved (see the Recovery line)') }
    $v = Invoke-Py @((Join-Path $Scripts 'bob-vault.py'))
    if ($v.Code -eq 0) { $notes.Add('vault: ' + (Get-Short $v.Out 200)) } else { $status = 'failed'; $notes.Add('vault problem (a missing email can be copied back from C:\Users\mkepr\Documents\BOB-vault): ' + (Get-Short ($v.Out + ' ' + $v.Err) 300)) }
    $pl = Invoke-Protect '-Apply'
    if ($pl.Code -eq 0) { $notes.Add('protection: ' + (Get-Short $pl.Out 200)) } else { $status = 'failed'; $notes.Add('protection did not fully apply: ' + (Get-Short $pl.Out 300)) }
    $script:IntegrityOk = ($status -ne 'failed')      # File refuses to run in this same run after an Integrity failure
    New-Result $status ($notes -join ' | ')
}

# ================================================================ STAGE File
function Get-FirstLine([string]$Path) { if (Test-Path -LiteralPath $Path) { Get-Content -LiteralPath $Path -Encoding utf8 | Where-Object { $_.Trim() } | Select-Object -First 1 } else { '' } }
function Get-LastLine([string]$Path) { if (Test-Path -LiteralPath $Path) { Get-Content -LiteralPath $Path -Encoding utf8 | Where-Object { $_.Trim() } | Select-Object -Last 1 } else { '' } }
function Stage-File {
    if ($Scheduled) { return (New-Result 'skipped' 'Scheduled runs never file mail.') }
    if ($Go -and -not $ApproveFiling) { return (New-Result 'skipped' 'Filing needs your explicit approval: press F in CL_Mail_R.bat (or double-click CL_Go.bat). Nothing was filed.') }
    $list = Join-Path $Pre 'approved-batch-1.txt'
    $runDir = Join-Path $Pre ('runs\' + $RunId)      # every run writes its own proof files: an old output can never be mistaken for this run's
    $listCopy = Join-Path $runDir 'approved-list.txt'; $verified = Join-Path $runDir 'approved-verified.txt'; $factsOut = Join-Path $runDir 'approved-final.txt'
    $completeFile = Join-Path $Pre 'run-complete.json'; $manifestFile = if ($PreviewId) { Join-Path $Pre "file-preview-$PreviewId.json" } else { $null }      # one manifest per launcher session: another window's preview can never replace what your F authorizes
    $today = Join-Path $Repo 'Claude outputs\TODAY.md'; $progress = Join-Path $Pre 'autopilot-progress.md'
    $shaFile = Join-Path $Pre 'filed-list-sha.txt'; $filingLog = Join-Path $Pre 'filing-log.txt'
    Test-Needs @((Join-Path $Scripts 'autopilot-verify.py'), (Join-Path $Scripts 'email-facts-run.ps1'), (Join-Path $Scripts 'bob-protect.ps1'))
    if (-not (Test-Path -LiteralPath $list)) { return (New-Result 'skipped' 'No filing list (approved-batch-1.txt): the last run has not queued any mail.') }
    $sha = (Get-FileHash -LiteralPath $list -Algorithm SHA256).Hash
    if ((Test-Path -LiteralPath $shaFile) -and ((Get-Content -LiteralPath $shaFile -TotalCount 1) -eq $sha)) { return (New-Result 'skipped' 'This filing list was already filed (same SHA-256 as the last filing). Waiting for the next run to write a new list.') }
    # completion evidence: the run's own record, bound to THIS list by SHA-256, plus the two human-readable markers
    if (-not (Test-Path -LiteralPath $completeFile)) { return (New-Result 'skipped' 'No run-complete.json: the autopilot run has not recorded that it finished this list (CL_Autopilot.md step 5). Nothing filed.') }
    try { $rec = Get-Content -Raw -LiteralPath $completeFile -Encoding utf8 | ConvertFrom-Json } catch { return (New-Result 'skipped' 'run-complete.json cannot be read. Nothing filed.') }
    $recStatus = [string]$rec.status
    if (-not (($recStatus -ceq 'DONE') -or ($AcceptDoneExcept -and $recStatus -ceq 'DONE EXCEPT'))) { return (New-Result 'skipped' "The last run's status is '$(Get-Short $recStatus 60)', not DONE. Nothing filed.") }
    $doneAt = ConvertTo-UtcDto $rec.completedAt
    if ($null -eq $doneAt) { return (New-Result 'skipped' 'run-complete.json has no valid completedAt time. Nothing filed.') }
    if ($doneAt -gt [datetimeoffset]::UtcNow.AddMinutes(2)) { return (New-Result 'skipped' 'run-complete.json is dated in the future. Nothing filed.') }
    if (([datetimeoffset]::UtcNow - $doneAt).TotalHours -gt $MaxListAgeHours) { return (New-Result 'skipped' "The last run finished more than $MaxListAgeHours hours ago. Nothing filed; the next run writes a fresh list.") }
    if ([string]$rec.approvedListSha256 -ine $sha) { return (New-Result 'skipped' 'run-complete.json names a different list (SHA-256 mismatch): the list changed after the run finished. Nothing filed.') }
    $top = Get-FirstLine $today
    $topBad = if ($AcceptDoneExcept) { $top -notmatch '^\W*(AUTOPILOT\s+)?DONE\b' } else { ($top -notmatch '^\W*(AUTOPILOT\s+)?DONE\b') -or ($top -match '(?i)\b(EXCEPT|INCOMPLETE|FAILED|PARTIAL)\b') }
    if ($topBad) { return (New-Result 'skipped' "The last run did not end DONE (TODAY.md starts: '$(Get-Short $top 90)'). Nothing filed.") }
    $lastP = Get-LastLine $progress
    if (-not ($(if ($AcceptDoneExcept) { $lastP -match '^RUN COMPLETE\b' } else { $lastP -match '^RUN COMPLETE\s*$' }))) { return (New-Result 'skipped' "autopilot-progress.md does not end with exactly RUN COMPLETE (last line: '$(Get-Short $lastP 60)'): the last run was cut off or ended with an exception. Nothing filed.") }
    # the verdict decided by CODE (scripts\run-verify.ps1, run by CL_Go after the model finished) must agree with the model's own record: a real run, written after the run said it was complete, verdict DONE
    $vFile = Join-Path $Pre 'verify-result.json'
    if (-not (Test-Path -LiteralPath $vFile)) { return (New-Result 'skipped' 'No verify-result.json: code has not judged the last run (CL_Go.bat runs scripts\run-verify.ps1 after Claude exits). Nothing filed.') }
    try { $vres = Get-Content -Raw -LiteralPath $vFile -Encoding utf8 | ConvertFrom-Json } catch { return (New-Result 'skipped' 'verify-result.json cannot be read. Nothing filed.') }
    $vVerdict = [string]$vres.verdict
    if (-not (($vVerdict -ceq 'DONE') -or ($AcceptDoneExcept -and $vVerdict -ceq 'DONE EXCEPT'))) { return (New-Result 'skipped' "The code verdict for the last run is '$(Get-Short $vVerdict 40)', not DONE (see verify-report.md). Nothing filed.") }
    if ($vres.dryRun) { return (New-Result 'skipped' 'verify-result.json is from a dry run. Nothing filed.') }
    $vAt = ConvertTo-UtcDto $vres.finishedAt
    if ($null -eq $vAt) { return (New-Result 'skipped' 'verify-result.json has no valid finishedAt time. Nothing filed.') }
    if ($vAt -lt $doneAt.AddMinutes(-1)) { return (New-Result 'skipped' 'verify-result.json is OLDER than the run completion record: code has not judged this run yet. Nothing filed.') }
    $listTime = (Get-Item -LiteralPath $list).LastWriteTime
    if ($listTime -gt (Get-Date).AddMinutes(2)) { return (New-Result 'skipped' 'The filing list is dated in the future. Nothing filed.') }
    if ($listTime -gt (Get-Item -LiteralPath $progress).LastWriteTime.AddMinutes(2)) { return (New-Result 'skipped' 'The filing list is newer than the end of the last run (edited after it finished). Nothing filed.') }
    if (((Get-Date) - $listTime).TotalHours -gt $MaxListAgeHours) { return (New-Result 'skipped' "The filing list is more than $MaxListAgeHours hours old. Nothing filed; the next run writes a fresh one.") }
    [void][IO.Directory]::CreateDirectory($runDir)
    Copy-Item -LiteralPath $list -Destination $listCopy -Force      # the gates read this copy; editing the live list now changes nothing for this run
    if ((Get-FileHash -LiteralPath $listCopy -Algorithm SHA256).Hash -ne $sha) { return (New-Result 'failed' 'The list changed while it was being copied for this run. Nothing filed.') }
    # the bytes the gates are about to prove: hashed BEFORE any gate reads a file. A file whose bytes differ from this digest later was not what the gates proved.
    $preIndex = @{}; $preAmb = [Collections.Generic.HashSet[string]]::new(); $preSha = @{}
    foreach ($pf in (Get-ChildItem -LiteralPath $Incoming -Filter *.eml -File -Recurse -ErrorAction SilentlyContinue)) { $pk = $pf.Name.ToLowerInvariant(); if ($preIndex.ContainsKey($pk)) { [void]$preAmb.Add($pk) } else { $preIndex[$pk] = $pf } }
    foreach ($pn in @(Get-Content -LiteralPath $listCopy -Encoding utf8 | ForEach-Object { $_.Trim() } | Where-Object { $_ })) {
        $pk = $pn.ToLowerInvariant()
        if ($preIndex.ContainsKey($pk) -and -not $preAmb.Contains($pk) -and -not $preSha.ContainsKey($pk)) { $preSha[$pk] = (Get-FileHash -LiteralPath $preIndex[$pk].FullName -Algorithm SHA256).Hash }
    }

    # gate 1: each Message-ID must be in LIVE Supabase; held mail is subtracted
    $vr = Invoke-Py @((Join-Path $Scripts 'autopilot-verify.py'), '--repo', $Repo, '--list', $listCopy, '--out', $verified, '--report', (Join-Path $runDir 'verify-report.txt'), '--held', (Join-Path $Pre 'held-mail.txt'))
    if ($vr.Code -ne 0) { return (New-Result 'failed' ('The Supabase gate could not run, so NOTHING was filed. ' + (Get-Short ($vr.Out + ' ' + $vr.Err) 260))) }
    if (-not (Test-Path -LiteralPath $verified)) { return (New-Result 'failed' 'The Supabase gate ended without writing its result for this run, so NOTHING was filed.') }
    # gate 2 (no skimming): every amount, date, reference, phone and address in each email must be in the log, with a verbatim ask and who owes the next move
    $fc = Invoke-Child $WinPs @('-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', (Join-Path $Scripts 'email-facts-run.ps1'), '-In', $verified, '-Out', $factsOut, '-Report', (Join-Path $runDir 'facts-report.md'), '-Work', $runDir) 600
    if ($fc.Code -ne 0 -or $fc.TimedOut) { return (New-Result 'failed' ('The no-skimming gate could not run, so NOTHING was filed. ' + (Get-Short $fc.Out 260))) }
    $verNames = @(Get-Content -LiteralPath $verified -Encoding utf8 | ForEach-Object { $_.Trim() } | Where-Object { $_ })
    if ($verNames.Count -gt 0 -and -not (Test-Path -LiteralPath $factsOut)) { return (New-Result 'failed' 'The no-skimming gate ended without writing its result for this run, so NOTHING was filed.') }
    $factsHeld = 0; if ($fc.Out -match '(\d+) HELD') { $factsHeld = [int]$Matches[1] }
    $gateNote = (Get-Short $vr.Out 160) + ' ' + (Get-Short $fc.Out 200)
    $names = if (Test-Path -LiteralPath $factsOut) { @(Get-Content -LiteralPath $factsOut -Encoding utf8 | ForEach-Object { $_.Trim() } | Where-Object { $_ }) } else { @() }      # no file is only valid when nothing reached the gate (checked above)
    # each gate may only hand back names that were given to it: nothing outside the approved list can ever be filed
    $listAll = @(Get-Content -LiteralPath $listCopy -Encoding utf8 | ForEach-Object { $_.Trim() } | Where-Object { $_ })
    $listSet = [Collections.Generic.HashSet[string]]::new([string[]]@($listAll | ForEach-Object { $_.ToLowerInvariant() }))
    $verSet = [Collections.Generic.HashSet[string]]::new([string[]]@($verNames | ForEach-Object { $_.ToLowerInvariant() }))
    $stray = @($verNames | Where-Object { -not $listSet.Contains($_.ToLowerInvariant()) }) + @($names | Where-Object { -not $verSet.Contains($_.ToLowerInvariant()) })
    if ($stray.Count) { return (New-Result 'failed' ('A gate returned names that were NOT on the approved list, so NOTHING was filed: ' + (($stray | Select-Object -First 3) -join '; '))) }
    $dupNames = @($names | Group-Object { $_.ToLowerInvariant() } | Where-Object { $_.Count -gt 1 } | ForEach-Object { $_.Name })
    $names = @($names | Group-Object { $_.ToLowerInvariant() } | ForEach-Object { $_.Group[0] })      # a name listed twice is considered once
    if ($dupNames.Count) { Write-Log "   a name appeared more than once and is counted once: $($dupNames -join '; ')" 'Yellow' }
    # Every name on the list must end up in exactly one place: passed both gates (to be filed now), already in the archive (filed earlier),
    # or KEPT BACK (not proven in Supabase, no Message-ID, held by you, or held by the facts gate). Kept-back names are written to a file and logged,
    # and the list is never marked "filed" while any name is kept back, so those emails are checked again on the next run.
    $listNames = @($listAll | Group-Object { $_.ToLowerInvariant() } | ForEach-Object { $_.Group[0] })      # from this run's copy of the list, each name once
    $index = @{}; $ambiguousSet = [Collections.Generic.HashSet[string]]::new()
    foreach ($f in (Get-ChildItem -LiteralPath $Incoming -Filter *.eml -File -Recurse -ErrorAction SilentlyContinue)) { $k = $f.Name.ToLowerInvariant(); if ($index.ContainsKey($k)) { [void]$ambiguousSet.Add($k) } else { $index[$k] = $f } }
    $names = @($names | Where-Object { -not $ambiguousSet.Contains($_.ToLowerInvariant()) })      # the same file name in two places: which one is meant is unknown, so it is kept back
    $passed = [Collections.Generic.HashSet[string]]::new([string[]]@($names | ForEach-Object { $_.ToLowerInvariant() }))
    $archPre = @{}
    if (Test-Path -LiteralPath $Archive) { foreach ($af in (Get-ChildItem -LiteralPath $Archive -Filter *.eml -File -Recurse)) { $ak = $af.Name.ToLowerInvariant(); if (-not $archPre.ContainsKey($ak)) { $archPre[$ak] = [Collections.Generic.List[object]]::new() }; $archPre[$ak].Add($af) } }
    # a name found in the archive counts as "already filed" only when its bytes are proven: it is not in incoming at all, or it is identical to the incoming copy. Anything else is kept back.
    $archived = [Collections.Generic.HashSet[string]]::new(); $archConflict = @{}; $dupIncoming = 0
    $dupList = [Collections.Generic.List[object]]::new(); $dupSha = @{}      # incoming copies that are byte-identical to a real archived copy: F moves them to archive\<date>\identical-duplicates (never deleted)
    foreach ($an in $listNames) {
        $aln = $an.ToLowerInvariant()
        if ($passed.Contains($aln) -or -not $archPre.ContainsKey($aln)) { continue }
        if ($ambiguousSet.Contains($aln)) { $archConflict[$aln] = 'kept back: the same file name is in two places in incoming and is also in the archive'; continue }
        if ($index.ContainsKey($aln)) {
            $same = $false
            try { $ih = (Get-FileHash -LiteralPath $index[$aln].FullName -Algorithm SHA256).Hash; foreach ($af in $archPre[$aln]) { if (($af.FullName -notmatch '\\identical-duplicates\\') -and (Get-FileHash -LiteralPath $af.FullName -Algorithm SHA256).Hash -eq $ih) { $same = $true } } } catch { $same = $false }      # the matching archive copy must be a real filed copy, not itself a moved leftover
            if ($same) { [void]$archived.Add($aln); $dupIncoming++; $dupList.Add($index[$aln]); $dupSha[$aln] = $ih } else { $archConflict[$aln] = 'kept back: incoming and the archive hold DIFFERENT bytes under this name' }
        } else { [void]$archived.Add($aln) }
    }
    $keptBack = @($listNames | Where-Object { -not $passed.Contains($_.ToLowerInvariant()) -and -not $archived.Contains($_.ToLowerInvariant()) })
    $pick =@($names | Where-Object { $index.ContainsKey($_.ToLowerInvariant()) } | ForEach-Object { $index[$_.ToLowerInvariant()] })
    # the proof covered the bytes hashed before the gates ran: a candidate whose bytes now differ (or that was not hashed then) was NOT proven and is kept back
    $curSha = @{}; $keepPick = @(); $changedAfterProof = @()
    foreach ($pf in $pick) {
        $pk = $pf.Name.ToLowerInvariant(); $ch = (Get-FileHash -LiteralPath $pf.FullName -Algorithm SHA256).Hash
        if ($preSha.ContainsKey($pk) -and $preSha[$pk] -eq $ch) { $curSha[$pk] = $ch; $keepPick += $pf } else { $changedAfterProof += $pf.Name }
    }
    $pick = @($keepPick)
    $changedSet = [Collections.Generic.HashSet[string]]::new([string[]]@($changedAfterProof | ForEach-Object { $_.ToLowerInvariant() }))
    if ($changedAfterProof.Count) {
        $names = @($names | Where-Object { -not $changedSet.Contains($_.ToLowerInvariant()) })
        foreach ($cn in $changedAfterProof) { [void]$passed.Remove($cn.ToLowerInvariant()); Write-Log "   CHANGED AFTER THE PROOF, kept back: $cn" 'Red' }
        $keptBack = @($keptBack) + @($changedAfterProof)
    }
    $notInIncoming = @($names | Where-Object { -not $index.ContainsKey($_.ToLowerInvariant()) })
    $gone = $notInIncoming.Count
    $keptFile = Join-Path $Pre $(if ($Go) { 'filing-kept-back.txt' } else { 'filing-kept-back-preview.txt' })      # a preview never overwrites the record of a real run
    $keptText = @("Filing run $RunId, $(Get-Date -Format 's'). The list is NOT marked filed while any name below is kept back.", '', "KEPT BACK ($($keptBack.Count)): not proven in Supabase, no Message-ID, held in held-mail.txt, or held by the facts gate. Reasons: $(Join-Path $runDir 'verify-report.txt') and $(Join-Path $runDir 'facts-report.md')") + @($keptBack | ForEach-Object { "  $_" }) + @('', "PASSED BUT NOT IN INCOMING ($gone): renamed or removed by hand") + @($notInIncoming | ForEach-Object { "  $_" })
    [IO.File]::WriteAllLines($keptFile, [string[]]$keptText, (New-Object Text.UTF8Encoding($false)))
    foreach ($k in $keptBack) { Write-Log "   KEPT BACK: $k" 'Yellow' }
    foreach ($k in $notInIncoming) { Write-Log "   not in incoming: $k" 'Yellow' }
    $keptNote = if ($keptBack.Count -or $gone) { " KEPT BACK $($keptBack.Count) and $gone not in incoming: names in $keptFile." } else { '' }
    # a disposition for EVERY row of the approved list, with the reason, saved per run
    $dispo = [Collections.Generic.List[object]]::new()
    foreach ($n in $listNames) {
        $ln = $n.ToLowerInvariant()
        $why = if ($passed.Contains($ln) -and $index.ContainsKey($ln)) { 'candidate' }
               elseif ($changedSet.Contains($ln)) { 'kept back: the file changed between the proof and the hash (what was proven is not what is there now)' }
               elseif ($passed.Contains($ln)) { 'MISSING: passed the gates but is not in incoming' }
               elseif ($archived.Contains($ln)) { $(if ($index.ContainsKey($ln)) { 'already in the archive; identical leftover copy in incoming (F moves it to identical-duplicates)' } else { 'already in the archive' }) }
               elseif ($archConflict.ContainsKey($ln)) { $archConflict[$ln] }
               elseif ($ambiguousSet.Contains($ln)) { 'kept back: the same file name is in two places in incoming' }
               elseif (-not $verSet.Contains($ln)) { 'kept back: not proven in Supabase, no Message-ID, held, or not in incoming (verify-report.txt)' }
               else { 'kept back: held by the facts gate (facts-report.md)' }
        $dispo.Add([ordered]@{ name = $n; disposition = $why })
    }
    $saveDispo = { param($Map) foreach ($it in $dispo) { if ($it.disposition -eq 'candidate' -or $it.disposition -like '*identical leftover copy in incoming*') { $kk = $it.name.ToLowerInvariant(); $it.disposition = $(if ($Map.ContainsKey($kk)) { $Map[$kk] } else { 'not attempted (the run stopped before this file)' }) } }
                   Save-Json (Join-Path $runDir 'dispositions.json') ([ordered]@{ runId = $RunId; mode = $(if ($Go) { 'go' } else { 'preview' }); listSha256 = $sha; items = @($dispo) }) }
    if ($names.Count -eq 0 -and $dupList.Count -eq 0) {
        & $saveDispo @{}
        $whyNot = ''
        if ($Go -and $keptBack.Count -eq 0 -and $gone -eq 0 -and $dupIncoming -eq 0) {      # a preview never marks the list filed. The SAME completion rule as the filing branch: recovery clean, Integrity not failed, audit balanced
            $ri0 = Resolve-InterruptedFiling
            if ($ri0.Bad) { $whyNot = 'an earlier interrupted filing is unresolved' }
            elseif ($script:IntegrityOk -eq $false) { $whyNot = 'the Integrity stage failed in this run' }
            else {
                $a0 = Invoke-Audit
                if ($a0.Code -eq 1) { $script:Emergency = $true; return (New-Result 'emergency' ('The audit reports a MISSING email or an unbalanced table. Read ' + (Join-Path $Pre 'bob-coverage.md') + ' first. ' + (Get-Short $a0.Out 200))) }
                elseif ($a0.Code -ne 0) { $whyNot = 'the audit could not run' }
                else { Set-Content -LiteralPath $shaFile -Value $sha -Encoding ascii }
            }
        } elseif ($Go -and $dupIncoming -gt 0 -and $keptBack.Count -eq 0 -and $gone -eq 0) { $whyNot = "$dupIncoming already-archived name(s) still have an identical copy in incoming (reconcile them)" }
        return (New-Result $(if ($keptBack.Count -or $gone -or $dupIncoming -or $whyNot) { 'warn' } else { 'ok' }) ('Nothing to file after the gates. ' + $gateNote + $keptNote + $(if ($whyNot) { " The list was NOT marked filed: $whyNot." } else { '' })))
    }
    # candidate manifest: exactly what would be filed, each file's SHA-256, bound to this list. Shown in the log, saved by the preview, checked again before filing.
    $expectedSha = $curSha      # the digests that were hashed before the gates and re-confirmed after them; the move re-checks each one again
    $manifestLines = @($expectedSha.Keys | Sort-Object | ForEach-Object { '{0}|{1}' -f $_, $expectedSha[$_] }) + @($dupSha.Keys | Sort-Object | ForEach-Object { 'dup:{0}|{1}' -f $_, $dupSha[$_] })      # the leftover-copy moves are part of what the preview shows and your F approves
    $manifestSha = [Convert]::ToHexString([Security.Cryptography.SHA256]::HashData([Text.Encoding]::UTF8.GetBytes("list=$sha`n" + ($manifestLines -join "`n"))))
    Write-Log "CANDIDATE MANIFEST $($manifestSha.Substring(0, 12)): $($pick.Count) email(s) would be filed (list $($sha.Substring(0, 12)))" 'Cyan'
    foreach ($f in $pick) { Write-Log "   WOULD FILE: $($f.Name)" 'Cyan' }
    foreach ($f in $dupList) { Write-Log "   WOULD MOVE identical leftover copy to archive\<today>\identical-duplicates: $($f.Name)" 'Cyan' }
    if (-not $Go) {
        if ($manifestFile) {
            foreach ($old in (Get-ChildItem -LiteralPath $Pre -Filter 'file-preview-*.json' -File -ErrorAction SilentlyContinue | Where-Object { $_.LastWriteTime -lt (Get-Date).AddDays(-1) })) { Remove-Item -LiteralPath $old.FullName -Force -ErrorAction SilentlyContinue }      # the engine's own scratch files, never mail
            Save-Json $manifestFile ([ordered]@{ previewId = $PreviewId; createdAt = (Get-Date).ToUniversalTime().ToString('o'); runId = $RunId; listSha256 = $sha; manifestSha256 = $manifestSha; items = @($pick | ForEach-Object { [ordered]@{ name = $_.Name; sha256 = $expectedSha[$_.Name.ToLowerInvariant()] } }); duplicates = @($dupSha.Keys | Sort-Object | ForEach-Object { [ordered]@{ name = $_; sha256 = $dupSha[$_] } }) })
        }
    } elseif ($PreviewId) {
        $pm = $null
        if (Test-Path -LiteralPath $manifestFile) { try { $pm = Get-Content -Raw -LiteralPath $manifestFile -Encoding utf8 | ConvertFrom-Json } catch { } }
        $pmAt = if ($pm) { ConvertTo-UtcDto $pm.createdAt } else { $null }
        $okPm = $pm -and ($null -ne $pmAt) -and ([string]$pm.previewId -ceq $PreviewId) -and (([datetimeoffset]::UtcNow - $pmAt).TotalMinutes -le 60) -and (([datetimeoffset]::UtcNow - $pmAt).TotalMinutes -ge -2) -and ([string]$pm.listSha256 -ieq $sha) -and ([string]$pm.manifestSha256 -ieq $manifestSha)
        if (-not $okPm) { return (New-Result 'skipped' 'What would be filed is not what YOUR preview showed you (no preview from this window, the list, a file or a gate result changed, or the preview is over 60 minutes old). Nothing was filed. Press G again to see the new list.') }
    }
    $target = Join-Path $Archive (Get-Date -Format 'yyyy-MM-dd')
    if (-not $Go) { $wm = @{}; foreach ($f in $pick) { $wm[$f.Name.ToLowerInvariant()] = 'would file' }; foreach ($f in $dupList) { $wm[$f.Name.ToLowerInvariant()] = 'would move the identical leftover copy to identical-duplicates' }; & $saveDispo $wm }
    if (-not $Go) { return (New-Result $(if ($keptBack.Count -or $gone) { 'warn' } else { 'ok' }) "PLAN: would file $($pick.Count) of $($names.Count) gate-verified emails to $target and move $($dupList.Count) identical leftover copy(ies) to $(Join-Path $target 'identical-duplicates').$keptNote $gateNote") }

    Write-Log ('Approval: -Go -ApproveFiling from the key press by {0} at {1}. Filing {2} emails to {3}. Manifest {4}{5}.' -f $env:USERNAME, (Get-Date -Format 's'), $pick.Count, $target, $manifestSha.Substring(0, 12), $(if ($PreviewId) { ", matches the preview of this window ($PreviewId)" } else { ', no preview binding (-DirectApproval, the CL_Go.bat double-click)' }))
    # before the filing window opens: no earlier run may be left half-finished, and the audit, vault and protection must be good
    $ri = Resolve-InterruptedFiling
    if ($ri.Bad) { return (New-Result 'failed' ('An earlier filing run was interrupted and could not be reconciled, so NOTHING was filed. ' + ($ri.Notes -join ' | '))) }
    foreach ($n in $ri.Notes) { Write-Log "   $n" 'Yellow' }
    if ($script:IntegrityOk -eq $false) { return (New-Result 'failed' 'The Integrity stage failed in this run, so NOTHING was filed. Fix it (read its line above), then run again.') }
    if ($null -eq $script:IntegrityOk) {      # File was selected without Integrity: prove the same things here
        $pq = Test-FilingPrerequisites
        if (-not $pq.Ok) { if ($pq.Emergency) { $script:Emergency = $true; return (New-Result 'emergency' $pq.Detail) }; return (New-Result 'failed' ('Filing prerequisite failed, so NOTHING was filed: ' + $pq.Detail)) }
    }
    $done = 0; $leftAlone = 0; $conflictN = 0; $failedN = 0; $firstError = ''; $outcome = @{}; $dupMoved = 0; $leftMoved = 0
    $moveDup = {      # an identical copy of an already-archived email: MOVED (never deleted) to archive\<today>\identical-duplicates, journalled like a filing, bytes verified before and after
        param($File, [string]$Sha)
        $dd = Join-Path $target 'identical-duplicates'; [void][IO.Directory]::CreateDirectory($dd)
        $dd0 = Join-Path $dd $File.Name
        if (Test-Path -LiteralPath $dd0) { $dd0 = Join-Path $dd ('{0} [dup-{1}].eml' -f [IO.Path]::GetFileNameWithoutExtension($File.Name), $RunId) }      # never overwrite
        $h0 = (Get-FileHash -LiteralPath $File.FullName -Algorithm SHA256).Hash
        if ($h0 -ne $Sha) { throw 'the leftover copy changed after the preview (its SHA-256 differs); it was not moved' }
        Add-Journal @{ name = $File.Name; state = 'intent'; sha = $h0; src = $File.FullName; dest = $dd0 }
        [IO.File]::Move($File.FullName, $dd0)
        if ((Test-Path -LiteralPath $File.FullName) -or -not (Test-Path -LiteralPath $dd0)) { throw 'the move did not leave exactly one copy' }
        $h1 = (Get-FileHash -LiteralPath $dd0 -Algorithm SHA256).Hash
        if ($h0 -ne $h1) { throw 'SHA-256 changed while moving the leftover copy' }
        Add-Journal @{ name = $File.Name; state = 'done'; sha = $h1; src = $File.FullName; dest = $dd0 }
        Add-Content -LiteralPath $filingLog -Value ('{0:yyyy-MM-dd HH:mm:ss}  identical-duplicate-moved  {1}  sha256 {2}  run {3}' -f (Get-Date), $File.Name, $h1, $RunId) -Encoding utf8
    }
    $archiveByName = @{}      # every archive date: an identical or conflicting copy filed on ANY day is found
    foreach ($af in (Get-ChildItem -LiteralPath $Archive -Filter *.eml -File -Recurse -ErrorAction SilentlyContinue)) { $ak = $af.Name.ToLowerInvariant(); if (-not $archiveByName.ContainsKey($ak)) { $archiveByName[$ak] = [Collections.Generic.List[object]]::new() }; $archiveByName[$ak].Add($af) }
    $windowFile = Join-Path $Pre 'filing-window.json'
    [IO.File]::WriteAllText($windowFile, ([ordered]@{ runId = $RunId; openedAt = (Get-Date).ToUniversalTime().ToString('o') } | ConvertTo-Json), (New-Object Text.UTF8Encoding($false)))      # written BEFORE the unlock: if this run is killed, the next start re-applies protection
    $unlock = $null
    try {
        $unlock = Invoke-Protect '-Unlock' -StoreOnly
        if ($unlock.Code -ne 0) { throw "Could not lift the Windows protection on the store (exit $($unlock.Code)); nothing was filed." }
        [void][IO.Directory]::CreateDirectory($target)
        foreach ($f in $pick) {
            $nk = $f.Name.ToLowerInvariant(); $dest = Join-Path $target $f.Name
            try {
                $before = (Get-FileHash -LiteralPath $f.FullName -Algorithm SHA256).Hash
                if ($before -ne $expectedSha[$nk]) { throw 'the file changed after the gates passed (its SHA-256 differs from the manifest); it was not moved' }
                if ($archiveByName.ContainsKey($nk)) {
                    $same = $false
                    foreach ($af in $archiveByName[$nk]) { if (($af.FullName -notmatch '\\identical-duplicates\\') -and (Get-FileHash -LiteralPath $af.FullName -Algorithm SHA256).Hash -eq $before) { $same = $true } }
                    if ($same) { & $moveDup $f $before; $leftMoved++; $outcome[$nk] = 'an identical copy was already in the archive: the leftover was moved to identical-duplicates'; Write-Log "   identical copy already in the archive, leftover moved to identical-duplicates: $($f.Name)" 'Yellow' }
                    else { $conflictN++; $outcome[$nk] = 'CONFLICT: the archive holds a file with this name but different bytes; both kept'; Write-Log "   CONFLICT (same name, different bytes in the archive), nothing moved: $($f.Name)" 'Red' }
                    continue
                }
                Add-Journal @{ name = $f.Name; state = 'intent'; sha = $before; src = $f.FullName; dest = $dest }
                [IO.File]::Move($f.FullName, $dest)
                if ((Test-Path -LiteralPath $f.FullName) -or -not (Test-Path -LiteralPath $dest)) { throw 'the move did not leave exactly one copy' }
                $after = (Get-FileHash -LiteralPath $dest -Algorithm SHA256).Hash
                if ($before -ne $after) { throw 'SHA-256 changed while filing' }
                Add-Journal @{ name = $f.Name; state = 'done'; sha = $after; src = $f.FullName; dest = $dest }
                Add-Content -LiteralPath $filingLog -Value ('{0:yyyy-MM-dd HH:mm:ss}  filed  {1}  sha256 {2}  run {3}' -f (Get-Date), $f.Name, $after, $RunId) -Encoding utf8
                $done++; $outcome[$nk] = 'filed'
            } catch { $failedN++; if (-not $firstError) { $firstError = $_.Exception.Message }; $outcome[$nk] = 'FAILED: ' + $_.Exception.Message; Write-Log "   FAILED to file $($f.Name): $($_.Exception.Message)" 'Red' }
        }
        foreach ($df in $dupList) {      # leftover incoming copies of mail that is already filed (byte-identical to a real archived copy)
            $dk = $df.Name.ToLowerInvariant()
            try { & $moveDup $df $dupSha[$dk]; $dupMoved++; $outcome[$dk] = 'identical leftover copy moved to identical-duplicates'; Write-Log "   identical leftover copy moved to identical-duplicates: $($df.Name)" 'Yellow' }
            catch { $failedN++; if (-not $firstError) { $firstError = $_.Exception.Message }; $outcome[$dk] = 'FAILED: ' + $_.Exception.Message; Write-Log "   FAILED to move leftover copy $($df.Name): $($_.Exception.Message)" 'Red' }
        }
    } catch { $failedN++; $firstError = $_.Exception.Message }
    finally {
        $re = Invoke-Protect '-Apply' -StoreOnly      # protection goes back on no matter what happened above
        if ($re.Code -eq 0) { [IO.File]::Delete($windowFile) }
        else { $failedN++; $firstError = "Windows protection was NOT re-applied (exit $($re.Code)); double-click CL_Mail_R.bat again, it repairs this first. $firstError" }      # the window file stays, so the next start repairs it
    }
    & $saveDispo $outcome
    # verify after the fix: the audit must balance with the mail in its new place; an audit that cannot run is NOT a pass
    $post = Invoke-Audit
    if ($post.Code -eq 1) { $script:Emergency = $true; return (New-Result 'emergency' ("After filing, the audit reports a MISSING email or an unbalanced table. Read $(Join-Path $Pre 'bob-coverage.md') first. Filed $done (see $filingLog). " + (Get-Short $post.Out 220))) }
    if ($post.Code -ne 0) { return (New-Result 'failed' ("Filed $done, but the post-filing audit could not run, so the list is NOT marked filed and the result is unverified. Dispositions: $(Join-Path $runDir 'dispositions.json'). " + (Get-Short ($post.Out + ' ' + $post.Err) 200))) }
    $dupLeft = $dupIncoming - $dupMoved
    $clean = ($failedN -eq 0 -and $conflictN -eq 0 -and $dupLeft -eq 0 -and $keptBack.Count -eq 0 -and $gone -eq 0 -and $script:IntegrityOk -ne $false)
    if ($clean) { Set-Content -LiteralPath $shaFile -Value $sha -Encoding ascii }       # marked done only when every row is filed or already archived, the audit balanced and protection is back
    $d = "filed $done, identical leftover copies moved to identical-duplicates $($dupMoved + $leftMoved), CONFLICTS $conflictN, not in incoming $gone, kept back $($keptBack.Count), failed $failedN.$keptNote $gateNote Dispositions: $(Join-Path $runDir 'dispositions.json') Log: $filingLog"
    if ($failedN -or $conflictN) { return (New-Result 'failed' ($d + ' First error: ' + $firstError)) }
    if ($dupLeft) { $d += " $dupLeft already-archived name(s) still have an identical copy in incoming, so the list is not marked filed." }
    New-Result $(if ($keptBack.Count -or $gone -or $dupLeft) { 'warn' } else { 'ok' }) $d
}

# ================================================================ STAGES MarkRead and Ledger (Outlook by code, Windows PowerShell 5.1)
function Stage-MarkRead {
    if ($Scheduled) { return (New-Result 'skipped' 'Scheduled runs never mark mail read.') }
    Test-Needs @($OlScript)
    if (-not (Test-Path -LiteralPath $LedgerFile)) { return (New-Result 'skipped' 'No previous ledger to apply.') }
    # the decisions must belong to THIS ledger: right mailbox, and written after the ledger was built (a decision made for an earlier ledger is never replayed).
    # Messages proven logged in Supabase need no decision, so they are marked read either way; stale or missing decisions are simply not used.
    $ldoc = $null
    try { $ldoc = Get-Content -Raw -LiteralPath $LedgerFile -Encoding utf8 | ConvertFrom-Json } catch { return (New-Result 'warn' 'The ledger file cannot be read, so nothing was marked read.') }
    if ([string]$ldoc.mailbox -ine $Mailbox) { return (New-Result 'warn' "The ledger is for '$([string]$ldoc.mailbox)', not $Mailbox. Nothing was marked read.") }
    $genAt = ConvertTo-UtcDto $ldoc.generatedAt
    if ($null -eq $genAt) { return (New-Result 'warn' 'The ledger has no valid generatedAt time. Nothing was marked read.') }
    $useDecisions = $true; $decNote = ''
    if (-not (Test-Path -LiteralPath $DecFile)) { $useDecisions = $false; $decNote = 'no decisions file yet' }
    elseif ((Get-Item -LiteralPath $DecFile).LastWriteTimeUtc -lt $genAt.UtcDateTime.AddMinutes(-1)) { $useDecisions = $false; $decNote = 'the decisions file is OLDER than the ledger (written for an earlier ledger), so it was not used' }
    if (-not $Go) { return (New-Result 'ok' ('PLAN: would mark READ the messages the last run proved logged in Supabase' + $(if ($useDecisions) { ' or validly decided; held and undecided stay unread.' } else { " ($decNote); everything else stays unread." }))) }
    $mrArgs = @('-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', $OlScript, '-MarkRead'); if (-not $useDecisions) { $mrArgs += '-NoDecisions' }
    $mr = Invoke-Child $WinPs $mrArgs 240
    $lines = @($mr.Out -split "`n" | Where-Object { $_ -match '^(STATUS|MARKED READ|Watermark)' })
    $st = if ($lines) { Get-Short ($lines -join ' | ') 300 } else { Get-Short $mr.Out 200 }
    if ($mr.TimedOut) { return (New-Result 'warn' 'Timed out: the Microsoft sign-in may have expired. Double-click CL_Mail_R.bat once and sign in.') }
    if ($mr.Code -eq 0) { return (New-Result 'ok' ($st + $(if ($decNote) { " ($decNote)" } else { '' }))) }
    if ($mr.Code -eq 4 -and -not $useDecisions) { return (New-Result 'ok' ("Messages proven logged in Supabase were marked read; the rest still need a decision and stay unread ($decNote): " + $st)) }
    if ($mr.Code -eq 4) { return (New-Result 'warn' ("Last run's decisions were INCOMPLETE; those messages stay unread and are covered again: " + $st)) }
    New-Result 'warn' ("exit code $($mr.Code): " + $st)
}
function Stage-Ledger {
    if ($Scheduled) { return (New-Result 'skipped' 'Scheduled runs never build the ledger.') }
    Test-Needs @($OlScript)
    if (-not $Go) { return (New-Result 'ok' 'PLAN: would move any old ledger to ledger-history and build a fresh one for every Outlook folder; it becomes current only if it validates.') }
    $t0 = Get-Date
    $histDir = Join-Path $Pre 'ledger-history'
    if (Test-Path -LiteralPath $LedgerFile) {      # a failed build must never leave yesterday's ledger looking current, but yesterday's ledger is kept as history
        [void][IO.Directory]::CreateDirectory($histDir)
        [IO.File]::Move($LedgerFile, (Join-Path $histDir ('outlook-ledger-{0:yyyyMMdd-HHmmss}.json' -f (Get-Date))))
    }
    $lg = Invoke-Child $WinPs @('-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', $OlScript, '-Ledger') 300
    $first = ($lg.Out -split "`n" | Where-Object { $_ -match '^LEDGER:' } | Select-Object -First 1)
    $valid = $false
    if ($lg.Code -eq 0 -and $first -and (Test-Path -LiteralPath $LedgerFile)) {
        try {
            $nd = Get-Content -Raw -LiteralPath $LedgerFile -Encoding utf8 | ConvertFrom-Json
            $gu = ConvertTo-UtcDto $nd.generatedAt
            $valid = ([string]$nd.mailbox -ieq $Mailbox) -and ($null -ne $gu) -and ($gu -ge ([datetimeoffset]($t0.ToUniversalTime())).AddSeconds(-5)) -and ([int]$nd.total -eq @($nd.messages | Where-Object { $_ }).Count)
        } catch { $valid = $false }
    }
    if ($valid) { return (New-Result 'ok' (Get-Short ($first -replace '^LEDGER:\s*', '') 380)) }
    if (Test-Path -LiteralPath $LedgerFile) { [IO.File]::Move($LedgerFile, (Join-Path $Pre ('outlook-ledger.invalid-{0:yyyyMMdd-HHmmss}.json' -f (Get-Date)))) }      # never left as the current ledger; each invalid build keeps its own file (the newest 5 are kept)
    New-Result 'failed' ('Ledger not built or did not validate (exit ' + $lg.Code + '); there is NO current ledger. The previous one is in ' + $histDir + '. ' + (Get-Short $lg.Out 260))
}

# ================================================================ STAGE Drafts (creates UNSENT drafts only; never sends)
function ConvertTo-PlainBody([string]$Html) {      # readable text of a draft's HTML; a link keeps its address in brackets (plain text cannot hide it under a word)
    $t = [regex]::Replace($Html, '(?is)<(script|style).*?</\1>', '')
    $t = [regex]::Replace($t, '(?is)<a\s[^>]*href\s*=\s*["'']([^"'']+)["''][^>]*>(.*?)</a>', '$2 [$1]')
    $t = [regex]::Replace($t, '(?i)<br\s*/?>|</p>|</div>|</li>|</tr>|</h[1-6]>', "`n")
    $t = [regex]::Replace($t, '(?i)<li[^>]*>', '- ')
    $t = [regex]::Replace($t, '<[^>]+>', '')
    $t = [Net.WebUtility]::HtmlDecode($t)
    $t = [regex]::Replace($t, '[ \t]+', ' ')
    ([regex]::Replace($t, '(\r?\n\s*){3,}', "`n`n")).Trim()
}
function Get-FoiaSender($it) {      # the address named in "[send from <address>]" at the top of a FOIA draft, or $null for an ordinary draft
    $m = [regex]::Match((([string]$it.html -replace '<[^>]+>', ' ') -replace '\s+', ' '), '\[send from ([^\]\s]+)\]')
    if ($m.Success) { $m.Groups[1].Value } else { $null }
}
function Get-DraftAdvisories($it) {      # things worth a second look that do NOT stop the draft: the draft is still created, and the line appears in the report
    $adv = [Collections.Generic.List[string]]::new()
    $text = (([string]$it.html -replace '<[^>]+>', ' ') -replace '\s+', ' ')
    if ($text -match '(?i)\b273\b|\b47\s+days\b|\bfirst\s+event\b') { $adv.Add('uses the 273 / 47 days / first-event wording (leave it out of funder mail unless their form requires it)') }
    if ($text -match '(?i)\b(grants?|foundation|funder|funding|loi|letter of inquiry|sponsor(ship)?)\b' -and $text -notmatch '42-3036705') { $adv.Add('talks about funding but does not carry EIN 42-3036705') }
    $adv
}
function Test-DraftItem($it) {
    $why = [Collections.Generic.List[string]]::new()
    $to = @($it.to | Where-Object { $_ })
    if ($to.Count -eq 0) { $why.Add('no "to" address') }
    foreach ($a in @($to) + @($it.cc | Where-Object { $_ })) { if ([string]$a -notmatch '^[^@\s<>]+@[^@\s<>]+\.[^@\s<>]+$') { $why.Add("not an email address: $a") } }
    $subject = [string]$it.subject; $html = [string]$it.html
    if (-not $subject.Trim()) { $why.Add('no subject') }
    if (-not $html.Trim()) { $why.Add('empty body'); return $why }
    $text = [Net.WebUtility]::HtmlDecode([regex]::Replace([regex]::Replace($html, '(?is)<(script|style).*?</\1>', ' '), '<[^>]+>', ' '))      # tags and href targets removed: what a reader SEES
    $text = ($text -replace '\s+', ' ').Trim()
    if ($text -cnotmatch '^(\[send from [^\]]+\]\s*)?Greetings\b') { $why.Add('the body must open with "Greetings [Name]," (never Hello, Hi, Dear or Blessings)') }
    if ($text -match '(?i)https?://|www\.') { $why.Add('a URL is spelled out in the body: put the link under its words with <a href="...">words</a>') }
    if ($subject -match '^(?i)\s*re:' -and -not [string]$it.replyTo) { $why.Add('a "Re:" draft needs "replyTo" (the Message-ID of the mail it answers) so it threads') }
    if (($subject + ' ' + $text) -match '(?i)\bFOIA\b' -and $text -notmatch '\[send from [^\]]+\]') { $why.Add('FOIA reply: put "[send from <address of the FOIA email>]" at the top of the body (the reply goes from the address the FOIA was sent to)') }
    # standing rules from CLAUDE.md and Stephen's memory notes: each one is a "never" that a draft must not break
    if ($text -match '(?i)\baction\s+required\b') { $why.Add('forbidden wording "Action required" (we are asking, not telling; use "We would love your vision for a partnership with ...")') }
    if ($text -match '(?i)\b(date\s+(is\s+)?(tbd|(still\s+)?not\s+(yet\s+)?(locked|set|confirmed|decided)|(still\s+)?to\s+be\s+(determined|set|announced))|not\s+(yet\s+)?(set|locked)\s+(our|the)\s+date|early\s+in\s+(the\s+)?planning)\b') { $why.Add('forbidden wording about the festival date: it is SET, Saturday, July 24, 2027 (CLAUDE.md, Dec 4, 2026)') }
    if ($text -match '(?i)\b(seven\s+hills|7\s+hills)\b') { $why.Add('never name Seven Hills (Stephen, Oct 8, 2026)') }
    if ($text -match '(?i)\brainbow\s+beach(\s+park)?\s+(pac|advisory\s+council)\b|\bobama\b') { $why.Add('never name the Rainbow Beach Park Advisory Council or the Obama Foundation (standing rule)') }
    if ($text -match '(?i)\$\s?10,296[^.]{0,60}\b(received|awarded|granted|deposited|in\s+hand)\b|\b(received|awarded|granted|deposited)\b[^.]{0,60}\$\s?10,296') { $why.Add('never claim the $10,296 as received or awarded (the Park District approved in writing; no cash has arrived)') }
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
    $good = [Collections.Generic.List[object]]::new(); $bad = [Collections.Generic.List[string]]::new()
    foreach ($it in $items) {
        $w = @(Test-DraftItem $it)
        if ($w.Count) { $bad.Add(('"{0}": {1}' -f (Get-Short ([string]$it.subject) 60), ($w -join '; '))) } else { $good.Add($it) }
    }
    # FOIA replies are never put in Outlook: they go from the address the FOIA was sent to, not from stephen@selassiefest.com (CLAUDE.md, Nov 18, 2026). They are written to a paste-ready file instead.
    $foia = [Collections.Generic.List[object]]::new(); $outlookItems = [Collections.Generic.List[object]]::new(); $advList = [Collections.Generic.List[string]]::new()
    foreach ($it in $good) {
        if (Get-FoiaSender $it) { $foia.Add($it) } else { $outlookItems.Add($it) }
        foreach ($a in @(Get-DraftAdvisories $it)) { $advList.Add(('"{0}": {1}' -f (Get-Short ([string]$it.subject) 50), $a)) }
    }
    $note = if ($bad.Count) { " REJECTED $($bad.Count) (fix in $file): " + ($bad -join ' | ') } else { '' }
    $advNote = if ($advList.Count) { " CHECK (still drafted): " + ($advList -join ' | ') } else { '' }
    $foiaFile = Join-Path $Pre 'foia-drafts-paste-ready.md'
    if (-not $Go) { return (New-Result $(if ($bad.Count -or $advList.Count) { 'warn' } else { 'ok' }) ("PLAN: $($good.Count) of $($items.Count) drafts pass the rules: $($outlookItems.Count) would be created in Outlook Drafts (unsent), $($foia.Count) FOIA reply(ies) would be written to $foiaFile (never to Outlook).$note$advNote")) }
    if ($good.Count -eq 0) { return (New-Result 'warn' ("No valid drafts in $file.$note")) }
    $foiaNote = ''
    if ($foia.Count) {
        $md = [Collections.Generic.List[string]]::new()
        $md.Add("# FOIA reply drafts, paste-ready (written $(Get-Date -Format 's') by CL_Mail_R from $file)"); $md.Add('')
        $md.Add('Send each from the address on its "Send from" line (the address the FOIA email was sent to), NEVER from stephen@selassiefest.com and never through rti-outreach. Stephen sends. Thread it with the Message-ID on its "Thread" line.'); $md.Add('')
        $n = 0
        foreach ($it in $foia) {
            $n++
            $body = [regex]::Replace((ConvertTo-PlainBody ([string]$it.html)), '^\s*\[send from [^\]]+\]\s*', '')
            $md.Add("## $n. $([string]$it.subject)"); $md.Add('')
            $md.Add("- Send from: $(Get-FoiaSender $it)"); $md.Add("- To: $((@($it.to | Where-Object { $_ })) -join '; ')")
            if (@($it.cc | Where-Object { $_ }).Count) { $md.Add("- Cc: $((@($it.cc | Where-Object { $_ })) -join '; ')") }
            $md.Add("- Thread (In-Reply-To and References): $(if ([string]$it.replyTo) { [string]$it.replyTo } else { 'none given' })"); $md.Add("- Subject: $([string]$it.subject)"); $md.Add('')
            $md.Add($body); $md.Add('')
        }
        [IO.File]::WriteAllLines($foiaFile, [string[]]$md, (New-Object Text.UTF8Encoding($false)))
        $foiaNote = " $($foia.Count) FOIA reply(ies) NOT created in Outlook: paste-ready text with the address to send from is in $foiaFile."
    }
    if ($outlookItems.Count -eq 0) { return (New-Result $(if ($bad.Count -or $advList.Count) { 'warn' } else { 'ok' }) ("No ordinary drafts to create.$foiaNote$note$advNote")) }
    $tmp = Join-Path $EngState 'drafts-valid.json'
    [IO.File]::WriteAllText($tmp, (ConvertTo-Json -InputObject @($outlookItems) -Depth 8), (New-Object Text.UTF8Encoding($false)))
    $dr = Invoke-Child $WinPs @('-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', $OlScript, '-CreateDrafts', $tmp) 300
    $sum = ($dr.Out -split "`n" | Where-Object { $_ -match '^DRAFTS:' } | Select-Object -First 1)
    if ($dr.TimedOut -or -not $sum) { return (New-Result 'failed' ('Draft creation did not finish (exit ' + $dr.Code + '). ' + (Get-Short $dr.Out 260))) }
    if ($dr.Code -ne 0) { return (New-Result 'failed' ($sum + ' ' + (Get-Short $dr.Out 260) + $foiaNote + $note)) }
    New-Result $(if ($bad.Count -or $advList.Count) { 'warn' } else { 'ok' }) ($sum + $foiaNote + $note + $advNote)
}

# ================================================================ run the stages, record, report, exit
function Send-FailureNotice([int]$Count, [string]$Detail) {      # ONE email to Stephen per failure streak: the rti-outreach "notify" action (its recipient is fixed to Stephen there). Any problem is only logged; the secret is never printed.
    try {
        $secretFile = Join-Path $Repo 'legal\documents-inbox\rti-sign-admin-secret.txt'
        if (-not (Test-Path -LiteralPath $secretFile)) { Write-Log 'Failure notice not sent: the secret file is missing.' 'Yellow'; return $false }
        $line = Get-Content -LiteralPath $secretFile -TotalCount 1; $secret = $line.Substring($line.IndexOf('=') + 1).Trim()
        $signin = if (Test-Path -LiteralPath $SignInMarker) { ' The cause looks like the Microsoft sign-in: double-click CL_Mail_R.bat, press G once and sign in.' } else { '' }
        $html = '<p>Greetings Stephen,</p><p>The hourly mail engine has failed ' + $Count + ' times in a row.' + [Net.WebUtility]::HtmlEncode($signin) + '</p><p>' + [Net.WebUtility]::HtmlEncode((Get-Short $Detail 400)) + '</p><p>Sent by the mail engine code, not by Claude.</p>'
        $body = @{ secret = $secret; action = 'notify'; subject = "CL mail engine: $Count hourly runs in a row failed"; html = $html; text = ("The hourly mail engine failed $Count times in a row.$signin " + (Get-Short $Detail 400)) } | ConvertTo-Json -Compress
        $r = Invoke-RestMethod -Method Post -Uri 'https://xdjbgcqaynnzykrglgnf.supabase.co/functions/v1/rti-outreach' -ContentType 'application/json; charset=utf-8' -Body ([Text.Encoding]::UTF8.GetBytes($body)) -TimeoutSec 60
        return [bool]$r.ok
    } catch { Write-Log ('Failure notice not sent: ' + $_.Exception.Message) 'Yellow'; return $false }
}
function Update-FailureCounter([bool]$RunOk, [string]$Detail) {      # consecutive failed hourly runs; the notice goes out at the second one, once per streak; any good run resets it
    $st = @{ fails = 0; first = ''; sent = $false }
    if (Test-Path -LiteralPath $FailFile) { try { $o = Get-Content -Raw -LiteralPath $FailFile -Encoding utf8 | ConvertFrom-Json; $st.fails = [int]$o.fails; $st.first = [string]$o.first; $st.sent = [bool]$o.sent } catch { } }
    if ($RunOk) {
        if ($st.fails -gt 0) { Write-Log "The mail engine is good again after $($st.fails) failed run(s) in a row." }
        $st = @{ fails = 0; first = ''; sent = $false }
    } else {
        $st.fails++; if (-not $st.first) { $st.first = (Get-Date).ToString('s') }
        if ($st.fails -ge 2 -and -not $st.sent) { if (Send-FailureNotice $st.fails $Detail) { $st.sent = $true } }
    }
    Save-Json $FailFile ([ordered]@{ fails = $st.fails; first = $st.first; sent = $st.sent; updatedAt = (Get-Date).ToString('s') })
}
function Invoke-Retention {      # keeps the engine's OWN scratch from growing without limit (log, per-run proof folders). Never touches mail, the filing journal or the filing log.
    try {
        if ((Test-Path -LiteralPath $LogFile) -and (Get-Item -LiteralPath $LogFile).Length -gt 2MB) { [IO.File]::Move($LogFile, ($LogFile -replace '\.txt$', ('-{0:yyyyMMdd-HHmmss}.old.txt' -f (Get-Date)))) }
        foreach ($ol in @(Get-ChildItem -LiteralPath $Pre -Filter 'mail-engine-r-log-*.old.txt' -File | Sort-Object LastWriteTime -Descending | Select-Object -Skip 5)) { Remove-Item -LiteralPath $ol.FullName -Force }
        foreach ($ov in @(Get-ChildItem -LiteralPath $Pre -Filter 'outlook-ledger.invalid-*.json' -File | Sort-Object LastWriteTime -Descending | Select-Object -Skip 5)) { Remove-Item -LiteralPath $ov.FullName -Force }
        $runsDir = Join-Path $Pre 'runs'
        if (Test-Path -LiteralPath $runsDir) { foreach ($od in @(Get-ChildItem -LiteralPath $runsDir -Directory | Where-Object { $_.Name -match '^\d{8}-\d{6}-[0-9a-f]{6}$' } | Sort-Object Name -Descending | Select-Object -Skip 30)) { Remove-Item -LiteralPath $od.FullName -Recurse -Force } }
    } catch { Write-Log "Clean-up of old logs and run folders skipped: $($_.Exception.Message)" 'Yellow' }
}
function Save-State([string]$Phase) {
    try { Save-Json $StateFile ([ordered]@{ runId = $RunId; phase = $Phase; mode = $(if ($Go) { 'go' } else { 'plan' }); startedAt = $started.ToString('s'); updatedAt = (Get-Date).ToString('s'); stages = @($results | ForEach-Object { @{ name = $_.name; status = $_.status } }) }) } catch { }
}
function Invoke-EngineStage([string]$Name, [scriptblock]$Body) {
    if ($Name -notin $want) { $results.Add([pscustomobject]@{ name = $Name; status = 'skipped'; detail = 'not selected for this run'; seconds = 0 }); return }
    Save-State $Name
    $sw = [Diagnostics.Stopwatch]::StartNew()
    try { $r = @(& $Body)[-1] } catch { $r = New-Result 'failed' ($_.Exception.GetBaseException().Message) }
    if (-not $r -or -not $r.Status) { $r = New-Result 'failed' 'the stage returned no result' }
    # you approved filing (F in the launcher, or the CL_Go double-click) and the File stage refused for a REASON: that is a warning, never a quiet success.
    # Nothing to file (no list queued, or the list was already filed) is not a refusal.
    if ($Name -eq 'File' -and $Go -and $ApproveFiling -and $r.Status -eq 'skipped' -and $r.Detail -notmatch '^(No filing list|This filing list was already filed)') { $r = New-Result 'warn' ('NOTHING WAS FILED: ' + $r.Detail) }
    $color = switch ($r.Status) { 'ok' { 'Green' } 'warn' { 'Yellow' } 'skipped' { 'Yellow' } default { 'Red' } }
    Write-Log ('[{0}] {1}: {2}' -f $r.Status.ToUpper(), $Name, $r.Detail) $color
    $results.Add([pscustomobject]@{ name = $Name; status = $r.Status; detail = $r.Detail; seconds = [int]$sw.Elapsed.TotalSeconds })
}

if ($SelfTest) {      # no Microsoft sign-in, nothing moved or saved: checks the partner list, the matching and that every file the engine needs exists
    try {
        $ok = $true
        $null = Update-PartnerList
        $ps = Get-PartnerSenders
        Write-Host ("Partner list: {0} addresses, {1} domains, {2} platform senders (saved {3})." -f $ps.Emails.Count, $ps.Domains.Count, $ps.Platform.Count, $ps.Saved)
        foreach ($sample in (@('stephen@selassiefest.com', 'someone@gmail.com') + @($ps.Emails | Select-Object -First 3))) {
            Write-Host ('  {0,-55} => {1}' -f $sample, $(if ($w = Test-PartnerSender $ps $sample) { $w } else { 'not a partner' }))
        }
        $need = @($PartnerFile, $Compiler, $OlScript) + @('bob-reconcile.py', 'bob-vault.py', 'bob-protect.ps1', 'autopilot-verify.py', 'email-facts-run.ps1', 'email-facts-check.py', 'email-facts-fetch.py' | ForEach-Object { Join-Path $Scripts $_ })
        foreach ($n in $need) { if (Test-Path -LiteralPath $n) { Write-Host "  found    $n" } else { $ok = $false; Write-Host "  MISSING  $n" -ForegroundColor Red } }
        try { Write-Host "  python   $(Get-Python)" } catch { $ok = $false; Write-Host '  MISSING  python' -ForegroundColor Red }
        if (Test-Path -LiteralPath $WinPs) { Write-Host "  found    $WinPs (Windows PowerShell 5.1: protection, ledger and drafts run in it)" } else { $ok = $false; Write-Host "  MISSING  $WinPs" -ForegroundColor Red }
        if (Get-Command supabase -ErrorAction SilentlyContinue) { Write-Host '  found    supabase CLI on PATH (partner list refresh, Supabase gate)' } else { $ok = $false; Write-Host '  MISSING  supabase CLI is not on PATH: the partner list cannot refresh and no mail can be proven logged' -ForegroundColor Red }
        if (Get-Module -ListAvailable -Name Microsoft.Graph.Authentication) { Write-Host '  found    Microsoft.Graph.Authentication module' } else { Write-Host '  NOTE     Microsoft.Graph.Authentication is not installed: P will show Sort and Export FAILED until you press G once (G installs it). Not counted as a problem.' -ForegroundColor Yellow }
        Write-Host "  powershell $($PSVersionTable.PSVersion) at $PSHOME"
        $sv = [datetime]::MinValue
        if ([datetime]::TryParse([string]$ps.Saved, [Globalization.CultureInfo]::InvariantCulture, [Globalization.DateTimeStyles]::None, [ref]$sv)) {
            $age = ((Get-Date) - $sv).TotalHours
            if ($age -gt 24) { Write-Host ("  NOTE     the saved partner list is {0:N0} hours old; G refreshes it from the live database." -f $age) -ForegroundColor Yellow }
        } else { Write-Host '  NOTE     the saved partner list has no readable savedAt time.' -ForegroundColor Yellow }
        Write-Host $(if ($ok) { 'Self-test passed. No Microsoft sign-in, nothing moved.' } else { 'Self-test FOUND PROBLEMS (red lines above).' }) -ForegroundColor $(if ($ok) { 'Green' } else { 'Red' })
    } finally { foreach ($x in $locks) { $x.Dispose() } }
    exit $(if ($ok) { 0 } else { 1 })
}

if ($AcknowledgeConflicts) {      # Stephen's key A in CL_Mail_R.bat. Without -Go it only LISTS the unresolved filing conflicts; with -Go it records that he has seen them, so they stop blocking filing. The audit (MISSING check) and the vault still guard every email; nothing is moved, renamed or deleted.
    $ackCode = 0
    try {
        $rc = Resolve-InterruptedFiling
        foreach ($n in $rc.Notes) { Write-Host "  $n" -ForegroundColor Yellow }
        $cl = @($rc.Conflicts)
        if ($cl.Count -eq 0) { Write-Host 'No unresolved filing conflict. Nothing to acknowledge.' -ForegroundColor Green }
        elseif (-not $Go) { Write-Host ("{0} unresolved filing conflict(s), listed above. Nothing was changed. If you have looked at them (copy any missing mail back from C:\Users\mkepr\Documents\BOB-vault), run A again and press Y." -f $cl.Count) -ForegroundColor Yellow }
        else {
            foreach ($c in $cl) {
                Add-Journal @{ name = [string]$c.name; state = 'acknowledged'; sha = [string]$c.sha; resolves = [string]$c.run; by = [string]$env:USERNAME }
                Write-Log ("Filing conflict acknowledged by {0}: {1} (run {2})" -f $env:USERNAME, $c.name, $c.run) 'Yellow'
            }
            Write-Host ("{0} filing conflict(s) acknowledged and recorded in filing-journal.jsonl. The next run no longer stops on them." -f $cl.Count) -ForegroundColor Green
        }
    } catch { $ackCode = 1; Write-Host ('Acknowledge failed: ' + $_.Exception.GetBaseException().Message) -ForegroundColor Red }
    finally { foreach ($x in $locks) { $x.Dispose() } }
    exit $ackCode
}

try {
    Write-Log ('Mail engine R start (run {0}). Mode: {1}. Stages: {2}.' -f $RunId, $(if ($Go) { 'GO (changes allowed)' } else { 'PLAN (nothing is changed)' }), ($want -join ', ')) 'Cyan'
    if ($Go) { Invoke-Retention }
    if ($Go) {      # protection and the filing journal are repaired FIRST, under the lock, before any stage (scheduled runs included) changes anything
        try { $script:Recovery = Resolve-InterruptedFiling }
        catch { $script:Recovery = [pscustomobject]@{ Bad = $true; Notes = @("the recovery check crashed: $($_.Exception.GetBaseException().Message)") } }
        if ($script:Recovery.Bad -or $script:Recovery.Notes.Count) {
            $rs = if ($script:Recovery.Bad) { 'failed' } else { 'warn' }
            $rd = ($script:Recovery.Notes -join ' | ')
            Write-Log ('[{0}] Recovery: {1}' -f $rs.ToUpper(), $rd) $(if ($rs -eq 'failed') { 'Red' } else { 'Yellow' })
            $results.Add([pscustomobject]@{ name = 'Recovery'; status = $rs; detail = $rd; seconds = 0 })
        }
    }
    Invoke-EngineStage 'Sort'      { Stage-Sort }
    Invoke-EngineStage 'Export'    { Stage-Export }
    Invoke-EngineStage 'Gmail'     { Stage-Gmail }
    Invoke-EngineStage 'Triage'    { Stage-Triage }
    Invoke-EngineStage 'Clear'     { Stage-Clear }
    Invoke-EngineStage 'Integrity' { Stage-Integrity }
    $rest = [ordered]@{ File = { Stage-File }; MarkRead = { Stage-MarkRead }; Ledger = { Stage-Ledger }; Drafts = { Stage-Drafts } }
    foreach ($n in $rest.Keys) {
        if ($script:Emergency) { $results.Add([pscustomobject]@{ name = $n; status = 'skipped'; detail = 'EMERGENCY: nothing further is touched.'; seconds = 0 }); continue }
        Invoke-EngineStage $n $rest[$n]      # if File itself raises EMERGENCY the loop skips the rest
    }
} finally {
    $badCount = @($results | Where-Object { $_.status -in @('failed', 'emergency') }).Count
    Save-Json $ResultFile ([ordered]@{
        runId = $RunId; startedAt = $started.ToString('s'); finishedAt = (Get-Date).ToString('s'); mode = $(if ($Go) { 'go' } else { 'plan' })
        scheduled = [bool]$Scheduled; ok = ($badCount -eq 0); emergency = $script:Emergency; stages = @($results)
    })
    Save-State 'finished'
    if ($Scheduled) {      # a short history of the hourly reports (the report file itself is overwritten every hour): the newest 72
        try {
            $hd = Join-Path $Pre 'scheduled-history'; [void][IO.Directory]::CreateDirectory($hd)
            Copy-Item -LiteralPath $ResultFile -Destination (Join-Path $hd ('mail-run-r-scheduled-{0:yyyyMMdd-HHmmss}.json' -f (Get-Date))) -Force
            foreach ($oh in @(Get-ChildItem -LiteralPath $hd -File | Sort-Object LastWriteTime -Descending | Select-Object -Skip 72)) { Remove-Item -LiteralPath $oh.FullName -Force }
        } catch { }
    }
    foreach ($x in $locks) { $x.Dispose() }
}
try {      # failure streak: only hourly (scheduled) runs count as failures; a good manual full run also resets it
    $failDetail = (@($results | Where-Object { $_.status -in @('failed', 'emergency') } | ForEach-Object { "$($_.name): $($_.detail)" }) -join ' | ')
    if ($Scheduled) { Update-FailureCounter ([string]::IsNullOrEmpty($failDetail)) $failDetail }
    elseif ($Go -and -not $Stage -and [string]::IsNullOrEmpty($failDetail)) { Update-FailureCounter $true '' }
} catch { }
if (-not $Scheduled) {
    try {      # watchdog (Dec 14, 2026): the hourly job once failed for days without anyone seeing it
        $rf = Join-Path $Pre 'mail-run-r-scheduled.json'
        $age = if (Test-Path -LiteralPath $rf) { ((Get-Date) - (Get-Item -LiteralPath $rf).LastWriteTime).TotalHours } else { [double]::PositiveInfinity }
        if ($age -gt 3) {
            $last = try { (Get-ScheduledTaskInfo -TaskName $TaskName).LastTaskResult } catch { 'task not found' }
            Write-Host ''
            Write-Host ("WARNING: the hourly mail job has not reported for {0:N0} hours (last task result: {1}). Mail is NOT being saved between your runs. If the PC was just switched on, this clears within an hour; otherwise press I to reinstall the job." -f $age, $last) -ForegroundColor Red
        }
    } catch { Write-Host ('WARNING: could not check the hourly mail job: ' + $_.Exception.Message) -ForegroundColor Red }
    Write-Host ''
    $fileRes = @($results | Where-Object { $_.name -eq 'File' })[0]      # the answer to "was anything filed?" on its own line, so an all-clear below can never be read as "filed"
    if ($fileRes -and $Go) { Write-Host ('FILING: ' + ([string]$fileRes.status).ToUpper() + ' - ' + (Get-Short ([string]$fileRes.detail) 220)) -ForegroundColor $(if ($fileRes.status -eq 'ok') { 'Green' } else { 'Yellow' }) }
    Write-Host ('RESULT: ' + $(if ($script:Emergency) { 'EMERGENCY' } elseif (@($results | Where-Object { $_.status -eq 'failed' }).Count) { 'FAILED (see the red lines above)' } elseif (@($results | Where-Object { $_.status -eq 'warn' }).Count) { 'DONE with warnings' } else { 'DONE' }) + "   Report: $ResultFile") -ForegroundColor Cyan
}
if ($script:Emergency) { exit 2 }
if (@($results | Where-Object { $_.status -eq 'failed' }).Count) { exit 1 }
if (@($results | Where-Object { $_.status -eq 'warn' }).Count) { exit 3 }      # finished, but something needs a look: the launcher must not say "nothing needs you"
exit 0
