-- Autopilot Dec 8, 2026 run 2: two selassiefest@gmail.com items not yet logged. Re-runnable.
begin;
insert into fs_partner_activity (partner_id, kind, summary, by_email, by_name, created_at)
select 'f64cf078-9acd-4ab2-95a8-63a4bfc0e166','email','Gmail selassiefest@gmail.com, Mon Dec 7, 2026 6:08 PM CT, from South Shore Cultural Center Advisory Council (SSCCAC), BCC list mail to PAC members and neighbors (no Message-ID visible in Gmail UI): invitation to Happy Harmonies, The People''s Music School Greater South Side Winter Concert, Wed Dec 16, 2026, 5:30 pm (doors 5:00), South Shore Cultural Center, 7059 S. South Shore Dr. No reply needed; attendance is optional networking with the council.','stephen@selassiefest.com','Claude (autopilot)', '2026-12-07 18:08-06'
where not exists (select 1 from fs_partner_activity where partner_id='f64cf078-9acd-4ab2-95a8-63a4bfc0e166' and summary like '%Happy Harmonies%');
insert into fs_partner_activity (partner_id, kind, summary, by_email, by_name, created_at)
select 'ea5dae36-ce46-48b7-b7f2-94bc44bc0a8e','note','Gmail selassiefest@gmail.com, Mon Dec 7, 2026 9:42 AM CT: Stephen emailed himself the subject "NAACP meeting" containing only a ChatGPT share link (https://chatgpt.com/s/t_6b16d3df61a481918dc23af131d4ceea). Content not readable from the mail; kept as a reference for NAACP outreach (row on cpd_hold until the CPD GO is applied to partner sends).','stephen@selassiefest.com','Claude (autopilot)', '2026-12-07 09:42-06'
where not exists (select 1 from fs_partner_activity where partner_id='ea5dae36-ce46-48b7-b7f2-94bc44bc0a8e' and summary like '%NAACP meeting%');
update fs_partners set next_step='Wed Dec 16, 2026 5:30 pm: Happy Harmonies winter concert at South Shore Cultural Center (SSCCAC invite, Dec 7). Decide by Dec 14 whether Stephen or Albert attends to meet PAC members; no reply to the invite is required. Row stays parked for partner sends.', next_step_due=date '2026-12-14', updated_at=now() where id='f64cf078-9acd-4ab2-95a8-63a4bfc0e166';
commit;
select count(*) n from fs_partner_activity where summary like '%Happy Harmonies%' or summary like '%"NAACP meeting"%';
