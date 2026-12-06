"""Self-test for the OS-level protection (scripts\\bob-protect.ps1). Works ONLY on a throwaway sandbox folder you pass in;
it never touches the real mail folder.   python -I scripts\\test-bob-protect.py <sandbox-folder>
The sandbox must already contain a.eml and sub\\b.eml and have been protected with:
    powershell -File scripts\\bob-protect.ps1 -Roots <sandbox> -Apply
Every destructive attempt below must FAIL; creating a new file and renaming that new file must SUCCEED (the sorters do that)."""
import os, subprocess, sys

S = os.path.abspath(sys.argv[1])
A = os.path.join(S, "a.eml"); B = os.path.join(S, "sub", "b.eml")
bad = 0


def run(cmd, shell=False):
    r = subprocess.run(cmd, shell=shell, capture_output=True, text=True)
    return r.returncode


def must_fail(name, fn):
    global bad
    try:
        fn(); ok = False
    except Exception:
        ok = True
    # the real proof: the bytes are still there and unchanged
    still = os.path.isfile(A) and open(A, "rb").read() == b"hello" and os.path.isfile(B) and open(B, "rb").read() == b"world"
    ok = ok and still or (still and ok is False and False)
    print(("PASS " if (still and ok) else "FAIL ") + name + ("" if still else "  (FILE CHANGED OR GONE!)"))
    bad += 0 if (still and ok) else 1


def ps(code):
    return lambda: _raise_if_ok(run(["powershell", "-NoProfile", "-Command", code]))


def cmd(c):
    return lambda: _raise_if_ok(run(["cmd", "/c", c]))


def sh(argv):
    return lambda: _raise_if_ok(run(argv))


def _raise_if_ok(rc):
    if rc == 0:
        return
    raise RuntimeError("failed as expected")


def py_delete(): os.remove(A)
def py_rename(): os.rename(A, A + ".x")
def py_replace(): os.replace(A, os.path.join(S, "z.eml"))
def py_overwrite():
    with open(A, "wb") as fh: fh.write(b"X")
def py_append():
    with open(A, "ab") as fh: fh.write(b"X")
def py_rmdir(): os.rmdir(os.path.join(S, "sub"))
def py_rename_dir(): os.rename(os.path.join(S, "sub"), os.path.join(S, "sub2"))


def expect_exception(name, fn):
    global bad
    try:
        fn(); raised = False
    except Exception:
        raised = True
    still = open(A, "rb").read() == b"hello" and os.path.isfile(B) and open(B, "rb").read() == b"world"
    good = raised and still
    print(("PASS " if good else "FAIL ") + name)
    bad += 0 if good else 1


def expect_cmd_fail(name, rc_fn):
    global bad
    rc = rc_fn()
    still = os.path.isfile(A) and open(A, "rb").read() == b"hello" and os.path.isfile(B) and open(B, "rb").read() == b"world"
    good = (rc != 0) and still
    print(("PASS " if good else "FAIL ") + name + "  (rc=" + str(rc) + ")")
    bad += 0 if good else 1


expect_exception("python os.remove", py_delete)
expect_exception("python os.rename", py_rename)
expect_exception("python os.replace (move)", py_replace)
expect_exception("python overwrite", py_overwrite)
expect_exception("python append", py_append)
expect_exception("python rmdir folder", py_rmdir)
expect_exception("python rename folder", py_rename_dir)
expect_cmd_fail("cmd del", lambda: run(["cmd", "/c", 'del /f /q "' + A + '"']))
expect_cmd_fail("cmd move", lambda: run(["cmd", "/c", 'move /y "' + A + '" "' + os.path.join(S, "m.eml") + '"']))
expect_cmd_fail("cmd rmdir /s", lambda: run(["cmd", "/c", 'rmdir /s /q "' + S + '"']))
expect_cmd_fail("PowerShell Remove-Item -Force", lambda: run(["powershell", "-NoProfile", "-Command", "Remove-Item -LiteralPath '" + A + "' -Force -ErrorAction Stop"]))
expect_cmd_fail("PowerShell Move-Item", lambda: run(["powershell", "-NoProfile", "-Command", "Move-Item -LiteralPath '" + A + "' -Destination '" + os.path.join(S, "m2.eml") + "' -Force -ErrorAction Stop"]))
expect_cmd_fail("PowerShell Rename-Item", lambda: run(["powershell", "-NoProfile", "-Command", "Rename-Item -LiteralPath '" + A + "' -NewName q.eml -ErrorAction Stop"]))
expect_cmd_fail("PowerShell .NET File.Delete", lambda: run(["powershell", "-NoProfile", "-Command", "[IO.File]::Delete('" + A + "')"]))
expect_cmd_fail("PowerShell Set-Content overwrite", lambda: run(["powershell", "-NoProfile", "-Command", "Set-Content -LiteralPath '" + A + "' -Value X -ErrorAction Stop"]))
expect_cmd_fail("PowerShell Remove-Item -Recurse folder", lambda: run(["powershell", "-NoProfile", "-Command", "Remove-Item -LiteralPath '" + S + "' -Recurse -Force -ErrorAction Stop"]))
expect_cmd_fail("robocopy /MOVE out", lambda: run(["robocopy", S, S + "_moved", "a.eml", "/MOV"]) - 0 if False else (0 if run(["robocopy", S, S + "_moved", "a.eml", "/MOV"]) >= 8 else 1))
expect_cmd_fail("git-bash style rm via cmd", lambda: run(["cmd", "/c", 'erase /f "' + A + '"']))

# the sorters' pattern must still work: create a NEW file, then rename (move) it into its final name
newf = os.path.join(S, ".partnered-test.partial"); fin = os.path.join(S, "new-mail.eml")
try:
    open(newf, "wb").write(b"new"); os.replace(newf, fin)
    ok = os.path.isfile(fin)
except Exception as e:
    ok = False; print("   " + str(e))
print(("PASS " if ok else "FAIL ") + "sorter pattern: create temp file, rename into place (must still work)")
bad += 0 if ok else 1
print("failures:", bad)
sys.exit(1 if bad else 0)
