# 4_Retire_Old_Folder_CL.ps1   STEPHEN RUNS THIS BY HAND, once, after a clean start. Not part of the daily routine.
# Retires the OLD mail folder: deletes only the .eml files in it, and only after EVERY one is proven to have an identical copy
# (SHA-256) in the new mail store AND in the vault. Other files in the old folder (PDFs, images, folders with files) are never touched.
# Needs your approval file  .claude\bob-move-approval.txt  (create it by hand):
#   line 1: expiry  YYYY-MM-DD HH:MM  (local, in the future)
#   line 2: RETIRE-OLD-FOLDER
# Default is a DRY RUN (runs the proof, deletes nothing). Add -Go to retire for real. Windows PowerShell 5.1 compatible.
param(
    [Parameter(Mandatory = $true)][string]$OldRoot,
    [Parameter(Mandatory = $true)][string]$StoreRoot,
    [Parameter(Mandatory = $true)][string]$VaultRoot,
    [string]$Repo = $PSScriptRoot,
    [string]$ApprovalFile = '',
    [switch]$Go
)
$ErrorActionPreference = 'Stop'
if ($ApprovalFile -eq '') { $ApprovalFile = Join-Path $Repo '.claude\bob-move-approval.txt' }
$proofPy = Join-Path $Repo 'scripts\mail-retire-proof.py'
$protect = Join-Path $Repo 'scripts\bob-protect.ps1'
$report  = Join-Path $Repo 'Claude outputs\preflight\retire-old-folder-proof.md'
$logFile = Join-Path $Repo 'Claude outputs\preflight\retire-old-folder-log.txt'
function Say($m, $c = 'Gray') { Write-Host $m -ForegroundColor $c }

foreach ($p in @($OldRoot, $StoreRoot, $VaultRoot)) { if (-not (Test-Path -LiteralPath $p)) { Say "Folder not found: $p" Red; exit 1 } }
$py = (Get-Command python -ErrorAction SilentlyContinue)
if (-not $py) { Say 'Python is needed for the proof and was not found on PATH.' Red; exit 1 }

Say 'Step 1: final proof (read-only) ...' Cyan
$out = & python -I $proofPy --old $OldRoot --store $StoreRoot --vault $VaultRoot --report $report 2>&1
$proofRc = $LASTEXITCODE
$out | ForEach-Object { Say ("  " + $_) }
if ($proofRc -ne 0) { Say 'PROOF FAILED. Nothing was touched. Tell Claude; the report is at the path below.' Red; Say ("  " + $report); exit 1 }

if (-not $Go) { Say 'DRY RUN: the proof passed; nothing was deleted. Create the approval file, then run again with -Go.' Yellow; exit 0 }

Say 'Step 2: approval ...' Cyan
if (-not (Test-Path -LiteralPath $ApprovalFile)) { Say "No approval file at $ApprovalFile" Red; exit 1 }
$lines = @(Get-Content -LiteralPath $ApprovalFile | ForEach-Object { $_.Trim() } | Where-Object { $_ -ne '' })
$expiry = [datetime]::MinValue
if ($lines.Count -lt 2 -or -not [datetime]::TryParseExact($lines[0], 'yyyy-MM-dd HH:mm', $null, [Globalization.DateTimeStyles]::None, [ref]$expiry)) { Say 'Approval file: line 1 must be an expiry like 2026-12-07 18:00 and line 2 must be RETIRE-OLD-FOLDER.' Red; exit 1 }
if ((Get-Date) -gt $expiry) { Say "The approval expired at $($lines[0])." Red; exit 1 }
if ($lines -notcontains 'RETIRE-OLD-FOLDER') { Say 'Approval file does not contain the line RETIRE-OLD-FOLDER.' Red; exit 1 }

Say 'Step 3: lifting the Windows protection on the old folder only, then deleting its .eml files ...' Cyan
$deleted = 0; $failed = 0
try {
    if (Test-Path -LiteralPath $protect) { & powershell.exe -NoProfile -ExecutionPolicy Bypass -File $protect -Unlock -Roots $OldRoot -Quiet | Out-Null }
    $null = [IO.Directory]::CreateDirectory((Split-Path $logFile -Parent))
    foreach ($f in (Get-ChildItem -LiteralPath $OldRoot -Filter *.eml -File -Recurse -Force)) {
        try {
            [IO.File]::Delete($f.FullName); $deleted++
            Add-Content -LiteralPath $logFile -Value ((Get-Date -Format 'yyyy-MM-dd HH:mm:ss') + '  retired  ' + $f.FullName)
        } catch { $failed++; Say ("  could not delete: " + $f.FullName + " : " + $_.Exception.Message) Yellow }
    }
    # tidy: only folders that are now completely empty (a folder that still holds anything is left alone)
    foreach ($d in (Get-ChildItem -LiteralPath $OldRoot -Directory -Recurse -Force | Sort-Object { $_.FullName.Length } -Descending)) {
        try { [IO.Directory]::Delete($d.FullName, $false) } catch { }
    }
}
finally {
    if (Test-Path -LiteralPath $protect) { & powershell.exe -NoProfile -ExecutionPolicy Bypass -File $protect -Apply -Roots $OldRoot -Quiet | Out-Null }
}
$left = @(Get-ChildItem -LiteralPath $OldRoot -Filter *.eml -File -Recurse -Force -ErrorAction SilentlyContinue).Count
Say ("Retired: " + $deleted + " .eml deleted, " + $failed + " failed, " + $left + " .eml still in the old folder. Other files were not touched.") Green
Say 'The mail is safe in the new mail store and the vault. Now start Claude (2_Start_Work_CL.bat) and say: old folder retired.' Green
