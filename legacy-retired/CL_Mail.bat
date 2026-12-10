@echo off
rem CL_Mail.bat = THE MAIL SCRIPT (one of only two files you run; the other is CL_Go.bat).
rem Does ALL mailbox work, nothing else: sort Outlook partner mail, save new .eml files, audit + vault + protect the mail store,
rem file last run's reviewed mail (gated by code), mark proven mail read, build the fresh Outlook ledger.
rem Menu (no typing): G = do it (default after 15 seconds), P = preview only (nothing changes), I = one-time: install the hourly background task.
setlocal
set "PW="
for %%P in ("%ProgramW6432%\PowerShell\7\pwsh.exe" "%ProgramFiles%\PowerShell\7\pwsh.exe") do if exist "%%~P" if not defined PW set "PW=%%~P"
if not defined PW for /f "delims=" %%P in ('where pwsh.exe 2^>nul') do if not defined PW set "PW=%%P"
if not defined PW goto :nopwsh
echo.
echo   CL MAIL
echo   G = Go: do the mail work now      (starts by itself in 15 seconds)
echo   P = Preview: show what it would do, change nothing
echo   I = Install: one time, add the hourly background sort and save
echo.
choice /c GPI /t 15 /d G /n /m "Press G, P or I: "
if errorlevel 3 goto :install
if errorlevel 2 goto :preview
"%PW%" -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%~dp0CL_Mail.ps1" -Go %*
goto :end
:preview
"%PW%" -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%~dp0CL_Mail.ps1" %*
goto :end
:install
"%PW%" -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%~dp0CL_Mail.ps1" -Go -InstallSchedule
goto :end
:nopwsh
echo PowerShell 7.4 or later was not found. Install it from the Microsoft Store (search "PowerShell"), then run this again.
:end
echo.
pause
endlocal
