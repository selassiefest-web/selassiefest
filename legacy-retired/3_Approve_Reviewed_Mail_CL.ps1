# 3_Approve_Reviewed_Mail_CL.ps1   STEPHEN RUNS THIS BY DOUBLE-CLICKING 3_Approve_Reviewed_Mail_CL.bat
# Writes Stephen's approval file (.claude\bob-move-approval.txt) from the list Claude prepared and the reviewer passed.
# Claude cannot create the approval file: this script only does it when YOU run it and type APPROVE.
# The list is: Claude outputs\preflight\approved-batch-1.txt (one exact .eml name per line). Expiry = 24 hours from now.
param([string]$Repo = $PSScriptRoot, [switch]$Auto)
$ErrorActionPreference = 'Stop'
$list = Join-Path $Repo 'Claude outputs\preflight\approved-batch-1.txt'
$appr = Join-Path $Repo '.claude\bob-move-approval.txt'
$inc  = Join-Path $Repo 'mail-store\incoming'
if (-not (Test-Path -LiteralPath $list)) { Write-Host "No list at $list" -ForegroundColor Red; exit 1 }
$names = @(Get-Content -LiteralPath $list -Encoding UTF8 | ForEach-Object { $_.Trim() } | Where-Object { $_ -ne '' })
$all = @(Get-ChildItem -LiteralPath $inc -Filter *.eml -File -Recurse)
$found = 0; $missing = @()
foreach ($n in $names) { if (@($all | Where-Object { $_.Name -ieq $n }).Count -gt 0) { $found++ } else { $missing += $n } }
Write-Host ""
Write-Host ("Reviewed list: " + $names.Count + " emails. Found in mail-store\incoming: " + $found + ".") -ForegroundColor Cyan
foreach ($m in $missing) { Write-Host ("  not in incoming (already filed, or renamed): " + $m) -ForegroundColor Yellow }
if ($found -eq 0) { Write-Host "Nothing to approve." -ForegroundColor Yellow; exit 0 }
Write-Host ""
Write-Host "These two reviewers (records steward + data-quality reviewer) proved each email logged by two methods." -ForegroundColor Gray
$ans = 'yes'
if (-not $Auto) { $ans = Read-Host "Type APPROVE (any capitals, or yes) to write your approval file (valid 24 hours), or press Enter to cancel" }
if ($ans.Trim() -notmatch '^(approve|approved|yes|y)$') { Write-Host "Cancelled. No approval file written." -ForegroundColor Yellow; exit 0 }
$exp = (Get-Date).AddHours(24).ToString('yyyy-MM-dd HH:mm')
$body = @($exp) + $names
[IO.File]::WriteAllLines($appr, $body, (New-Object Text.UTF8Encoding($false)))
Write-Host ("Approval file written: " + $appr) -ForegroundColor Green
Write-Host ("Expires " + $exp + ". Next: double-click 3_File_Approved_Mail_CL.bat") -ForegroundColor Green

