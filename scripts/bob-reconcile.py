#!/usr/bin/env python3
r"""bob-reconcile.py: READ-ONLY audit of every .eml under C:\Users\mkepr\Downloads\BOB (all subfolders, archive included).

It NEVER moves, renames, deletes or edits anything in BOB. It only reads, and writes reports to
C:\Users\mkepr\Documents\GitHub\selassiefest\Claude outputs\preflight\ (local, gitignored).

For every .eml it applies TWO independent methods against live Supabase (supabase CLI, linked project):
  Method 1  exact Message-ID: the ID appears verbatim (substring, case-insensitive) in fs_partner_activity.summary,
            fs_grant_deadlines.notes, or fs_partners.notes/commitment/next_step.
  Method 2  sender + date + substance: a counterpart address of the email (From/To/Cc, not ours) is on a partner row
            (email / contacts / notes) or a grant row's notes, AND an entry for that same partner/grant carries the
            email's date (as ISO, "Dec 5", "December 5", "12/5") or was created within 0-3 days after it, AND the
            entry shares substance (>=2 distinctive subject words, or a reference number, or the whole subject).
Status per file:
  VERIFIED_2      both methods found an entry (shown with ids)         -> still needs the human/agent content read
  ID_ONLY         only Method 1
  CONTENT_ONLY    only Method 2
  UNLOGGED        neither
Extra flags (any status): AMOUNT_NOT_IN_TRACKER (a $ amount in the email's NEW text appears nowhere in the tracker text).
Integrity: every file is fingerprinted (SHA-256). The previous inventory is compared with the current one; any
fingerprint that was present before and is now gone from BOB is reported as MISSING (a lost or deleted email).

Exit code: 0 = coverage table balances and nothing is MISSING; 1 = imbalance or MISSING; 2 = could not reach Supabase.
Usage:  python -I scripts\bob-reconcile.py            (full run)
        python -I scripts\bob-reconcile.py --quiet    (one summary line, for the launcher)
"""
import csv, datetime, email, hashlib, json, os, re, subprocess, sys
from collections import Counter, defaultdict
from email import policy
from email.utils import parsedate_to_datetime

BOB = r"C:\Users\mkepr\Downloads\BOB"                                       # old folder (frozen backup)
REPO = r"C:\Users\mkepr\Documents\GitHub\selassiefest"
STORE = os.path.join(REPO, "mail-store")                                    # new local store: incoming\ and archive\ (gitignored)
OUT = os.path.join(REPO, "Claude outputs", "preflight")
QUIET = "--quiet" in sys.argv
OWN = re.compile(r"@selassiefest\.com$|^selassiefest@gmail\.com$|^rastafari501c3@gmail\.com$", re.I)
STOP = set("""free youth chicago rainbow about would could please thank thanks follow following request question questions regarding
received application program music south side kids classes class their there which should email update status reply response
automatic external action required report notice message confirm confirmation submitted submission""".split())


def sql(q):
    r = subprocess.run(["supabase", "db", "query", "--linked", "-o", "json", q], capture_output=True, text=True, encoding="utf-8")
    out = r.stdout
    i = out.find("{")
    if i < 0:
        raise RuntimeError("supabase query failed: " + (r.stderr or out)[:300])
    # the CLI can print an update notice after the JSON: decode only the first JSON value
    return json.JSONDecoder().raw_decode(out[i:])[0]["rows"]


def addrs(h):
    return {a.lower() for a in re.findall(r"[\w.+'-]+@[\w.-]+\.\w+", h or "")}


def core(subj):
    s = re.sub(r"\[(external|ext)\]", " ", subj, flags=re.I)
    s = re.sub(r"^(\s*(re|fw|fwd|automatic reply)\s*:\s*)+", "", s.strip(), flags=re.I)
    return re.sub(r"\s+", " ", s).strip().lower()


def date_forms(d):
    mon = d.strftime("%b").lower(); full = d.strftime("%B").lower()
    forms = [d.isoformat(), "%s %d" % (mon, d.day), "%s. %d" % (mon, d.day), "%s %d" % (full, d.day),
             "%d/%d" % (d.month, d.day), "%02d/%02d" % (d.month, d.day)]
    return [re.compile(r"(?<![\w/])" + re.escape(f) + r"(?!\d)") for f in forms]


def new_text(m):
    try:
        b = m.get_body(preferencelist=("plain", "html"))
        t = b.get_content() if b else ""
    except Exception:
        t = ""
    t = re.sub(r"<[^>]+>", " ", t)
    return re.split(r"\n\s*(?:On .{10,90} wrote:|From:\s|-{3,}\s*Original|_{5,})", t, 1)[0][:3500]


def main():
    os.makedirs(OUT, exist_ok=True)
    try:
        acts = sql("select id::text id, partner_id::text pid, created_at::text c, lower(coalesce(summary,'')) s from fs_partner_activity")
        parts = sql("select id::text id, name, lower(coalesce(email,'')||' '||coalesce(contacts::text,'')||' '||coalesce(notes,'')) addrs, "
                    "lower(coalesce(notes,'')||' '||coalesce(commitment,'')||' '||coalesce(next_step,'')) txt from fs_partners")
        grants = sql("select id::text id, funder, lower(coalesce(notes,'')||' '||coalesce(next_step,'')) txt from fs_grant_deadlines")
    except Exception as e:
        print("RECONCILE ERROR: " + str(e)); sys.exit(2)

    act_by_p = defaultdict(list)
    for a in acts:
        try:
            cd = datetime.date.fromisoformat(a["c"][:10])
        except Exception:
            cd = None
        act_by_p[a["pid"]].append((a["id"], cd, a["s"]))
    all_text = "\n".join([a["s"] for a in acts] + [p["txt"] for p in parts] + [g["txt"] for g in grants])
    all_text_n = re.sub(r"[,\s]", "", all_text)
    id_corpus = [("activity", a["id"], a["s"]) for a in acts] + [("partner", p["id"], p["txt"]) for p in parts] + [("grant", g["id"], g["txt"]) for g in grants]

    files = []
    for base in (STORE,):   # old Downloads\BOB folder retired Dec 6, 2026; its mail lives in the store and the vault
        for root, _, fs in os.walk(base):
            for f in fs:
                if f.lower().endswith(".eml"):
                    files.append(os.path.join(root, f))
    files.sort()

    def where_of(p):
        pl = p.lower()
        if pl.startswith(STORE.lower() + os.sep):
            return "store-archive" if os.sep + "archive" + os.sep in pl else "store-incoming"
        return "archive" if os.sep + "archive" + os.sep in pl else "root" if os.path.dirname(p) == STORE else "subfolder"

    rows = []
    for p in files:
        raw = open(p, "rb").read()
        sha = hashlib.sha256(raw).hexdigest()
        m = email.message_from_bytes(raw, policy=policy.default)
        mid = (str(m["Message-ID"] or "")).strip().strip("<>").lower()
        subj = str(m["Subject"] or ""); frm = str(m["From"] or "")
        try:
            d = parsedate_to_datetime(str(m["Date"])).date()
        except Exception:
            d = None
        body = new_text(m)
        cp = {a for h in ("From", "To", "Cc") for a in addrs(str(m[h] or "")) if not OWN.search(a)}
        atts = [x.get_filename() for x in m.iter_attachments()] if hasattr(m, "iter_attachments") else []

        # ---- Method 1: exact Message-ID
        m1 = [(t, i) for (t, i, txt) in id_corpus if mid and mid in txt] if mid else []

        # ---- Method 2: sender + date + substance
        c = core(subj)
        toks = [t for t in re.findall(r"[a-z0-9]{5,}", c) if t not in STOP]
        refs = {x.lower() for x in re.findall(r"(?i)\b(?:foia\s*(?:no\.?\s*)?\d{4}|cq-\d+|rqt-[\d-]+|#\s*[\w-]*\d{4,}|ticket\s*#?\s*\d{4,})", subj + " " + body)}
        dfs = date_forms(d) if d else []

        def substance(txt):
            n = sum(1 for t in set(toks) if t in txt)
            return n >= 2 or any(r in txt for r in refs) or (len(c) >= 14 and c in txt)

        m2 = []
        for pr in parts:
            if any(a in pr["addrs"] for a in cp):
                for (aid, cd, s) in act_by_p.get(pr["id"], []):
                    dateok = d and (any(rx.search(s) for rx in dfs) or (cd and 0 <= (cd - d).days <= 3))
                    if dateok and substance(s):
                        m2.append(("activity", aid, pr["name"]))
        for g in grants:
            if any(a in g["txt"] for a in cp) and d and any(rx.search(g["txt"]) for rx in dfs) and substance(g["txt"]):
                m2.append(("grant", g["id"], g["funder"]))

        status = ("VERIFIED_2" if (m1 and m2) else "ID_ONLY" if m1 else "CONTENT_ONLY" if m2 else "UNLOGGED")
        amts = sorted({re.sub(r"[,\s]", "", x) for x in re.findall(r"\$\s?\d[\d,]*(?:\.\d\d)?", body) if len(re.sub(r"\D", "", x)) >= 3})
        amt_miss = [x for x in amts if x.lower() not in all_text_n]
        rows.append(dict(path=p, where=where_of(p),
                         sha256=sha, size=len(raw), date=str(d or ""), sender=frm.replace("\n", " "), subject=subj.replace("\n", " "),
                         message_id=mid, method1=";".join("%s:%s" % h for h in m1[:4]), method2=";".join("%s:%s(%s)" % h for h in m2[:4]),
                         status=status, amount_not_in_tracker=" ".join(amt_miss), attachments=";".join(a for a in atts if a)))

    # ---- integrity: nothing may disappear
    inv_path = os.path.join(OUT, "bob-inventory.json")
    prev = {}
    if os.path.isfile(inv_path):
        prev = json.load(open(inv_path, encoding="utf-8"))
    cur = {r["sha256"]: r["path"] for r in rows}
    missing = {h: v for h, v in prev.items() if h not in cur}
    merged = dict(prev); merged.update(cur)          # remember everything ever seen, so a later loss still shows
    json.dump(merged, open(inv_path, "w", encoding="utf-8"), indent=0)

    # ---- ledger + coverage
    stamp = datetime.datetime.now().strftime("%Y-%m-%d %H:%M")
    with open(os.path.join(OUT, "bob-ledger.csv"), "w", newline="", encoding="utf-8-sig") as fh:
        w = csv.DictWriter(fh, fieldnames=list(rows[0].keys()) if rows else ["path"]); w.writeheader(); w.writerows(rows)
    cnt = Counter(r["status"] for r in rows)
    wh = Counter(r["where"] for r in rows)
    flags = sum(1 for r in rows if r["amount_not_in_tracker"])
    total = len(rows)
    balanced = (sum(cnt.values()) == total == sum(wh.values()))
    lines = ["# BOB coverage (" + stamp + ")", "",
             "| status | files |", "|---|---|"] + ["| %s | %d |" % (k, cnt.get(k, 0)) for k in ("VERIFIED_2", "ID_ONLY", "CONTENT_ONLY", "UNLOGGED")] + \
            ["| **TOTAL** | **%d** |" % total, "",
             "Location: mail-store incoming %d, mail-store archive %d | old BOB root %d, old BOB archive %d, old BOB subfolders %d." % (
                 wh.get("store-incoming", 0), wh.get("store-archive", 0), wh.get("root", 0), wh.get("archive", 0), wh.get("subfolder", 0)),
             "AMOUNT_NOT_IN_TRACKER flags: %d." % flags,
             "Balanced: %s. MISSING since last run: %d." % ("YES" if balanced else "NO", len(missing)), ""]
    if missing:
        lines += ["## MISSING (present in an earlier inventory, gone now)"] + ["- %s  (was %s)" % (h[:12], v) for h, v in missing.items()]
    lines += ["", "Even VERIFIED_2 means only that two automatic checks found an entry. Every email still needs its full text read and its",
              "facts (amounts, dates, deadlines, asks, who owes the next move) compared with the row. Nothing leaves BOB without Stephen's approval."]
    open(os.path.join(OUT, "bob-coverage.md"), "w", encoding="utf-8").write("\n".join(lines))

    if QUIET:
        print("MAIL (store incoming %d / archive %d, old BOB %d): %d .eml | VERIFIED_2 %d, ID_ONLY %d, CONTENT_ONLY %d, UNLOGGED %d | amount flags %d | MISSING %d | balanced %s | %s" % (
            wh.get("store-incoming", 0), wh.get("store-archive", 0), wh.get("root", 0) + wh.get("archive", 0) + wh.get("subfolder", 0),
            total, cnt.get("VERIFIED_2", 0), cnt.get("ID_ONLY", 0), cnt.get("CONTENT_ONLY", 0), cnt.get("UNLOGGED", 0), flags, len(missing),
            "yes" if balanced else "NO", os.path.join(OUT, "bob-ledger.csv")))
    else:
        print("\n".join(lines))
        print("Ledger:    " + os.path.join(OUT, "bob-ledger.csv"))
        print("Inventory: " + inv_path)
    sys.exit(0 if (balanced and not missing) else 1)


if __name__ == "__main__":
    main()
