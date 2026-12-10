"""autopilot-verify.py  (read-only on mail and Supabase; rewritten Dec 8, 2026)

A deterministic gate that no model can talk past. Run by CL_Mail_R.ps1 BEFORE it files mail.
It takes the filing list Claude wrote (Claude outputs\\preflight\\approved-batch-1.txt) and keeps ONLY the emails whose
Message-ID is found in live Supabase (fs_partner_activity.summary, fs_grant_deadlines.notes or fs_partners.notes), minus any
file name that appears in held-mail.txt (Claude lists held emails there by exact .eml name).
Everything else stays in mail-store\\incoming and is reported.

  --out FILE    write the verified names to FILE and leave the filing list and approved-batch-claude.txt UNTOUCHED (what CL_Mail_R.ps1 uses).
                Without --out the old behaviour is kept: the list is rewritten in place and Claude's copy is saved.
  --held FILE   held-mail list (default Claude outputs\\preflight\\held-mail.txt)
  --list FILE   the filing list to check (default Claude outputs\\preflight\\approved-batch-1.txt); --report FILE  where the report goes (default autopilot-verify-report.txt)
  --repo PATH   repository folder (default: the folder above this script)
  --incoming D  test hook: alternative folder to look for the listed files

Exit 0 = ran, 2 = could not query Supabase (nothing should be filed).
Usage: python -X utf8 -I scripts\\autopilot-verify.py --repo PATH --out FILE
"""
import email, email.policy, json, os, re, shutil, subprocess, sys, time

try:
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')   # python -I ignores PYTHONUTF8; a filename with an emoji must never crash a print
except Exception:
    pass


def opt(name, default=None):
    return sys.argv[sys.argv.index(name) + 1] if name in sys.argv else default


here = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
repo = opt('--repo', here)
pre = os.path.join(repo, 'Claude outputs', 'preflight')
listf = opt('--list', os.path.join(pre, 'approved-batch-1.txt'))      # --list: a per-run immutable copy of the approved list (CL_Mail_R.ps1)
orig = os.path.join(pre, 'approved-batch-claude.txt')
inc = opt('--incoming', os.path.join(repo, 'mail-store', 'incoming'))
out_file = opt('--out')
held_file = opt('--held', os.path.join(pre, 'held-mail.txt'))

if not os.path.isfile(listf):
    print('VERIFY: no filing list'); sys.exit(0)
names = [l.strip() for l in open(listf, encoding='utf-8-sig').read().splitlines() if l.strip()]
if not out_file and (not os.path.isfile(orig) or os.path.getmtime(listf) > os.path.getmtime(orig)):
    shutil.copyfile(listf, orig)   # old mode only: keep Claude's own list

held_text = ''
if os.path.isfile(held_file):
    held_text = open(held_file, encoding='utf-8-sig', errors='replace').read().lower()
held = [n for n in names if n.lower() in held_text]
names_ok = [n for n in names if n not in held]

index, ambiguous_names = {}, set()
for root, _d, files in os.walk(inc):
    for f in files:
        if f.lower().endswith('.eml'):
            if f.lower() in index:
                ambiguous_names.add(f.lower())      # the same file name in two places: which one is meant is unknown, so it is never filed
            index[f.lower()] = os.path.join(root, f)

mids, no_file, no_mid, ambiguous = {}, [], [], []
for n in names_ok:
    if n.lower() in ambiguous_names:
        ambiguous.append(n); continue
    p = index.get(n.lower())
    if not p:
        no_file.append(n); continue
    try:
        with open(p, 'rb') as fh:
            msg = email.message_from_binary_file(fh, policy=email.policy.default)
        mid = str(msg.get('Message-ID') or '').strip().strip('<>').strip()
    except Exception:
        mid = ''
    if not mid or not re.fullmatch(r"[A-Za-z0-9._@+=$%\-]+", mid):
        no_mid.append(n); continue
    mids[n] = mid

found = set()
sb = shutil.which('supabase') or 'supabase'
unique = sorted(set(mids.values()))
for i in range(0, len(unique), 40):      # chunks of 40: one big query would exceed the Windows command-line limit on a large backlog
    chunk = unique[i:i + 40]
    vals = ','.join("('" + m.replace("'", "''") + "')" for m in chunk)
    sql = ("select v.mid from (values " + vals + ") v(mid) where "
           "exists(select 1 from fs_partner_activity a where strpos(lower(a.summary), lower(v.mid))>0) "
           "or exists(select 1 from fs_grant_deadlines g where strpos(lower(coalesce(g.notes,'')), lower(v.mid))>0) "
           "or exists(select 1 from fs_partners p where strpos(lower(coalesce(p.notes,'')), lower(v.mid))>0)")
    out, ok = '', False
    for attempt in range(3):
        try:
            r = subprocess.run([sb, 'db', 'query', '--linked', '--agent', 'yes', sql], capture_output=True, text=True, encoding='utf-8',
                               errors='replace', timeout=120, cwd=here)   # the Supabase project link lives in the real repo
            out = (r.stdout or '') + (r.stderr or '')
            m = re.search(r'\{.*\}', r.stdout or '', re.S)
            if m:
                data = json.loads(m.group(0))
                if isinstance(data, dict) and 'rows' in data and data.get('_tag') != 'Error':   # an error reply is a FAILURE, never "no matches"
                    found |= {str(row.get('mid')) for row in data['rows']}
                    ok = True; break
        except Exception as e:
            out = str(e)
        if attempt < 2:
            time.sleep(5)
    if not ok:
        print('VERIFY ERROR: could not query Supabase; nothing should be filed. ' + re.sub(r'\s+', ' ', out)[:200]); sys.exit(2)

verified = [n for n in names_ok if n in mids and mids[n] in found]
unverified = [n for n in names_ok if n in mids and mids[n] not in found]
target = out_file or listf
with open(target, 'w', encoding='utf-8', newline='\n') as fh:
    fh.write('\n'.join(verified) + ('\n' if verified else ''))
rep = opt('--report', os.path.join(pre, 'autopilot-verify-report.txt'))
with open(rep, 'w', encoding='utf-8') as fh:
    fh.write('Claude listed %d; verified in Supabase by Message-ID: %d\n' % (len(names), len(verified)))
    for t, lst in (('NOT FOUND IN SUPABASE (stay in incoming)', unverified), ('NO USABLE MESSAGE-ID (stay in incoming)', no_mid),
                   ('HELD (named in held-mail.txt, stay in incoming)', held), ('AMBIGUOUS (same file name in two places in incoming, stay)', ambiguous),
                   ('NOT IN INCOMING (already filed or renamed)', no_file)):
        fh.write('\n' + t + ' (' + str(len(lst)) + '):\n' + ''.join('  ' + x + '\n' for x in lst))
print('VERIFY: Claude listed %d; %d proven in Supabase by Message-ID; %d not found, %d without Message-ID, %d held, %d not in incoming (kept back). Report: %s'
      % (len(names), len(verified), len(unverified), len(no_mid), len(held), len(no_file), rep))
sys.exit(0)
