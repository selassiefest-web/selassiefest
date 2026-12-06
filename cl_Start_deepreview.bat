@echo off
rem MORNING START. Double-click this FIRST each day. It runs the full preflight (mail catch-up, mail audit, vault copy, protection)
rem and then starts Claude Code (CLWELDING, Chrome on) with the total report prompt cl_Start_deepreview.md loaded.
rem Extra switches pass through (-DryRun, -AcceptEdits, ...). Needs cl_start_claudeChrome.ps1 beside it.
powershell -NoExit -NoProfile -ExecutionPolicy Bypass -File "%~dp0cl_start_claudeChrome.ps1" -PromptFile "%~dp0cl_Start_deepreview.md" %*
