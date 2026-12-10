@echo off
rem Double-click: reopens the Tesla 85D steering-wheel mount chat (P1S fit-check, steering.3mf) for further editing.
powershell -NoExit -NoProfile -ExecutionPolicy Bypass -File "%~dp0tesla.ps1" %*
