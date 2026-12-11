@echo off
rem Sel_Go.bat = the same GO SCRIPT as CL_Go.bat, run under the stephen@selassiefest.com Claude login (CL_Go.bat uses clrainfordlpm1@gmail.com).
rem Does everything that is not mailbox work: checks, runs CL_Mail_R.ps1 (the mail engine), starts Claude on the daily job (CL_Autopilot.md), checks the result.
rem NOTE: the full job (A, also the 10-second default) runs the mail engine with -Go -ApproveFiling -DirectApproval: your double-click is the filing approval, with no preview.
rem Menu (no typing): A = the full daily job (default after 10 seconds), C = Continue: Claude reads the last report and handoffs, summarizes, asks what to do. C touches no mail.
echo.
echo   SEL GO  (Claude login: stephen@selassiefest.com)
echo   A = Auto: the full daily job            (starts by itself in 10 seconds)
echo   C = Continue: read the report and handoffs, then ask me
echo.
choice /c AC /t 10 /d A /n /m "Press A or C: "
if errorlevel 2 goto :continue
powershell -NoExit -NoProfile -ExecutionPolicy Bypass -File "%~dp0Sel_Go.ps1" %*
goto :eof
:continue
powershell -NoExit -NoProfile -ExecutionPolicy Bypass -File "%~dp0Sel_Go.ps1" -Mode Continue %*
