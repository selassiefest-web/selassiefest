# cl_Start_deepreview.ps1
# Starts Claude Code (CLWELDING account, Chrome on, full preflight) with the total agent report prompt loaded.
# Passes any extra switches through (for example -DryRun, -AcceptEdits).
& (Join-Path $PSScriptRoot 'cl_start_claudeChrome.ps1') -PromptFile (Join-Path $PSScriptRoot 'cl_Start_deepreview.md') @args
