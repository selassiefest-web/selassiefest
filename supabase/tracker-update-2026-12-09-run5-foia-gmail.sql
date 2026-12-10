-- tracker-update-2026-12-09-run5-foia-gmail.sql  
-- Source: Gmail messages read by the main session Dec 9, 2026 (rastafari501c3@gmail.com, jamaicanstevie87@gmail.com).
-- RFC Message-IDs were not visible; events are keyed by Gmail id (or a ref marker). Attachments were not opened.
-- Replay safe: each insert is guarded by its marker, each row update by [src:run5-foia-gmail].
begin;

insert into fs_partner_activity (partner_id, kind, summary, by_email, by_name, created_at)
select v.pid::uuid, 'email', v.summary, v.by_email, v.by_name, v.at::timestamptz
from (values
 ('91fad49d-bff1-4b1f-a611-e6de12145eb5', '(ref FOIA6838 evt 2026-12-01 21:33)',
  $s$Dec 1, 2026 (9:33 pm CST): CPD extended FOIA 6838 (Maggie Daley Park / North Grant Park / Park No. 1303) to Tue Dec 8, 2026. To rastafari501c3@gmail.com. A search of that account's Sent mail since Nov 30 (read Dec 9) shows no reply to it. Full text and Message-ID not captured. (ref FOIA6838 evt 2026-12-01 21:33)$s$,
  'FOIA@ChicagoParkDistrict.com', 'Chicago Park District FOIA', '2026-12-01 21:33:00-06'),
 ('91fad49d-bff1-4b1f-a611-e6de12145eb5', '1a2529dee239fed0',
  $s$Dec 7, 2026 (4:26 pm CST): CPD sent its official response to FOIA 6925 (63rd Street Bathing Pavilion and Beach) to rastafari501c3@gmail.com. Attachments: "FOIA Response to 6925 63rd Street Bathing Pavilion and Beach(FOIA 6835).pdf" and "R - FOIA 6925.pdf" (not opened: grant, partial grant or denial not yet known). Official response received; no extension agreement is now owed. (gmail 1a2529dee239fed0)$s$,
  'FOIA@ChicagoParkDistrict.com', 'Chicago Park District FOIA', '2026-12-07 16:26:00-06'),
 ('91fad49d-bff1-4b1f-a611-e6de12145eb5', '1a2595ac3f1c19c8',
  $s$Dec 8, 2026 (11:50 pm CST): CPD asks WRITTEN agreement to extend FOIA 6838 to Tue Dec 15, 2026 close of business under 3(f) (boxes: Section 7 review; undue burden; consultation). Subject "FW: FOIA 6838 Maggie Daley Park / North Grant Park / Park No. 1303". To rastafari501c3@gmail.com, so the reply goes only from that address. Sent late on Dec 8, the date of the prior extension. No reply yet. (gmail 1a2595ac3f1c19c8)$s$,
  'FOIA@chicagoparkdistrict.com', 'Chicago Park District FOIA', '2026-12-08 23:50:00-06'),
 ('a0eaeac2-9987-41b3-8206-e465a11a9463', '(ref FOIA6929 evt 2026-11-30 agreed)',
  $s$Nov 30, 2026 (11:06 pm per the quoted header in CPD's Dec 7 message): the requester DID agree in writing to extend FOIA 6929 to Mon Dec 7, 2026, from jamaicanstevie87@gmail.com, as shown in the same Gmail thread (read Dec 9). This corrects earlier notes that no agreement was on record. (ref FOIA6929 evt 2026-11-30 agreed)$s$,
  'jamaicanstevie87@gmail.com', 'Steven Peters', '2026-11-30 23:06:00-06'),
 ('a0eaeac2-9987-41b3-8206-e465a11a9463', '1a2522cf2e452795',
  $s$Dec 7, 2026 (2:23 pm CST): CPD asks WRITTEN agreement to extend FOIA 6929 (Jackson Park boundary, subject marked Part 1) to Mon Dec 14, 2026 close of business (boxes: records at other locations; Section 7 review; undue burden). To jamaicanstevie87@gmail.com, so the reply goes only from that address. No reply yet. (gmail 1a2522cf2e452795)$s$,
  'FOIA@ChicagoParkDistrict.com', 'Chicago Park District FOIA', '2026-12-07 14:23:00-06')
) as v(pid, marker, summary, by_email, by_name, at)
where not exists (select 1 from fs_partner_activity a
                  where a.partner_id = v.pid::uuid and position(v.marker in a.summary) > 0);

update fs_partners set
  notes = coalesce(notes,'') || E'\n2026-12-09 [src:run5-foia-gmail] CORRECTION: CPD sent its official response to FOIA 6925 on Mon Dec 7, 4:26 pm CST (gmail 1a2529dee239fed0), so the earlier line that Dec 7 passed with no records logged is superseded. No written agreement to Dec 7 was found in Sent; none is now owed. Attachments not opened. FOIA 6838: Dec 8 request to extend to Dec 15 (gmail 1a2595ac3f1c19c8), agreement owed.\nPrevious next_step (superseded Dec 9): ' || coalesce(next_step,''),
  next_step = $n$Owner Stephen Henry. Each reply goes only from the address CPD wrote to, in that thread; none through rti-outreach. Thu Dec 10: (1) FOIA 6838: send the written agreement to extend to Tue Dec 15 COB from rastafari501c3@gmail.com, replying to CPD's Dec 8 message (gmail 1a2595ac3f1c19c8). (2) FOIA 6903: send the written agreement to extend to Mon Dec 14 COB from stephen@selassiefest.com, In-Reply-To and References <PH8PR09MB10015C60273AFD9A34025B182D2562@PH8PR09MB10015.namprd09.prod.outlook.com>; not logged as sent. (3) FOIA 6925: official response received Dec 7; open both PDFs and record whether records were produced, withheld or denied; no agreement owed. (4) Ask Albert Harris what the Dec 2 review settled on phone photos and fee. Check 6903 after Dec 14 COB and 6838 after Dec 15 COB.$n$,
  next_step_due = '2026-12-10',
  ball_with = 'us',
  last_contact_at = greatest(last_contact_at, '2026-12-08 23:50:00-06'::timestamptz),
  updated_at = now()
where id = '91fad49d-bff1-4b1f-a611-e6de12145eb5'
  and coalesce(notes,'') not like '%[src:run5-foia-gmail]%';

update fs_partners set
  notes = coalesce(notes,'') || E'\n2026-12-09 [src:run5-foia-gmail] CORRECTION: the requester agreed in writing on Nov 30 to extend to Dec 7; earlier lines saying Dec 7 passed with no agreement on record are wrong. Dec 7 request to extend to Mon Dec 14 COB (gmail 1a2522cf2e452795), agreement owed.\nPrevious next_step (superseded Dec 9): ' || coalesce(next_step,''),
  next_step = $n$FOIA 6929 (owner Steven Peters; replies only from jamaicanstevie87@gmail.com). Thu Dec 10: Steven sends the written agreement to extend to Mon Dec 14 COB, replying to CPD's Dec 7 message (gmail 1a2522cf2e452795). The Nov 30 agreement to Dec 7 was sent. Part 1 (4 PDF maps, Nov 30) received; still to check against items 1-4. Check for records after Dec 14 COB; if none, ask for a firm production date.$n$,
  next_step_due = '2026-12-10',
  ball_with = 'us',
  last_contact_at = greatest(last_contact_at, '2026-12-07 14:23:00-06'::timestamptz),
  updated_at = now()
where id = 'a0eaeac2-9987-41b3-8206-e465a11a9463'
  and coalesce(notes,'') not like '%[src:run5-foia-gmail]%';

-- retire alerts for dates that have passed or been superseded
update rti_calendar_events set active = false
where active and key in ('foia-6838-due-2026-12-01','foia-6925-agree-dec-7','foia-6929-agree-dec-7',
  'foia-6925-due-2026-12-07','foia-6929-due-dec-7','foia-6925-followup-2026-12-08','foia-6929-followup-2026-12-08','foia-6903-due-2026-12-07','foia-6903-followup-2026-12-08');

commit;

select p.name, p.ball_with, p.next_step_due, p.last_contact_at, left(p.next_step,160) as next_step,
  (select count(*) from fs_partner_activity a where a.partner_id = p.id
     and a.summary ~ '(1a2595ac3f1c19c8|1a2529dee239fed0|1a2522cf2e452795|evt 2026-12-01 21:33|evt 2026-11-30 agreed)') as new_entries
from fs_partners p
where p.id in ('91fad49d-bff1-4b1f-a611-e6de12145eb5','a0eaeac2-9987-41b3-8206-e465a11a9463');
-- expected new_entries: shared CPD row 3, FOIA 6929 row 2
