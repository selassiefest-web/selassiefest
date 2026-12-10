"""Sandbox test of 4_Retire_Old_Folder_CL.ps1. THROWAWAY folder only (argument 1, must be empty), never the real folders.
Run: python -I scripts\\test-retire-old.py <empty-sandbox-folder>"""
import datetime, os, shutil, subprocess, sys

SB = os.path.abspath(sys.argv[1])
REPO = r"C:\Users\mkepr\Documents\GitHub\selassiefest"
assert os.path.isdir(SB) and not os.listdir(SB), "give an EMPTY sandbox folder"
OLD, STORE, VAULT = (os.path.join(SB, x) for x in ("old", "store", "vault"))
for d in (os.path.join(OLD, "sub"), os.path.join(OLD, "emptyafter"), os.path.join(STORE, "incoming"), os.path.join(STORE, "archive"), VAULT,
          os.path.join(SB, "scripts"), os.path.join(SB, ".claude")):
    os.makedirs(d)
shutil.copyfile(os.path.join(REPO, "scripts", "bob-protect.ps1"), os.path.join(SB, "scripts", "bob-protect.ps1"))
shutil.copyfile(os.path.join(REPO, "scripts", "mail-retire-proof.py"), os.path.join(SB, "scripts", "mail-retire-proof.py"))
PROT = os.path.join(SB, "scripts", "bob-protect.ps1")
SCRIPT = os.path.join(REPO, "4_Retire_Old_Folder_CL.ps1")
APPR = os.path.join(SB, "sandbox-ok.txt")
mails = {"a [aaaaaaaaaaaaaaaa].eml": b"one", "sub\\b [bbbbbbbbbbbbbbbb].eml": b"two", "emptyafter\\c [cccccccccccccccc].eml": b"three"}
for rel, data in mails.items():
    open(os.path.join(OLD, rel), "wb").write(data)
    open(os.path.join(STORE, "incoming", os.path.basename(rel)), "wb").write(data)
    open(os.path.join(VAULT, os.path.basename(rel)), "wb").write(data)
open(os.path.join(OLD, "keep.pdf"), "wb").write(b"pdf")
open(os.path.join(OLD, "sub", "keep2.txt"), "wb").write(b"txt")
bad = 0


def ps(script, *a):
    r = subprocess.run(["powershell.exe", "-NoProfile", "-ExecutionPolicy", "Bypass", "-File", script] + list(a), capture_output=True, text=True)
    return r.returncode, r.stdout + r.stderr


def retire(*extra):
    return ps(SCRIPT, "-OldRoot", OLD, "-StoreRoot", STORE, "-VaultRoot", VAULT, "-Repo", SB, "-ApprovalFile", APPR, *extra)


def check(label, ok):
    global bad
    print(("PASS " if ok else "FAIL ") + label); bad += (not ok)


def eml_count():
    return sum(1 for r, _, fs in os.walk(OLD) for f in fs if f.lower().endswith(".eml"))


try:
    ps(PROT, "-Apply", "-Roots", OLD, "-Quiet")
    rc, out = retire()
    check("dry run: proof PASS, exit 0, nothing deleted", rc == 0 and "PROOF PASS" in out and eml_count() == 3)
    rc, out = retire("-Go")
    check("-Go without approval file refuses, nothing deleted", rc != 0 and eml_count() == 3)
    open(APPR, "w").write((datetime.datetime.now() + datetime.timedelta(hours=1)).strftime("%Y-%m-%d %H:%M") + "\nALL\n")
    rc, out = retire("-Go")
    check("approval without RETIRE-OLD-FOLDER refuses", rc != 0 and eml_count() == 3)
    open(APPR, "w").write((datetime.datetime.now() - datetime.timedelta(hours=1)).strftime("%Y-%m-%d %H:%M") + "\nRETIRE-OLD-FOLDER\n")
    rc, out = retire("-Go")
    check("expired approval refuses", rc != 0 and "expired" in out.lower() and eml_count() == 3)
    open(APPR, "w").write((datetime.datetime.now() + datetime.timedelta(hours=1)).strftime("%Y-%m-%d %H:%M") + "\nRETIRE-OLD-FOLDER\n")
    # break the proof: the store copy of one mail differs
    open(os.path.join(STORE, "incoming", "a [aaaaaaaaaaaaaaaa].eml"), "wb").write(b"DIFFERENT")
    rc, out = retire("-Go")
    check("one store copy differs -> PROOF FAIL, nothing deleted", rc != 0 and "PROOF FAIL" in out and eml_count() == 3)
    open(os.path.join(STORE, "incoming", "a [aaaaaaaaaaaaaaaa].eml"), "wb").write(b"one")
    os.remove(os.path.join(VAULT, "b [bbbbbbbbbbbbbbbb].eml"))
    rc, out = retire("-Go")
    check("one vault copy missing -> PROOF FAIL, nothing deleted", rc != 0 and "PROOF FAIL" in out and eml_count() == 3)
    open(os.path.join(VAULT, "b [bbbbbbbbbbbbbbbb].eml"), "wb").write(b"two")
    rc, out = retire("-Go")
    check("-Go with valid approval and proof exits 0", rc == 0)
    check("all 3 old .eml are gone", eml_count() == 0)
    check("non-email files are untouched", os.path.exists(os.path.join(OLD, "keep.pdf")) and os.path.exists(os.path.join(OLD, "sub", "keep2.txt")))
    check("a folder that is now empty is tidied; one with files stays", not os.path.exists(os.path.join(OLD, "emptyafter")) and os.path.isdir(os.path.join(OLD, "sub")))
    check("store and vault copies untouched", all(os.path.exists(os.path.join(STORE, "incoming", os.path.basename(r))) and os.path.exists(os.path.join(VAULT, os.path.basename(r))) for r in mails))
    check("log written", os.path.exists(os.path.join(SB, "Claude outputs", "preflight", "retire-old-folder-log.txt")))
finally:
    for d in (OLD, STORE, VAULT):
        ps(PROT, "-Unlock", "-Roots", d, "-Quiet")
    shutil.rmtree(SB, ignore_errors=True)
print("failures:", bad)
sys.exit(1 if bad else 0)
