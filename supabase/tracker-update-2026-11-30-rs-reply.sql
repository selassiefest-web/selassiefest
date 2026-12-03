-- Roots & Shoots: reply to Alex Biswas sent Mon Nov 30, 2026 8:42 pm CT (verified in Outlook Sent Items;
-- Message-ID not captured). No funder partner row; Ivry partner row 381db08e (CPD hold) is not changed. Safe to re-run (tag guard).
begin;

update fs_grant_deadlines set
  next_step = '(1) Reply SENT Nov 30: no project to present yet; asked whether we may attend the Dec 12 Youth Showcase (10 am-1 pm, Griffin MSI) as spectators and whether to register. No presenter RSVP. WAIT for Alex Biswas; check Fri Dec 4 and, if silent, draft one nudge (none before Dec 4; send only after Stephen says send). Answer a reply the same day. (2) Redeem the $250 Tremendous Visa card if not done, read its expiry date, keep card data out of the tracker. (3) Buy materials after the teens choose the theme; the input from Ivry waits on CPD approval. (4) Final report due Wed Dec 30, 2026: progress so far and anticipated activities and impact; keep the project profile updated.',
  next_step_due = '2026-12-04',
  notes = concat_ws(chr(10), nullif(notes,''),
    '2026-11-30 8:42 pm CT: Stephen sent from stephen@selassiefest.com to Alex Biswas <ABiswas@janegoodall.org>, subject "Roots & Shoots Grant", replying to her Nov 24 message (verified in Outlook Sent Items by the main session; Message-ID not captured): we have no project to present yet (it starts after Jan 12, 2027); asked whether we may attend the Dec 12 Youth Showcase as spectators and whether to register. We did not RSVP as presenters. No answer yet. The $250 report due Dec 30 stands. Previous next_step_due '||coalesce(next_step_due::text,'none')||'; previous next_step: '||coalesce(next_step,'(none)')||' [src:rs-reply-sent-20261130-2042CT]'),
  updated_at = now()
where id = '38c4ff8b-f15a-4c28-9182-8093fb370263' and status = 'awarded' and next_step_due = '2026-11-30'
  and strpos(coalesce(notes,''), '[src:rs-reply-sent-20261130-2042CT]') = 0;

-- Retire the passed RSVP alerts and carry the reply check to the Dec 4 alert
update rti_calendar_events set active=false,
  notes=concat(notes,' [rs-reply-sent-20261130: retired; reply sent Nov 30 8:42 pm, spectators only, no presenter RSVP. MileagePlus email check remains on catchup-2026-12-01.]')
where key in ('rs-showcase-rsvp-2026-11-30','rs-rsvp-lastcall-2026-11-30') and active;

update rti_calendar_events set notes=concat(notes,' [rs-reply-sent-20261130: also check for a reply from Alex Biswas on the Dec 12 showcase (grant 38c4ff8b); if silent, draft one nudge, send only after Stephen says send.]')
where key='dec04-followups-2026-12-04' and strpos(coalesce(notes,''),'[rs-reply-sent-20261130:')=0;

commit;

-- Verify: expect awarded, 250 awarded, due 2026-12-04, tagged = true
select funder, status, amount_awarded, next_step_due,
  strpos(coalesce(notes,''), '[src:rs-reply-sent-20261130-2042CT]') > 0 as tagged
from fs_grant_deadlines where id = '38c4ff8b-f15a-4c28-9182-8093fb370263';
