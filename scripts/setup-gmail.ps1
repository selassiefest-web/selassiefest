#requires -Version 5.1
# One-time Gmail setup (double-click Setup_Gmail_CL.bat). For each of the 3 organization accounts it opens that account's
# app-password page in Chrome Profile 38, asks you to paste the 16-letter password (hidden), saves it to
# C:\Users\mkepr\Documents\gmail-imap-settings.json (outside the repository, never committed) and tests the login read-only.
$ErrorActionPreference = 'Stop'
$Repo = Split-Path -Parent $PSScriptRoot
$Settings = Join-Path ([Environment]::GetFolderPath('MyDocuments')) 'gmail-imap-settings.json'
$Reader = Join-Path $Repo 'scripts\gmail-imap-read.py'
$Out = Join-Path $Repo 'mail-store\incoming'
$Accounts = @('selassiefest@gmail.com', 'rastafari501c3@gmail.com', 'jamaicanstevie87@gmail.com')
$Chrome = @('C:\Program Files\Google\Chrome\Application\chrome.exe', 'C:\Program Files (x86)\Google\Chrome\Application\chrome.exe') | Where-Object { Test-Path $_ } | Select-Object -First 1
$Py = @((Join-Path $env:LOCALAPPDATA 'Python\bin\python.exe')) | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $Py) { $Py = (Get-Command python -ErrorAction Stop).Source }

$existing = @{}
if (Test-Path $Settings) { try { (Get-Content $Settings -Raw | ConvertFrom-Json).accounts | ForEach-Object { $existing[$_.address] = $_.app_password } } catch {} }

Write-Host ''
Write-Host 'GMAIL SETUP (about 5 minutes, one time). Never type these passwords into chat.' -ForegroundColor Cyan
foreach ($a in $Accounts) {
    if ($existing.ContainsKey($a) -and $existing[$a]) {
        $keep = Read-Host "$a already has a password saved. Keep it? (Y/n)"
        if ($keep -ne 'n') { continue }
    }
    Write-Host ''
    Write-Host "Account: $a" -ForegroundColor Yellow
    Write-Host ' 1. Chrome opens the app-password page. Check the account name top right says' $a
    Write-Host '    If Google says app passwords are not available, turn on 2-Step Verification first (link on that page), then reload.'
    Write-Host ' 2. App name: CL Mail. Click Create. Copy the 16-letter password.'
    $url = 'https://myaccount.google.com/apppasswords?authuser=' + [uri]::EscapeDataString($a)
    if ($Chrome) { Start-Process $Chrome -ArgumentList '--profile-directory="Profile 38"', $url } else { Start-Process $url }
    $sec = Read-Host ' 3. Paste the password here and press Enter (it is hidden; Enter alone skips this account)' -AsSecureString
    $plain = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($sec))
    if ($plain) { $existing[$a] = $plain.Trim() }
}

$list = @(); foreach ($a in $Accounts) { if ($existing.ContainsKey($a) -and $existing[$a]) { $list += [ordered]@{ address = $a; app_password = $existing[$a] } } }
if ($list.Count -eq 0) { Write-Host 'No password entered. Nothing saved.' -ForegroundColor Red; Read-Host 'Press Enter to close'; exit 1 }
([ordered]@{ out_dir = $Out; accounts = $list } | ConvertTo-Json -Depth 5) | Set-Content -Path $Settings -Encoding UTF8
Write-Host ''; Write-Host "Saved $($list.Count) account(s) to $Settings" -ForegroundColor Green
Write-Host 'Testing each login (read-only, nothing is marked read or saved yet)...'
& $Py -X utf8 -I $Reader --settings $Settings --days 2
Write-Host ''
$go = Read-Host 'Do the accounts above show "(connected)"? Press Enter to finish (the hourly engine now downloads Gmail by itself)'
