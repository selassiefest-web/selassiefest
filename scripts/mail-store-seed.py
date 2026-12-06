#!/usr/bin/env python3
r"""mail-store-seed.py: one-time, COPY-ONLY seed of the new local mail store from the old mail folder.

New store (gitignored, never committed or pushed):
  C:\Users\mkepr\Documents\GitHub\selassiefest\mail-store\incoming   fresh mail waiting to be processed
  C:\Users\mkepr\Documents\GitHub\selassiefest\mail-store\archive    mail Stephen has approved as processed

Copies (never alters the source):
  old folder root .eml files          -> mail-store\incoming
  old folder\partner_DJ updates .eml  -> mail-store\incoming\partner_DJ-updates
  old folder\archive\A-messageid .eml -> mail-store\archive\A-messageid
Every copy is read back and its SHA-256 compared with the source. An existing destination file is never overwritten:
if its hash differs, the new copy is written beside it as '<name> [conflict-<sha8>]'.
Usage:  python -I scripts\mail-store-seed.py            (dry run: counts only)
        python -I scripts\mail-store-seed.py --copy     (do the copy)
Exit code 0 = every file present and identical; 1 = a problem (printed).
"""
import hashlib, os, shutil, sys

SRC = r"C:\Users\mkepr\Downloads\BOB"
DST = r"C:\Users\mkepr\Documents\GitHub\selassiefest\mail-store"
PLAN = [
    (SRC, os.path.join(DST, "incoming"), False),
    (os.path.join(SRC, "partner_DJ updates"), os.path.join(DST, "incoming", "partner_DJ-updates"), False),
    (os.path.join(SRC, "archive", "A-messageid"), os.path.join(DST, "archive", "A-messageid"), False),
]


def sha(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""):
            h.update(b)
    return h.hexdigest()


def main():
    do = "--copy" in sys.argv
    total = new = same = conflict = bad = 0
    for src_dir, dst_dir, _ in PLAN:
        if not os.path.isdir(src_dir):
            print("missing source folder:", src_dir); bad += 1; continue
        names = sorted(n for n in os.listdir(src_dir) if n.lower().endswith(".eml") and os.path.isfile(os.path.join(src_dir, n)))
        for n in names:
            total += 1
            s = os.path.join(src_dir, n); d = os.path.join(dst_dir, n)
            hs = sha(s)
            if os.path.exists(d):
                if sha(d) == hs:
                    same += 1; continue
                d = os.path.join(dst_dir, n[:-4] + " [conflict-%s].eml" % hs[:8]); conflict += 1
                if os.path.exists(d):
                    continue
            if not do:
                new += 1; continue
            os.makedirs(dst_dir, exist_ok=True)
            shutil.copyfile(s, d)
            if sha(d) != hs:
                print("VERIFY FAILED:", d); bad += 1
            else:
                new += 1
    print("source .eml %d | %s %d | already identical %d | conflicts %d | problems %d%s" %
          (total, "copied" if do else "would copy", new, same, conflict, bad, "" if do else "  (dry run: add --copy)"))
    return 1 if (bad or conflict) else 0


sys.exit(main())
