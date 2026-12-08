-- Run 3 verifier V1 gaps (selassiefest@gmail.com Sent items).
begin;
insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select '947993ea-bcad-40b0-a5da-ba745c243a83'::uuid, 'email',
 'Mon Dec 7, 2026 12:55 PM CST: Albert Harris SENT from selassiefest@gmail.com to info@realmencharitiesinc.org, subject "Rainbow Beach DJ Lab": asked whether they can help find students willing to take DJ lessons at Rainbow Beach; linked the deck and the Instagram reel; signed Albert, 312 296 9816. No reply yet. Ball with them. [src:gmail-sent-2026-12-07-realmen]',
 null, 'selassiefest@gmail.com', 'autopilot', timestamptz '2026-12-07 18:55:00+00'
where not exists (select 1 from fs_partner_activity where summary like '%[src:gmail-sent-2026-12-07-realmen]%');

update fs_partners set last_contact_at = greatest(coalesce(last_contact_at, timestamptz '2026-12-07 18:55:00+00'), timestamptz '2026-12-07 18:55:00+00'),
 notes = coalesce(notes,'')||E'\n[2026-12-08] Albert emailed info@realmencharitiesinc.org Dec 7 (12:55 PM CST) asking for help finding DJ-lesson students; no reply yet.'
where id = '947993ea-bcad-40b0-a5da-ba745c243a83' and coalesce(notes,'') not like '%Albert emailed info@realmencharitiesinc.org Dec 7%';
commit;
select count(*) from fs_partner_activity where summary like '%[src:gmail-sent-2026-12-07-realmen]%';
