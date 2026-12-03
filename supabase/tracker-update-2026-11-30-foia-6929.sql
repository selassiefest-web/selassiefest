begin;

insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select p.id, 'email',
 'Nov 30, 2026 (4:58 pm CST, 22:58:53 UTC): CPD (Kevin Murphy, Senior Counsel, DIR 312-742-4604) sent "Part 1 Response" to FOIA 6929: 4 PDF attachments (Part 1.1 Jackson_boundary_2026; 1.2 63rdStBeach; 1.3 Beach_050321_63rd St.; 1.4 63rd Street Beach Aerial). Partial production, not complete. Same message asks WRITTEN agreement to extend at least five business days to Mon Dec 7, 2026 COB (cites "104/3(f)" and 140/3(e); boxes: records at other locations; examination for exemptions; undue burden); may seek more time. No fee, no denial stated. To jamaicanstevie87@gmail.com and FOIA@ChicagoParkDistrict.com, so reply from jamaicanstevie87@gmail.com (Steven Peters sends). Replies to Steven''s Nov 20 agreement. Message-ID <DS3PR09MB131255EF70C07B3808B547610894E2@DS3PR09MB13125.namprd09.prod.outlook.com>. (ref FOIA6929 evt 2026-11-30 16:58)',
 p.stage, 'FOIA@ChicagoParkDistrict.com', 'Kevin Murphy', '2026-11-30 16:58:53-06'::timestamptz
from fs_partners p
where p.id = 'a0eaeac2-9987-41b3-8206-e465a11a9463'
  and not exists (select 1 from fs_partner_activity a where a.partner_id = p.id
                  and a.summary like '%DS3PR09MB131255EF70C07B3808B547610894E2%');

update fs_partners
set ball_with = 'us',
    stage = 'in_conversation',
    next_step = 'FOIA 6929 (owner Steven Peters): PARTIAL production (Part 1, 4 PDFs) received Nov 30 4:58 pm CST. By Tue Dec 1 Steven sends, from jamaicanstevie87@gmail.com only, a written agreement to extend to Mon Dec 7 COB (reply to Message-ID DS3PR09MB131255EF70C07B3808B547610894E2@DS3PR09MB13125.namprd09.prod.outlook.com), asking that each remaining record be sent as ready and which of items 1-4 Part 1 answers (item 4 may be answered by a statement). Steven reviews the 4 PDFs against items 1-4. Mon Dec 7 COB agency due; if incomplete, ask firm date Dec 8.',
    next_step_due = '2026-12-01',
    notes = coalesce(notes,'') || E'\n2026-11-30 4:58 pm CST: CPD Part 1 response (4 PDF maps) plus request to extend to Mon Dec 7 COB; written agreement owed from jamaicanstevie87@gmail.com. Message-ID DS3PR09MB131255EF70C07B3808B547610894E2@DS3PR09MB13125.namprd09.prod.outlook.com. PDF contents not reviewed against items 1-4. [src:foia6929-part1]' || E'
Previous next_step (superseded Nov 30): ' || coalesce(next_step,''),
    last_contact_at = greatest(last_contact_at, '2026-11-30 16:58:53-06'::timestamptz),
    updated_at = now()
where id = 'a0eaeac2-9987-41b3-8206-e465a11a9463'
  and coalesce(notes,'') not like '%[src:foia6929-part1]%';

update rti_calendar_events set active = false
where active and key in ('foia-6929-due-nov-30','foia-6929-followup-2026-12-01');

insert into rti_calendar_events (key, title, starts_at, ends_at, notes, active)
select v.key, v.title, v.s::timestamptz, v.e::timestamptz, v.notes, true
from (values
 ('foia-6929-agree-dec-7','FOIA 6929: Steven Peters sends written agreement to extend to Dec 7 (from jamaicanstevie87@gmail.com)','2026-12-01 09:00:00-06','2026-12-01 09:15:00-06','Reply to CPD Part 1 email (Message-ID DS3PR09MB131255EF70C07B3808B547610894E2@DS3PR09MB13125.namprd09.prod.outlook.com). Only Steven sends; from jamaicanstevie87@gmail.com.'),
 ('foia-6929-due-dec-7','FOIA 6929 agency due today (COB): remaining records, else ask firm date','2026-12-07 10:00:00-06','2026-12-07 10:15:00-06','CPD extended FOIA 6929 to Dec 7 COB (pending Steven written agreement).'),
 ('foia-6929-followup-2026-12-08','FOIA 6929: Steven Peters asks CPD for firm date if nothing more arrived','2026-12-08 09:30:00-06','2026-12-08 09:45:00-06','Only Steven sends, from jamaicanstevie87@gmail.com.')
) as v(key,title,s,e,notes)
where not exists (select 1 from rti_calendar_events x where x.key = v.key);

commit;

select p.name, p.ball_with, p.next_step_due, p.last_contact_at,
 (p.notes like '%[src:foia6929-part1]%') as noted,
 (select count(*) from fs_partner_activity a where a.partner_id = p.id and a.summary like '%DS3PR09MB131255EF70C07B3808B547610894E2%') as part1_events,
 (select string_agg(key||':'||active, ', ' order by key) from rti_calendar_events where key like 'foia-6929-%' and starts_at >= '2026-11-30') as cal
from fs_partners p where p.id = 'a0eaeac2-9987-41b3-8206-e465a11a9463';
