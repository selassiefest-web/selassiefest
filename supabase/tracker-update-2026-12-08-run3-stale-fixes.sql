-- Run 3 (Dec 8, 2026): rows whose next step referred to an event that already passed.
begin;
update fs_partners set next_step = 'Draft (Stephen sends after he says send, online only): the YOUmedia info session was Mon Dec 7. Send one email with the YOUmedia questions (covers South Shore Branch too) to Teen Services; confirm from the Dec 7 session whether Stephen attended and log what was said.', next_step_due = date '2026-12-10'
where id = '57ab2744-9456-48c4-9840-f1d5d899cc41';
update fs_partners set next_step = 'Send the YOUmedia questions once, together with the Teen Services row (that row owns the email), after the Dec 7 info session; draft only, Stephen sends. Online only.', next_step_due = date '2026-12-10'
where id = 'ea9e500d-78af-4b8d-a763-d329452a8f7c';
update fs_partners set next_step = 'Check stephen@selassiefest.com Dec 9 for the My CHI. My Future. reply to the Nov 26 fallback send (do not resend it). If nothing by Fri Dec 11, draft one short nudge to the public inbox; Stephen sends.', next_step_due = date '2026-12-11'
where id = 'd6fb4185-a0c7-4e92-9384-512c9f7b0e34';
update fs_partners set next_step = 'The no-nudge window ended Fri Dec 4. Draft one nudge (online, Greetings opening); CPD-hold rules still apply, so Stephen sends only after he says send.', next_step_due = date '2026-12-09'
where id = 'edb0017c-93ea-43bc-943d-55189bd8ac73';
commit;
select id, left(next_step,60) ns, next_step_due from fs_partners where id in ('57ab2744-9456-48c4-9840-f1d5d899cc41','ea9e500d-78af-4b8d-a763-d329452a8f7c','d6fb4185-a0c7-4e92-9384-512c9f7b0e34','edb0017c-93ea-43bc-943d-55189bd8ac73');
