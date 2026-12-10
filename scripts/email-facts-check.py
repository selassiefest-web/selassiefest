"""email-facts-check.py  (Dec 8, 2026)  THE "NO SKIMMING" GATE. Read-only on mail and on Supabase.

A model can say "I read every email". This gate does not take its word. For every email on the filing list it:
  1. reads the saved .eml itself: subject, the NEW part of the body (above the quoted reply history), and the text of every attachment it can open;
  2. pulls out, by code, every amount, date, reference number, phone number and e-mail address in that text;
  3. requires each one to appear in what was LOGGED for that email's Message-ID in live Supabase (the activity entry, plus the commitment / next step /
     contact fields of the linked partner, or the grant row's amount and next-step fields). A fact that is in the email but not in the log = HOLD;
  4. requires a facts entry written by Claude for every email (Claude outputs\\preflight\\email-facts.json) containing:
        ask            what the sender wants or says, in Claude's words (15+ characters)
        evidence_quote a VERBATIM sentence from the email body (25+ characters) that supports the ask. Code searches the real body for it, so it cannot be written without reading.
        owes_next      us | them | none  (who owes the next move)
        next_move      what happens next, specifically (15+ characters, unless owes_next is none)
        attachments    [ {"name": "...", "summary": "40+ characters"} ] for every attachment the code could not read (images, scanned PDFs, unknown types)
        waivers        [ {"fact": "$250", "reason": "12+ characters"} ] for a fact that must not be logged (at most 3 per email; all are listed in the report)
        automated      true for system mail (receipts, newsletters): phone numbers and e-mail addresses are then not required to be logged
  5. compares owes_next with the partner row: us needs ball_with = us; them needs ball_with them, parked or cpd_hold; and the row's next_step_due must not be in the past.
An email that fails stays in mail-store\\incoming with the exact reason in Claude outputs\\preflight\\email-facts-report.md. Nothing is filed on trust.

Run it through scripts\\email-facts-run.ps1 (list the Message-IDs -> scripts\\email-facts-fetch.py asks Supabase -> this check). This file only READS mail and the
fetched text; it holds no code that can change a file other than its own report and output list.
Exit 0 = ran (some emails may be HELD), 2 = the logged text from Supabase is missing (nothing should be filed).
"""
import datetime, email, email.policy, email.utils, html as htmllib, io, json, os, re, sys, zipfile

try:
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
except Exception:
    pass


def opt(name, default=None):
    return sys.argv[sys.argv.index(name) + 1] if name in sys.argv else default


here = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
repo = opt('--repo', here)
pre = os.path.join(repo, 'Claude outputs', 'preflight')
in_file = opt('--in', os.path.join(pre, 'approved-verified.txt'))
out_file = opt('--out')
facts_file = opt('--facts', os.path.join(pre, 'email-facts.json'))
report_file = opt('--report', os.path.join(pre, 'email-facts-report.md'))
incoming = opt('--incoming', os.path.join(repo, 'mail-store', 'incoming'))
corpus_test = opt('--corpus-json')            # {"<message-id>": {"activity": [..], "partners": [..], "grants": [..]}} written by scripts\email-facts-fetch.py
list_mids_file = opt('--list-mids')           # step 1: write the Message-IDs of the listed emails to this file, then stop
today = datetime.date.fromisoformat(opt('--today')) if opt('--today') else datetime.date.today()

# ---------------------------------------------------------------- text extraction from the saved e-mail
MONTHS = {'jan': 1, 'feb': 2, 'mar': 3, 'apr': 4, 'may': 5, 'jun': 6, 'jul': 7, 'aug': 8, 'sep': 9, 'sept': 9, 'oct': 10, 'nov': 11, 'dec': 12}
MON = r'(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|June?|July?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)'
D_MD = re.compile(r'\b' + MON + r'\.?\s+(\d{1,2})(?:st|nd|rd|th)?\b(?:,?\s+(20\d\d))?', re.I)
D_DM = re.compile(r'\b(\d{1,2})(?:st|nd|rd|th)?\s+(?:of\s+)?' + MON + r'\b(?:,?\s+(20\d\d))?', re.I)
D_NUM = re.compile(r'\b(\d{1,2})/(\d{1,2})/(\d{2,4})\b')
D_ISO = re.compile(r'\b(20\d\d)-(\d\d)-(\d\d)\b')
AMT = re.compile(r'\$\s?(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d{1,2}))?(\s?[kK]\b)?')
AMT_W = re.compile(r'\b(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d{1,2}))?\s?(?:dollars|USD)\b', re.I)
REF = re.compile(r'\b(?:FOIA|Request|Case|Ticket|Invoice|Order|Reference|Ref|Confirmation|Partnership|Permit|Application|Claim|Policy|Submission|ID|No\.?|Number)\s*(?:#|No\.?|:|-)?\s*([A-Z0-9][A-Z0-9\-]{3,})', re.I)
HASHREF = re.compile(r'(?<![&\w])#\s?([A-Za-z0-9\-]{4,})')     # not "&#128736;" (an emoji code in HTML)
PHONE = re.compile(r'(?<!\d)\(?(\d{3})\)?[\s.\-](\d{3})[\s.\-](\d{4})(?!\d)')
MAIL = re.compile(r'[\w.+\-]+@[\w\-]+(?:\.[\w\-]+)+')
URL = re.compile(r'https?://\S+|www\.\S+', re.I)

QUOTE_MARKERS = [
    re.compile(r'^[ \t]*>', re.M),
    re.compile(r'^[ \t]*On\s.{5,250}?wrote:[ \t]*$', re.M | re.S),
    re.compile(r'^[ \t]*-{2,}\s*(?:Original Message|Forwarded message)\s*-{2,}', re.M | re.I),
    re.compile(r'^_{10,}[ \t]*$', re.M),
    re.compile(r'^[ \t]*From:[^\n]*\n(?:[^\n]*\n){0,3}?[ \t]*(?:Sent|Date):', re.M | re.I),
]


def strip_html(h):
    h = re.sub(r'(?is)<(script|style|head).*?</\1>', ' ', h)
    h = re.sub(r'(?i)<br\s*/?>|</p>|</div>|</tr>|</li>|</h\d>', '\n', h)
    h = re.sub(r'<[^>]+>', ' ', h)
    return htmllib.unescape(h)


def norm_ws(s):
    s = s.replace('‘', "'").replace('’', "'").replace('“', '"').replace('”', '"').replace(' ', ' ')
    return re.sub(r'\s+', ' ', s).strip().lower()


def part_text(part):
    try:
        ct = part.get_content_type()
        if ct == 'text/plain':
            return part.get_content()
        if ct == 'text/html':
            return strip_html(part.get_content())
    except Exception:
        pass
    return ''


def body_text(msg):
    plain, htm = '', ''
    for part in msg.walk():
        if part.get_content_maintype() == 'multipart' or part.get_content_disposition() == 'attachment':
            continue
        t = part_text(part)
        if part.get_content_type() == 'text/plain':
            plain += '\n' + t
        elif part.get_content_type() == 'text/html':
            htm += '\n' + t
    return plain if len(plain.strip()) >= 20 else (htm if htm.strip() else plain)


def attachment_info(msg):
    """[(name, text_or_None)]  None = the code could not read it (the facts entry must then describe it)."""
    out = []
    for part in msg.walk():
        if part.get_content_maintype() == 'multipart':
            continue
        name = part.get_filename()
        disp = part.get_content_disposition()
        if not name or part.get_content_type() in ('text/plain', 'text/html') and disp != 'attachment':
            continue
        if disp == 'inline' and part.get_content_maintype() == 'image':
            continue                                    # logos and signature pictures
        data = None
        try:
            data = part.get_payload(decode=True)
        except Exception:
            pass
        text = None
        low = name.lower()
        try:
            if data is None:
                text = None
            elif low.endswith(('.txt', '.csv', '.md', '.eml', '.ics')):
                text = data.decode('utf-8', 'replace')
            elif low.endswith(('.htm', '.html')):
                text = strip_html(data.decode('utf-8', 'replace'))
            elif low.endswith('.docx'):
                with zipfile.ZipFile(io.BytesIO(data)) as z:
                    text = re.sub(r'<[^>]+>', ' ', z.read('word/document.xml').decode('utf-8', 'replace'))
            elif low.endswith('.xlsx'):
                with zipfile.ZipFile(io.BytesIO(data)) as z:
                    text = re.sub(r'<[^>]+>', ' ', z.read('xl/sharedStrings.xml').decode('utf-8', 'replace'))
            elif low.endswith('.pdf'):
                text = None
                for mod in ('pypdf', 'PyPDF2'):
                    try:
                        m = __import__(mod)
                        rd = m.PdfReader(io.BytesIO(data))
                        t = '\n'.join((p.extract_text() or '') for p in rd.pages)
                        if len(t.strip()) >= 40:
                            text = t
                        break
                    except Exception:
                        continue
        except Exception:
            text = None
        out.append((name, text))
    return out


def split_new(body):
    cut = len(body)
    for rx in QUOTE_MARKERS:
        m = rx.search(body)
        if m:
            cut = min(cut, m.start())
    new = body[:cut]
    return new if len(new.strip()) >= 15 else body        # a top-posted or forwarded mail with nothing above the marker: read all of it


# ---------------------------------------------------------------- facts out of a text
def extract(text):
    text = URL.sub(' ', text or '')
    f = {'amount': {}, 'date': {}, 'ref': {}, 'phone': {}, 'email': {}}
    for rx in (AMT, AMT_W):
        for m in rx.finditer(text):
            whole = m.group(1).replace(',', '')
            cents = m.group(2)
            val = float(whole + ('.' + cents if cents else ''))
            if rx is AMT and m.lastindex and m.lastindex >= 3 and m.group(3):
                val *= 1000
            key = ('%d' % val) if val == int(val) else ('%.2f' % val)
            f['amount'][key] = m.group(0).strip()
    for m in D_MD.finditer(text):
        mo = MONTHS[m.group(1).lower()[:4] if m.group(1).lower().startswith('sept') else m.group(1).lower()[:3]]
        d = int(m.group(2))
        if 1 <= d <= 31:
            f['date'][(mo, d, int(m.group(3)) if m.group(3) else None)] = m.group(0).strip()
    for m in D_DM.finditer(text):
        mo = MONTHS[m.group(2).lower()[:3]]
        d = int(m.group(1))
        if 1 <= d <= 31:
            f['date'][(mo, d, int(m.group(3)) if m.group(3) else None)] = m.group(0).strip()
    for m in D_NUM.finditer(text):
        mo, d, y = int(m.group(1)), int(m.group(2)), int(m.group(3))
        if 1 <= mo <= 12 and 1 <= d <= 31:
            f['date'][(mo, d, y + 2000 if y < 100 else y)] = m.group(0)
    for m in D_ISO.finditer(text):
        mo, d = int(m.group(2)), int(m.group(3))
        if 1 <= mo <= 12 and 1 <= d <= 31:
            f['date'][(mo, d, int(m.group(1)))] = m.group(0)
    for rx in (REF, HASHREF):
        for m in rx.finditer(text):
            tok = m.group(1).strip('-').lower()
            if re.search(r'\d', tok) and len(tok) >= 4 and not re.fullmatch(r'20\d\d', tok):
                f['ref'][tok] = m.group(0).strip()
    for m in PHONE.finditer(text):
        f['phone'][m.group(1) + m.group(2) + m.group(3)] = m.group(0)
    for m in MAIL.finditer(text):
        a = m.group(0).lower().strip('.')
        if not a.endswith('@selassiefest.com'):
            f['email'][a] = a
    return f


def corpus_has(corpus_text, kind, key):
    low = corpus_text.lower()
    if kind == 'amount':
        nums = {n.replace(',', '') for n in re.findall(r'\d[\d,]*(?:\.\d+)?', corpus_text)}
        nums |= {n.rstrip('0').rstrip('.') if '.' in n else n for n in nums}
        return key in nums or key.rstrip('0').rstrip('.') in nums
    if kind == 'date':
        mo, d, y = key
        have = extract(corpus_text)['date']
        return any(m2 == mo and d2 == d and (y is None or y2 is None or y == y2) for (m2, d2, y2) in have)
    if kind == 'ref':
        return key in low
    if kind == 'phone':
        return key in re.sub(r'\D', '', corpus_text)
    if kind == 'email':
        return key in low
    return False


def show(kind, key, original):
    return original if original else str(key)


# ---------------------------------------------------------------- the logged side (live Supabase text, fetched by scripts\email-facts-fetch.py)
def corpus_for(rec):
    """Strict tier = this email's own activity entry plus the structured fields. If no activity entry carries the Message-ID the whole row is used (reported as LOOSE)."""
    parts, loose = [], False
    if rec['activity']:
        parts += [str(a.get('summary') or '') for a in rec['activity']]
        for p in rec['partners']:
            parts += [str(p.get(k) or '') for k in ('commitment', 'commitment_value', 'next_step', 'next_step_due', 'contacts', 'email', 'phone', 'address', 'ask')]
        for g in rec['grants']:
            parts += [str(g.get(k) or '') for k in ('amount_awarded', 'amount_requested', 'next_step', 'next_step_due', 'status')]
    else:
        loose = True
        parts += [json.dumps(x, ensure_ascii=False) for x in rec['partners'] + rec['grants']]
    return '\n'.join(parts), loose


# ---------------------------------------------------------------- run
def main():
    if not os.path.isfile(in_file):
        print('FACTS: no list to check (' + in_file + ')'); return 0
    names = [l.strip() for l in open(in_file, encoding='utf-8-sig').read().splitlines() if l.strip()]
    index = {}
    for root, _d, files in os.walk(incoming):
        for f in files:
            if f.lower().endswith('.eml'):
                index[f.lower()] = os.path.join(root, f)
    facts = {}
    if os.path.isfile(facts_file):
        try:
            for e in json.load(open(facts_file, encoding='utf-8-sig')):
                facts[str(e.get('file', '')).lower()] = e
        except Exception as e:
            print('FACTS: email-facts.json is not valid JSON (' + str(e) + '): every email will be HELD')

    parsed, mids = {}, []
    for n in names:
        p = index.get(n.lower())
        if not p:
            continue
        try:
            with open(p, 'rb') as fh:
                msg = email.message_from_binary_file(fh, policy=email.policy.default)
            mid = str(msg.get('Message-ID') or '').strip().strip('<>').strip()
            body = body_text(msg)
            parsed[n] = dict(mid=mid, subject=str(msg.get('Subject') or ''), sender=str(msg.get('From') or ''), date=str(msg.get('Date') or ''), body=body, new=split_new(body), atts=attachment_info(msg))
            if mid:
                mids.append(mid)
        except Exception as e:
            parsed[n] = dict(error=str(e))

    if list_mids_file:                                   # step 1 of 3: say which Message-IDs the fetch script must look up
        with open(list_mids_file, 'w', encoding='utf-8') as fh:
            json.dump(sorted(set(mids)), fh)
        print('FACTS: %d Message-IDs to look up' % len(set(mids)))
        return 0
    if not corpus_test or not os.path.isfile(corpus_test):
        print('FACTS ERROR: the logged text from Supabase is missing (--corpus-json); nothing should be filed. Run scripts\\email-facts-run.ps1.')
        sys.exit(2)
    db = json.load(open(corpus_test, encoding='utf-8'))
    for m in mids:
        db.setdefault(m, {'activity': [], 'partners': [], 'grants': []})

    passed, held, rows = [], [], []
    for n in names:
        reasons, notes = [], []
        P = parsed.get(n)
        if P is None:
            continue                                     # not in incoming: the filing stage reports it
        if 'error' in P:
            held.append(n); rows.append((n, ['the e-mail could not be parsed: ' + P['error']], [])); continue
        e = facts.get(n.lower())
        mid = P['mid']
        rec = db.get(mid, {'activity': [], 'partners': [], 'grants': []})
        corpus, loose = corpus_for(rec)
        if loose:
            notes.append('LOOSE: no activity entry carries the Message-ID; checked against the whole partner/grant row')
        if not (rec['activity'] or rec['partners'] or rec['grants']):
            reasons.append('nothing in Supabase carries this Message-ID')
        body_norm = norm_ws(P['body'])
        new_norm = norm_ws(P['new'])
        # ---- the facts entry
        if not e:
            reasons.append('no entry for this email in email-facts.json')
            e = {}
        ask = str(e.get('ask') or '').strip()
        quote = norm_ws(str(e.get('evidence_quote') or ''))
        owes = str(e.get('owes_next') or '').strip().lower()
        move = str(e.get('next_move') or '').strip()
        if e:
            if len(ask) < 15: reasons.append('"ask" is missing or under 15 characters')
            if owes not in ('us', 'them', 'none'): reasons.append('"owes_next" must be us, them or none')
            elif owes != 'none' and len(move) < 15: reasons.append('"next_move" is missing or under 15 characters')
            shortbody = len(new_norm) < 25
            if len(quote) < (len(new_norm) if shortbody else 25) or not quote:
                reasons.append('"evidence_quote" is missing or too short (25+ characters of the real body)')
            elif quote not in new_norm and quote not in body_norm:
                reasons.append('"evidence_quote" is NOT in the email body: it must be copied word for word from what the sender wrote')
            elif re.match(r"^(hi|hello|greetings|dear|thanks|thank you|good (morning|afternoon))\b[^.]{0,30}$", quote):
                reasons.append('"evidence_quote" is only a greeting: quote the sentence that carries the ask')
        waivers = {}
        for w in (e.get('waivers') or []):
            if len(str(w.get('reason') or '').strip()) >= 12 and w.get('fact'):
                waivers[norm_ws(str(w['fact'])).replace('$', '').replace(',', '')] = str(w['reason']).strip()
        if len(e.get('waivers') or []) > 3:
            reasons.append('more than 3 waivers: a review is needed, not a waiver')
        automated = bool(e.get('automated'))
        # ---- second proof (Stephen's two-method rule, Dec 9, 2026): the log must show WHO wrote and WHEN, not only what was said
        low_corpus = corpus.lower()
        from_raw = P['sender']
        addr = (re.search(r'<([^<>]+)>', from_raw).group(1) if '<' in from_raw and re.search(r'<([^<>]+)>', from_raw) else from_raw).strip().lower()
        domain = addr.split('@')[-1] if '@' in addr else ''
        disp = re.sub(r'<[^>]*>', '', from_raw).strip().strip('"').strip().lower()
        sender_ok = bool(addr) and (addr in low_corpus or bool(domain and domain in low_corpus) or (len(disp) >= 5 and disp in low_corpus))
        if not sender_ok:
            if 'sender' in waivers:
                notes.append('WAIVED sender %s: %s' % (addr or from_raw, waivers['sender']))
            else:
                reasons.append('the sender "%s" is not in what was logged (activity entry or the partner contacts/email): log who wrote it, or waive "sender" with a reason' % (addr or from_raw or 'unknown'))
        date_ok = False
        try:
            dt = email.utils.parsedate_to_datetime(P['date'])
            days = {dt.date(), dt.astimezone(datetime.timezone.utc).date()}
            days |= {d0 + datetime.timedelta(days=k) for d0 in list(days) for k in (-1, 1)}
            date_ok = any(corpus_has(corpus, 'date', (d1.month, d1.day, d1.year)) for d1 in days)
        except Exception:
            date_ok = False
        if not date_ok:
            if 'send date' in waivers:
                notes.append('WAIVED send date: ' + waivers['send date'])
            else:
                reasons.append('the day this email was sent (%s) is not in what was logged: the activity entry must state the real send date (or waive "send date" with a reason)' % (P['date'][:40] or 'no Date header'))
        # ---- facts in the new text, the subject and every readable attachment
        sources = [('the email', P['subject'] + '\n' + P['new'])]
        att_missing = []
        listed = {norm_ws(str(a.get('name') or '')): str(a.get('summary') or '') for a in (e.get('attachments') or [])}
        att_bulk = bool(str(e.get('attachments_detail_waiver') or '').strip()) and len(str(e.get('attachments_detail_waiver')).strip()) >= 25
        for aname, atext in P['atts']:
            if atext is None:
                if len(listed.get(norm_ws(aname), '').strip()) < 40:
                    att_missing.append(aname)
            else:
                sources.append(('attachment ' + aname, atext))
        for a in att_missing:
            reasons.append('attachment "' + a + '" cannot be read by code: add it to "attachments" with a 40+ character summary of what is in it')
        for label, text in sources:
            fx = extract(text)
            for kind in ('amount', 'date', 'ref', 'phone', 'email'):
                if automated and kind in ('phone', 'email'):
                    continue
                if label != 'the email' and att_bulk and kind in ('amount', 'date', 'ref'):
                    continue
                for key, orig in fx[kind].items():
                    wkey = norm_ws(str(orig)).replace('$', '').replace(',', '')
                    if kind == 'email' and key == (P['sender'].lower().split('<')[-1].strip('> ') if '<' in P['sender'] else P['sender'].lower()):
                        continue                          # the sender's own address (header) is matched to the partner row elsewhere
                    if corpus_has(corpus, kind, key):
                        continue
                    if wkey in waivers or str(key).lower() in waivers:
                        notes.append('WAIVED %s %s (%s): %s' % (kind, orig, label, waivers.get(wkey) or waivers.get(str(key).lower())))
                        continue
                    reasons.append('%s "%s" is in %s but NOT in what was logged: add it to the activity entry or the partner/grant row (or waive it with a reason)' % (kind, orig, label))
        # ---- who owes the next move
        if e and owes in ('us', 'them') and rec['partners']:
            balls = {str(p.get('ball_with') or '') for p in rec['partners']}
            if owes == 'us' and 'us' not in balls:
                reasons.append('owes_next is "us" but the partner row says ball_with = %s' % '/'.join(sorted(balls)))
            if owes == 'them' and not (balls & {'them', 'parked', 'cpd_hold'}):
                reasons.append('owes_next is "them" but the partner row says ball_with = %s' % '/'.join(sorted(balls)))
            for p in rec['partners']:
                due = str(p.get('next_step_due') or '')[:10]
                try:
                    if due and datetime.date.fromisoformat(due) < today and str(p.get('ball_with')) in ('us', 'them'):
                        reasons.append('partner "%s" still has a PAST next_step_due (%s): the row was not brought up to date' % (str(p.get('name'))[:60], due))
                except ValueError:
                    pass
        if reasons:
            held.append(n)
        else:
            passed.append(n)
        rows.append((n, reasons, notes))

    if out_file:
        with open(out_file, 'w', encoding='utf-8', newline='\n') as fh:
            fh.write('\n'.join(passed) + ('\n' if passed else ''))
    with open(report_file, 'w', encoding='utf-8') as fh:
        fh.write('# Email facts check (no-skimming gate)\n\nChecked %d: %d PASS, %d HOLD (held mail stays in mail-store\\incoming).\n' % (len(rows), len(passed), len(held)))
        for n, reasons, notes in rows:
            fh.write('\n## %s %s\n' % ('HOLD' if reasons else 'PASS', n))
            for r in reasons:
                fh.write('- FIX: ' + r + '\n')
            for r in notes:
                fh.write('- note: ' + r + '\n')
    print('FACTS: %d checked; %d pass the no-skimming check; %d HELD with exact reasons. Report: %s' % (len(rows), len(passed), len(held), report_file))
    return 0


sys.exit(main())
