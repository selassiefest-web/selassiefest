@echo off
rem THE ONE START FILE (v2, Dec 8, 2026). Double-click it, then wait. It runs the checks, does Outlook by code, files last run's reviewed mail,
rem and starts Claude, which does the whole daily job by itself. See DAILY-START.md.
rem Optional switches: -DryRun  -Resume  -NoAutopilot
powershell -NoExit -NoProfile -ExecutionPolicy Bypass -File "%~dp0Start_CL.ps1" %*
