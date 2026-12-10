@echo off
rem SECOND SYSTEM. Double-click: Claude reads TODAY.md and every open handoff, summarizes, and asks you how to proceed.
rem Fast (no mail filing, no autopilot, no audit). Use Start_CL.bat for the full unattended run.
powershell -NoExit -NoProfile -ExecutionPolicy Bypass -File "%~dp0Start_CL_2.ps1" %*
