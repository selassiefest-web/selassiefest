begin;

insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select p.id, 'email',
 'Nov 30, 2026 (4:29 pm CST): CPD (Kevin Murphy, Senior Counsel, DIR 312-742-4604) still working on FOIA 6903 and asks WRITTEN agreement to extend at least five business days to Mon Dec 7, 2026 COB (cites "104/3(f)" and 140/3(e); boxes checked: examination for exemptions, undue burden); may seek more time. No records, fee or denial; only a signature image. Looks forward to the Dec 2 in-person inspection. To stephen@selassiefest.com and FOIA@, so reply from stephen@selassiefest.com. Replies to Stephen''s Nov 23 message. Message-ID <DS3PR09MB1312549FD1DE3FBE4C4CC02C0894E2@DS3PR09MB13125.namprd09.prod.outlook.com>. (ref FOIA6903 evt 2026-11-30 16:29)',
 p.stage, 'FOIA@ChicagoParkDistrict.com', 'Kevin Murphy', '2026-11-30 16:29:11-06'::timestamptz
from fs_partners p
where p.id = '91fad49d-bff1-4b1f-a611-e6de12145eb5'
  and not exists (select 1 from fs_partner_activity a where a.partner_id = p.id
                  and a.summary like '%DS3PR09MB1312549FD1DE3FBE4C4CC02C0894E2%');

update fs_partners
set ball_with = 'us',
    next_step = 'Owner Stephen Henry. (1) FOIA 6838: from rastafari501c3@gmail.com, send written agreement to Dec 1 COB tonight Nov 30 (check Sent first; not on record), reply to Message-ID DS3PR09MB131250DAD44A0F432BC07794B89452@DS3PR09MB13125.namprd09.prod.outlook.com; if no records or firm date by Dec 1 COB, follow up Dec 2. (2) FOIA 6903: from stephen@selassiefest.com, answer CPD''s Nov 30 request to extend to Mon Dec 7 COB by Tue Dec 1 (needs Stephen''s yes; Nov 30 agreement also not on record), reply to Message-ID DS3PR09MB1312549FD1DE3FBE4C4CC02C0894E2@DS3PR09MB13125.namprd09.prod.outlook.com, and ask for the photo answer. (3) Wed Dec 2, 10:00 am review at CPD HQ, 4830 S. Western Ave.; Albert Harris attends; at security say he is meeting FOIA officer Karen Choudhury, and ask CPD to note his name. (4) FOIA 6925: due Nov 30 COB; no CPD message seen in BOB (rastafari501c3 inbox not checked); if nothing, follow up Dec 1 from rastafari501c3@gmail.com.',
    next_step_due = '2026-12-01',
    contacts = case when contacts @> '[{"name":"Kevin Murphy"}]'::jsonb then contacts
      else contacts || '[{"name":"Kevin Murphy","role":"Senior Counsel, Chicago Park District (FOIA)","email":"FOIA@ChicagoParkDistrict.com","phone":"312-742-4604"}]'::jsonb end,
    notes = coalesce(notes,'') || E'\n2026-11-30: FOIA 6903 extension request (Kevin Murphy, 4:29 pm CST, Message-ID DS3PR09MB1312549FD1DE3FBE4C4CC02C0894E2@DS3PR09MB13125.namprd09.prod.outlook.com): written agreement asked to extend to Mon Dec 7 COB; no records attached. Nov 23 Part 4 attachments reviewed (page 1 only): Foster, Eckhart, Gage and Garfield Park PAC bylaws. Written agreements for 6838 (Dec 1) and 6903 (Nov 30) are not on record as of Nov 30 (Sent folders not checked). Photo-permission answer not seen. [src:foia6903-nov30-ext]' || E'
Previous next_step (superseded Nov 30): ' || coalesce(next_step,''),
    last_contact_at = greatest(last_contact_at, '2026-11-30 16:29:11-06'::timestamptz),
    updated_at = now()
where id = '91fad49d-bff1-4b1f-a611-e6de12145eb5'
  and next_step_due = '2026-11-24' and ball_with = 'us'
  and coalesce(notes,'') not like '%[src:foia6903-nov30-ext]%';

update fs_partners
set ball_with = 'us',
    next_step = 'FOIA 6929 (owner Steven Peters): due Mon Nov 30 COB. No CPD message seen in BOB (Steven''s inbox not checked). Steven checks jamaicanstevie87@gmail.com; if no records, he asks CPD in writing for a firm production date by Tue Dec 1, from that address only. Stephen reminds him.',
    next_step_due = '2026-12-01',
    notes = coalesce(notes,'') || E'\n2026-11-30: agency due date reached; no CPD production or new extension seen in BOB at about 5:25 pm CST; jamaicanstevie87@gmail.com not checked. [src:foia6929-nov30-check]' || E'
Previous next_step (superseded Nov 30): ' || coalesce(next_step,''),
    updated_at = now()
where id = 'a0eaeac2-9987-41b3-8206-e465a11a9463'
  and next_step_due = '2026-11-30'
  and coalesce(notes,'') not like '%[src:foia6929-nov30-check]%';

update rti_calendar_events set active = false
where active and key in ('foia-6929-peters-2026-11-19','foia-692-cpd-reply-2026-11-20',
                         'foia-6838-reply-2026-11-24','foia-6903-agree-2026-11-24');

update rti_calendar_events set notes = concat(notes, ' [2026-11-30: also confirm the written agreement to Dec 1 was sent from rastafari501c3@gmail.com (not on record Nov 30); if not, send it before COB.]')
where key = 'foia-6838-due-2026-12-01' and strpos(coalesce(notes,''), 'also confirm the written agreement to Dec 1') = 0;

commit;

select p.name, p.ball_with, p.next_step_due, p.last_contact_at,
 (p.notes like '%[src:foia6903-nov30-ext]%' or p.notes like '%[src:foia6929-nov30-check]%') as noted,
 (select count(*) from fs_partner_activity a where a.partner_id = p.id and a.summary like '%DS3PR09MB1312549FD1DE3FBE4C4CC02C0894E2%') as nov30_events,
 (select count(*) from rti_calendar_events e where e.active and e.key in ('foia-6929-peters-2026-11-19','foia-692-cpd-reply-2026-11-20','foia-6838-reply-2026-11-24','foia-6903-agree-2026-11-24')) as stale_events_active
from fs_partners p where p.id in ('91fad49d-bff1-4b1f-a611-e6de12145eb5','a0eaeac2-9987-41b3-8206-e465a11a9463');
