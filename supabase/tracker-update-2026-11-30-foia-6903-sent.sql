-- tracker-update-2026-11-30-foia-6903-sent.sql  (NOT APPLIED; for review)
-- Source: Outlook Sent Items, verified by the main session (no .eml in BOB; Message-ID not captured).
-- Mon Nov 30, 2026 7:03 pm CST, from stephen@selassiefest.com to FOIA@ChicagoParkDistrict.com, FOIA 6903 Part 4 thread.
-- Row 91fad49d only. 6838 and 6925 items stay open (nothing in the tracker shows otherwise). Safe to re-run.
begin;

insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select p.id, 'email',
 'Nov 30, 2026 (7:03 pm CST): Stephen SENT a reply (FOIA 6903 – Part 4) from stephen@selassiefest.com to FOIA@ChicagoParkDistrict.com: agreed in writing to the extension to Mon Dec 7, 2026 COB (CPD''s Nov 30 request) and to the earlier extension to Nov 30 (CPD''s Nov 23 request); asked for records on a rolling basis; said Albert Harris will conduct the Dec 2, 10:00 am review and will tell the front desk he is meeting FOIA officer Karen Choudhury; asked again whether photographs may be taken with a phone, else the fee waiver under 5 ILCS 140/6(c) for copies beyond the first 50 pages. Verified in Outlook Sent Items; Message-ID not captured. (ref FOIA6903 evt 2026-11-30 19:03 sent)',
 p.stage, 'stephen@selassiefest.com', 'Stephen Henry', '2026-11-30 19:03:00-06'::timestamptz
from fs_partners p
where p.id = '91fad49d-bff1-4b1f-a611-e6de12145eb5'
  and not exists (select 1 from fs_partner_activity a where a.partner_id = p.id
                  and a.summary like '%(ref FOIA6903 evt 2026-11-30 19:03 sent)%');

update fs_partners
set ball_with = 'us',
    next_step = 'Owner Stephen Henry. (1) FOIA 6838: from rastafari501c3@gmail.com, send written agreement to Dec 1 COB (check Sent first; not on record), reply to Message-ID DS3PR09MB131250DAD44A0F432BC07794B89452@DS3PR09MB13125.namprd09.prod.outlook.com; if no records or firm date by Dec 1 COB, follow up Dec 2. (2) FOIA 6903: written agreement to Dec 7 COB (and to Nov 30) SENT Nov 30, 7:03 pm CST; WAIT for CPD records, due Mon Dec 7 COB; if nothing, follow up Dec 8 from stephen@selassiefest.com. (3) Wed Dec 2, 10:00 am review at CPD HQ, 4830 S. Western Ave.; Albert Harris conducts it and tells the front desk he is meeting FOIA officer Karen Choudhury; CPD''s phone-photograph answer still awaited (asked again Nov 30). (4) FOIA 6925: due Nov 30 COB; no CPD message seen in BOB (rastafari501c3 inbox not checked); if nothing, follow up Dec 1 from rastafari501c3@gmail.com.',
    next_step_due = '2026-12-01',
    notes = coalesce(notes,'') || E'\n2026-11-30: Stephen sent the FOIA 6903 written agreement at 7:03 pm CST from stephen@selassiefest.com: extension to Mon Dec 7 COB and the earlier Nov 30 extension; rolling production requested; Albert Harris conducts the Dec 2 review; photo permission asked again, else 6(c) fee waiver beyond 50 pages. This supersedes the earlier "6903 (Nov 30) not on record" note; the 6838 (Dec 1) agreement is still not on record. [src:foia6903-nov30-sent]' || E'
Previous next_step (superseded Nov 30 evening): ' || coalesce(next_step,''),
    last_contact_at = greatest(last_contact_at, '2026-11-30 19:03:00-06'::timestamptz),
    updated_at = now()
where id = '91fad49d-bff1-4b1f-a611-e6de12145eb5'
  and coalesce(notes,'') not like '%[src:foia6903-nov30-sent]%'
  and next_step like '%(needs Stephen''s yes; Nov 30 agreement also not on record)%';

commit;

select p.ball_with, p.next_step_due, p.last_contact_at, p.next_step,
 (p.notes like '%[src:foia6903-nov30-sent]%') as noted,
 (select count(*) from fs_partner_activity a where a.partner_id = p.id and a.summary like '%(ref FOIA6903 evt 2026-11-30 19:03 sent)%') as sent_events
from fs_partners p where p.id = '91fad49d-bff1-4b1f-a611-e6de12145eb5';
