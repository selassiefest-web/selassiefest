"""Read-only mail triage. Reads every .eml in mail-store\incoming, checks each Message-ID against live Supabase
(activity summaries, partner notes, grant notes), classifies it, and writes the work queue Claude processes.
It moves, renames, deletes and marks nothing. Output: Claude outputs\preflight\mail-queue.md and mail-queue.json
Classes: LOGGED (already in Supabase), AUTOMATED (system / newsletter / calendar / receipt), OWN_SENT (we sent it),
         REAL (a person or an official sender wrote it and it is not logged yet: Claude must read and log it).
"""
import email, glob, json, os, re, subprocess, sys, tempfile
from email import policy

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(REPO, "mail-store", "incoming")
PRE = os.path.join(REPO, "Claude outputs", "preflight")

AUTO_SENDERS = re.compile(r"(no-?reply|donotreply|mailer-daemon|postmaster|notification|newsletter|digest|marketing|"
                          r"@mail\.instagram|@facebookmail|dmarc|amazonses|help-messaging|support@human-i-t|"
                          r"raisingcanes|audima|@email\.|bounce)", re.I)
AUTO_SUBJ = re.compile(r"^(\[calendar\]|\[test\]|delivered:|relayed:|read:|expanded:|undeliverable|partner check-in|"
                       r"pac meetings|2nd ch inc\.|grant deadlines:|opportunity tracker|\d+ opportunity tracker|"
                       r"agenda answers from test|your selassiefest code)", re.I)
OWN = re.compile(r"@selassiefest\.com", re.I)


def supabase_logged(mids):
    if not mids:
        return {}
    vals = ",".join("('%s')" % m.replace("'", "''") for m in mids)
    sql = ("select v.mid,(select a.id from fs_partner_activity a where a.summary ilike '%%'||v.mid||'%%' limit 1) aid,"
           "(select p.id from fs_partners p where p.notes ilike '%%'||v.mid||'%%' limit 1) pid,"
           "(select g.id from fs_grant_deadlines g where g.notes ilike '%%'||v.mid||'%%' limit 1) gid "
           "from (values %s) v(mid);" % vals)
    path = os.path.join(PRE, "tmp", "triage-query.sql")      # a fixed scratch file, overwritten each run
    with open(path, "w", encoding="utf-8") as q:
        q.write(sql)
    r = subprocess.run(["supabase", "db", "query", "--linked", "-f", path], capture_output=True, text=True,
                       encoding="utf-8", cwd=REPO, shell=(os.name == "nt"))
    t = r.stdout
    try:
        j = json.loads(t[t.index("{"):t.rindex("}") + 1])
    except Exception:
        print("SUPABASE UNREACHABLE:", (r.stdout + r.stderr)[:300]); sys.exit(2)
    return {x["mid"]: (x["aid"] or x["pid"] or x["gid"]) for x in j["rows"]}


def main():
    rows = []
    for f in sorted(glob.glob(os.path.join(SRC, "*.eml"))):
        try:
            m = email.message_from_binary_file(open(f, "rb"), policy=policy.default)
            body = m.get_body(preferencelist=("plain", "html"))
            txt = ""
            if body is not None:
                try: txt = body.get_content()
                except Exception: txt = ""
            txt = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", txt)).strip()
            rows.append({"file": os.path.basename(f), "from": str(m["from"] or ""), "to": str(m["to"] or ""),
                         "date": str(m["date"] or ""), "subject": str(m["subject"] or ""),
                         "mid": (m["message-id"] or "").strip().strip("<>"),
                         "atts": [p.get_filename() for p in m.iter_attachments() if p.get_filename()],
                         "peek": txt[:240]})
        except Exception as e:
            rows.append({"file": os.path.basename(f), "from": "", "to": "", "date": "", "subject": "UNREADABLE: %s" % e,
                         "mid": "", "atts": [], "peek": ""})
    logged = supabase_logged(sorted({r["mid"] for r in rows if r["mid"]}))
    for r in rows:
        ev = logged.get(r["mid"])
        sender = r["from"]
        if ev:
            r["class"], r["evidence"] = "LOGGED", ev
        elif AUTO_SENDERS.search(sender) or AUTO_SUBJ.search(r["subject"]):
            r["class"] = "AUTOMATED"
        elif OWN.search(sender) and not re.search(r"@selassiefest\.com", r["to"], re.I):
            r["class"] = "OWN_SENT"
        else:
            r["class"] = "REAL"
    counts = {}
    for r in rows: counts[r["class"]] = counts.get(r["class"], 0) + 1
    json.dump(rows, open(os.path.join(PRE, "mail-queue.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    real = [r for r in rows if r["class"] == "REAL"]
    own = [r for r in rows if r["class"] == "OWN_SENT"]
    with open(os.path.join(PRE, "mail-queue.md"), "w", encoding="utf-8") as o:
        o.write("# Mail queue (written by scripts\\mail-triage.py; read-only)\n\n")
        o.write("Counts: " + ", ".join("%s %d" % kv for kv in sorted(counts.items())) + " | total %d\n\n" % len(rows))
        o.write("## REAL: Claude must read in full and log (%d)\n" % len(real))
        for r in real:
            o.write("- %s | %s | %s | atts %d | %s\n" % (r["date"][:25], r["from"][:50], r["subject"][:80], len(r["atts"]), r["file"]))
        o.write("\n## OWN_SENT: we sent it; log the send if no entry (%d)\n" % len(own))
        for r in own:
            o.write("- %s | to %s | %s | %s\n" % (r["date"][:25], r["to"][:50], r["subject"][:80], r["file"]))
    print("TRIAGE:", ", ".join("%s %d" % kv for kv in sorted(counts.items())), "| total", len(rows))
    print("Queue:", os.path.join(PRE, "mail-queue.md"))


if __name__ == "__main__":
    main()
