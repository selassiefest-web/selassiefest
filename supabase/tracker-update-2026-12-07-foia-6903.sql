-- FOIA 6903 (CPD, SSCC bylaws): Dec 7, 2026 (7:12 pm CST) CPD "Dec 2 2026 old hard copy documents - Part 1" + Dec 14 extension request.
-- Keyed on Message-ID PH8PR09MB10015C60273AFD9A34025B182D2562. Re-runnable. NOT applied.
begin;

insert into fs_partner_activity (partner_id, kind, summary, by_email, by_name, created_at)
select '91fad49d-bff1-4b1f-a611-e6de12145eb5','email',
 'Dec 7, 2026 (7:12 pm CST; 2026-12-08 01:12:39 UTC): CPD (Karen Choudhury, FOIA Counsel, FOIA@ChicagoParkDistrict.com) sent FOIA 6903 "Dec 2 2026 old hard copy documents - Part 1" to stephen@selassiefest.com. States Albert Harris completed the in-person review of the box of old hard-copy documents on Dec 2, 2026. Attached zip (2.3 MB) of 7 PDFs of council bylaws: Welles Park AC, Friends of Winnemac Park, Warren Park AC, Wicker Park AC (Booking and Partnership), Wildwood Park AC, Willye White Park AC, Wrightwood Park AC. No fee stated, no denial. Still working on "Part 2" of the old hard copies and the sets of electronic by-laws; asks WRITTEN agreement (cites 104/3(f), 140/3(e); boxes: examination for exemptions, undue burden) to extend to Mon Dec 14, 2026 COB (the Dec 7 COB date has run); may seek more time. Reply must come from stephen@selassiefest.com (the To address; thread started there). Message-ID <PH8PR09MB10015C60273AFD9A34025B182D2562@PH8PR09MB10015.namprd09.prod.outlook.com>; In-Reply-To <PH8PR09MB10015AD6AD2EE4FDD24785119D2572@PH8PR09MB10015.namprd09.prod.outlook.com>. (ref FOIA6903 evt 2026-12-07 19:12)',
 'FOIA@ChicagoParkDistrict.com','Karen Choudhury','2026-12-08 01:12:39+00'
where not exists (select 1 from fs_partner_activity where summary like '%PH8PR09MB10015C60273AFD9A34025B182D2562%');

update fs_partners set
  last_contact_at = '2026-12-08 01:12:39+00',
  ball_with = 'us',
  notes = notes || E'\n2026-12-07: FOIA 6903 Dec 2 hard-copy Part 1 (7 council bylaws PDFs) received; CPD asks written agreement to extend to Mon Dec 14 COB (Message-ID PH8PR09MB10015C60273AFD9A34025B182D2562). Reply from stephen@selassiefest.com, drafted unsent. Owner Stephen Henry; Albert Harris did the Dec 2 review (photos/fee outcome still unrecorded).',
  next_step = '6903 (NEW Dec 7): written agreement to extend to Mon Dec 14 COB, from stephen@selassiefest.com, threaded to Message-ID PH8PR09MB10015C60273AFD9A34025B182D2562; send Tue Dec 8 (owner Stephen Henry sends). Agency date Dec 14 COB; if nothing by then ask a firm date Dec 15. | PRIOR: ' || next_step,
  next_step_due = '2026-12-08'
where id = '91fad49d-bff1-4b1f-a611-e6de12145eb5'
  and notes not like '%PH8PR09MB10015C60273AFD9A34025B182D2562%';

commit;

select a.id, a.created_at, a.by_email, left(a.summary,120) s
from fs_partner_activity a where a.summary like '%PH8PR09MB10015C60273AFD9A34025B182D2562%';
select id, last_contact_at, ball_with, next_step_due, left(next_step,160) ns from fs_partners where id='91fad49d-bff1-4b1f-a611-e6de12145eb5';
