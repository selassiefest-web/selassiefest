-- Reply to Dr. Dame Celia Colon (Giving Others Dreams) sent from Stephen's Outlook (stephen@selassiefest.com) Fri Nov 27, 2026 9:44 pm CT. Safe to re-run (tag guard).
begin;
update fs_partners set
  ball_with = 'them',
  last_contact_at = '2026-11-28 03:44:00+00',
  next_step = 'Reply SENT Nov 27, 2026 9:44 pm CT: proposed a 15-minute video call Tue Dec 1, 2026 at 12:30 pm Central (alternates Thu Dec 3 at 10:30 am, Tue Dec 8 at 11:30 am), program page link, and the plain note that dates stay proposed until the Park District finishes its review. WAIT for her to pick a time, then send the video link the same day. If silent Mon Nov 30, 2026 by noon, one short nudge (draft only; Stephen says send). Owner: Stephen.',
  notes = coalesce(notes,'') || E'\n[src:god-reply-sent-2026-11-27] Sent Fri Nov 27, 2026 9:44 pm CT from Stephen''s Outlook (stephen@selassiefest.com; seen in Sent Items), threaded to her reply. Supersedes "REPLY OWED" in the [src:god-yes-2026-11-27] next step.'
where id = '2c3d4e5f-6071-4b82-9ca3-b4d5e6f7a812'
  and coalesce(notes,'') not like '%[src:god-reply-sent-2026-11-27]%';

insert into fs_partner_activity (partner_id, kind, summary, by_email, by_name, created_at)
select '2c3d4e5f-6071-4b82-9ca3-b4d5e6f7a812','email',
 'Fri Nov 27, 2026 (9:44 pm CT): Stephen replied to Dr. Dame Celia Colón (celiac@givingothersdreams.info) from stephen@selassiefest.com, subject "Re: Rainbow DJ Lab - yes, very interested": proposed a 15-minute video call Tue Dec 1 at 12:30 pm Central (alternates Dec 3 10:30 am, Dec 8 11:30 am); linked https://selassiefest.com/full-spectrum/dj-lab-2027.html; said dates stay proposed until the Park District review is complete and he will tell her the day that changes; offered to help describe the class to parents. [src:god-reply-sent-2026-11-27]',
 'stephen@selassiefest.com','Stephen Henry','2026-11-28 03:44:00+00'
where not exists (select 1 from fs_partner_activity where summary like '%[src:god-reply-sent-2026-11-27]%');
commit;
select ball_with, last_contact_at, (select count(*) from fs_partner_activity where summary like '%[src:god-reply-sent-2026-11-27]%') act_expect_1 from fs_partners where id='2c3d4e5f-6071-4b82-9ca3-b4d5e6f7a812';
