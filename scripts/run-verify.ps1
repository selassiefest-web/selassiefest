# scripts\run-verify.ps1  (Dec 8, 2026)  THE VERIFY AND COMMIT PHASES. Run by CL_Go.ps1 after Claude exits. Windows PowerShell 5.1 safe.
# CODE decides whether the run is DONE. Claude's own "DONE" is only a claim that is checked here, never believed.
#
# VERIFY (each check is [ok], [GAP] with the exact fix, or [note]):
#   1 report      TODAY.md was written during THIS run and starts DONE; the progress file ends RUN COMPLETE
#   2 ledger      the Outlook ledger was built this run and `outlook-ledger.ps1 -Status` prints STATUS: COMPLETE (every message decided)
#   3 incoming    every saved email that was waiting when Claude started is on the filing list or in held-mail.txt (none ignored)
#   4 facts       every email on the filing list passes the no-skimming check (scripts\email-facts-run.ps1)
#   5 tracker     live Supabase has 0 past-due partner or grant rows (Chicago date) and 0 rows still starting "ROLLED"
#   6 sql         every new/changed supabase\tracker-update-*.sql that names Message-IDs: those IDs are in live Supabase (proof it was applied)
# COMMIT: only the scripts that passed check 6 are committed (that path only, never anything else) and pushed to main.
# Output: Claude outputs\preflight\verify-result.json, verify-report.md, and the verdict is added to run-state.json.
# Verdict: DONE | DONE EXCEPT (Claude's TODAY.md says so and everything else passed) | INCOMPLETE (at least one [GAP]).  Exit 0 = DONE or DONE EXCEPT, 1 = INCOMPLETE.
param([datetime]$ClaudeStart = [datetime]::MinValue, [string]$IncomingSnapshot = '', [string]$RunId = '', [switch]$LedgerOk, [switch]$DryRun, [switch]$NoCommit)
$ErrorActionPreference = 'Continue'
$Repo = Split-Path -Parent $PSScriptRoot
$Pre = Join-Path $Repo 'Claude outputs\preflight'
$Today = Join-Path $Repo 'Claude outputs\TODAY.md'
$Progress = Join-Path $Pre 'autopilot-progress.md'
$Incoming = Join-Path $Repo 'mail-store\incoming'
$Utf8 = New-Object System.Text.UTF8Encoding($false)
$env:AI_AGENT = 'claude-code'
$psExe = Join-Path $PSHOME 'powershell.exe'
$py = Join-Path $env:LOCALAPPDATA 'Python\bin\python.exe'
if (-not (Test-Path -LiteralPath $py)) { $c = Get-Command python -ErrorAction SilentlyContinue; if ($c) { $py = $c.Source } }
$checks = New-Object System.Collections.Generic.List[object]
function Add-Check([string]$Name, [string]$Status, [string]$Detail) { $checks.Add([pscustomobject]@{ Name = $Name; Status = $Status; Detail = $Detail }) }
function Short([string]$s, [int]$n = 300) { $t = ($s -replace '\s+', ' ').Trim(); if ($t.Length -gt $n) { $t.Substring(0, $n) + '...' } else { $t } }
function First-Line([string]$p) { if (Test-Path -LiteralPath $p) { (Get-Content -LiteralPath $p -Encoding UTF8 | Where-Object { $_.Trim() } | Select-Object -First 1) } else { '' } }
function Last-Line([string]$p) { if (Test-Path -LiteralPath $p) { (Get-Content -LiteralPath $p -Encoding UTF8 | Where-Object { $_.Trim() } | Select-Object -Last 1) } else { '' } }
function Quote-Arg([string]$a) { if ($a -match '[\s"]') { '"' + ($a -replace '"', '\"') + '"' } else { $a } }
function Invoke-Child([string]$Exe, [string[]]$ArgList, [int]$TimeoutSec) {
    $psi = New-Object System.Diagnostics.ProcessStartInfo
    $psi.FileName = $Exe; $psi.Arguments = (($ArgList | ForEach-Object { Quote-Arg $_ }) -join ' ')
    $psi.UseShellExecute = $false; $psi.RedirectStandardOutput = $true; $psi.RedirectStandardError = $true; $psi.CreateNoWindow = $true
    $psi.StandardOutputEncoding = [Text.Encoding]::UTF8; $psi.StandardErrorEncoding = [Text.Encoding]::UTF8
    $psi.WorkingDirectory = $Repo
    $p = [Diagnostics.Process]::Start($psi)
    $so = $p.StandardOutput.ReadToEndAsync(); $se = $p.StandardError.ReadToEndAsync()
    if (-not $p.WaitForExit($TimeoutSec * 1000)) { & taskkill.exe /PID $p.Id /T /F 2>&1 | Out-Null; return [pscustomobject]@{ Code = -1; Out = "TIMED OUT after $TimeoutSec s"; TimedOut = $true } }
    $p.WaitForExit()
    [pscustomobject]@{ Code = $p.ExitCode; Out = (($so.Result + "`n" + $se.Result).Trim()); TimedOut = $false }
}
function Query-Supabase([string]$Sql) {
    $sb = Get-Command supabase -ErrorAction SilentlyContinue
    if (-not $sb) { return $null }
    for ($try = 1; $try -le 3; $try++) {
        $r = Invoke-Child $sb.Source @('db', 'query', '--linked', '--agent', 'yes', $Sql) 150
        $m = [regex]::Match($r.Out, '\{.*\}', 'Singleline')
        if ($m.Success) { try { $d = $m.Value | ConvertFrom-Json; if ($d.PSObject.Properties.Name -contains 'rows' -and $d._tag -ne 'Error') { return @($d.rows) } } catch { } }
        Start-Sleep -Seconds (4 * $try)
    }
    $null
}

$hasStart = ($ClaudeStart -gt [datetime]::MinValue)
# ---------------------------------------------------------------- 1 report
if ($DryRun) { Add-Check 'report' 'note' 'dry run: the report files are not judged' }
else {
    $top = First-Line $Today
    $fresh = (Test-Path -LiteralPath $Today) -and $hasStart -and ((Get-Item -LiteralPath $Today).LastWriteTime -ge $ClaudeStart)
    if (-not $fresh) { Add-Check 'report' 'gap' 'TODAY.md was not written during this run. Fix: the run did not finish its report; double-click CL_Go.bat again (it resumes from the progress notes).' }
    elseif ($top -notmatch '^\W*(AUTOPILOT\s+)?DONE\b') { Add-Check 'report' 'gap' ("TODAY.md does not start with DONE (it starts: '" + (Short $top 90) + "'). Fix: read TODAY.md; the run reported itself unfinished.") }
    elseif ((Last-Line $Progress) -notmatch 'RUN COMPLETE') { Add-Check 'report' 'gap' 'The progress file does not end with RUN COMPLETE: the run was cut off. Fix: double-click CL_Go.bat again.' }
    else { Add-Check 'report' 'ok' ('TODAY.md is fresh and starts: ' + (Short $top 120)) }
}
# ---------------------------------------------------------------- 2 outlook ledger
if ($DryRun) { Add-Check 'ledger' 'note' 'dry run: Outlook is not read' }
elseif (-not $LedgerOk) { Add-Check 'ledger' 'gap' 'The Outlook ledger was not built this run (Microsoft sign-in?). Fix: double-click CL_Mail_R.bat once, sign in as stephen@selassiefest.com, then CL_Go.bat again.' }
else {
    $st = Invoke-Child $psExe @('-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', (Join-Path $Repo 'scripts\outlook-ledger.ps1'), '-Status') 240
    if ($st.Out -match 'STATUS:\s*COMPLETE') { Add-Check 'ledger' 'ok' (Short (($st.Out -split "`n" | Where-Object { $_ -match '^STATUS' } | Select-Object -First 1)) 200) }
    else { Add-Check 'ledger' 'gap' ('Outlook messages are still undecided. Fix: decide each one in outlook-decisions.json. ' + (Short $st.Out 300)) }
}
# ---------------------------------------------------------------- 3 incoming accounted for
$listFile = Join-Path $Pre 'approved-batch-1.txt'
$heldFile = Join-Path $Pre 'held-mail.txt'
$listed = @(); if (Test-Path -LiteralPath $listFile) { $listed = @(Get-Content -LiteralPath $listFile -Encoding UTF8 | ForEach-Object { $_.Trim() } | Where-Object { $_ }) }
$held = @(); if (Test-Path -LiteralPath $heldFile) { $held = @(Get-Content -LiteralPath $heldFile -Encoding UTF8 | ForEach-Object { ($_ -split '\s\|\s')[0].Trim() } | Where-Object { $_ }) }
if (-not $IncomingSnapshot -or -not (Test-Path -LiteralPath $IncomingSnapshot)) { Add-Check 'incoming' 'note' 'no snapshot of the incoming folder from the start of the run: not judged' }
else {
    $snap = @(Get-Content -LiteralPath $IncomingSnapshot -Encoding UTF8 | ForEach-Object { $_.Trim() } | Where-Object { $_ })
    $present = @{}; foreach ($f in @(Get-ChildItem -LiteralPath $Incoming -Filter *.eml -File -Recurse -ErrorAction SilentlyContinue)) { $present[$f.Name.ToLowerInvariant()] = $true }
    $ignored = @($snap | Where-Object { $present.ContainsKey($_.ToLowerInvariant()) -and ($listed -inotcontains $_) -and ($held -inotcontains $_) })
    if ($ignored.Count) { Add-Check 'incoming' 'gap' ("$($ignored.Count) of $($snap.Count) emails waiting at the start are neither on the filing list nor in held-mail.txt, for example: " + (($ignored | Select-Object -First 3) -join '; ') + '. Fix: read, log and list each one, or hold it with a reason.') }
    else { Add-Check 'incoming' 'ok' ("all $($snap.Count) emails waiting at the start are listed ($($listed.Count)) or held ($($held.Count))") }
}
# ---------------------------------------------------------------- 4 no-skimming facts gate
$factsScript = Join-Path $Repo 'scripts\email-facts-run.ps1'
if ($listed.Count -eq 0) { Add-Check 'facts' 'note' 'no filing list: nothing to check' }
elseif ($DryRun -and -not (Test-Path -LiteralPath (Join-Path $Pre 'email-facts.json'))) { Add-Check 'facts' 'note' 'dry run: no facts file yet' }
else {
    $fr = Invoke-Child $psExe @('-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', $factsScript, '-In', $listFile) 600
    if ($fr.Out -match 'FACTS:\s*(\d+) checked;\s*(\d+) pass[^;]*;\s*(\d+) HELD') {
        if ([int]$Matches[3] -eq 0) { Add-Check 'facts' 'ok' "all $($Matches[1]) listed emails pass the no-skimming check" }
        else { Add-Check 'facts' 'gap' ("$($Matches[3]) of $($Matches[1]) listed emails fail the no-skimming check. Fix: open Claude outputs\preflight\email-facts-report.md and add each missing fact to the log (do not waive).") }
    } else { Add-Check 'facts' 'gap' ('The no-skimming gate could not run: ' + (Short $fr.Out 220)) }
}
# ---------------------------------------------------------------- 5 tracker is current
$sql = "select (select count(*) from fs_partners where ball_with in ('us','them') and stage not in ('declined','not_qualified') and next_step_due < (now() at time zone 'America/Chicago')::date) as p_past, " +
       "(select count(*) from fs_partners where next_step ilike 'ROLLED%') as p_rolled, " +
       "(select count(*) from fs_grant_deadlines where status in ('drafting','ready','submitted','to_research','awarded') and next_step_due < (now() at time zone 'America/Chicago')::date) as g_past"
$rows = Query-Supabase $sql
if (-not $rows -or $rows.Count -eq 0) { Add-Check 'tracker' 'gap' 'Supabase could not be queried, so the tracker could not be checked. Fix: run supabase login and supabase link in the repo folder.' }
else {
    $r = $rows[0]
    if ([int]$r.p_past + [int]$r.p_rolled + [int]$r.g_past -eq 0) { Add-Check 'tracker' 'ok' 'live Supabase: 0 past-due partner rows, 0 past-due grant rows, 0 rows starting ROLLED (Chicago date)' }
    else { Add-Check 'tracker' 'gap' ("live Supabase still has $($r.p_past) past-due partner rows (ball us/them), $($r.g_past) past-due open grant rows and $($r.p_rolled) rows starting ROLLED. Fix: give each a real, dated next step from its own last activity.") }
}
# ---------------------------------------------------------------- 6 sql scripts persisted, then commit
$commitInfo = [ordered]@{ committed = @(); skipped = @(); pushed = $false; note = '' }
$git = Get-Command git -ErrorAction SilentlyContinue
$changed = @()
if ($git) {
    $gs = Invoke-Child $git.Source @('status', '--porcelain', '--', 'supabase/tracker-update-*.sql') 60
    $changed = @($gs.Out -split "`n" | Where-Object { $_ -match '^\s*(\?\?|M|A|AM)\s+(.+\.sql)\s*$' } | ForEach-Object { ($_ -replace '^\s*\S+\s+', '').Trim('"') })
}
$provenOk = @(); $notApplied = @(); $noIds = @()
if ($changed.Count -eq 0) { Add-Check 'sql' 'ok' 'no new or changed tracker-update scripts to prove' }
else {
    $idPat = '(?i)message-id:?\s*<?([A-Za-z0-9._%+=$\-]{6,}@[A-Za-z0-9.\-]+)>?|<([A-Za-z0-9._%+=$\-]{6,}@[A-Za-z0-9.\-]+)>'
    $perFile = @{}
    $all = New-Object System.Collections.Generic.HashSet[string]
    foreach ($f in $changed) {
        $text = Get-Content -Raw -LiteralPath (Join-Path $Repo $f) -Encoding UTF8
        $ids = @([regex]::Matches($text, $idPat) | ForEach-Object { if ($_.Groups[1].Success) { $_.Groups[1].Value } else { $_.Groups[2].Value } } | Sort-Object -Unique)
        $perFile[$f] = $ids; foreach ($i in $ids) { [void]$all.Add($i) }
    }
    $found = @{}
    if ($all.Count -gt 0 -and $py) {
        $midFile = Join-Path $Pre 'sql-mids.json'; $corpusFile = Join-Path $Pre 'sql-corpus.json'
        [IO.File]::WriteAllText($midFile, (ConvertTo-Json -InputObject @($all) -Compress), $Utf8)
        $fx = Invoke-Child $py @('-X', 'utf8', '-I', (Join-Path $Repo 'scripts\email-facts-fetch.py'), '--mids', $midFile, '--out', $corpusFile) 400
        if ($fx.Code -eq 0 -and (Test-Path -LiteralPath $corpusFile)) {
            $obj = Get-Content -Raw -LiteralPath $corpusFile -Encoding UTF8 | ConvertFrom-Json
            foreach ($p in $obj.PSObject.Properties) { $found[$p.Name] = (@($p.Value.activity).Count + @($p.Value.partners).Count + @($p.Value.grants).Count) -gt 0 }
        } else { Add-Check 'sql' 'gap' ('Supabase could not be queried to prove the scripts applied: ' + (Short $fx.Out 200)); $all.Clear() | Out-Null }
    }
    foreach ($f in $changed) {
        $ids = @($perFile[$f])
        if ($ids.Count -eq 0) { $noIds += $f; continue }
        $miss = @($ids | Where-Object { -not $found[$_] })
        if ($miss.Count -eq 0) { $provenOk += $f } else { $notApplied += ("$f (not in live Supabase: " + (($miss | Select-Object -First 2) -join ', ') + ')') }
    }
    if ($notApplied.Count) { Add-Check 'sql' 'gap' ("these saved scripts name Message-IDs that are NOT in live Supabase, so they were not applied: " + ($notApplied -join '; ') + '. Fix: apply each with supabase db query --linked -f and re-query.') }
    elseif ($checks | Where-Object { $_.Name -eq 'sql' }) { }
    else { Add-Check 'sql' 'ok' ("$($provenOk.Count) script(s) proven applied by Message-ID in live Supabase" + $(if ($noIds.Count) { "; $($noIds.Count) have no Message-ID to prove (committed anyway, listed in the report)" } else { '' })) }
}
# commit exactly the proven scripts (and the ones with nothing to prove), that path only
$toCommit = @($provenOk) + @($noIds)
if ($toCommit.Count -eq 0) { $commitInfo.note = 'nothing to commit' }
elseif ($DryRun -or $NoCommit -or -not $git) { $commitInfo.note = 'WOULD commit and push: ' + ($toCommit -join '; ') ; $commitInfo.skipped = $toCommit }
else {
    $msg = "Tracker: autopilot run $RunId ($($toCommit.Count) saved script(s), proven applied by Message-ID)"
    $a = Invoke-Child $git.Source (@('add', '--') + $toCommit) 60
    $c = Invoke-Child $git.Source (@('commit', '-m', $msg, '--') + $toCommit) 120
    if ($c.Code -ne 0) { Add-Check 'commit' 'gap' ('git commit failed: ' + (Short $c.Out 200)) }
    else {
        $p = Invoke-Child $git.Source @('push', 'origin', 'main') 180
        if ($p.Code -eq 0) { $commitInfo.committed = $toCommit; $commitInfo.pushed = $true; Add-Check 'commit' 'ok' ("committed and pushed $($toCommit.Count) script(s) to origin/main") }
        else { $commitInfo.committed = $toCommit; Add-Check 'commit' 'gap' ('committed but the push failed: ' + (Short $p.Out 200) + ' Fix: run git pull --rebase then git push in the repo folder.') }
    }
}

# ---------------------------------------------------------------- verdict
$gaps = @($checks | Where-Object { $_.Status -eq 'gap' })
$top2 = First-Line $Today
$verdict = if ($gaps.Count) { 'INCOMPLETE' } elseif ($top2 -match 'DONE\s+EXCEPT') { 'DONE EXCEPT' } else { 'DONE' }
$lines = @("VERDICT: $verdict   (decided by code at $((Get-Date).ToString('s')), run $RunId)", '')
foreach ($k in $checks) { $tag = switch ($k.Status) { 'ok' { '[ok]  ' } 'gap' { '[GAP] ' } default { '[note]' } }; $lines += ("$tag $($k.Name): $($k.Detail)") }
if ($commitInfo.note) { $lines += "[note] commit: $($commitInfo.note)" }
$lines | ForEach-Object { Write-Output $_ }
[IO.File]::WriteAllText((Join-Path $Pre $(if ($DryRun) { 'verify-report.dryrun.md' } else { 'verify-report.md' })), ("# Verify report`r`n`r`n" + (($lines | ForEach-Object { '- ' + $_ }) -join "`r`n") + "`r`n"), $Utf8)
$result = [ordered]@{ runId = $RunId; verdict = $verdict; finishedAt = (Get-Date).ToString('s'); dryRun = [bool]$DryRun; checks = $checks.ToArray(); commit = $commitInfo }
[IO.File]::WriteAllText((Join-Path $Pre $(if ($DryRun) { 'verify-result.dryrun.json' } else { 'verify-result.json' })), ($result | ConvertTo-Json -Depth 8), $Utf8)
$stateFile = Join-Path $Pre $(if ($DryRun) { 'run-state.dryrun.json' } else { 'run-state.json' })
if (Test-Path -LiteralPath $stateFile) {
    try {
        $s = Get-Content -Raw -LiteralPath $stateFile -Encoding UTF8 | ConvertFrom-Json
        $s | Add-Member -NotePropertyName verdict -NotePropertyValue $verdict -Force
        $s | Add-Member -NotePropertyName verifiedAt -NotePropertyValue (Get-Date).ToString('s') -Force
        $s | Add-Member -NotePropertyName verifyGaps -NotePropertyValue @($gaps | ForEach-Object { $_.Name + ': ' + $_.Detail }) -Force
        [IO.File]::WriteAllText($stateFile, ($s | ConvertTo-Json -Depth 8), $Utf8)
    } catch { }
}
if ($verdict -eq 'INCOMPLETE') { exit 1 } else { exit 0 }
