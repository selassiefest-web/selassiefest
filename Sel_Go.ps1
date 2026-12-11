# Sel_Go.ps1   ONE click: Sel_Go.bat   (Dec 9, 2026). IDENTICAL to CL_Go.ps1 except the Claude login: Sel_ = stephen@selassiefest.com (default sign-in folder),
# CL_ = clrainfordlpm1@gmail.com (.claude-clwelding). It shares CL_Go's lock and run files, so the two can never run at once. Replaces Open-Claude-Here.
#
# Auto mode (default, Sel_Go.bat): the unattended daily job.
#   0 one session at a time (lock)   1 required files   2 checks with timeouts (account, git, Supabase, Chrome, store ignored)
#   3 EMERGENCY gate BEFORE anything is touched   4 CL_Mail_R.ps1 (sort, export, audit, vault, protection, gated filing; result read from mail-run-r.json)
#   5 Outlook by code: mark last run's proven mail read, then a fresh ledger. A failed build deletes the stale ledger and says so to Claude.
#   6 last result (TODAY.md + progress file, with freshness)   7 Claude on CL_Autopilot.md   8 after Claude exits: did the run really finish?
# Continue mode (press C in Sel_Go.bat): fast. Claude reads TODAY.md and the open handoffs, summarizes, asks how to proceed. Touches no mail.
# Every stage is written as  RAN / SKIPPED / FAILED + the reason  to Claude outputs\preflight\launcher-lines.txt (dry run: launcher-lines.dryrun.txt).
# Switches: -DryRun (mail engine in PLAN mode: nothing is changed, but Sort and Export still sign in to Outlook read-only; no lock, no Claude)  -NoMail  -NoOutlook  -NoClaude  -Force (ignore a stuck lock)
param(
    [ValidateSet('Auto', 'Continue')][string]$Mode = 'Auto',
    [switch]$DryRun, [switch]$NoMail, [switch]$NoOutlook, [switch]$NoClaude, [switch]$Force,
    [int]$EngineTimeoutMinutes = 25
)
$ErrorActionPreference = 'Continue'
$sw = [Diagnostics.Stopwatch]::StartNew()
$startTime = Get-Date
$Email    = 'stephen@selassiefest.com'     # the Claude login for THIS launcher (Sel_). CL_Go uses clrainfordlpm1@gmail.com
$Project  = $PSScriptRoot
$Config   = Join-Path $HOME '.claude'      # the DEFAULT Claude sign-in folder; its account record is $HOME\.claude.json
$Downloads = Join-Path $HOME 'Downloads'
$Documents = Join-Path $HOME 'Documents'
$Store    = Join-Path $Project 'mail-store'
$Pre      = Join-Path $Project 'Claude outputs\preflight'
$Today    = Join-Path $Project 'Claude outputs\TODAY.md'
$Progress = Join-Path $Pre 'autopilot-progress.md'
$LockFile = Join-Path $Pre 'go.lock'
$Log      = Join-Path $Pre $(if ($DryRun) { 'launcher-lines.dryrun.txt' } else { 'launcher-lines.txt' })
$Utf8 = New-Object System.Text.UTF8Encoding($false)
$script:rows = @(); $script:bad = 0; $script:warn = 0; $script:stop = $false; $script:lockHeld = $false

[void][IO.Directory]::CreateDirectory($Pre)
[IO.File]::WriteAllText($Log, ("Launcher run {0:yyyy-MM-dd HH:mm:ss}  mode {1}{2}`r`n" -f $startTime, $Mode, $(if ($DryRun) { ' DRY RUN' } else { '' })), $Utf8)

# ---------- output: every line is shown AND saved for Claude ----------
function Short([string]$s, [int]$n = 300) { $t = ($s -replace '\s+', ' ').Trim(); if ($t.Length -gt $n) { $t.Substring(0, $n) + '...' } else { $t } }
function Row([string]$Name, [string]$Status, [string]$Detail) {
    $tag = switch ($Status) { 'ok' { '[RAN]    ' } 'warn' { '[RAN !]  ' } 'skip' { '[SKIPPED]' } 'fail' { '[FAILED] ' } default { '[STOP]   ' } }
    $color = switch ($Status) { 'ok' { 'Green' } 'warn' { 'Yellow' } 'skip' { 'DarkGray' } default { 'Red' } }
    if ($Status -eq 'fail' -or $Status -eq 'stop') { $script:bad++ } elseif ($Status -eq 'warn') { $script:warn++ }
    if ($Status -eq 'stop') { $script:stop = $true }
    $line = "$tag $Name : $Detail"
    Write-Host ("  " + $line) -ForegroundColor $color
    [IO.File]::AppendAllText($Log, $line + "`r`n", $Utf8)
    $script:rows += [pscustomobject]@{ Name = $Name; Status = $Status; Detail = $Detail }
}
function Head([string]$m) { Write-Host ''; Write-Host $m -ForegroundColor Cyan }
# ---------- run-state.json: ONE record of this run (run ID, every phase with its time and result, later the code-judged verdict) ----------
$RunId = $startTime.ToString('yyyyMMdd-HHmmss')
$StateFile = Join-Path $Pre $(if ($DryRun) { 'run-state.dryrun.json' } else { 'run-state.json' })
$script:state = [ordered]@{ runId = $RunId; mode = $Mode; dryRun = [bool]$DryRun; startedAt = $startTime.ToString('s'); phase = 'start'; phases = @(); verdict = '' }
function Set-Phase([string]$Name, [string]$Status = 'ok', [string]$Detail = '') {
    $script:state.phase = $Name
    $script:state.phases = @($script:state.phases) + @([ordered]@{ name = $Name; status = $Status; at = (Get-Date).ToString('s'); detail = $Detail })
    try { [IO.File]::WriteAllText($StateFile, ($script:state | ConvertTo-Json -Depth 8), $Utf8) } catch { }
}
function Release-Lock { if ($script:lockHeld) { try { [IO.File]::Delete($LockFile) } catch { }; $script:lockHeld = $false } }
function Stop-Run([string]$Why) {
    Write-Host ''; Write-Host $Why -ForegroundColor Red
    [IO.File]::AppendAllText($Log, "STOPPED: $Why`r`n", $Utf8)
    Release-Lock
    if (-not $DryRun) { Read-Host 'Press Enter to close' | Out-Null }
    exit 1
}

# ---------- child processes with a hard timeout ----------
function Quote-Arg([string]$a) { if ($a -match '[\s"]') { '"' + ($a -replace '"', '\"') + '"' } else { $a } }
function Invoke-Child([string]$Exe, [string[]]$ArgList, [int]$TimeoutSec) {       # output captured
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
function Invoke-Visible([string]$Exe, [string[]]$ArgList, [int]$TimeoutSec) {       # output stays on screen
    $p = Start-Process -FilePath $Exe -ArgumentList (($ArgList | ForEach-Object { Quote-Arg $_ }) -join ' ') -NoNewWindow -PassThru
    $null = $p.Handle
    if (-not $p.WaitForExit($TimeoutSec * 1000)) { & taskkill.exe /PID $p.Id /T /F 2>&1 | Out-Null; return [pscustomobject]@{ Code = -1; TimedOut = $true } }
    [pscustomobject]@{ Code = $p.ExitCode; TimedOut = $false }
}
function Wait-JobSafe($Job, [int]$Sec) {
    if (Wait-Job $Job -Timeout $Sec) { $r = Receive-Job $Job; Remove-Job $Job -Force; return $r }
    Stop-Job $Job; Remove-Job $Job -Force; return $null
}
function Get-FirstLine([string]$Path) { if (Test-Path -LiteralPath $Path) { (Get-Content -LiteralPath $Path -Encoding UTF8 | Where-Object { $_.Trim() } | Select-Object -First 1) } else { '' } }
function Get-LastLine([string]$Path) { if (Test-Path -LiteralPath $Path) { (Get-Content -LiteralPath $Path -Encoding UTF8 | Where-Object { $_.Trim() } | Select-Object -Last 1) } else { '' } }

# ---------- environment ----------
try { [Console]::OutputEncoding = [System.Text.Encoding]::UTF8 } catch { }
$env:PYTHONUTF8 = '1'
foreach ($p in @((Join-Path $HOME 'scoop\shims'), (Join-Path $HOME 'AppData\Local\Python\bin'), (Join-Path $HOME '.local\bin'), 'C:\Program Files\Git\cmd', 'C:\Program Files\nodejs')) {
    if ((Test-Path $p) -and ($env:PATH -notlike "*$p*")) { $env:PATH = "$p;$env:PATH" }
}
Remove-Item Env:CLAUDE_CONFIG_DIR -ErrorAction SilentlyContinue      # Sel_ uses the default sign-in, never the CLWELDING folder
$env:AI_AGENT = 'claude-code'
Set-Location -LiteralPath $Project
$Host.UI.RawUI.WindowTitle = "Claude Code - SEL (stephen@selassiefest.com) | $Mode | selassiefest"
Head ("Claude Code one-click start, mode $Mode" + $(if ($DryRun) { ' (DRY RUN: nothing is changed)' } else { '' }))

# ======================================================================================
# 0. ONE SESSION AT A TIME
# ======================================================================================
if (Test-Path -LiteralPath $LockFile) {
    $held = (Get-Content -LiteralPath $LockFile -TotalCount 1 -ErrorAction SilentlyContinue)
    $pidHeld = 0; $when = [datetime]::MinValue
    if ($held -match '^(\d+)\|(.+)$') { $pidHeld = [int]$Matches[1]; [void][datetime]::TryParse($Matches[2], [ref]$when) }
    $alive = ($pidHeld -gt 0) -and (Get-Process -Id $pidHeld -ErrorAction SilentlyContinue) -and (((Get-Date) - $when).TotalHours -lt 12)
    if ($alive -and -not $Force) {
        if ($Mode -eq 'Auto' -and -not $DryRun) { Stop-Run "Another autopilot start is already running (process $pidHeld, started $when). Two at once would overwrite each other's ledger, notes and tracker writes. Close that window, or add -Force if it is dead." }
        Row 'Lock' 'warn' "another autopilot start is running (process $pidHeld since $when); this $Mode start does not take the lock"
    } elseif ($alive) { Row 'Lock' 'warn' 'a live lock was ignored because of -Force' }
    else { Row 'Lock' 'ok' 'an old lock from a dead or very old start was cleared' }
}
if ($Mode -eq 'Auto' -and -not $DryRun) {
    [IO.File]::WriteAllText($LockFile, ("{0}|{1:s}" -f $PID, $startTime), $Utf8); $script:lockHeld = $true
    Row 'Lock' 'ok' "taken by process $PID"
}

try {
# ======================================================================================
# 1. REQUIRED FILES (before any work)
# ======================================================================================
Head '1. Required files'
$need = @('CL_Continue.md')
if ($Mode -eq 'Auto') {
    $need = @('CL_Autopilot.md', 'CL_Mail_R.ps1', 'scripts\run-verify.ps1', 'scripts\email-facts-check.py', 'scripts\email-facts-fetch.py', 'scripts\email-facts-run.ps1', 'scripts\outlook-ledger.ps1', 'scripts\autopilot-verify.py', 'scripts\bob-reconcile.py', 'scripts\bob-vault.py', 'scripts\bob-protect.ps1', '.claude\hooks\guard-bob.py', '.claude\settings.json')
}
$missing = @($need | Where-Object { -not (Test-Path -LiteralPath (Join-Path $Project $_)) })
if ($missing.Count) { Row 'Required files' 'stop' ('missing: ' + ($missing -join '; ')); Stop-Run 'A required file is missing. Nothing was started and nothing was touched.' }
Row 'Required files' 'ok' "$($need.Count) present"
$claudeCmd = Get-Command claude -ErrorAction SilentlyContinue
if ($claudeCmd) { Row 'Claude Code' 'ok' ((claude --version 2>&1) -join ' ') } else { Row 'Claude Code' 'stop' "'claude' is not on PATH"; Stop-Run 'Claude Code was not found.' }
$pwshCmd = Get-Command pwsh -ErrorAction SilentlyContinue
if ($Mode -eq 'Auto' -and -not $NoMail) { if ($pwshCmd) { Row 'PowerShell 7' 'ok' $pwshCmd.Source } else { Row 'PowerShell 7' 'stop' 'pwsh (7.4+) not found: the mail engine needs it'; Stop-Run 'Install PowerShell 7 (double-click CL_Mail_R.bat installs it), then start again.' } }

# ======================================================================================
# 2. CHECKS (background, each with a timeout)
# ======================================================================================
Head '2. Checks'
$jobSupabase = $null
if (Get-Command supabase -ErrorAction SilentlyContinue) {
    $jobSupabase = Start-Job -ArgumentList $Project -ScriptBlock {
        param($proj); Set-Location -LiteralPath $proj; $out = ''
        foreach ($try in 1..5) {
            $out = ((supabase db query --linked --agent yes "select 1 as ok" 2>&1) | ForEach-Object { "$_" }) -join "`n"
            if ($out -match '"ok":\s*1') { return [pscustomobject]@{ ok = $true; tries = $try; out = $out } }
            if ($try -lt 5) { Start-Sleep -Seconds (4 * $try) }
        }
        [pscustomobject]@{ ok = $false; tries = 5; out = $out }
    }
} else { Row 'Supabase' 'warn' "'supabase' is not on PATH" }
$jobGit = Start-Job -ArgumentList $Project -ScriptBlock {
    param($proj); Set-Location -LiteralPath $proj
    git fetch --quiet origin 2>&1 | Out-Null
    [pscustomobject]@{ branch = (git rev-parse --abbrev-ref HEAD 2>$null); counts = "$(git rev-list --left-right --count origin/main...HEAD 2>$null)"; dirty = @(git status --porcelain 2>$null | Where-Object { $_ -notmatch '^\?\?' }).Count }
}
# account
$acct = $null
try { $cj = Join-Path $HOME '.claude.json'; if (Test-Path $cj) { $acct = ((Get-Content -Raw -LiteralPath $cj -Encoding UTF8) | ConvertFrom-Json).oauthAccount.emailAddress } } catch { }
if (-not (Test-Path $Config)) { Row 'Claude account' 'fail' "config folder $Config is missing: Claude would ask you to sign in" }
elseif ($acct -ieq $Email) { Row 'Claude account' 'ok' $acct }
elseif ($acct) { Row 'Claude account' 'stop' "signed in as $acct, not $Email" }
else { Row 'Claude account' 'warn' "could not read the signed-in account; after start type /status and check it says $Email" }
# chrome
if (Get-Process chrome -ErrorAction SilentlyContinue) { Row 'Chrome' 'ok' 'Chrome is running (the launcher cannot see the Claude extension; Claude reports it if the Chrome tools are missing)' }
else { Row 'Chrome' 'warn' "Chrome is not running: Gmail cannot be read. Open Chrome profile 'selassiefest.com' (Profile 43), signed in to claude.ai as $Email with the Claude extension installed, then type /chrome in Claude." }
if (Get-Command python -ErrorAction SilentlyContinue) { Row 'Python' 'ok' 'on PATH' } else { Row 'Python' 'warn' 'not on PATH (the mail engine and gates need it)' }
# mail store ignored by git
if (Test-Path -LiteralPath $Store) {
    & git -C $Project check-ignore -q 'mail-store/incoming/x.eml' 2>&1 | Out-Null
    if ($LASTEXITCODE -eq 0) { Row 'Mail store' 'ok' 'ignored by git (never committed or pushed)' } else { Row 'Mail store' 'stop' "NOT ignored by git: do not commit anything until .gitignore is fixed ($Store)" }
} else { Row 'Mail store' 'fail' "folder missing: $Store" }
# collect
$g = if ($jobGit) { Wait-JobSafe $jobGit 90 } else { $null }
if ($g -and $g.branch) {
    $behind = 0; $ahead = 0; if ($g.counts) { $c = $g.counts -split '\s+'; $behind = [int]$c[0]; $ahead = [int]$c[1] }
    if ($ahead -eq 0 -and $behind -eq 0) { Row 'Git' 'ok' "$($g.branch) is level with origin/main; $($g.dirty) modified tracked file(s)" } else { Row 'Git' 'warn' "$($g.branch) is $ahead ahead / $behind behind origin/main" }
} else { Row 'Git' 'warn' 'no answer within 90 s, or not a repository' }
if ($jobSupabase) {
    $s = Wait-JobSafe $jobSupabase 150
    if ($s -and $s.ok) { Row 'Supabase' 'ok' ('logged in, project linked' + $(if ($s.tries -gt 1) { " (took $($s.tries) tries)" } else { '' })) }
    else {
        $raw = if ($s) { [string]$s.out } else { 'no answer within 150 s' }
        [IO.File]::WriteAllText((Join-Path $Pre 'supabase-last-error.txt'), $raw, $Utf8)
        Row 'Supabase' 'warn' ('test failed (the mail gates will refuse to file without it): ' + (Short $raw 200) + ' | if it says login/unauthorized: supabase login, then supabase link, in ' + $Project)
    }
}
$stray = @(Get-ChildItem -LiteralPath $Downloads -Filter *.eml -File -ErrorAction SilentlyContinue)
if ($stray.Count) { Row 'Stray mail' 'warn' ("$($stray.Count) .eml in Downloads outside the mail store: " + (($stray | Select-Object -First 3 | ForEach-Object { $_.Name }) -join '; ')) } else { Row 'Stray mail' 'ok' 'none in Downloads' }

# ======================================================================================
# 3. EMERGENCY GATE: nothing below touches mail or the mailbox if this trips
# ======================================================================================
if ($script:stop) { Set-Phase 'checks' 'stop' 'a red STOP item'; Stop-Run 'A red STOP item above (wrong Claude account, mail store not ignored by git) must be fixed first. Nothing was touched; Claude was not started.' }
Set-Phase 'checks' $(if ($script:bad -gt 0) { 'warn' } else { 'ok' }) "$($script:bad) failed, $($script:warn) warnings"

$mailOk = $true; $mailNote = ''; $res = $null; $ledgerOk = $false; $ledgerNote = ''; $resumeNote = ''
if ($Mode -eq 'Auto') {
# ======================================================================================
# 4. MAIL ENGINE
# ======================================================================================
Head '4. Mail engine (sort, export, audit, vault, protection, gated filing)'
if ($NoMail) { Row 'Mail engine' 'skip' 'switch -NoMail'; $mailNote = 'The mail engine was skipped this start (-NoMail).' }
else {
    $resultJson = Join-Path $Pre $(if ($DryRun) { 'mail-run-r-preview.json' } else { 'mail-run-r.json' })      # a preview writes its own report
    if (Test-Path -LiteralPath $resultJson) { [IO.File]::Delete($resultJson) }
    $engArgs = @('-NoLogo', '-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', (Join-Path $Project 'CL_Mail_R.ps1'))
    if (-not $DryRun) { $engArgs += @('-Go', '-ApproveFiling', '-DirectApproval') }      # the double-click on Sel_Go.bat is the filing approval (Stephen, Dec 8, 2026)
    if ($NoOutlook) { $engArgs += @('-Skip', 'MarkRead,Ledger') }
    $er = Invoke-Visible $pwshCmd.Source $engArgs ($EngineTimeoutMinutes * 60)
    $res = $null
    if (Test-Path -LiteralPath $resultJson) { try { $res = Get-Content -Raw -LiteralPath $resultJson -Encoding UTF8 | ConvertFrom-Json } catch { } }
    if ($er.TimedOut) { Row 'Mail engine' 'fail' "no answer within $EngineTimeoutMinutes minutes: stopped (a Microsoft sign-in window may be waiting: run CL_Mail_R.bat)"; $mailOk = $false }
    elseif (-not $res) { Row 'Mail engine' 'fail' "ended with exit code $($er.Code) and wrote no result file ($resultJson)"; $mailOk = $false }
    else {
        foreach ($st in @($res.stages)) {
            $m = switch ($st.status) { 'ok' { 'ok' } 'warn' { 'warn' } 'skipped' { 'skip' } 'emergency' { 'stop' } default { 'fail' } }
            Row ('Mail: ' + $st.name) $m ([string]$st.detail)
        }
        if (-not $res.ok) { $mailOk = $false }
        if ($res.emergency) { Stop-Run 'EMERGENCY from the mail audit: a saved email is missing or the audit does not balance. Read Claude outputs\preflight\bob-coverage.md; copy any missing mail back from C:\Users\mkepr\Documents\BOB-vault. Claude was not started and no mailbox change was made after this point.' }
    }
    Set-Phase 'mail' $(if ($mailOk) { 'ok' } else { 'fail' }) $(if ($res) { "mail-run-r.json: ok=$($res.ok)" } else { 'no result file' })
    if (-not $mailOk) { $mailNote = " The mail engine did NOT fully succeed (see $Log and Claude outputs\preflight\mail-run-r.json): treat sorting, saving and filing as unfinished and say so in TODAY.md." }
}

# ======================================================================================
# 5. OUTLOOK BY CODE
# ======================================================================================
Head '5. Outlook ledger (built by CL_Mail_R.ps1 above; Go only reads the result)'
$ledgerFile = Join-Path $Pre 'outlook-ledger.json'
$ledgerStage = if ($res) { @($res.stages | Where-Object { $_.name -eq 'Ledger' })[0] } else { $null }
if ($DryRun -or $NoOutlook -or $NoMail) {
    Row 'Outlook' 'skip' $(if ($DryRun) { 'dry run' } elseif ($NoMail) { 'switch -NoMail' } else { 'switch -NoOutlook' })
    $ledgerNote = 'The Outlook ledger was NOT built this start. Build it yourself first with scripts\outlook-ledger.ps1 -Ledger.'
} elseif ($ledgerStage -and $ledgerStage.status -eq 'ok' -and (Test-Path -LiteralPath $ledgerFile) -and ((Get-Item -LiteralPath $ledgerFile).LastWriteTime -ge $startTime)) {
    $ledgerOk = $true; Row 'Outlook ledger' 'ok' 'fresh ledger built this start (details on the Mail: Ledger line above)'
} else {
    Row 'Outlook ledger' 'fail' 'not built this start (see the Mail: Ledger line above)'
    $ledgerNote = ' The Outlook ledger could NOT be built this start and the old one was deleted. Do not use any old ledger. Report Outlook as a true outside block (Microsoft sign-in) and finish everything else.'
}
}

# ======================================================================================
# 6. LAST RESULT (from the report files, never from a claim)
# ======================================================================================
Set-Phase 'ledger' $(if ($ledgerOk) { 'ok' } else { 'not-built' }) $(if ($ledgerOk) { 'fresh Outlook ledger' } else { $ledgerNote })
Head '6. Last result'
$top = Get-FirstLine $Today
$ageDays = if (Test-Path -LiteralPath $Today) { [int]((Get-Date) - (Get-Item -LiteralPath $Today).LastWriteTime).TotalDays } else { -1 }
$tail = Get-LastLine $Progress
if (-not $top) { Row 'Last run' 'skip' 'no TODAY.md yet (first run)' }
elseif ($top -match '^\W*(AUTOPILOT\s+)?DONE\s+EXCEPT') { Row 'Last run' 'warn' ("ended DONE EXCEPT, $ageDays day(s) ago: " + (Short ($top -replace '^\W*(AUTOPILOT\s+)?DONE\s+EXCEPT:?', '') 240)); $resumeNote = ' The LAST run ended DONE EXCEPT (see TODAY.md): clear that exception first if it is possible now.' }
elseif ($top -match '^\W*(AUTOPILOT\s+)?DONE\b') { Row 'Last run' 'ok' "ended DONE, $ageDays day(s) ago" }
else { Row 'Last run' 'warn' ("did not end DONE: '" + (Short $top 100) + "'"); $resumeNote = " The LAST run did NOT finish: resume from '$Progress' and TODAY.md." }
if ((Test-Path -LiteralPath $Progress) -and ($tail -notmatch 'RUN COMPLETE') -and -not $resumeNote) { Row 'Progress notes' 'warn' 'an unfinished run left progress notes'; $resumeNote = " An earlier run left unfinished notes: resume from '$Progress'." }

# ======================================================================================
# 7. CLAUDE
# ======================================================================================
Head '7. Claude'
$handoff = Get-ChildItem -LiteralPath (Join-Path $Project 'Claude outputs') -Filter 'restart-prompt-*.md' -File -ErrorAction SilentlyContinue | Where-Object { $_.Name -notlike 'ARCHIVED-*' } | Sort-Object LastWriteTime -Descending | Select-Object -First 1
$hf = if ($handoff) { "Newest open handoff: '$($handoff.FullName)'." } else { 'There is no open handoff file.' }
if ($Mode -eq 'Auto') {
    $auto = Join-Path $Project 'CL_Autopilot.md'
    $prompt = "Read the file '$auto' completely and do the whole job it describes now, by yourself, in this session. Do not ask me anything and do not wait for me: I clicked once and left. $hf The launcher already ran every start-up check and the mail engine; every stage with its RAN/SKIPPED/FAILED result is in '$Log' and '$(Join-Path $Pre 'mail-run-r.json')' (do not re-run them).$mailNote " + $(if ($ledgerOk) { "Outlook ledger built by code just now: '$ledgerFile'." } else { '' }) + "$ledgerNote Gmail: use ONLY the Chrome already attached to you (open no new browsers or profiles; switch Google accounts inside it); if the Chrome tools are missing, say so as a true outside block. When finished reply with three lines: what you did, what needs me, and the path of TODAY.md.$resumeNote"
} else {
    $prompt = "Read the file '$(Join-Path $Project 'CL_Continue.md')' completely and do exactly what it says: read the latest report and the open handoffs, summarize briefly, then ask me how to proceed. $hf Launcher results are in '$Log'."
}
$a = @($prompt, '--chrome')
if ($Mode -eq 'Auto') {
    $a += @('--permission-mode', 'auto')
    # CHROME LOCK for the unattended run: Claude may only navigate and READ pages. It cannot click, type, run page scripts, batch actions, upload,
    # or switch browsers, so it CANNOT press Send in Outlook or Gmail. (Replies are made as Outlook drafts by code; you press Send.)
    $a += @('--disallowedTools', 'mcp__claude-in-chrome__computer', 'mcp__claude-in-chrome__javascript_tool', 'mcp__claude-in-chrome__form_input',
            'mcp__claude-in-chrome__browser_batch', 'mcp__claude-in-chrome__file_upload', 'mcp__claude-in-chrome__upload_image',
            'mcp__claude-in-chrome__switch_browser', 'mcp__claude-in-chrome__select_browser')
}
# NO --add-dir (Dec 9, 2026): adding Documents and Downloads made Claude stop at a "trust this folder?" prompt, which defeats an unattended run.
# The job only needs the repo folder. The vault and the audit are used by code (CL_Mail_R.ps1), not by Claude.
$secs = [int]$sw.Elapsed.TotalSeconds
Write-Host ''
if ($script:bad -gt 0 -or $script:warn -gt 0) { Write-Host "Start-up done in $secs s: $($script:bad) failed, $($script:warn) warnings (above)." -ForegroundColor Yellow } else { Write-Host "All clean in $secs s." -ForegroundColor Green }
[IO.File]::AppendAllText($Log, "Launcher finished in $secs s: $($script:bad) failed, $($script:warn) warnings`r`n", $Utf8)

if ($DryRun -or $NoClaude) {
    Write-Host ''; Write-Host $(if ($DryRun) { 'DRY RUN, would run:' } else { '-NoClaude, would run:' }) -ForegroundColor Cyan
    Write-Host ('claude ' + (($a | ForEach-Object { if ($_ -match '\s') { '"' + $_ + '"' } else { $_ } }) -join ' '))
    Release-Lock; exit 0
}
Write-Host 'Starting Claude Code...' -ForegroundColor Cyan
# what is waiting in the mail store RIGHT NOW: the verify phase later proves every one of these was listed or held (none ignored)
$snapFile = Join-Path $Pre 'incoming-at-start.txt'
try { [IO.File]::WriteAllText($snapFile, ((@(Get-ChildItem -LiteralPath (Join-Path $Store 'incoming') -Filter *.eml -File -Recurse -ErrorAction SilentlyContinue | ForEach-Object { $_.Name }) -join "`r`n") + "`r`n"), $Utf8) } catch { }
$claudeStart = Get-Date
Set-Phase 'claude-start' 'ok' ("Claude launched at " + $claudeStart.ToString('s'))
claude @a
Set-Phase 'claude-end' 'ok' 'Claude exited'

# ======================================================================================
# 8. AFTER CLAUDE EXITS: did an Auto run really finish?
# ======================================================================================
if ($Mode -eq 'Auto') {
    # Claude has just written outlook-drafts.json: CODE validates each draft and creates it in Outlook Drafts now (never sends)
    if ($pwshCmd -and -not $NoMail -and -not $NoOutlook) {
        Write-Host ''; Write-Host 'Creating the reply drafts in Outlook (validated by code, never sent)...' -ForegroundColor Cyan
        $dd = Invoke-Visible $pwshCmd.Source @('-NoLogo', '-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', (Join-Path $Project 'CL_Mail_R.ps1'), '-Go', '-Stage', 'Drafts') 600
        if ($dd.TimedOut -or $dd.Code -ne 0) { Write-Host "The draft stage did not finish cleanly (exit $($dd.Code)). Run CL_Mail_R.bat to retry; nothing was sent." -ForegroundColor Yellow }
    }
    # VERIFY + COMMIT: code decides whether the run is DONE (scripts\run-verify.ps1); Claude's own "DONE" is only a claim
    Head '8. Verify and commit (judged by code, not by Claude)'
    $psExeGo = Join-Path $env:SystemRoot 'System32\WindowsPowerShell\v1.0\powershell.exe'
    $vArgs = @('-ClaudeStart', $claudeStart.ToString('s'), '-IncomingSnapshot', $snapFile, '-RunId', $RunId)
    if ($ledgerOk) { $vArgs += '-LedgerOk' }
    $vr = Invoke-Visible $psExeGo (@('-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', (Join-Path $Project 'scripts\run-verify.ps1')) + $vArgs) 1500
    $verdictFile = Join-Path $Pre 'verify-result.json'
    $verdict = 'UNKNOWN'
    if (Test-Path -LiteralPath $verdictFile) { try { $verdict = (Get-Content -Raw -LiteralPath $verdictFile -Encoding UTF8 | ConvertFrom-Json).verdict } catch { } }
    Set-Phase 'verify' $(if ($verdict -eq 'INCOMPLETE' -or $verdict -eq 'UNKNOWN') { 'fail' } else { 'ok' }) "verdict $verdict"
    Write-Host ''
    switch ($verdict) {
        'DONE' { Write-Host 'VERDICT: DONE. Code checked the report, Outlook, the mail store, the no-skimming gate, the tracker and the saved scripts. Reviewed mail is filed at your next start.' -ForegroundColor Green }
        'DONE EXCEPT' { Write-Host 'VERDICT: DONE EXCEPT. Everything code can check passed; Claude named an outside block in TODAY.md (see Claude outputs\preflight\verify-report.md).' -ForegroundColor Yellow }
        default { Write-Host 'VERDICT: INCOMPLETE. Code found gaps. Each one is listed with its fix in Claude outputs\preflight\verify-report.md. Double-click Sel_Go.bat again: it resumes and fixes them.' -ForegroundColor Red }
    }
    # REPORT EMAIL: sent by this code (never Claude) through the rti-outreach "notify" action, whose recipient is fixed to Stephen. Once per run ID.
    try {
        $vres = $null
        if (Test-Path -LiteralPath $verdictFile) { $vres = Get-Content -Raw -LiteralPath $verdictFile -Encoding UTF8 | ConvertFrom-Json }
        $sentMark = Join-Path $Pre ("notify-sent-" + $RunId + ".txt")
        $secretFile = Join-Path $Project 'legal\documents-inbox\rti-sign-admin-secret.txt'
        if ($DryRun) { Write-Host 'Report email: skipped (dry run).' -ForegroundColor DarkGray }
        elseif (Test-Path -LiteralPath $sentMark) { Write-Host 'Report email: already sent for this run.' -ForegroundColor DarkGray }
        elseif (-not (Test-Path -LiteralPath $secretFile)) { Write-Host 'Report email: not sent (secret file missing).' -ForegroundColor Yellow }
        else {
            $line = Get-FirstLine $secretFile; $secret = $line.Substring($line.IndexOf('=') + 1).Trim()
            Add-Type -AssemblyName System.Web
            $enc = { param($t) [System.Web.HttpUtility]::HtmlEncode([string]$t) }
            $items = ''
            foreach ($c in @($vres.checks)) { $items += '<li><b>' + (& $enc $c.Status) + '</b> ' + (& $enc $c.Name) + ': ' + (& $enc (Short ([string]$c.Detail) 400)) + '</li>' }
            $committed = @($vres.commit.committed) -join ', '
            $topNow = Get-FirstLine $Today
            $html = '<p>Greetings Stephen,</p><p>Run ' + $RunId + ' ended <b>' + (& $enc $verdict) + '</b>.</p>' +
                    '<p><b>Claude said:</b> ' + (& $enc (Short $topNow 500)) + '</p><p><b>Checks by code:</b></p><ul>' + $items + '</ul>' +
                    '<p><b>Committed this run:</b> ' + (& $enc $(if ($committed) { $committed } else { 'nothing' })) + '</p>' +
                    '<p>Details are in <a href="file:///' + ((Join-Path $Pre 'verify-report.md') -replace '\\', '/') + '">verify-report.md</a> on this PC. Reply drafts, if any, wait in Outlook Drafts for your Send.</p>' +
                    '<p>Sent by the launcher code, not by Claude.</p>'
            $body = @{ secret = $secret; action = 'notify'; subject = "CL run $RunId : $verdict"; html = $html; text = "Run $RunId ended $verdict. Details: Claude outputs\preflight\verify-report.md" } | ConvertTo-Json -Compress
            $r = Invoke-RestMethod -Method Post -Uri 'https://xdjbgcqaynnzykrglgnf.supabase.co/functions/v1/rti-outreach' -ContentType 'application/json; charset=utf-8' -Body ([Text.Encoding]::UTF8.GetBytes($body)) -TimeoutSec 60
            if ($r.ok) { [IO.File]::WriteAllText($sentMark, "sent to $($r.to) id $($r.id)", $Utf8); Write-Host "Report email sent to $($r.to)." -ForegroundColor Green }
            else { Write-Host "Report email failed: $($r.error)" -ForegroundColor Yellow }
        }
    } catch { Write-Host ("Report email not sent: " + $_.Exception.Message) -ForegroundColor Yellow }
    Set-Phase 'done' 'ok' "verdict $verdict"
}
} finally { Release-Lock }
