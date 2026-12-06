-- Ableton partnership email sent by Stephen from Outlook, Dec 6, 2026. Safe to re-run.
begin;
insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select p.id, 'email',
 'Dec 6, 2026: Stephen sent the Ableton partnership ask from Outlook (cc stephen@selassiefest.com). Subject: Partnership: Ableton Live for the Rainbow DJ Lab, free youth music program at Rainbow Beach. Asks: free Live Intro licenses via Ableton for the Classroom (verified live on Ableton page Dec 6), a step up to Live Standard/Suite for two instructors and the production station, a named production-software partnership, and help making Live work with Audima Sway. 15-minute video call as next step. [src:ableton-sent-2026-12-06]',
 'reached_out', 'stephen@selassiefest.com', 'Stephen Henry', now()
from fs_partners p where lower(p.name)='ableton'
 and not exists (select 1 from fs_partner_activity a where a.summary like '%[src:ableton-sent-2026-12-06]%');
update fs_partners set stage='reached_out', ball_with='them', last_contact_at=now(),
 next_step='Watch for a reply. Nudge once on Mon Dec 14, 2026 (short email, offer a 15-minute video call). Also apply for free Live Intro at https://www.ableton.com/en/classroom/live-intro/ (verified live; free Push page is gone; teacher/student discount is 50%).',
 next_step_due=date '2026-12-14'
where lower(name)='ableton' and stage='not_contacted';
select name, stage, ball_with, next_step_due from fs_partners where lower(name)='ableton';
commit;
