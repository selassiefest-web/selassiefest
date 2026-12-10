# Continue_CL.ps1: the SECOND system. Fast start (no mail filing, no autopilot, no audit): opens Claude on the CLWELDING account with Chrome,
# which reads TODAY.md and the open handoffs, summarizes, and asks how to proceed. Never touches mail.
param([switch]$DryRun)
$ErrorActionPreference = 'Continue'
$ProjectDir = $PSScriptRoot
$ConfigDir  = Join-Path $HOME '.claude-clwelding'
try { [Console]::OutputEncoding = [System.Text.Encoding]::UTF8 } catch {}
$env:PYTHONUTF8 = '1'
foreach ($p in @((Join-Path $HOME 'scoop\shims'), (Join-Path $HOME 'AppData\Local\Python\bin'), (Join-Path $HOME '.local\bin'), 'C:\Program Files\Git\cmd', 'C:\Program Files\nodejs')) {
    if ((Test-Path $p) -and ($env:PATH -notlike "*$p*")) { $env:PATH = "$p;$env:PATH" }
}
$env:CLAUDE_CONFIG_DIR = $ConfigDir
Set-Location -LiteralPath $ProjectDir
$Host.UI.RawUI.WindowTitle = "Claude Code - CLWELDING | CONTINUE | Chrome ON | selassiefest"
if (-not (Get-Command claude -ErrorAction SilentlyContinue)) { Write-Host "Claude Code ('claude') not found on PATH." -ForegroundColor Red; Read-Host "Press Enter to close"; exit 1 }
if (-not (Get-Process chrome -ErrorAction SilentlyContinue)) { Write-Host "  [!] Chrome is not running: open it signed in to claude.ai, then type /chrome in Claude." -ForegroundColor Yellow }
$md = Join-Path $ProjectDir 'CL_Continue.md'
$msg = "Read the file '" + $md + "' completely and do exactly what it says: read the latest report and the open handoffs, summarize briefly, then ask me how to proceed."
$claudeArgs = @($msg, '--chrome', '--add-dir')
foreach ($d in @((Join-Path $HOME 'Documents'), (Join-Path $HOME 'Downloads'))) { if (Test-Path $d) { $claudeArgs += $d } }
if ($DryRun) { Write-Host ("DRY RUN: claude " + (($claudeArgs | ForEach-Object { if ($_ -match '\s') { '"' + $_ + '"' } else { $_ } }) -join ' ')); exit 0 }
Write-Host "Starting Claude Code: reading the handoffs..." -ForegroundColor Cyan
claude @claudeArgs
