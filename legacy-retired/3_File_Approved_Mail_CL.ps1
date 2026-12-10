# 3_File_Approved_Mail_CL.ps1   STEPHEN RUNS THIS BY HAND, only after Claude has proven emails logged and you approved them.
# Files approved emails from <store>\incoming to <store>\archive\<today>. Nothing else is touched; names (and their 16-character keys)
# are kept, so the sorter and exporter never save a filed email again.
#
# Approval = the file  .claude\bob-move-approval.txt  that only YOU create by hand:
#   line 1: expiry  YYYY-MM-DD HH:MM  (local time, must be in the future)
#   other lines: exact .eml file names to file away, or the single word ALL (every .eml in incoming)
# Default is a DRY RUN (lists what would happen). Add -Go to do it. Windows PowerShell 5.1 compatible.
#   Double-click 3_File_Approved_Mail_CL.bat: it shows the dry run, then asks you to type FILE to file them for real
#   (lifts the Windows protection on the store, files, then re-applies it). "3_File_Approved_Mail_CL.bat -Go" skips the question.
param(
    [Parameter(Mandatory = $true)][string]$StoreRoot,
    [string]$Repo = $PSScriptRoot,
    [string]$ApprovalFile = '',
    [switch]$Go
)
$ErrorActionPreference = 'Stop'
if ($ApprovalFile -eq '') { $ApprovalFile = Join-Path $Repo '.claude\bob-move-approval.txt' }
$incoming = Join-Path $StoreRoot 'incoming'
$archive  = Join-Path $StoreRoot ('archive\' + (Get-Date -Format 'yyyy-MM-dd'))
$protect  = Join-Path $Repo 'scripts\bob-protect.ps1'
$logFile  = Join-Path $Repo 'Claude outputs\preflight\filing-log.txt'

function Say($m, $c = 'Gray') { Write-Host $m -ForegroundColor $c }

if (-not (Test-Path -LiteralPath $incoming)) { Say "No incoming folder at $incoming" Red; exit 1 }
if (-not (Test-Path -LiteralPath $ApprovalFile)) { Say "No approval file at $ApprovalFile . Create it by hand first (see the top of this script)." Red; exit 1 }
$lines = @(Get-Content -LiteralPath $ApprovalFile -Encoding UTF8 | ForEach-Object { $_.Trim() } | Where-Object { $_ -ne '' })
if ($lines.Count -lt 2) { Say 'Approval file needs an expiry line and at least one file name (or ALL).' Red; exit 1 }
$expiry = [datetime]::MinValue
if (-not [datetime]::TryParseExact($lines[0], 'yyyy-MM-dd HH:mm', $null, [Globalization.DateTimeStyles]::None, [ref]$expiry)) { Say "First line must be an expiry like 2026-12-07 18:00 (found: $($lines[0]))" Red; exit 1 }
if ((Get-Date) -gt $expiry) { Say "The approval expired at $($lines[0]). Create a new one." Red; exit 1 }

$all = @(Get-ChildItem -LiteralPath $incoming -Filter *.eml -File -Recurse)
$want = @($lines | Select-Object -Skip 1)
if ($want -contains 'ALL') { $pick = $all }
else {
    $pick = @()
    foreach ($n in $want) {
        $hit = @($all | Where-Object { $_.Name -ieq $n })
        if ($hit.Count -eq 0) { Say "  not in incoming (skipped): $n" Yellow } else { $pick += $hit }
    }
}
Say ("Approved and found in incoming: " + $pick.Count + " of " + $all.Count + " waiting. Target folder: " + $archive) Cyan
foreach ($f in ($pick | Select-Object -First 25)) { Say ("  " + $f.Name) }
if ($pick.Count -gt 25) { Say ("  ... and " + ($pick.Count - 25) + " more") }
if (-not $Go) { Say 'DRY RUN: nothing was filed. Add -Go to file them.' Yellow; exit 0 }
if ($pick.Count -eq 0) { exit 0 }

$done = 0; $skipped = 0
try {
    if (Test-Path -LiteralPath $protect) { & powershell.exe -NoProfile -ExecutionPolicy Bypass -File $protect -Unlock -Roots $StoreRoot -Quiet | Out-Null }
    [void][IO.Directory]::CreateDirectory($archive)
    foreach ($f in $pick) {
        $dest = Join-Path $archive $f.Name
        if (Test-Path -LiteralPath $dest) { $skipped++; Say ("  already in archive, left alone: " + $f.Name) Yellow; continue }
        $before = (Get-FileHash -LiteralPath $f.FullName -Algorithm SHA256).Hash
        [IO.File]::Move($f.FullName, $dest)
        $after = (Get-FileHash -LiteralPath $dest -Algorithm SHA256).Hash
        if ($before -ne $after) { throw ("Hash changed while filing " + $f.Name + ". Stop and tell Claude.") }
        $done++
        $null = [IO.Directory]::CreateDirectory((Split-Path $logFile -Parent))
        Add-Content -LiteralPath $logFile -Value ((Get-Date -Format 'yyyy-MM-dd HH:mm:ss') + '  filed  ' + $f.Name + '  sha256 ' + $after)
    }
}
finally {
    if (Test-Path -LiteralPath $protect) { & powershell.exe -NoProfile -ExecutionPolicy Bypass -File $protect -Apply -Roots $StoreRoot -Quiet | Out-Null }
}
Say ("Filed " + $done + ", skipped " + $skipped + ". Windows protection re-applied. Tell Claude it is done; the next launch re-audits and refreshes the vault.") Green
