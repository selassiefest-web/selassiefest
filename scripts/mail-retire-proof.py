#!/usr/bin/env python3
r"""mail-retire-proof.py: READ-ONLY final proof before the old mail folder is retired.

For EVERY .eml under the old folder (all subfolders) it proves, by SHA-256 of the whole file:
  1. an identical copy exists in the new mail store (incoming or archive), AND
  2. an identical copy exists in the vault.
It changes nothing. It also lists the non-email files in the old folder (they are NOT mail and are never touched by retiring).
Exit 0 = every old email has an identical copy in BOTH places (and there is at least one); 1 = at least one does not.

Usage: python -I scripts\mail-retire-proof.py [--old DIR] [--store DIR] [--vault DIR] [--report FILE]
"""
import hashlib, os, sys

args = sys.argv[1:]


def opt(name, default):
    return args[args.index(name) + 1] if name in args else default


OLD = opt("--old", r"C:\Users\mkepr\Downloads\BOB")
STORE = opt("--store", r"C:\Users\mkepr\Documents\GitHub\selassiefest\mail-store")
VAULT = opt("--vault", r"C:\Users\mkepr\Documents\BOB-vault")
REPORT = opt("--report", r"C:\Users\mkepr\Documents\GitHub\selassiefest\Claude outputs\preflight\retire-old-folder-proof.md")


def sha(p):
    h = hashlib.sha256()
    with open(p, "rb") as fh:
        for c in iter(lambda: fh.read(1 << 20), b""):
            h.update(c)
    return h.hexdigest()


def index(folder):
    out = {}
    for root, _, fs in os.walk(folder):
        for f in fs:
            if f.lower().endswith(".eml"):
                p = os.path.join(root, f)
                out.setdefault(sha(p), []).append(p)
    return out


def main():
    for label, d in (("old folder", OLD), ("mail store", STORE), ("vault", VAULT)):
        if not os.path.isdir(d):
            print("MISSING FOLDER (" + label + "): " + d); return 1
    store, vault = index(STORE), index(VAULT)
    total = in_store = in_vault = 0
    fails, others = [], []
    for root, _, fs in os.walk(OLD):
        for f in fs:
            p = os.path.join(root, f)
            if not f.lower().endswith(".eml"):
                others.append(p); continue
            total += 1
            h = sha(p)
            a, b = h in store, h in vault
            in_store += a; in_vault += b
            if not (a and b):
                fails.append((p, a, b))
    ok = total > 0 and not fails
    lines = ["# Final proof before retiring the old mail folder", "",
             "Old folder: " + OLD, "Mail store: " + STORE, "Vault: " + VAULT, "",
             "| check | result |", "|---|---|",
             "| .eml files in the old folder | %d |" % total,
             "| identical copy in the mail store (SHA-256) | %d of %d |" % (in_store, total),
             "| identical copy in the vault (SHA-256) | %d of %d |" % (in_vault, total),
             "| **PROOF** | **%s** |" % ("PASS" if ok else "FAIL"), "",
             "Non-email files in the old folder (not mail; retiring never touches them): %d" % len(others), ""]
    if fails:
        lines += ["## NOT PROVEN (do not retire)"] + ["- %s | store %s | vault %s" % (p, "yes" if a else "NO", "yes" if b else "NO") for p, a, b in fails[:100]]
    try:
        os.makedirs(os.path.dirname(REPORT), exist_ok=True)
        open(REPORT, "w", encoding="utf-8").write("\n".join(lines))
    except OSError:
        pass
    print("PROOF %s: %d old .eml | in store %d | in vault %d | not proven %d | non-email files left alone %d" % (
        "PASS" if ok else "FAIL", total, in_store, in_vault, len(fails), len(others)))
    return 0 if ok else 1


sys.exit(main())
