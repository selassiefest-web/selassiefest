@echo off
rem Double-click to start Claude Code (CLWELDING, Chrome on, preflight) and run the total agent report prompt, cl_Start_deepreview.md.
powershell -NoExit -NoProfile -ExecutionPolicy Bypass -File "%~dp0cl_Start_deepreview.ps1" %*
