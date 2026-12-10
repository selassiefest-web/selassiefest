@echo off
rem STEPHEN DOUBLE-CLICKS THIS. NO TYPING. One click does the whole job:
rem   1. writes Stephen's approval file from the list the two reviewers passed (Claude outputs\preflight\approved-batch-1.txt)
rem   2. files those emails from mail-store\incoming to mail-store\archive\<today> (SHA-256 verified, logged)
rem Your double-click is the approval. There is a 10 second window to close this window and cancel.
set "REPO=%~dp0."
set "STORE=%~dp0mail-store"
echo.
echo ===== Filing reviewed mail. Close this window within 10 seconds to cancel. =====
timeout /t 10
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp03_Approve_Reviewed_Mail_CL.ps1" -Repo "%REPO%" -Auto
if errorlevel 1 goto :stop
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp03_File_Approved_Mail_CL.ps1" -StoreRoot "%STORE%" -Repo "%REPO%" -Go
goto :end
:stop
echo.
echo Stopped. Read the message above.
:end
echo.
pause
