# email-facts-run.ps1: runs the whole no-skimming gate in one command (read-only on mail and Supabase).
#   1. email-facts-check.py --list-mids   which Message-IDs are on the list
#   2. email-facts-fetch.py               what Supabase has logged for them
#   3. email-facts-check.py               the check itself; writes the report and, with -Out, the list of emails that PASS
# Used by CL_Mail_R.ps1 before it files mail, and by Claude to self-check before finishing (see CL_Autopilot.md step G).
# Usage: powershell -NoProfile -File scripts\email-facts-run.ps1 -In <list of .eml names> [-Out <passing list>] [-Report <report.md>]
param([string]$In = '', [string]$Out = '', [string]$Report = '', [string]$Facts = '', [string]$Work = '')      # -Work: folder for the scratch files (Message-ID list and fetched log text); CL_Mail_R.ps1 gives each run its own
$ErrorActionPreference = 'Stop'
$Repo = Split-Path -Parent $PSScriptRoot
$Pre = Join-Path $Repo 'Claude outputs\preflight'
if (-not $In) { $In = Join-Path $Pre 'approved-batch-1.txt' }
if (-not $Report) { $Report = Join-Path $Pre 'email-facts-report.md' }
if (-not $Facts) { $Facts = Join-Path $Pre 'email-facts.json' }
$py = Join-Path $env:LOCALAPPDATA 'Python\bin\python.exe'
if (-not (Test-Path -LiteralPath $py)) { $py = (Get-Command python -ErrorAction Stop).Source }
if (-not $Work) { $Work = $Pre }
$mids = Join-Path $Work 'email-facts-mids.json'
$corpus = Join-Path $Work 'email-facts-corpus.json'
$check = Join-Path $PSScriptRoot 'email-facts-check.py'
$fetch = Join-Path $PSScriptRoot 'email-facts-fetch.py'

$o1 = & $py -X utf8 -I $check --repo $Repo --in $In --list-mids $mids 2>&1
if ($LASTEXITCODE -ne 0) { Write-Output ($o1 -join ' '); exit $LASTEXITCODE }
$o2 = & $py -X utf8 -I $fetch --mids $mids --out $corpus 2>&1
if ($LASTEXITCODE -ne 0) { Write-Output ($o2 -join ' '); exit 2 }
$args3 = @('-X', 'utf8', '-I', $check, '--repo', $Repo, '--in', $In, '--facts', $Facts, '--report', $Report, '--corpus-json', $corpus)
if ($Out) { $args3 += @('--out', $Out) }
$o3 = & $py @args3 2>&1
Write-Output ($o3 -join "`n")
exit $LASTEXITCODE
