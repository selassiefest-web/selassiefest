@echo off
rem RUN ON DEMAND, BY STEPHEN ONLY (not daily). Double-click it. No switches to remember.
rem   1. It shows what WOULD be filed (a dry run) from mail-store\incoming to mail-store\archive.
rem   2. It then asks you to type FILE to do it for real. Anything else (or just Enter) cancels and nothing is touched.
rem Needs the approval file .claude\bob-move-approval.txt that you create by hand (see the top of 3_File_Approved_Mail_CL.ps1).
rem Power users can still run:  3_File_Approved_Mail_CL.bat -Go   (files at once, no question asked)
set "PS1=%~dp03_File_Approved_Mail_CL.ps1"
set "STORE=%~dp0mail-store"
set "REPO=%~dp0."
if /i "%~1"=="-Go" goto :go
echo.
echo ===== STEP 1 of 2: DRY RUN (nothing is moved) =====
powershell -NoProfile -ExecutionPolicy Bypass -File "%PS1%" -StoreRoot "%STORE%" -Repo "%REPO%"
if errorlevel 1 goto :stop
echo.
echo If the number above says "0 of ..." there is nothing approved to file: close this window.
echo Otherwise type FILE (capital letters or small) and press Enter to file those emails now.
set "ANS="
set /p "ANS=Type FILE to go, or just press Enter to cancel: "
if /i not "%ANS%"=="FILE" goto :cancel
:go
echo.
echo ===== STEP 2 of 2: FILING =====
powershell -NoProfile -ExecutionPolicy Bypass -File "%PS1%" -StoreRoot "%STORE%" -Repo "%REPO%" -Go
goto :end
:cancel
echo.
echo Cancelled. Nothing was filed.
goto :end
:stop
echo.
echo Stopped. Fix the message above (usually the approval file), then double-click this again.
:end
echo.
pause
