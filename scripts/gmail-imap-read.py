"""Read-only Gmail reader over IMAP. Saves each new message as a raw .eml file.

Safety:
- Opens every folder READ-ONLY (imaplib select readonly=True) and fetches with BODY.PEEK[],
  so nothing is marked read, moved, labelled or deleted in Gmail.
- Has no send code, no delete code, no process launching.
- Dry run by default: lists what it WOULD save. Add --save to write .eml files.
- Skips a message already saved (matched by Message-ID) so it is safe to re-run.

Settings file (you create it, never committed): C:\\Users\\mkepr\\Documents\\gmail-imap-settings.json
{
  "out_dir": "C:\\\\Users\\\\mkepr\\\\Documents\\\\GitHub\\\\selassiefest\\\\mail-store\\\\incoming",
  "accounts": [
    {"address": "selassiefest@gmail.com", "app_password": "xxxx xxxx xxxx xxxx"},
    {"address": "rastafari501c3@gmail.com", "app_password": "xxxx xxxx xxxx xxxx"},
    {"address": "jamaicanstevie87@gmail.com", "app_password": "xxxx xxxx xxxx xxxx"}
  ]
}
Never opens or reads clrainfordlpm1@gmail.com (hard-coded refusal below).
"""
import argparse
import datetime
import email
import imaplib
import json
import os
import re
import sys

REFUSE = {"clrainfordlpm1@gmail.com"}
DEFAULT_SETTINGS = os.path.join(os.path.expanduser("~"), "Documents", "gmail-imap-settings.json")


def known_ids(out_dir):
    ids = set()
    if not os.path.isdir(out_dir):
        return ids
    for name in os.listdir(out_dir):
        if name.lower().endswith(".eml") and name.startswith("gmail-"):
            m = re.search(r"-([0-9a-f]{12})\.eml$", name)
            if m:
                ids.add(m.group(1))
    return ids


def short_id(message_id, raw):
    import hashlib
    basis = (message_id or "").strip() or raw[:2000].decode("latin-1", "ignore")
    return hashlib.sha256(basis.encode("utf-8", "ignore")).hexdigest()[:12]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--settings", default=DEFAULT_SETTINGS)
    ap.add_argument("--days", type=int, default=7, help="how many days back to read")
    ap.add_argument("--save", action="store_true", help="write .eml files (default is a dry run)")
    ap.add_argument("--only", default="", help="one account address, for a single test")
    a = ap.parse_args()

    if not os.path.isfile(a.settings):
        print("NO SETTINGS FILE: " + a.settings)
        print("Create it from the step sheet (3 app passwords), then run again.")
        return 2
    cfg = json.load(open(a.settings, encoding="utf-8"))
    out_dir = cfg["out_dir"]
    have = known_ids(out_dir)
    since = (datetime.date.today() - datetime.timedelta(days=a.days)).strftime("%d-%b-%Y")
    total_new = 0
    rc = 0
    for acct in cfg["accounts"]:
        addr = acct["address"].strip().lower()
        if addr in REFUSE:
            print("REFUSED (Claude login, never read): " + addr)
            continue
        if a.only and addr != a.only.lower():
            continue
        try:
            box = imaplib.IMAP4_SSL("imap.gmail.com", 993)
            box.login(addr, acct["app_password"].replace(" ", ""))
        except Exception as e:  # login failure: say it plainly, do not guess
            print("LOGIN FAILED for %s: %s" % (addr, e))
            rc = 1
            continue
        # prove which mailbox this is before reading anything
        print("== %s (connected)" % addr)
        for folder in ("INBOX", "[Gmail]/Spam"):
            st, _ = box.select('"%s"' % folder, readonly=True)
            if st != "OK":
                print("   cannot open %s read-only" % folder)
                continue
            st, data = box.search(None, "SINCE", since)
            nums = data[0].split() if st == "OK" and data and data[0] else []
            new = 0
            for n in nums:
                st, parts = box.fetch(n, "(BODY.PEEK[])")  # PEEK: does not mark read
                if st != "OK" or not parts or not isinstance(parts[0], tuple):
                    continue
                raw = parts[0][1]
                msg = email.message_from_bytes(raw)
                sid = short_id(msg.get("Message-ID"), raw)
                if sid in have:
                    continue
                new += 1
                total_new += 1
                have.add(sid)
                stamp = datetime.date.today().strftime("%Y%m%d")
                fname = "gmail-%s-%s-%s.eml" % (addr.split("@")[0], stamp, sid)
                print("   %s NEW: %s | %s" % (folder, (msg.get("From") or "")[:40], (msg.get("Subject") or "")[:60]))
                if a.save:
                    os.makedirs(out_dir, exist_ok=True)
                    with open(os.path.join(out_dir, fname), "wb") as f:
                        f.write(raw)
            print("   %s: %d new" % (folder, new))
        box.logout()
    print("TOTAL NEW: %d (%s)" % (total_new, "saved" if a.save else "dry run, nothing written"))
    return rc


if __name__ == "__main__":
    sys.exit(main())
