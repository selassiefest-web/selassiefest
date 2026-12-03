-- FOIA 6925: CPD extension request to Mon Dec 7, 2026 COB (Message-ID DS3PR09MB131250F46F566EEC7A3D304FF894E2). No records. NOT APPLIED.
begin;

insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select p.id, 'email',
 'Nov 30, 2026 (4:36 pm CST, 22:36:12 UTC): CPD (Kevin Murphy, Senior Counsel, DIR 312-742-4604) sent FOIA 6925 (63rd Street Bathing Pavilion and Beach; CPD subject also cites FOIA 6835, a separate Sep 2026 request not tracked here) a SIXTH extension request. NO records produced, no denial, no fee stated. Asks WRITTEN agreement to extend at least five business days to Mon Dec 7, 2026 COB (cites 104/3(f) and 140/3(e); boxes: examination for exemptions; undue burden); may seek more time. To rastafari501c3@gmail.com and FOIA@ChicagoParkDistrict.com. Attachment: image001.png (logo only). In-Reply-To CAG0kn=Vn_ieG0MMkuqFfgwS=zRRrJx1nKhQTDjHpvqox3OAqHg@mail.gmail.com (our Nov 20 agreement). Message-ID DS3PR09MB131250F46F566EEC7A3D304FF894E2@DS3PR09MB13125.namprd09.prod.outlook.com. Owed: Stephen Henry written agreement from rastafari501c3@gmail.com by Tue Dec 1.',
 p.stage, 'FOIA@ChicagoParkDistrict.com', 'Kevin Murphy', '2026-11-30 16:36:12-06'::timestamptz
from fs_partners p
where p.id = '91fad49d-bff1-4b1f-a611-e6de12145eb5'
  and not exists (select 1 from fs_partner_activity a where a.partner_id = p.id
                  and a.summary like '%DS3PR09MB131250F46F566EEC7A3D304FF894E2%');

update fs_partners
set ball_with = 'us',
    next_step = 'Owner Stephen Henry. (1) FOIA 6925: by Tue Dec 1, from rastafari501c3@gmail.com only, send written agreement to extend to Mon Dec 7 COB (reply to Message-ID DS3PR09MB131250F46F566EEC7A3D304FF894E2@DS3PR09MB13125.namprd09.prod.outlook.com), asking records be sent as located and a no-list statement if none exists; Mon Dec 7 COB agency due; if nothing, ask firm date Dec 8. (2) FOIA 6838: from rastafari501c3@gmail.com, written agreement to Dec 1 COB still not on record (check Sent first), reply to Message-ID DS3PR09MB131250DAD44A0F432BC07794B89452@DS3PR09MB13125.namprd09.prod.outlook.com; if no records or firm date by Dec 1 COB, follow up Dec 2. (3) FOIA 6903: written agreement to Dec 7 COB SENT Nov 30; WAIT, due Mon Dec 7 COB; follow up Dec 8 from stephen@selassiefest.com. (4) Wed Dec 2, 10:00 am review at CPD HQ, 4830 S. Western Ave.; Albert Harris attends and tells the front desk he is meeting FOIA officer Karen Choudhury.',
    next_step_due = '2026-12-01',
    notes = coalesce(notes,'') || E'\n2026-11-30 4:36 pm CST: FOIA 6925 sixth extension request, to Mon Dec 7 COB, no records; our written agreement owed from rastafari501c3@gmail.com. Message-ID DS3PR09MB131250F46F566EEC7A3D304FF894E2@DS3PR09MB13125.namprd09.prod.outlook.com. Extension chain: Oct 22, Oct 29, Nov 5, Nov 13, Nov 20, Nov 30 to Dec 7. 6838 and 6903 not touched by this email. [src:foia6925-nov30-ext]' || E'\nPrevious next_step (superseded Nov 30): ' || coalesce(next_step,''),
    last_contact_at = greatest(last_contact_at, '2026-11-30 16:36:12-06'::timestamptz),
    updated_at = now()
where id = '91fad49d-bff1-4b1f-a611-e6de12145eb5'
  and coalesce(notes,'') not like '%[src:foia6925-nov30-ext]%';

update rti_calendar_events set active = false
where active and key in ('foia-6925-due-2026-11-30','foia-6925-followup-2026-12-01');

insert into rti_calendar_events (key, title, starts_at, ends_at, place, notes, active)
select v.key, v.title, v.s::timestamptz, v.e::timestamptz, v.pl, v.notes, true
from (values
 ('foia-6925-agree-dec-7','FOIA 6925: send written agreement to extend to Dec 7 (from rastafari501c3@gmail.com)','2026-12-01 09:00:00-06','2026-12-01 09:15:00-06','Gmail rastafari501c3@gmail.com','Reply to CPD Nov 30 email, Message-ID DS3PR09MB131250F46F566EEC7A3D304FF894E2@DS3PR09MB13125.namprd09.prod.outlook.com. Send only from rastafari501c3@gmail.com.'),
 ('foia-6925-due-2026-12-07','FOIA 6925 CPD due today COB: records or no-list statement expected','2026-12-07 09:00:00-06','2026-12-07 09:15:00-06','rastafari501c3@gmail.com inbox','Agency due after Dec 7 extension (pending our written agreement). If nothing by COB, follow up Dec 8.'),
 ('foia-6925-followup-2026-12-08','FOIA 6925: follow up with CPD for a firm date if no response','2026-12-08 09:00:00-06','2026-12-08 09:15:00-06','rastafari501c3@gmail.com','Reply on the Nov 30 thread; ask for firm production date or written determination.')
) as v(key,title,s,e,pl,notes)
where not exists (select 1 from rti_calendar_events x where x.key = v.key);

commit;

select p.name, p.ball_with, p.next_step_due, p.last_contact_at,
 (p.notes like '%[src:foia6925-nov30-ext]%') as noted,
 (select count(*) from fs_partner_activity a where a.partner_id = p.id and a.summary like '%DS3PR09MB131250F46F566EEC7A3D304FF894E2%') as events,
 (select string_agg(key||':'||active, ', ' order by key) from rti_calendar_events where key like 'foia-6925-%') as cal
from fs_partners p where p.id = '91fad49d-bff1-4b1f-a611-e6de12145eb5';
