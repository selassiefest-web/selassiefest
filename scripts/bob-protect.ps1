<#
.SYNOPSIS
    Operating-system protection for saved mail: existing .eml files in BOB and in BOB-vault cannot be deleted, renamed,
    moved out or overwritten by ANY program running as this user, in any language, until Stephen unlocks them.
.DESCRIPTION
    Adds an explicit DENY entry for the current user on every existing *.eml (Delete, WriteData, AppendData) and a DENY of
    Delete on the folders that hold them. The entries are NOT inherited, so new files (the sorters' temp files and new
    exports) are unaffected; run -Apply again to cover mail that arrived since. Reading, copying out and opening mail is
    unchanged.  Plain Windows PowerShell 5.1 compatible.

      -Apply    add the protection (default is a dry run that only reports)
      -Status   count protected / unprotected files
      -Unlock   STEPHEN ONLY: remove the protection (required before any approved filing-away or removal)
      -Roots    override the folders (used by the self-test); default is BOB, BOB-vault and the new mail-store

    The Claude guard hook blocks Claude from running this script, from editing it, and from using ACL tools.
#>
param(
    [switch]$Apply,
    [switch]$Status,
    [switch]$Unlock,
    [string[]]$Roots = @('C:\Users\mkepr\Downloads\BOB', 'C:\Users\mkepr\Documents\BOB-vault', 'C:\Users\mkepr\Documents\GitHub\selassiefest\mail-store'),
    [switch]$Quiet
)
$ErrorActionPreference = 'Stop'
$user = [Security.Principal.WindowsIdentity]::GetCurrent().Name
$FileRights = [Security.AccessControl.FileSystemRights]'Delete, WriteData, AppendData'
# Windows lets a file be removed if its PARENT folder grants "delete child", whatever the file's own ACL says,
# so the folder needs DeleteSubdirectoriesAndFiles denied too (found by the sandbox self-test).
$DirRights  = [Security.AccessControl.FileSystemRights]'Delete, DeleteSubdirectoriesAndFiles'
$none = [Security.AccessControl.InheritanceFlags]::None
$noprop = [Security.AccessControl.PropagationFlags]::None
$deny = [Security.AccessControl.AccessControlType]::Deny
$sections = [Security.AccessControl.AccessControlSections]::Access

function Test-Denied([Security.AccessControl.FileSystemSecurity]$acl, $rights) {
    foreach ($r in $acl.GetAccessRules($true, $false, [Security.Principal.NTAccount])) {
        if ($r.AccessControlType -eq 'Deny' -and $r.IdentityReference.Value -ieq $user -and (($r.FileSystemRights -band $rights) -eq $rights)) { return $true }
    }
    return $false
}

$targets = @()
foreach ($root in $Roots) {
    if (-not (Test-Path -LiteralPath $root)) { continue }
    $targets += [pscustomobject]@{ Path = $root; Dir = $true }
    foreach ($d in (Get-ChildItem -LiteralPath $root -Directory -Recurse -Force -ErrorAction SilentlyContinue)) {
        if (Get-ChildItem -LiteralPath $d.FullName -Filter *.eml -File -Recurse -ErrorAction SilentlyContinue | Select-Object -First 1) {
            $targets += [pscustomobject]@{ Path = $d.FullName; Dir = $true }
        }
    }
    foreach ($f in (Get-ChildItem -LiteralPath $root -Filter *.eml -File -Recurse -Force -ErrorAction SilentlyContinue)) {
        $targets += [pscustomobject]@{ Path = $f.FullName; Dir = $false }
    }
}

$prot = 0; $unprot = 0; $changed = 0; $failed = 0
foreach ($t in $targets) {
    try {
        $rights = if ($t.Dir) { $DirRights } else { $FileRights }
        if ($t.Dir) { $acl = [IO.Directory]::GetAccessControl($t.Path, $sections) } else { $acl = [IO.File]::GetAccessControl($t.Path, $sections) }
        $has = Test-Denied $acl $rights
        if ($Unlock) {
            if ($has) {
                $rule = New-Object Security.AccessControl.FileSystemAccessRule($user, $rights, $none, $noprop, $deny)
                [void]$acl.RemoveAccessRule($rule)
                if ($t.Dir) { [IO.Directory]::SetAccessControl($t.Path, $acl) } else { [IO.File]::SetAccessControl($t.Path, $acl) }
                $changed++
            }
        } elseif ($has) { $prot++ }
        else {
            $unprot++
            if ($Apply) {
                $rule = New-Object Security.AccessControl.FileSystemAccessRule($user, $rights, $none, $noprop, $deny)
                $acl.AddAccessRule($rule)
                if ($t.Dir) { [IO.Directory]::SetAccessControl($t.Path, $acl) } else { [IO.File]::SetAccessControl($t.Path, $acl) }
                $changed++; $prot++; $unprot--
            }
        }
    } catch { $failed++; if (-not $Quiet) { Write-Host ("  [!] " + $t.Path + " : " + $_.Exception.Message) -ForegroundColor Yellow } }
}
$mode = if ($Unlock) { 'UNLOCK' } elseif ($Apply) { 'APPLY' } else { 'STATUS (dry run)' }
$line = "BOB protection [$mode]: $($targets.Count) items | protected $prot | unprotected $unprot | changed $changed | failed $failed"
Write-Host $line
if ($failed -gt 0) { exit 1 }
if (-not $Unlock -and -not $Apply -and $unprot -gt 0) { exit 3 }
exit 0
