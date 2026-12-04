-- PROPOSED, NOT APPLIED. CPD Partnership #8134 approval email, Thu Dec 3, 2026 19:42:32 UTC (1:42 pm CT).
-- Facts from the email only. Re-runnable: guarded by the [src:...] marker and expected current values.
-- Grant rows (b98de382 ARCS, 38b44632 Night Out) are in cpd-approval-grants-A.sql (grants steward); not touched here.
begin;

-- 1. Activity: one entry for the source event, on the Rainbow Beach Park row that already holds the Marie Huels ARCS entries.
insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select '381db08e-a28a-4466-b74b-261cd248a4a1','email',
 $q$Thu Dec 3, 2026 (1:42 pm CT; 19:42:32 UTC): Marie Huels (CPD New Business Development; office 312-742-5694, cell 312-914-2526), cc Ivry Ector, forwarded the Partnerships App notice to selassiefest@gmail.com, subject "FW: Partnership - Customer Review - Ras Tafari Inc. - 2026-11-24T16:26:49Z". APPROVED: Partnership #8134, Ras Tafari Inc., Rainbow Beach Park, Jan 1 to Dec 31, 2027, fees waived, approved amount $0 plus $10,296 in-kind contribution; 468 free programming hours (9 hours/week for 1 year); times "worked out with the Park Supervisor". Marie is drafting the agreement and will send it for signature (no date given). This is the written CPD approval; the agreement is NOT yet received or signed. Message-ID <PH7PR09MB123763CB64C213D9E14F4E778E84B2@PH7PR09MB12376.namprd09.prod.outlook.com>. [src:msgid-PH7PR09MB123763CB64C213D9E14F4E778E84B2]$q$,
 'committed','Partnerships.App@ChicagoParkDistrict.com','Marie Huels (Chicago Park District)','2026-12-03 19:42:32+00'
where not exists (select 1 from fs_partner_activity where summary like '%[src:msgid-PH7PR09MB123763CB64C213D9E14F4E778E84B2]%');

-- 2. Partner row. Expected current values: stage in_conversation, ball_with cpd_hold, commitment empty.
update fs_partners set
  stage = 'committed',
  commitment = $q$CPD Partnership #8134 APPROVED Dec 3, 2026 (email from Marie Huels): Rainbow Beach Park, Jan 1 to Dec 31, 2027; fees waived; approved amount $0 and a $10,296 in-kind contribution (direction and valuation unconfirmed); Ras Tafari Inc. provides 468 free programming hours (9 hours/week for 1 year) at times worked out with the Park Supervisor. Approval only: the agreement is still being drafted by CPD and is not signed.$q$,
  next_step = $q$Partnership #8134 approved Dec 3 (whether this releases the CPD hold is Stephen's call; ball_with stays cpd_hold until he confirms). WAIT for Marie Huels to send the agreement for signature (no date stated); it comes to selassiefest@gmail.com. When it arrives, Stephen reads it against the approval (dates, 468 hours, in-kind figure, Park Supervisor times) and signs; nothing else is owed to CPD yet. Internal check Thu Dec 10, 2026 (our date, not CPD's): if no agreement, one short reply on the Dec 3 thread. AFTER Stephen confirms the GO: ask Ivry Ector for the weekly 9-hour schedule and re-open the lawn plan / $250 Roots and Shoots art choice (she said her input starts once approval is complete). Owner: Stephen.$q$,
  next_step_due = '2026-12-10',
  last_contact_at = '2026-12-03 19:42:32+00',
  updated_at = now(),
  contacts = contacts || '[{"name":"Marie Huels","email":"Partnerships.App@ChicagoParkDistrict.com","phone":"312-742-5694","role":"VERIFIED: Development Manager, Chicago Park District New Business Development (her Dec 3, 2026 signature); cell 312-914-2526; 4830 S. Western Ave., Chicago 60609"}]'::jsonb,
  notes = coalesce(notes,'') || E'\n2026-12-03 [src:msgid-PH7PR09MB123763CB64C213D9E14F4E778E84B2] CPD approved Partnership #8134 (see commitment). CPD hold status unchanged pending Stephen confirmation. Approval, not delivery: agreement unsigned. Approver of record: Partnerships App notice forwarded by Marie Huels; Ivry Ector (Rainbow Beach Park Supervisor) cc. Times were worked out with the Park Supervisor per CPD; our tracker has no logged agreed schedule (Ivry said Nov 19 her input begins after approval).'
where id = '381db08e-a28a-4466-b74b-261cd248a4a1'
  and stage = 'in_conversation' and ball_with = 'cpd_hold'
  and commitment is null
  and coalesce(notes,'') not like '%[src:msgid-PH7PR09MB123763CB64C213D9E14F4E778E84B2]%';

-- 3. Gate row: note only (no stage change). The email does not mention the Aug 29, 2027 event or the memorial.
update fs_partners set
  notes = coalesce(notes,'') || E'\n2026-12-03 [src:msgid-PH7PR09MB123763CB64C213D9E14F4E778E84B2-gate] CPD approved Partnership #8134 (Rainbow Beach Park 2027 programming, fees waived, $10,296 in-kind; see row 381db08e). The approval text does NOT mention the Aug 29, 2027 Rainbow Legacy event or memorial access; this row stays not_contacted until that request is made and answered.'
where id = 'fc21556e-c021-4b8f-821e-53302166ff9f'
  and coalesce(notes,'') not like '%[src:msgid-PH7PR09MB123763CB64C213D9E14F4E778E84B2-gate]%';

commit;

select id, stage, ball_with, commitment_value, last_contact_at, next_step_due, left(commitment,60) c,
       jsonb_array_length(contacts) n_contacts,
       (notes like '%[src:msgid-PH7PR09MB123763CB64C213D9E14F4E778E84B2]%') logged,
       (select count(*) from fs_partner_activity a where a.partner_id=p.id and a.summary like '%[src:msgid-PH7PR09MB123763CB64C213D9E14F4E778E84B2]%') activity_rows
from fs_partners p where id in ('381db08e-a28a-4466-b74b-261cd248a4a1','fc21556e-c021-4b8f-821e-53302166ff9f');

-- Trigger fs_partners_ball_auto resets ball_with on stage change; restore the hold in a separate statement
-- (Stephen has not yet confirmed #8134 is the CPD GO). Release later via cpd-hold-release.
update fs_partners set ball_with='cpd_hold' where id='381db08e-a28a-4466-b74b-261cd248a4a1' and stage='committed' and ball_with='us';
select id, stage, ball_with from fs_partners where id='381db08e-a28a-4466-b74b-261cd248a4a1';
