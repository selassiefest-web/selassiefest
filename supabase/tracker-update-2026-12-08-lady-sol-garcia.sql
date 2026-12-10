-- Lady Sol Garcia: Google Meet Wed Dec 9, 2026 11:00 am CT. Safe to re-run.
begin;
insert into fs_partners (name, category, email, stage, ball_with, source, contacts, next_step, next_step_due, last_contact_at, notes)
select 'Leyda "Lady Sol" Garcia', 'Community org', 'ladysolinc@gmail.com', 'meeting_set', 'us', 'Instagram DM Dec 8, 2026',
  '[{"name":"Leyda \"Lady Sol\" Garcia","email":"ladysolinc@gmail.com","instagram":"@lady_sol_garcia"}]'::jsonb,
  'Join Google Meet Wed Dec 9, 2026 11:00 am CT (meet.google.com/jcv-fqji-qmb) with Albert Harris and Paul Kelly (chairperson for this initiative); then log notes and set next step.',
  '2026-12-09', '2026-12-08 21:00+00',
  'Instagram @lady_sol_garcia. Organizer of the Dec 9 meeting (Google Calendar invite sent Dec 8, 2026 1:40 PM to stephen@selassiefest.com; she could not link Zoom to her calendar). She said she is the DCASE poster child this week (Healing Arts Chicago evaluation). Organization and purpose of the initiative not yet recorded: fill in after the call. Calendar sentinel key lady-sol-garcia-2026-12-09.'
where not exists (select 1 from fs_partners where email = 'ladysolinc@gmail.com');

insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select p.id, 'text', 'Instagram DM Dec 8, 2026: Stephen sent greetings; Lady Sol asked what time for zoom; Stephen said 11A is OK; she then sent a Google Meet invite for Wed Dec 9, 2026 11:00 am CT.', 'meeting_set', 'stephen@selassiefest.com', 'Stephen Henry', '2026-12-08 19:40+00'
from fs_partners p where p.email = 'ladysolinc@gmail.com'
and not exists (select 1 from fs_partner_activity a where a.partner_id = p.id and a.summary like 'Instagram DM Dec 8, 2026%');

insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select p.id, 'email', 'Email sent Dec 8, 2026 from stephen@selassiefest.com to ladysolinc@gmail.com, cc selassiefest@gmail.com (Albert Harris) and Pkelly@self-improvementphilosophylife.org (Paul Kelly): confirms Dec 9 11:00 am CT, says Albert Harris and Paul Kelly will join and Paul is the chairperson for this initiative; includes the Meet link.', 'meeting_set', 'stephen@selassiefest.com', 'Stephen Henry', now()
from fs_partners p where p.email = 'ladysolinc@gmail.com'
and not exists (select 1 from fs_partner_activity a where a.partner_id = p.id and a.summary like 'Email sent Dec 8, 2026%');
commit;
select p.name, p.stage, p.ball_with, p.next_step_due, (select count(*) from fs_partner_activity a where a.partner_id = p.id) as activities from fs_partners p where p.email = 'ladysolinc@gmail.com';
