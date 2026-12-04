-- 2026-12-04: Stephen says his Roots & Shoots Dec 12 showcase registration is DONE. Replay-safe via [src:rs-stephen-ticket-done-20261204].
begin;
update fs_grant_deadlines set
  next_step = 'Both guests registered (Albert order #4TP-H9L-ZT4J; Stephen registered per his word Dec 4). Attend Sat Dec 12, 10 am check-in, Griffin MSI West Pavilion. File the $250 report by Dec 30, 2026.',
  next_step_due = '2026-12-12',
  notes = concat_ws(chr(10), nullif(notes,''), '2026-12-04 [src:rs-stephen-ticket-done-20261204] Stephen said his own showcase registration is done (his word; no second confirmation email located in selassiefest@gmail.com, BOB or Supabase). Calendar: Outlook has "Roots & Shoots Youth Showcase (guests)" Sat Dec 12 10 am-1 pm, Griffin MSI; sentinel key roots-shoots-showcase-2026-12-12 active.'),
  updated_at = now()
where id = '38c4ff8b-f15a-4c28-9182-8093fb370263'
  and strpos(coalesce(notes,''), '[src:rs-stephen-ticket-done-20261204]') = 0;

update rti_calendar_events set active = false,
  notes = notes || ' [rs-stephen-ticket-done-20261204: closed; Stephen registered Dec 4]'
where key = 'rs-register-2026-12-04' and active = true;

insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select '381db08e-a28a-4466-b74b-261cd248a4a1','note',
 'Fri Dec 4, 2026: Stephen said his own Roots & Shoots Dec 12 showcase registration is done (Albert''s order #4TP-H9L-ZT4J is the only confirmation email on file). Registration reminder closed; Outlook calendar and sentinel both carry the Dec 12 showcase, 10 am-1 pm, Griffin MSI. [src:rs-stephen-ticket-done-20261204]',
 null,'stephen@selassiefest.com','Claude', now()
where not exists (select 1 from fs_partner_activity where partner_id='381db08e-a28a-4466-b74b-261cd248a4a1' and strpos(summary,'[src:rs-stephen-ticket-done-20261204]')>0);
commit;
select (select active from rti_calendar_events where key='rs-register-2026-12-04') reg_active,
 (select next_step_due::text from fs_grant_deadlines where id='38c4ff8b-f15a-4c28-9182-8093fb370263') due,
 (select count(*) from fs_partner_activity where summary like '%rs-stephen-ticket-done-20261204%') acts;
