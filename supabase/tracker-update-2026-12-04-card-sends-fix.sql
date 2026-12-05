-- Dec 4, 2026: bring Shure, Serato, ART rows current after the "It Is Official!" card sends. Safe to re-run (guards on old values).
begin;
update fs_partners set
 next_step='Official card sent Dec 4, 2026; no reply needed. Still waiting on Cheryl (daprozc@shure.com) for her answer to the four Nov 18 asks (Nov 20: checking with teams, no commitment). If silent by Fri Dec 11, 2026, one short follow-up; draft first, send only after Stephen says send. No public Shure credit until brand guidelines arrive. Owner: Stephen.',
 next_step_due='2026-12-11'
where id='bf4f3ad5-727f-467b-8f88-de2ad65d9c4d' and next_step_due='2026-12-04' and next_step like 'NO NUDGE BEFORE Fri Dec 4%';

update fs_partners set
 ball_with='us',
 next_step='Official card sent Dec 4 (told Brad we await the XDJ-AN decks before proceeding with software access). Stephen activates Serato DJ Pro on the 14 computers, confirms License Active, and sets up the generic student profile per the signed Student Data Policy by Fri Dec 18, 2026; deck arrival date is unknown, so move this date if the decks come later. Do not nudge Brad about the software or the account name. Odyssey contact ask to Brad D is a separate step on Tue Jan 5, 2027 (Odyssey row 43075ae7). Owner: Stephen.'
where id='85a2975b-ae91-4f6f-b7d7-7dd14181c167' and ball_with='them' and next_step_due='2026-12-18';

update fs_partners set
 contacts='[{"name":"Jerald Gary (signed the letter as \"J\")","email":"jgary@comcapinv.com","title":"Agent, The ART Foundation, NFP (IL SOS file 73708486)"},{"name":"Info mailbox (wrote the Oct 26 reply)","email":"info@comcapinv.com"}]'::jsonb
where id='6699127a-58dd-4727-8a5b-159a0afa6a0f' and contacts='[]'::jsonb;

select id,name,ball_with,next_step_due,jsonb_array_length(contacts) c from fs_partners
where id in ('bf4f3ad5-727f-467b-8f88-de2ad65d9c4d','85a2975b-ae91-4f6f-b7d7-7dd14181c167','6699127a-58dd-4727-8a5b-159a0afa6a0f');
commit;
