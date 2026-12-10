# Read-only syntax check: parses the launcher scripts and reports errors. Changes nothing.
$root = Split-Path -Parent $PSScriptRoot
$bad = 0
foreach ($f in @('CL_Go.ps1', 'CL_Mail_R.ps1', 'scripts\run-verify.ps1', 'scripts\parse-check.ps1')) {
    $e = $null
    [void][System.Management.Automation.Language.Parser]::ParseFile((Join-Path $root $f), [ref]$null, [ref]$e)
    if ($e) { $bad++; Write-Output ("FAIL " + $f + ": " + (($e | ForEach-Object { $_.Message + ' (line ' + $_.Extent.StartLineNumber + ')' }) -join '; ')) }
    else { Write-Output ("parse OK " + $f) }
}
Write-Output ("failures: " + $bad)
