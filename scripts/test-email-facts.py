"""test-email-facts.py: proves scripts\\email-facts-check.py catches skimming. Builds fake e-mails in a scratch folder (argv[1]) and tries to get a skimmer through.
Usage: python -X utf8 -I scripts\\test-email-facts.py <empty scratch folder>      Prints PASS/FAIL per case and 'failures: N'. Touches nothing else."""
import json, os, subprocess, sys
from email.message import EmailMessage

scratch = os.path.abspath(sys.argv[1])
os.makedirs(scratch, exist_ok=True)
inc = os.path.join(scratch, 'incoming')
os.makedirs(inc, exist_ok=True)
checker = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'email-facts-check.py')

BODY = ("Greetings Stephen,\n\nWe can offer $250 per session starting Dec 10, 2026. Please send the signed form to jane@acme.org by Friday.\n"
        "Call me at (312) 555-0142 with reference FOIA 6903.\n\nThanks,\nJane")
QUOTE = "Please send the signed form to jane@acme.org by Friday."


def make(name, mid, body=BODY, subject='Session pricing', attach=None):
    m = EmailMessage()
    m['From'] = 'Jane <jane@acme.org>'; m['To'] = 'stephen@selassiefest.com'; m['Subject'] = subject
    m['Message-ID'] = '<' + mid + '>'; m['Date'] = 'Tue, 08 Dec 2026 10:00:00 -0600'
    m.set_content(body)
    if attach:
        m.add_attachment(b'%PDF-1.4 scanned image only', maintype='application', subtype='pdf', filename=attach)
    open(os.path.join(inc, name), 'wb').write(bytes(m))


GOOD_LOG = {'activity': [{'summary': 'Jane (acme.org) emailed Dec 8: $250 per session from Dec 10, 2026; signed form due; call (312) 555-0142; FOIA 6903; jane@acme.org. Message-ID: m-good', 'kind': 'email'}],
            'partners': [{'name': 'Acme', 'ball_with': 'us', 'next_step_due': '2026-12-12', 'commitment': '$250 per session', 'email': 'jane@acme.org', 'phone': '(312) 555-0142'}], 'grants': []}


def entry(f, **kw):
    e = {'file': f, 'ask': 'Jane offers $250 a session and wants the signed form', 'evidence_quote': QUOTE, 'owes_next': 'us', 'next_move': 'Stephen returns the signed form by Friday'}
    e.update(kw)
    return e


cases = []      # (file, mid, make kwargs, log, entry or None, expected 'PASS'|'HOLD', why)
cases.append(('a.eml', 'm-good', {}, GOOD_LOG, 'ok', 'PASS', 'everything logged, real quote, ball matches'))
cases.append(('b.eml', 'm-amt', {}, {'activity': [{'summary': 'Jane emailed Dec 10, 2026; signed form; (312) 555-0142; FOIA 6903; jane@acme.org Message-ID: m-amt'}], 'partners': [dict(GOOD_LOG['partners'][0], commitment='')], 'grants': []}, 'ok', 'HOLD', 'the $250 is not logged'))
cases.append(('c.eml', 'm-date', {}, {'activity': [{'summary': 'Jane emailed: $250 per session; (312) 555-0142; FOIA 6903; jane@acme.org Message-ID: m-date'}], 'partners': [dict(GOOD_LOG['partners'][0], next_step_due='')], 'grants': []}, 'ok', 'HOLD', 'the Dec 10 date is not logged'))
cases.append(('d.eml', 'm-noentry', {}, GOOD_LOG, None, 'HOLD', 'no facts entry at all'))
cases.append(('e.eml', 'm-fake', {}, GOOD_LOG, 'fake', 'HOLD', 'the quote was invented, never read from the body'))
cases.append(('f.eml', 'm-ball', {}, GOOD_LOG, 'them', 'HOLD', 'owes_next them but the row says us'))
cases.append(('g.eml', 'm-stale', {}, {'activity': GOOD_LOG['activity'], 'partners': [dict(GOOD_LOG['partners'][0], next_step_due='2026-11-30')], 'grants': []}, 'ok', 'HOLD', 'next_step_due is in the past'))
cases.append(('h.eml', 'm-quoted', {'body': "Greetings Stephen,\n\nWe can offer $250 per session starting Dec 10, 2026. Please send the signed form to jane@acme.org by Friday.\nCall (312) 555-0142, FOIA 6903.\n\nOn Mon, Dec 1, 2026, Stephen wrote:\n> We budgeted $99,999 for Aug 29, 2027."}, GOOD_LOG, 'ok', 'PASS', 'an amount that appears only in the quoted history is not required'))
cases.append(('i.eml', 'm-att', {'attach': 'quote.pdf'}, GOOD_LOG, 'ok', 'HOLD', 'an attachment code cannot read has no summary'))
cases.append(('j.eml', 'm-att2', {'attach': 'quote.pdf'}, GOOD_LOG, 'att', 'PASS', 'attachment described in 40+ characters'))
cases.append(('k.eml', 'm-waive', {}, {'activity': [{'summary': 'Jane emailed Dec 8 about Dec 10, 2026; signed form; (312) 555-0142; jane@acme.org Message-ID: m-waive'}], 'partners': [dict(GOOD_LOG['partners'][0], commitment='')], 'grants': []}, 'waive', 'PASS', 'one fact waived with a real reason'))
cases.append(('l.eml', 'm-nolog', {}, {'activity': [], 'partners': [], 'grants': []}, 'ok', 'HOLD', 'nothing in Supabase carries the Message-ID'))
# second proof (Dec 9, 2026): the log must show WHO wrote and WHEN
cases.append(('m.eml', 'm-sender', {}, {'activity': [{'summary': 'Someone emailed Dec 8: $250 per session from Dec 10, 2026; signed form; call (312) 555-0142; FOIA 6903. Message-ID: m-sender'}], 'partners': [{'name': 'Acme', 'ball_with': 'us', 'next_step_due': '2026-12-12'}], 'grants': []}, 'auto', 'HOLD', 'the sender is not in the log (second proof)'))
cases.append(('n.eml', 'm-nodate', {}, {'activity': [{'summary': 'Jane (acme.org) emailed: $250 per session from Dec 10, 2026; signed form; call (312) 555-0142; FOIA 6903; jane@acme.org. Message-ID: m-nodate'}], 'partners': [dict(GOOD_LOG['partners'][0])], 'grants': []}, 'ok', 'HOLD', 'the day the email was sent is not in the log (second proof)'))
cases.append(('o.eml', 'm-nodate2', {}, {'activity': [{'summary': 'Jane (acme.org) emailed: $250 per session from Dec 10, 2026; signed form; call (312) 555-0142; FOIA 6903; jane@acme.org. Message-ID: m-nodate2'}], 'partners': [dict(GOOD_LOG['partners'][0])], 'grants': []}, 'waivedate', 'PASS', 'send date waived with a real reason'))

facts, corpus, names = [], {}, []
for f, mid, kw, log, ent, exp, why in cases:
    make(f, mid, **kw)
    corpus[mid] = log
    names.append(f)
    if ent is None:
        continue
    e = entry(f)
    if ent == 'fake': e['evidence_quote'] = 'We will pay for the whole festival and all the equipment next year.'
    if ent == 'them': e['owes_next'] = 'them'
    if ent == 'att': e['attachments'] = [{'name': 'quote.pdf', 'summary': 'Scanned one-page quote from the vendor listing three line items and a total.'}]
    if ent == 'waive': e['waivers'] = [{'fact': '$250', 'reason': 'rate is logged on the partner commitment line under a different form'}]
    if ent == 'auto': e['automated'] = True
    if ent == 'waivedate': e['waivers'] = [{'fact': 'send date', 'reason': 'the log states the week but not the day, checked by hand'}]
    facts.append(e)

json.dump(corpus, open(os.path.join(scratch, 'corpus.json'), 'w'))
json.dump(facts, open(os.path.join(scratch, 'facts.json'), 'w'))
open(os.path.join(scratch, 'list.txt'), 'w').write('\n'.join(names) + '\n')
r = subprocess.run([sys.executable, '-X', 'utf8', '-I', checker, '--repo', scratch, '--incoming', inc, '--in', os.path.join(scratch, 'list.txt'),
                    '--out', os.path.join(scratch, 'out.txt'), '--facts', os.path.join(scratch, 'facts.json'), '--report', os.path.join(scratch, 'report.md'),
                    '--corpus-json', os.path.join(scratch, 'corpus.json'), '--today', '2026-12-08'], capture_output=True, text=True, encoding='utf-8')
print(r.stdout.strip(), r.stderr.strip()[:300])
passed = set(open(os.path.join(scratch, 'out.txt'), encoding='utf-8').read().split('\n'))
fail = 0
for f, mid, kw, log, ent, exp, why in cases:
    got = 'PASS' if f in passed else 'HOLD'
    ok = got == exp
    fail += 0 if ok else 1
    print(('ok   ' if ok else 'FAIL ') + f + ' expected ' + exp + ', got ' + got + ': ' + why)
print('failures: %d' % fail)
sys.exit(1 if fail else 0)
