#!/usr/bin/env python3
r"""bob-vault.py: keep a verified second copy of every .eml in the old folder C:\Users\mkepr\Downloads\BOB AND in the new
local store C:\Users\mkepr\Documents\GitHub\selassiefest\mail-store (incoming and archive).

COPY-ONLY. It reads those folders and writes to C:\Users\mkepr\Documents\BOB-vault (BOB files keep their relative path;
mail-store files go under BOB-vault\mail-store\...). It never deletes, renames or overwrites anything anywhere. A vault
file with the same name that differs from the source is left untouched and the new version is stored beside it as
"<name> [conflict-<sha8>].eml". A mail file that Stephen has filed from incoming to archive is NOT copied again: if the
vault already holds the same name with identical bytes (anywhere), that counts as safely stored.

Why: if an email ever disappears from its folder by any route, the vault still has it, byte-for-byte (SHA-256 verified).
Exit 0 = every source .eml is in the vault with identical bytes; 1 = a conflict, a verify failure, or a vault file whose name
is no longer in any source folder (RECOVERABLE: copy it back); 2 = vault folder unreachable.
Usage: python -I scripts\bob-vault.py   [--quiet]
"""
import hashlib, os, shutil, sys

BOB = r"C:\Users\mkepr\Downloads\BOB"
STORE = r"C:\Users\mkepr\Documents\GitHub\selassiefest\mail-store"
VAULT = r"C:\Users\mkepr\Documents\BOB-vault"
SOURCES = [(STORE, "mail-store")]       # (folder, prefix inside the vault); old BOB folder retired Dec 6, 2026, its vault copies stay
QUIET = "--quiet" in sys.argv


def sha(path):
    h = hashlib.sha256()
    with open(path, "rb") as fh:
        for chunk in iter(lambda: fh.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def main():
    try:
        os.makedirs(VAULT, exist_ok=True)
    except OSError as e:
        print("VAULT ERROR: " + str(e)); sys.exit(2)
    # what the vault already holds: file name -> set of SHA-256 (any folder)
    held = {}
    for root, _, fs in os.walk(VAULT):
        for f in fs:
            if f.lower().endswith(".eml"):
                held.setdefault(f.lower(), set()).add(sha(os.path.join(root, f)))
    copied = same = conflicts = bad = 0
    names = set()
    for base, prefix in SOURCES:
        if not os.path.isdir(base):
            continue
        for root, _, fs in os.walk(base):
            for f in fs:
                if not f.lower().endswith(".eml"):
                    continue
                src = os.path.join(root, f)
                rel = os.path.join(prefix, os.path.relpath(src, base)) if prefix else os.path.relpath(src, base)
                names.add(f.lower())
                h = sha(src)
                if h in held.get(f.lower(), set()):
                    same += 1
                    continue
                dst = os.path.join(VAULT, rel)
                os.makedirs(os.path.dirname(dst), exist_ok=True)
                if not os.path.exists(dst):
                    shutil.copy2(src, dst)
                    if sha(dst) == h:
                        copied += 1; held.setdefault(f.lower(), set()).add(h)
                    else:
                        bad += 1; print("VERIFY FAILED: " + rel)
                else:
                    alt = os.path.join(os.path.dirname(dst), os.path.splitext(f)[0] + " [conflict-" + h[:8] + "].eml")
                    if not os.path.exists(alt):
                        shutil.copy2(src, alt)
                    conflicts += 1; print("CONFLICT (kept both): " + rel)
    gone = []
    for root, _, fs in os.walk(VAULT):
        for f in fs:
            if f.lower().endswith(".eml") and "[conflict-" not in f and f.lower() not in names:
                gone.append(os.path.relpath(os.path.join(root, f), VAULT))
    line = "VAULT: %d new copies, %d already identical, %d conflicts, %d verify failures, %d in vault but NOT in any mail folder | %s" % (
        copied, same, conflicts, bad, len(gone), VAULT)
    print(line)
    for g in gone[:50]:
        print("  NOT IN ANY MAIL FOLDER (recoverable from vault): " + g)
    sys.exit(0 if not (conflicts or bad or gone) else 1)


if __name__ == "__main__":
    main()
