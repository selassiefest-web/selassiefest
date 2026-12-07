@echo off
rem STEP A (Stephen, by double-click): write your approval file from the reviewed list. Then run 3_File_Approved_Mail_CL.bat.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp03_Approve_Reviewed_Mail_CL.ps1" -Repo "%~dp0."
echo.
pause

