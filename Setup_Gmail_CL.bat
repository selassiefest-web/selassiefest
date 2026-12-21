@echo off
title Gmail setup for the mail engine
pwsh -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\setup-gmail.ps1"
if errorlevel 1 powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\setup-gmail.ps1"
pause
