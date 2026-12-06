@echo off
rem RUN ON DEMAND, BY STEPHEN ONLY (not daily). Files emails you approved from mail-store\incoming to mail-store\archive.
rem Needs the approval file .claude\bob-move-approval.txt that you create by hand (see the top of 3_File_Approved_Mail_CL.ps1).
rem Dry run by default. To file for real:  3_File_Approved_Mail_CL.bat -Go
powershell -NoExit -NoProfile -ExecutionPolicy Bypass -File "%~dp03_File_Approved_Mail_CL.ps1" -StoreRoot "%~dp0mail-store" -Repo "%~dp0." %*
