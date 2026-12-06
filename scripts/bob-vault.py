#!/usr/bin/env python3
r"""bob-vault.py: keep a verified second copy of every .eml in C:\Users\mkepr\Downloads\BOB.

COPY-ONLY. It reads BOB and writes to C:\Users\mkepr\Documents\BOB-vault (same relative paths). It never deletes,
renames or overwrites anything anywhere. A file already in the vault that differs from BOB is left untouched and the new
version is stored beside it as "<name> [conflict-<sha8>].eml".

Why: if an email ever disappears from BOB by any route, the vault still has it, byte-for-byte (SHA-256 verified).
Exit 0 = every BOB .eml is in the vault with identical bytes; 1 = a conflict, a verify failure, or a vault file that is
no longer in BOB (RECOVERABLE: copy it back); 2 = vault folder unreachable.
Usage: python -I scripts\bob-vault.py   [--quiet]
"""
import hashlib, os, shutil, sys

BOB = r"C:\Users\mkepr\Downloads\BOB"
VAULT = r"C:\Users\mkepr\Documents\BOB-vault"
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
    copied = same = conflicts = bad = 0
    bob_rel = set()
    for root, _, fs in os.walk(BOB):
        for f in fs:
            if not f.lower().endswith(".eml"):
                continue
            src = os.path.join(root, f)
            rel = os.path.relpath(src, BOB)
            bob_rel.add(rel.lower())
            dst = os.path.join(VAULT, rel)
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            if not os.path.exists(dst):
                shutil.copy2(src, dst)
                if sha(src) == sha(dst):
                    copied += 1
                else:
                    bad += 1; print("VERIFY FAILED: " + rel)
            elif sha(src) == sha(dst):
                same += 1
            else:
                alt = os.path.join(os.path.dirname(dst), os.path.splitext(f)[0] + " [conflict-" + sha(src)[:8] + "].eml")
                if not os.path.exists(alt):
                    shutil.copy2(src, alt)
                conflicts += 1; print("CONFLICT (kept both): " + rel)
    gone = []
    for root, _, fs in os.walk(VAULT):
        for f in fs:
            if f.lower().endswith(".eml") and "[conflict-" not in f:
                rel = os.path.relpath(os.path.join(root, f), VAULT)
                if rel.lower() not in bob_rel:
                    gone.append(rel)
    line = "VAULT: %d new copies, %d already identical, %d conflicts, %d verify failures, %d in vault but NOT in BOB | %s" % (
        copied, same, conflicts, bad, len(gone), VAULT)
    print(line)
    for g in gone[:50]:
        print("  NOT IN BOB (recoverable from vault): " + g)
    sys.exit(0 if not (conflicts or bad or gone) else 1)


if __name__ == "__main__":
    main()
