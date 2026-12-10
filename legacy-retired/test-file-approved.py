"""Sandbox test of 3_File_Approved_Mail_CL.ps1. Uses a THROWAWAY folder only (argument 1), never the real store.
Run: python -I scripts\\test-file-approved.py <empty-sandbox-folder>
Checks: protection really blocks removal; dry run changes nothing; no/expired approval refuses; an approved file is filed to
archive\\<today> with identical bytes; unapproved files stay put and stay protected; the sorter's create-then-rename still works."""
import datetime, hashlib, os, shutil, subprocess, sys

SB = os.path.abspath(sys.argv[1])
REPO = r"C:\Users\mkepr\Documents\GitHub\selassiefest"
assert os.path.isdir(SB) and not os.listdir(SB), "give an EMPTY sandbox folder"
assert "selassiefest" not in SB.lower().replace("scratchpad", ""), "sandbox must not be inside the repo"
STORE = os.path.join(SB, "store"); INC = os.path.join(STORE, "incoming"); ARC = os.path.join(STORE, "archive")
os.makedirs(INC); os.makedirs(os.path.join(SB, "scripts")); os.makedirs(os.path.join(SB, ".claude"))
shutil.copyfile(os.path.join(REPO, "scripts", "bob-protect.ps1"), os.path.join(SB, "scripts", "bob-protect.ps1"))
PROT = os.path.join(SB, "scripts", "bob-protect.ps1")
FILE = os.path.join(REPO, "3_File_Approved_Mail_CL.ps1")
APPR = os.path.join(SB, "sandbox-ok.txt")
names = ["20261201-000000Z - one [aaaaaaaaaaaaaaaa].eml", "20261201-000001Z - two [bbbbbbbbbbbbbbbb].eml", "20261201-000002Z - three [cccccccccccccccc].eml"]
for n in names:
    open(os.path.join(INC, n), "wb").write(("Subject: " + n + "\n\nbody\n").encode())
sha = lambda p: hashlib.sha256(open(p, "rb").read()).hexdigest()
before = {n: sha(os.path.join(INC, n)) for n in names}
bad = 0


def ps(script, *a):
    r = subprocess.run(["powershell.exe", "-NoProfile", "-ExecutionPolicy", "Bypass", "-File", script] + list(a), capture_output=True, text=True)
    return r.returncode, (r.stdout + r.stderr)


def check(label, ok):
    global bad
    print(("PASS " if ok else "FAIL ") + label); bad += (not ok)


def can_remove(p):
    try:
        os.remove(p); return True
    except OSError:
        return False


try:
    rc, out = ps(PROT, "-Apply", "-Roots", STORE, "-Quiet")
    check("protection applied (exit 0)", rc == 0)
    check("a protected file cannot be removed", not can_remove(os.path.join(INC, names[0])))
    try:
        os.rename(os.path.join(INC, names[0]), os.path.join(INC, names[0]) + ".x"); renamed = True
    except OSError:
        renamed = False
    check("a protected file cannot be renamed", not renamed)
    # sorter pattern: temp file then rename inside the protected folder must still work
    tmp = os.path.join(INC, ".partnered-test.partial"); fin = os.path.join(INC, "20261202-000000Z - new [dddddddddddddddd].eml")
    open(tmp, "wb").write(b"x"); os.rename(tmp, fin)
    check("sorter-style create-then-rename still works", os.path.exists(fin))
    rc, out = ps(FILE, "-StoreRoot", STORE, "-Repo", SB, "-ApprovalFile", APPR)
    check("no approval file -> refuses", rc != 0 and "approval" in out.lower())
    exp = (datetime.datetime.now() - datetime.timedelta(hours=1)).strftime("%Y-%m-%d %H:%M")
    open(APPR, "w").write(exp + "\n" + names[0] + "\n")
    rc, out = ps(FILE, "-StoreRoot", STORE, "-Repo", SB, "-ApprovalFile", APPR)
    check("expired approval -> refuses", rc != 0 and "expired" in out.lower())
    ok_exp = (datetime.datetime.now() + datetime.timedelta(hours=1)).strftime("%Y-%m-%d %H:%M")
    open(APPR, "w").write(ok_exp + "\n" + names[0] + "\n" + names[1] + "\nnot-there.eml\n")
    rc, out = ps(FILE, "-StoreRoot", STORE, "-Repo", SB, "-ApprovalFile", APPR)
    check("dry run lists 2 and changes nothing", rc == 0 and "DRY RUN" in out and all(os.path.exists(os.path.join(INC, n)) for n in names))
    rc, out = ps(FILE, "-StoreRoot", STORE, "-Repo", SB, "-ApprovalFile", APPR, "-Go")
    day = os.path.join(ARC, datetime.date.today().isoformat())
    check("-Go exits 0", rc == 0)
    check("two approved files are in archive\\<today> with identical bytes",
          all(os.path.exists(os.path.join(day, n)) and sha(os.path.join(day, n)) == before[n] for n in names[:2]))
    check("approved files are gone from incoming", not any(os.path.exists(os.path.join(INC, n)) for n in names[:2]))
    check("the unapproved file stays in incoming", os.path.exists(os.path.join(INC, names[2])))
    check("unapproved file is protected again", not can_remove(os.path.join(INC, names[2])))
    check("archived file is protected", not can_remove(os.path.join(day, names[0])))
    check("filing log written", os.path.exists(os.path.join(SB, "Claude outputs", "preflight", "filing-log.txt")))
finally:
    ps(PROT, "-Unlock", "-Roots", STORE, "-Quiet")
    shutil.rmtree(SB, ignore_errors=True)
print("failures:", bad)
sys.exit(1 if bad else 0)
