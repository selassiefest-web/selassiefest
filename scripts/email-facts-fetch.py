"""email-facts-fetch.py  (Dec 8, 2026)  Step 2 of 3 of the no-skimming gate. Read-only on Supabase; it never opens a saved email.

Takes the Message-IDs listed by email-facts-check.py (--mids FILE, a JSON array) and writes, for each one, what is LOGGED for it in live Supabase (--out FILE):
  { "<message-id>": { "activity": [ {summary, kind} ], "partners": [ partner row ], "grants": [ grant row ] } }
Partner rows come from the activity entry that carries the Message-ID (or from partner notes that carry it); grant rows from grant notes that carry it.
Noisy or private columns (pitch text, pitch key, gear, flyer, timestamps) are left out.
Exit 0 = written, 2 = Supabase could not be queried (nothing should be filed).
Usage: python -X utf8 -I scripts\\email-facts-fetch.py --mids FILE --out FILE
"""
import json, re, shutil, subprocess, sys, time, os

try:
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
except Exception:
    pass


def opt(name, default=None):
    return sys.argv[sys.argv.index(name) + 1] if name in sys.argv else default


here = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
mids = json.load(open(opt('--mids'), encoding='utf-8'))
out_file = opt('--out')
STRIP = "array['pitch','ask_items','ask_intro','gear','qa_title','qa_intro','flyer','page_logo_url','pitch_key','created_at','updated_at']"
sb = shutil.which('supabase') or 'supabase'
res = {m: {'activity': [], 'partners': [], 'grants': []} for m in mids}
for i in range(0, len(mids), 12):
    chunk = mids[i:i + 12]
    vals = ','.join("('" + m.replace("'", "''") + "')" for m in chunk)
    v = '(values ' + vals + ') v(mid)'
    sql = ("select v.mid, 'activity' as src, jsonb_build_object('summary', a.summary, 'kind', a.kind) as j from " + v +
           " join fs_partner_activity a on strpos(lower(a.summary), lower(v.mid))>0 "
           "union all select v.mid, 'partner', to_jsonb(p) - " + STRIP + " from " + v +
           " join fs_partner_activity a on strpos(lower(a.summary), lower(v.mid))>0 join fs_partners p on p.id=a.partner_id "
           "union all select v.mid, 'partner', to_jsonb(p) - " + STRIP + " from " + v +
           " join fs_partners p on strpos(lower(coalesce(p.notes,'')), lower(v.mid))>0 "
           "union all select v.mid, 'grant', to_jsonb(g) - " + STRIP + " from " + v +
           " join fs_grant_deadlines g on strpos(lower(coalesce(g.notes,'')), lower(v.mid))>0")
    ok, out = False, ''
    for attempt in range(3):
        try:
            r = subprocess.run([sb, 'db', 'query', '--linked', '--agent', 'yes', sql], capture_output=True, text=True, encoding='utf-8',
                               errors='replace', timeout=180, cwd=here)       # the Supabase link lives in the real repo
            out = (r.stdout or '') + (r.stderr or '')
            m = re.search(r'\{.*\}', r.stdout or '', re.S)
            if m:
                data = json.loads(m.group(0))
                if isinstance(data, dict) and 'rows' in data and data.get('_tag') != 'Error':     # an error reply is a FAILURE, never "nothing logged"
                    for row in data['rows']:
                        j = row.get('j')
                        if isinstance(j, str):
                            j = json.loads(j)
                        bucket = {'activity': 'activity', 'partner': 'partners', 'grant': 'grants'}[row['src']]
                        res[str(row['mid'])][bucket].append(j)
                    ok = True
                    break
        except Exception as e:
            out = str(e)
        if attempt < 2:
            time.sleep(5)
    if not ok:
        print('FACTS FETCH ERROR: could not query Supabase; nothing should be filed. ' + re.sub(r'\s+', ' ', out)[:200])
        sys.exit(2)
with open(out_file, 'w', encoding='utf-8') as fh:
    json.dump(res, fh, ensure_ascii=False)
print('FACTS FETCH: logged text fetched for %d Message-IDs' % len(mids))
sys.exit(0)
