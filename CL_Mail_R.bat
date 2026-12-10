@echo off
rem CL_Mail_R.bat = the mail engine launcher. LIVE since Dec 9, 2026. Double-click it: no menu, no keys. It does ALL mailbox work and never sends anything:
rem sort Outlook partner mail (Inbox and Junk) into Partnered, save new .eml files (Partnered plus Sent Items), audit + vault + protect the mail store,
rem file last run's reviewed mail (every code gate still applies), mark proven mail read, build the fresh Outlook ledger, create unsent drafts.
rem YOUR DOUBLE-CLICK IS THE APPROVAL TO FILE (same as CL_Go.bat): only mail that passes every code gate is filed; the engine never deletes.
rem The hourly Windows task (installed by CL_Retire_Old_Engines.bat) runs the same engine with Sort and Export only; it never files.
rem Rare helpers, used only when this window or Claude tells you so, by a shortcut that adds one word after the file name: preview, selftest, ack, rollback.
rem This file uses CRLF line endings on purpose (cmd.exe can jump to the wrong label in a batch file with LF-only lines).
setlocal EnableExtensions DisableDelayedExpansion
title CL Mail R
if not exist "%~dp0CL_Mail_R.ps1" goto :noscript

:find
call :findPowerShell
if defined PW goto :run
echo PowerShell 7.4 or later is required. Installing it from Microsoft with WinGet.
where winget.exe >nul 2>&1
if errorlevel 1 (
    echo Windows App Installer ^(WinGet^) is unavailable.
    echo Install PowerShell 7 from the Microsoft Store ^(search "PowerShell"^), then double-click this again.
    set "RC=1"
    goto :end
)
winget.exe install --id Microsoft.PowerShell --exact --source winget --accept-package-agreements --accept-source-agreements
call :findPowerShell
if not defined PW (
    echo PowerShell 7.4 or later could not be found after setup.
    echo If the installer asked you to restart Windows, restart and double-click this again.
    set "RC=1"
    goto :end
)

:run
if /i "%~1"=="preview" goto :preview
if /i "%~1"=="selftest" goto :selftest
if /i "%~1"=="ack" goto :ack
if /i "%~1"=="rollback" goto :rollback
echo.
echo   CL MAIL R: the MECHANICAL mail work only (sort, save, audit, file what passes every gate, ledger, drafts from Claude's file).
echo   It does NOT read mail or update the tracker: that is Claude. For reading, tracking and drafts, double-click CL_Go.bat.
echo   Nothing is sent. Nothing is deleted.
"%PW%" -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%~dp0CL_Mail_R.ps1" -Go -ApproveFiling -DirectApproval
set "RC=%errorlevel%"
goto :report

:preview
"%PW%" -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%~dp0CL_Mail_R.ps1"
set "RC=%errorlevel%"
goto :report

:selftest
"%PW%" -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%~dp0CL_Mail_R.ps1" -SelfTest
set "RC=%errorlevel%"
goto :report

:rollback
echo.
echo   This turns the two old hourly tasks back ON and the new task OFF.
choice /c YN /n /m "Press Y to go back, N to cancel: "
if errorlevel 255 goto :cancel
if errorlevel 2 goto :cancel
if not errorlevel 1 goto :cancel
"%PW%" -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%~dp0CL_Mail_R.ps1" -Go -RollbackSchedule
set "RC=%errorlevel%"
goto :report

:ack
echo.
echo   Listing any interrupted-filing conflict that blocks filing. This step changes nothing.
"%PW%" -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%~dp0CL_Mail_R.ps1" -AcknowledgeConflicts
set "RC=%errorlevel%"
if not "%RC%"=="0" goto :report
echo.
echo   Press Y only if you have read the lines above (missing mail can be copied back from the vault). The audit still checks every email.
choice /c YN /n /m "Press Y to acknowledge them, N to cancel: "
if errorlevel 255 goto :cancel
if errorlevel 2 goto :cancel
if not errorlevel 1 goto :cancel
"%PW%" -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%~dp0CL_Mail_R.ps1" -Go -AcknowledgeConflicts
set "RC=%errorlevel%"
goto :report

:cancel
echo.
echo   Cancelled. Nothing was done.
set "RC=0"
goto :end

:report
echo.
if "%RC%"=="0" echo   Finished with no failures and no warnings ^(the FILING line above says whether anything was filed^). Report: %~dp0Claude outputs\preflight\mail-run-r.json
if "%RC%"=="3" echo   Finished WITH WARNINGS: something needs a look. Read the yellow lines above, or the report: %~dp0Claude outputs\preflight\mail-run-r.json
if "%RC%"=="1" echo   A step FAILED. Read the red lines above, or the report: %~dp0Claude outputs\preflight\mail-run-r.json
if "%RC%"=="2" echo   EMERGENCY: a saved email is missing or the audit does not balance. Do not file anything. Read: %~dp0Claude outputs\preflight\bob-coverage.md
if not "%RC%"=="0" if not "%RC%"=="1" if not "%RC%"=="2" if not "%RC%"=="3" echo   Unexpected exit code %RC%. Treat it as a failure and read the lines above.
goto :end

:noscript
echo CL_Mail_R.ps1 is missing from %~dp0 . Both files must sit in the same folder.
set "RC=1"
goto :end

:end
echo.
pause
endlocal & exit /b %RC%

:findPowerShell
set "PW="
if defined ProgramW6432 call :checkPowerShell "%ProgramW6432%\PowerShell\7\pwsh.exe"
if not defined PW call :checkPowerShell "%ProgramFiles%\PowerShell\7\pwsh.exe"
if not defined PW if defined LOCALAPPDATA call :checkPowerShell "%LOCALAPPDATA%\Microsoft\WindowsApps\pwsh.exe"
if not defined PW for /f "delims=" %%P in ('where pwsh.exe 2^>nul') do if not defined PW call :checkPowerShell "%%P"
exit /b 0

:checkPowerShell
if not exist "%~1" exit /b 0
"%~1" -NoLogo -NoProfile -NonInteractive -Command "if ($PSVersionTable.PSVersion -lt [version]'7.4') { exit 1 }" >nul 2>&1
if not errorlevel 1 set "PW=%~1"
exit /b 0
