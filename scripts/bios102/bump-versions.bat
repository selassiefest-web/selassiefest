@echo off
rem Double-click after editing a week's content files. Shows what would change, then updates the ?v= in the pages only if you press Y.
setlocal
where node >nul 2>nul || (echo Node.js is not installed. & pause & exit /b 1)
node "%~dp0bump-versions.js"
if not "%errorlevel%"=="2" goto done
set "answer="
echo.
set /p "answer=Press Y then Enter to update these pages, or just Enter to leave them: "
if /i "%answer%"=="Y" (node "%~dp0bump-versions.js" --apply) else (echo Nothing changed.)
:done
pause
