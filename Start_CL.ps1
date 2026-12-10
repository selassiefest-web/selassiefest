# Start_CL.ps1  v2 (full rewrite, Dec 8, 2026).  ONE click: Start_CL.bat
#
# What one click does, in this order, with no further input:
#   1. CHECKS (in parallel)      account, git fetch, Supabase, both mail tasks (stale ones are caught up by themselves)
#   2. MAIL INTEGRITY            two-method audit, vault copy, Windows protection of saved mail (read-only on mail)
#   3. OUTLOOK BY CODE           marks last run's proven mail READ, then builds today's ledger of EVERY message in EVERY folder (Microsoft Graph)
#   4. FILE LAST RUN'S MAIL      only a run that ended AUTOPILOT DONE, and only emails whose Message-ID is in live Supabase (code gate)
#   5. LAST RESULT               reads Claude outputs\TODAY.md so a failed run never looks like a good one
#   6. CLAUDE                    opens one session on the CLWELDING account with the attached Chrome and runs CL_Autopilot.md by itself
# The launcher never opens a browser window or Chrome profile and never moves, renames or deletes saved mail.
# Switches: -DryRun (all read-only checks, prints the command)  -Resume (continue last chat, no job)  -NoAutopilot (plain Claude, no job, no filing)
param([switch]$DryRun, [switch]$Resume, [switch]$NoAutopilot)

$ErrorActionPreference = 'Continue'
$sw = [Diagnostics.Stopwatch]::StartNew()
$Email     = 'clrainfordlpm1@gmail.com'          # the Claude login (NOT an organization mailbox)
$Project   = $PSScriptRoot
$Config    = Join-Path $HOME '.claude-clwelding'
$Downloads = Join-Path $HOME 'Downloads'
$Documents = Join-Path $HOME 'Documents'
$Store     = Join-Path $Project 'mail-store'
$Pre       = Join-Path $Project 'Claude outputs\preflight'
$Today     = Join-Path $Project 'Claude outputs\TODAY.md'
$Log       = Join-Path $Pre 'launcher-lines.txt'
$script:bad = 0; $script:warn = 0; $script:stop = $false   # stop = a real emergency that must block Claude

# ---------- output helpers (every line is also saved for Claude to read) ----------
New-Item -ItemType Directory -Force -Path $Pre | Out-Null
Set-Content -LiteralPath $Log -Value ("Launcher run " + (Get-Date -Format 'yyyy-MM-dd HH:mm:ss')) -Encoding UTF8
function Save($m)  { Add-Content -LiteralPath $Log -Value $m -Encoding UTF8 }
function Ok($m)    { Write-Host "  [ok] $m" -ForegroundColor Green;  Save "[ok] $m" }
function Warn($m)  { Write-Host "  [!]  $m" -ForegroundColor Yellow; Save "[!]  $m"; $script:warn++ }
function Bad($m)   { Write-Host "  [X]  $m" -ForegroundColor Red;    Save "[X]  $m"; $script:bad++ }
function Info($m)  { Write-Host "       $m" -ForegroundColor DarkGray; Save "     $m" }
function Head($m)  { Write-Host ""; Write-Host $m -ForegroundColor Cyan }
function Short([string]$s, [int]$n = 300) { $t = ($s -replace '\s+', ' ').Trim(); if ($t.Length -gt $n) { $t.Substring(0, $n) + '...' } else { $t } }
function Show($r)  { switch ($r.level) { 'ok' { Ok $r.msg } 'bad' { Bad $r.msg } 'warn' { Warn $r.msg } default { Info $r.msg } } }

# ---------- environment ----------
try { [Console]::OutputEncoding = [System.Text.Encoding]::UTF8 } catch {}
$env:PYTHONUTF8 = '1'
foreach ($p in @((Join-Path $HOME 'scoop\shims'), (Join-Path $HOME 'AppData\Local\Python\bin'), (Join-Path $HOME '.local\bin'), 'C:\Program Files\Git\cmd', 'C:\Program Files\nodejs')) {
    if ((Test-Path $p) -and ($env:PATH -notlike "*$p*")) { $env:PATH = "$p;$env:PATH" }
}
$env:CLAUDE_CONFIG_DIR = $Config
$env:AI_AGENT = 'claude-code'      # Supabase CLI prints JSON (not a drawn table) here and in every script this launcher starts
Set-Location -LiteralPath $Project
$Host.UI.RawUI.WindowTitle = 'Claude Code - CLWELDING | Chrome ON | selassiefest'
Head 'Claude Code one-click start (CLWELDING + attached Chrome). Checks run in parallel...'

# ======================================================================================
# 1. CHECKS
# ======================================================================================
$jobSupabase = Start-Job -ArgumentList $Project -ScriptBlock {
    param($proj)
    Set-Location -LiteralPath $proj          # the project link lives in the repo folder
    $out = ''
    foreach ($try in 1..5) {                  # the login role flakes: 5 tries, back-off 4/8/12/16 s
        $out = ((supabase db query --linked --agent yes "select 1 as ok" 2>&1) | ForEach-Object { "$_" }) -join "`n"
        if ($out -match '"ok":\s*1') { return [pscustomobject]@{ ok = $true; tries = $try; out = $out } }
        if ($try -lt 5) { Start-Sleep -Seconds (4 * $try) }
    }
    [pscustomobject]@{ ok = $false; tries = 5; out = $out }
}
$jobGit = Start-Job -ArgumentList $Project -ScriptBlock {
    param($proj)
    Set-Location -LiteralPath $proj
    git fetch --quiet origin 2>&1 | Out-Null
    $big = @()
    foreach ($line in (git status --porcelain 2>$null)) {
        if ($line.Length -gt 3) {
            $f = $line.Substring(3).Trim('"'); if ($f -match ' -> ') { $f = ($f -split ' -> ')[-1].Trim('"') }
            if ((Test-Path -LiteralPath $f -PathType Leaf) -and ((Get-Item -LiteralPath $f).Length -gt 50MB)) { $big += $f }
        }
    }
    [pscustomobject]@{ branch = (git rev-parse --abbrev-ref HEAD 2>$null); counts = "$(git rev-list --left-right --count origin/main...HEAD 2>$null)"; big = $big; dirty = @(git status --porcelain 2>$null | Where-Object { $_ -notmatch '^\?\?' }).Count }
}
function Start-MailTask([string]$Name, [double]$MaxAgeHours, [bool]$Dry) {
    Start-Job -ArgumentList $Name, $MaxAgeHours, $Dry -ScriptBlock {
        param($Name, $MaxAgeHours, $Dry)
        $t = Get-ScheduledTask -TaskName $Name -ErrorAction SilentlyContinue
        if (-not $t) { return [pscustomobject]@{ level = 'bad'; msg = "Scheduled task '$Name' is missing: double-click CL_Mail_R.bat and press I once to install it." } }
        if ($t.State -eq 'Disabled') { return [pscustomobject]@{ level = 'bad'; msg = "Scheduled task '$Name' is DISABLED in Task Scheduler." } }
        if ($t.State -eq 'Running') { $w = (Get-Date).AddMinutes(5); do { Start-Sleep 3; $t = Get-ScheduledTask -TaskName $Name } while ($t.State -eq 'Running' -and (Get-Date) -lt $w) }
        $i = Get-ScheduledTaskInfo -TaskName $Name
        $age = 9999.0; if ($i.LastRunTime -gt (Get-Date '2001-01-01')) { $age = ((Get-Date) - $i.LastRunTime).TotalHours }
        if ($age -le $MaxAgeHours -and $i.LastTaskResult -eq 0) { return [pscustomobject]@{ level = 'ok'; msg = "Mail task '$Name' last ran $([math]::Round($age * 60)) min ago, result OK" } }
        $why = "last ran $([math]::Round($age, 1)) h ago, result $($i.LastTaskResult)"
        if ($Dry) { return [pscustomobject]@{ level = 'warn'; msg = "Mail task '$Name' is stale ($why). Dry run: not started." } }
        Start-ScheduledTask -TaskName $Name
        $d = (Get-Date).AddMinutes(6); do { Start-Sleep 3; $t = Get-ScheduledTask -TaskName $Name } while ($t.State -eq 'Running' -and (Get-Date) -lt $d)
        $i = Get-ScheduledTaskInfo -TaskName $Name
        if ($i.LastTaskResult -eq 0 -and ((Get-Date) - $i.LastRunTime).TotalMinutes -lt 9) { [pscustomobject]@{ level = 'ok'; msg = "Mail task '$Name' was stale ($why); caught up by itself, result OK" } }
        else { [pscustomobject]@{ level = 'bad'; msg = "Mail task '$Name' failed (result $($i.LastTaskResult)). The Microsoft sign-in probably expired: double-click CL_Mail_R.bat, sign in as stephen@selassiefest.com, then start again." } }
    }
}
# After CL_Mail_R.bat option I there is ONE hourly task; before that the two old tasks still do the job.
if (Get-ScheduledTask -TaskName 'SelassieFest Mail Engine' -ErrorAction SilentlyContinue) {
    $jobSort = Start-MailTask 'SelassieFest Mail Engine' 1.25 ([bool]$DryRun)
    $jobExport = $null
} else {
    $jobSort = Start-MailTask 'SelassieFest Partner Mail Sort' 1.25 ([bool]$DryRun)
    $jobExport = Start-MailTask 'SelassieFest Partnered Mail Export' 13 ([bool]$DryRun)
}

# quick local checks while the jobs work
if (Get-Command claude -ErrorAction SilentlyContinue) { Ok ("Claude Code " + ((claude --version 2>&1) -join ' ')) }
else { Bad "Claude Code ('claude') not found on PATH."; if (-not $DryRun) { Read-Host 'Press Enter to close'; exit 1 } }
$acct = $null
try { $cj = Join-Path $Config '.claude.json'; if (Test-Path $cj) { $acct = ((Get-Content -Raw -LiteralPath $cj -Encoding UTF8) | ConvertFrom-Json).oauthAccount.emailAddress } } catch {}
if (-not (Test-Path $Config)) { Bad "Config folder $Config is missing: Claude would ask you to sign in." }
elseif ($acct -ieq $Email) { Ok "Account: $acct" }
elseif ($acct) { Bad "Config folder is signed in as $acct, not $Email. Do not continue."; $script:stop = $true }
else { Warn "Could not read the signed-in account; after start type /status and check it says $Email." }
if (Get-Process chrome -ErrorAction SilentlyContinue) { Ok 'Chrome is running (Claude uses this one attached browser; nothing new is opened)' }
else { Warn "Chrome is not running: open it signed in to claude.ai as $Email, then type /chrome in Claude." }
if (Get-Command python -ErrorAction SilentlyContinue) { Ok 'Python on PATH' } else { Warn 'Python not found (needed to parse .eml files)' }
$stray = @(Get-ChildItem -LiteralPath $Downloads -Filter *.eml -File -ErrorAction SilentlyContinue)
if ($stray.Count -gt 0) { Warn ("$($stray.Count) .eml file(s) sit in Downloads, outside the mail store: " + (($stray | Select-Object -First 3 | ForEach-Object { $_.Name }) -join '; ')) } else { Ok 'No stray .eml in Downloads' }
if (Test-Path -LiteralPath $Store) {
    & git -C $Project check-ignore -q 'mail-store/incoming/x.eml' 2>&1 | Out-Null
    if ($LASTEXITCODE -eq 0) { Ok 'Mail store is ignored by git (never committed or pushed)' } else { Bad "Mail store is NOT ignored by git: do not commit anything until .gitignore is fixed ($Store)"; $script:stop = $true }
} else { Bad "Mail store folder is missing: $Store" }

# collect the background checks
$g = Receive-Job $jobGit -Wait -AutoRemoveJob
if ($g -and $g.branch) {
    $behind = 0; $ahead = 0; if ($g.counts) { $c = $g.counts -split '\s+'; $behind = [int]$c[0]; $ahead = [int]$c[1] }
    if ($ahead -eq 0 -and $behind -eq 0) { Ok "git: $($g.branch) is level with origin/main (fetched just now); $($g.dirty) modified tracked file(s)" }
    else { Warn "git: $($g.branch) is $ahead ahead / $behind behind origin/main (fetched just now)" }
    if ($g.big.Count -gt 0) { Bad ('Files over 50 MB not ignored by git (a push would fail): ' + ($g.big -join ', ')) }
} else { Warn 'git: not a repository, or git not found' }
$s = Receive-Job $jobSupabase -Wait -AutoRemoveJob
if ($s -and $s.ok) { Ok ('Supabase CLI logged in, project linked' + $(if ($s.tries -gt 1) { " (took $($s.tries) tries: the login role flakes)" } else { '' })) }
else {
    $raw = if ($s) { [string]$s.out } else { '(no output)' }
    Set-Content -LiteralPath (Join-Path $Pre 'supabase-last-error.txt') -Value $raw -Encoding UTF8
    Warn ('Supabase test failed 5 times (not blocking). Real output: ' + (Short $raw) + ' | If it says login/unauthorized run supabase login, then supabase link, in ' + $Project)
}
foreach ($j in @($jobSort, $jobExport | Where-Object { $_ })) { Show (Receive-Job $j -Wait -AutoRemoveJob) }
if (Test-Path -LiteralPath $Store) {
    $inc = @(Get-ChildItem -LiteralPath (Join-Path $Store 'incoming') -Filter *.eml -File -Recurse -ErrorAction SilentlyContinue).Count
    $arc = @(Get-ChildItem -LiteralPath (Join-Path $Store 'archive') -Filter *.eml -File -Recurse -ErrorAction SilentlyContinue).Count
    Ok "Mail store: $inc in incoming (waiting), $arc in archive (filed)"
}

# ======================================================================================
# 2. MAIL INTEGRITY (read-only on mail; adds Windows protection only)
# ======================================================================================
$reconcile = Join-Path $Project 'scripts\bob-reconcile.py'
if ((Test-Path $reconcile) -and (Get-Command python -ErrorAction SilentlyContinue) -and (Test-Path $Store)) {
    $vaultScript = Join-Path $Project 'scripts\bob-vault.py'
    $jobVault = if (Test-Path $vaultScript) { Start-Job -ArgumentList $Project, $vaultScript -ScriptBlock { param($proj, $v) Set-Location -LiteralPath $proj; $env:PYTHONUTF8 = '1'; $o = ((python -I $v 2>&1) | ForEach-Object { "$_" }) -join ' | '; [pscustomobject]@{ rc = $LASTEXITCODE; out = $o } } } else { $null }
    $rl = ''; $rc = 2
    foreach ($try in 1..4) {
        $rl = ((python -I $reconcile --quiet 2>&1) | ForEach-Object { "$_" }) -join "`n"; $rc = $LASTEXITCODE
        if ($rc -ne 2) { break }
        if ($try -lt 4) { Start-Sleep -Seconds (6 * $try) }
    }
    if ($rc -eq 0) { Ok (Short $rl 500) }
    elseif ($rc -eq 1) { Bad ('Mail audit: coverage does not balance or a saved email is MISSING. ' + (Short $rl 400) + ' | read ' + (Join-Path $Pre 'bob-coverage.md') + ' BEFORE doing anything else.'); $script:stop = $true }
    else { Warn ('Mail audit could not run after 4 tries (Supabase). Output: ' + (Short $rl 300)) }
    if ($jobVault) { $v = Receive-Job $jobVault -Wait -AutoRemoveJob; if ($v.rc -eq 0) { Ok (Short $v.out 500) } else { Bad ('Mail vault check: ' + (Short $v.out 400) + ' (a missing email can be copied back from C:\Users\mkepr\Documents\BOB-vault)') } }
    $protect = Join-Path $Project 'scripts\bob-protect.ps1'
    if (Test-Path $protect) { $pl = ((& powershell.exe -NoProfile -ExecutionPolicy Bypass -File $protect -Apply 2>&1) -join ' '); if ($LASTEXITCODE -eq 0) { Ok (Short $pl 400) } else { Warn ('Mail protection did not fully apply: ' + (Short $pl 400)) } }
}

# ======================================================================================
# 3. OUTLOOK BY CODE (Microsoft Graph, signs in only as stephen@selassiefest.com)
# ======================================================================================
$outlook = Join-Path $Project 'scripts\outlook-ledger.ps1'
function Invoke-Outlook([string]$Arg, [int]$Seconds) {
    $j = Start-Job -ArgumentList $outlook, $Arg, $Project -ScriptBlock { param($sc, $a, $proj) Set-Location -LiteralPath $proj; $env:AI_AGENT = 'claude-code'; (& powershell.exe -NoProfile -ExecutionPolicy Bypass -File $sc $a 2>&1 | ForEach-Object { "$_" }) -join "`n" }
    if (Wait-Job $j -Timeout $Seconds) { $r = Receive-Job $j; Remove-Job $j -Force; return [string]$r }
    Stop-Job $j; Remove-Job $j -Force; return 'TIMED OUT (the Microsoft sign-in may have expired: double-click CL_Mail_R.bat once)'
}
$ledgerLine = ''
if (Test-Path $outlook) {
    $ledgerFile = Join-Path $Pre 'outlook-ledger.json'; $decFile = Join-Path $Pre 'outlook-decisions.json'
    if (-not $DryRun -and -not $NoAutopilot -and (Test-Path $ledgerFile) -and (Test-Path $decFile)) {
        foreach ($ln in ((Invoke-Outlook '-MarkRead' 240) -split "`n")) {
            if ($ln -match '^STATUS: INCOMPLETE') { Warn ("Outlook, last run's decisions: " + (Short $ln 260)) }
            elseif ($ln -match '^(STATUS|MARKED READ|Watermark)') { Ok ('Outlook: ' + (Short $ln 260)) }
            elseif ($ln -match 'TIMED OUT|WRONG ACCOUNT|rror') { Warn ('Outlook mark-read: ' + (Short $ln 260)) }
        }
    }
    $lg = Invoke-Outlook '-Ledger' 300
    $first = ($lg -split "`n" | Where-Object { $_ -match '^LEDGER:' } | Select-Object -First 1)
    if ($first) { $ledgerLine = $first -replace '^LEDGER:\s*', ''; Ok ('Outlook ledger built by code: ' + (Short $ledgerLine 380)) } else { Warn ('Outlook ledger could not be built: ' + (Short $lg 260)) }
} else { Warn 'scripts\outlook-ledger.ps1 is missing.' }

# ======================================================================================
# 4. FILE LAST RUN'S REVIEWED MAIL (your click is the written approval, Dec 7, 2026)
# ======================================================================================
$list = Join-Path $Pre 'approved-batch-1.txt'
$lastRun = Join-Path $Pre 'last-successful-run.txt'
# valid only if the run that wrote the list ended AUTOPILOT DONE (that run writes last-successful-run.txt AFTER the list)
$listValid = (Test-Path $list) -and (Test-Path $lastRun) -and ((Get-Item $lastRun).LastWriteTime -ge (Get-Item $list).LastWriteTime)
if ((Test-Path $list) -and -not $listValid) { Warn 'A filing list exists but its run did not finish DONE: nothing filed (see Claude outputs\TODAY.md).' }
if ($listValid -and -not $DryRun -and -not $NoAutopilot -and $script:bad -eq 0) {
    # Filing is done by the one mail engine (CL_Mail_R.ps1, File stage): it applies the Supabase gate, the no-skimming gate and the audit itself.
    $pw7 = Get-Command pwsh -ErrorAction SilentlyContinue
    if (-not $pw7) { Warn 'PowerShell 7.4 is missing: NOTHING filed this start. Double-click CL_Mail_R.bat to install it.' }
    else {
        foreach ($ln in (& $pw7.Source -NoLogo -NoProfile -ExecutionPolicy Bypass -File (Join-Path $Project 'CL_Mail_R.ps1') -Go -Stage File 2>&1 | ForEach-Object { "$_" })) { Info $ln }
        if ($LASTEXITCODE -eq 0) { Ok ('Filing finished (log ' + (Join-Path $Pre 'filing-log.txt') + '; names kept back: ' + (Join-Path $Pre 'filing-kept-back.txt') + ')') }
        else { Warn ('The filing stage reported a problem (exit ' + $LASTEXITCODE + '): read ' + (Join-Path $Pre 'mail-run-r-partial.json')) }
    }
}

# ======================================================================================
# 5. LAST RESULT (read from the report, never from a claim)
# ======================================================================================
$resumeNote = ''
$top = if (Test-Path -LiteralPath $Today) { (Get-Content -LiteralPath $Today -TotalCount 6 -Encoding UTF8) -join ' ' } else { '' }
$progress = Join-Path $Pre 'autopilot-progress.md'
if (-not $top) { Info 'Last run: no TODAY.md yet (first run).' }
elseif ($top -match 'DONE EXCEPT') { Warn ('Last run ended DONE EXCEPT: ' + (Short ($top -replace '^.*DONE EXCEPT:?', '') 260)); $resumeNote = ' The LAST run ended DONE EXCEPT (see TODAY.md): clear that exception first if it is possible now.' }
elseif ($top -match 'DONE') { Ok 'Last run: AUTOPILOT DONE (see TODAY.md)' }
else { Warn 'Last run did not end DONE.'; $resumeNote = " The LAST run did NOT finish: resume from '$progress' and TODAY.md." }
if ((Test-Path -LiteralPath $progress) -and ((Get-Content -Raw -LiteralPath $progress) -notmatch 'RUN COMPLETE') -and -not $resumeNote) { Warn 'An unfinished run left progress notes.'; $resumeNote = " An earlier run left unfinished notes: resume from '$progress'." }

# ======================================================================================
# 6. CLAUDE
# ======================================================================================
$handoff = Get-ChildItem -LiteralPath (Join-Path $Project 'Claude outputs') -Filter 'restart-prompt-*.md' -File -ErrorAction SilentlyContinue | Sort-Object LastWriteTime -Descending | Select-Object -First 1
$auto = Join-Path $Project 'CL_Autopilot.md'
$prompt = $null
if (-not $NoAutopilot -and -not $Resume) {
    if (Test-Path -LiteralPath $auto) {
        $hf = if ($handoff) { "Newest handoff: '$($handoff.FullName)'." } else { 'There is no handoff file.' }
        $prompt = "Read the file '$auto' completely and do the whole job it describes now, by yourself, in this session. Do not ask me anything and do not wait for me: I clicked once and left. $hf The launcher already ran every start-up check; results are in '$Log' (do not re-run them). Outlook ledger built by code: '$(Join-Path $Pre 'outlook-ledger.json')' ($ledgerLine). Gmail: use ONLY the Chrome already attached to you (open no new browsers or profiles; switch Google accounts inside it). When finished reply with three lines: what you did, what needs me, and the path of TODAY.md.$resumeNote"
        Ok "Autopilot prompt loads: $auto"
    } else { Bad "Autopilot prompt is missing: $auto" }
} elseif ($Resume) { Info 'Resuming the last conversation (no job).' }

$secs = [int]$sw.Elapsed.TotalSeconds
Write-Host ''
if ($script:bad -gt 0 -or $script:warn -gt 0) { Write-Host "Checks done in $secs s: $($script:bad) red, $($script:warn) yellow (above). Claude starts unless an emergency item blocks it." -ForegroundColor Yellow } else { Write-Host "All checks clean in $secs s." -ForegroundColor Green }
Save "Launcher finished in $secs s: $($script:bad) red, $($script:warn) yellow"

$args2 = @()
if ($prompt) { $args2 += $prompt }                     # prompt first: --add-dir is variadic and would swallow it
$args2 += '--chrome'
if ($prompt) { $args2 += @('--permission-mode', 'auto') }   # unattended job: no approval prompts that would stall it
if ($Resume) { $args2 += '--continue' }
$args2 += '--add-dir'
foreach ($d in @($Documents, $Downloads)) { if (Test-Path $d) { $args2 += $d } }

if ($DryRun) { Write-Host ''; Write-Host 'DRY RUN, would run:' -ForegroundColor Cyan; Write-Host ('claude ' + (($args2 | ForEach-Object { if ($_ -match '\s') { '"' + $_ + '"' } else { $_ } }) -join ' ')); exit 0 }
if ($script:stop) { Write-Host 'A red EMERGENCY item above (wrong account, missing mail, or mail store not ignored by git) must be fixed first. Claude was not started.' -ForegroundColor Red; Read-Host 'Press Enter to close'; exit 1 }
Write-Host 'Starting Claude Code...' -ForegroundColor Cyan
claude @args2
