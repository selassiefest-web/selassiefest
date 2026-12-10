# tesla.ps1: reopens the Tesla 85D steering-wheel mount chat (P1S fit-check, steering.3mf) for further editing and processing.
# Resumes Claude Code session c0ec1af5-9f17-469a-9b61-5de27c756342 in this repo, with Chrome on.
param([switch]$DryRun)
$ErrorActionPreference = 'Continue'
$SessionId  = 'c0ec1af5-9f17-469a-9b61-5de27c756342'
$ProjectDir = $PSScriptRoot
try { [Console]::OutputEncoding = [System.Text.Encoding]::UTF8 } catch {}
$env:PYTHONUTF8 = '1'
foreach ($p in @((Join-Path $HOME 'scoop\shims'), (Join-Path $HOME 'AppData\Local\Python\bin'), (Join-Path $HOME '.local\bin'), 'C:\Program Files\Git\cmd', 'C:\Program Files\nodejs')) {
    if ((Test-Path $p) -and ($env:PATH -notlike "*$p*")) { $env:PATH = "$p;$env:PATH" }
}
Set-Location -LiteralPath $ProjectDir
$Host.UI.RawUI.WindowTitle = "Claude Code | TESLA mount chat | selassiefest"
if (-not (Get-Command claude -ErrorAction SilentlyContinue)) { Write-Host "Claude Code ('claude') not found on PATH." -ForegroundColor Red; Read-Host "Press Enter to close"; exit 1 }
$claudeArgs = @('--resume', $SessionId, '--chrome')
if ($DryRun) { Write-Host ("DRY RUN: claude " + ($claudeArgs -join ' ')); exit 0 }
Write-Host "Reopening the Tesla steering-wheel mount chat..." -ForegroundColor Cyan
Write-Host "Project file: $ProjectDir\Claude outputs\dj-lab-social\posts\Tesla-85D-P1S-Fit-Check\steering.3mf"
claude @claudeArgs
if ($LASTEXITCODE -ne 0) {
    Write-Host "Could not resume that session directly. Opening the session picker: choose the Tesla chat." -ForegroundColor Yellow
    claude --resume --chrome
}
