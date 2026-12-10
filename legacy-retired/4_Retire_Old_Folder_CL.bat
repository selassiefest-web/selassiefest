@echo off
rem RUN ONCE, BY STEPHEN ONLY, after a clean start (not daily). Retires the old Downloads mail folder: deletes only its .eml files,
rem and only after every one is proven identical in the new mail store AND the vault. Dry run by default (runs the proof only).
rem To retire for real:  4_Retire_Old_Folder_CL.bat -Go     (needs your hand-made approval file; see the top of the .ps1)
powershell -NoExit -NoProfile -ExecutionPolicy Bypass -File "%~dp04_Retire_Old_Folder_CL.ps1" -OldRoot "%USERPROFILE%\Downloads\BOB" -StoreRoot "%~dp0mail-store" -VaultRoot "%USERPROFILE%\Documents\BOB-vault" -Repo "%~dp0." %*
