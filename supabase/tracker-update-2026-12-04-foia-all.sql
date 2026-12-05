-- FOIA steward review Dec 4, 2026. NOT APPLIED. Idempotent via marker [src:foia-steward-dec4].
begin;

insert into fs_partner_activity (partner_id, kind, summary, by_email, by_name, created_at)
select '91fad49d-bff1-4b1f-a611-e6de12145eb5', 'note',
 'Fri Dec 4, 2026 steward review (no new CPD mail on file since Nov 30): written agreements to the Mon Dec 7 COB extension (FOIA 6925, CPD Message-ID DS3PR09MB131250F46F566EEC7A3D304FF894E2@DS3PR09MB13125.namprd09.prod.outlook.com) and to the Dec 1 COB extension (FOIA 6838, Message-ID DS3PR09MB131250DAD44A0F432BC07794B89452@DS3PR09MB13125.namprd09.prod.outlook.com) are still NOT on record; both must go from rastafari501c3@gmail.com only. FOIA 6903 agreement to Dec 7 was sent Nov 30 7:03 pm CT from stephen@selassiefest.com. Dec 2, 10 am CPD HQ review outcome (photos allowed, fee, completeness) still UNRECORDED; Albert Harris to report. [src:foia-steward-dec4]',
 'stephen@selassiefest.com','Stephen Henry','2026-12-04 23:00:00+00'
where not exists (select 1 from fs_partner_activity where summary like '%[src:foia-steward-dec4]%' and partner_id='91fad49d-bff1-4b1f-a611-e6de12145eb5');

update fs_partners set
 next_step = 'TODAY Fri Dec 4: Stephen sends FOIA 6925 and 6838 written agreements from rastafari501c3@gmail.com (drafts in C:\Users\mkepr\Documents\GitHub\selassiefest\Claude outputs\foia\overdue-agreements-2026-12-03.md, greeting changed to Greetings; check Gmail Sent first). Albert Harris reports the Dec 2 CPD HQ review (photos, fee, complete?). All agency dates Mon Dec 7 COB (6838 was Dec 1, already passed); if nothing by Dec 7, ask firm date Dec 8 in writing.',
 next_step_due = '2026-12-04'
where id='91fad49d-bff1-4b1f-a611-e6de12145eb5' and next_step not like 'TODAY Fri Dec 4%';

update fs_partners set
 next_step = 'FOIA 6929 (owner Steven Peters): TODAY Fri Dec 4 Steven sends the written agreement to Mon Dec 7 COB ONLY from jamaicanstevie87@gmail.com, in the Nov 30 Part 1 thread (CPD Message-ID DS3PR09MB131255EF70C07B3808B547610894E2@DS3PR09MB13125.namprd09.prod.outlook.com); check Sent first. Steven reviews the 4 Part 1 PDFs against items 1-4. If incomplete Dec 7, ask firm date Dec 8.',
 next_step_due = '2026-12-04'
where id='a0eaeac2-9987-41b3-8206-e465a11a9463' and next_step not like 'FOIA 6929 (owner Steven Peters): TODAY%';

commit;

select name, next_step_due, left(next_step,80) from fs_partners where id in ('91fad49d-bff1-4b1f-a611-e6de12145eb5','a0eaeac2-9987-41b3-8206-e465a11a9463');
select count(*) from fs_partner_activity where summary like '%[src:foia-steward-dec4]%';
