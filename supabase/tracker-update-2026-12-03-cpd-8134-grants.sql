-- CPD Partnership #8134 approval (Dec 3, 2026): facts from the email only. Re-runnable (guards on notes marker / expected current values).
begin;

-- 1. ARCS / Athletic Use partnership row: submitted -> awarded (non-cash). amount_awarded = 0; in-kind lives in notes (no column).
update fs_grant_deadlines set
  status = 'awarded',
  amount_awarded = 0,
  decision_on = '2026-12-03',
  owner = coalesce(owner,'Stephen'),
  next_step = $q$Agreement: Marie Huels is drafting the partnership agreement and will send it for signature (no date given). Stephen reads and signs when it arrives; check selassiefest@gmail.com. Until signed, acceptance is not complete. On receipt, record: signature date, reporting duties, who contributes the $10,296 in-kind, and the 468-hour schedule agreed with the Rainbow Beach Park Supervisor. Contributions complete by Dec 31, 2027. Internal check Thu Dec 10, 2026 if no agreement yet: one short reply to Marie asking the expected date.$q$,
  next_step_due = '2026-12-10',
  notes = coalesce(notes,'') || E'\n' || $q$[2026-12-03] APPROVED IN WRITING: Chicago Park District Partnership #8134 (Ras Tafari Inc.), Rainbow Beach Park, 2027-01-01 to 2027-12-31. Fees waived. Approved partnership amount $0 plus $10,296 in-kind (direction and valuation unconfirmed; never an amount received). Matched to this ARCS row by sender, contact and timing; the email does not name ARCS. RTI to provide 468 free youth music and cultural program hours (9 hrs/wk x 1 yr) at times worked out with the Park Supervisor. Marie Huels: agreement to follow for signature. Cash received: $0. NOT yet signed or accepted. Not seen yet: agreement, reporting terms, direction of the $10,296 (468 x $22 = $10,296 is our arithmetic, not stated by CPD). Source: email from Partnerships.App@ChicagoParkDistrict.com (cc Ivry Ector, body by Marie Huels, to selassiefest@gmail.com), Thu Dec 3 2026 19:42 UTC = 1:42 pm CST; embedded approval letter stamped 2026-12-03T17:14:53Z; Message-ID <PH7PR09MB123763CB64C213D9E14F4E778E84B2@PH7PR09MB12376.namprd09.prod.outlook.com>. [src:msgid-PH7PR09MB123763CB64C213D9E14F4E778E84B2@PH7PR09MB12376.namprd09.prod.outlook.com]$q$,
  updated_at = now()
where id = 'b98de382-a203-4205-b9e0-af2b51c05d58'
  and status = 'submitted'
  and coalesce(notes,'') not like '%[src:msgid-PH7PR09MB123763CB64C213D9E14F4E778E84B2@PH7PR09MB12376.namprd09.prod.outlook.com]%';

-- 2. Night Out in the Parks: status/amount unchanged (still submitted, $25,000 ask, no decision). Rewrite only the stale Dec 2 next step.
update fs_grant_deadlines set
  next_step = $q$Waiting for the Night Out panel (separate from Partnership #8134). Nothing more required by CPD; 2027 call closes Tue Dec 8, 2026 11:59 pm, no late submissions. By Tue Dec 8: confirm board consent rti-board-2026-11-01 is fully signed (Stephen, Paul, Marlon, Craig) and Submittable 55665702 shows Review Stage (the Dec 2 check has no logged result). CPD notifies by early March 2027; schedule due mid-March 2027; spring 2027 orientation mandatory (date TBD).$q$,
  next_step_due = '2026-12-08',
  notes = coalesce(notes,'') || E'\n' || $q$[2026-12-03] CPD Partnership #8134 (Rainbow Beach Park 2027, fees waived, $0, $10,296 in-kind) was approved Dec 3 on the ARCS partnership row b98de382. It is NOT a Night Out decision: this $25,000 proposal is still pending, status stays submitted. [src:msgid-PH7PR09MB123763CB64C213D9E14F4E778E84B2@PH7PR09MB12376.namprd09.prod.outlook.com-noitp]$q$,
  updated_at = now()
where id = '38b44632-afbe-433e-8fea-4faf7aa379dc'
  and status = 'submitted'
  and coalesce(notes,'') not like '%[src:msgid-PH7PR09MB123763CB64C213D9E14F4E778E84B2@PH7PR09MB12376.namprd09.prod.outlook.com-noitp]%';

commit;

select id, funder, status, amount_awarded, decision_on, owner, next_step_due, left(next_step,90) ns, (notes like '%[src:msgid-PH7PR09MB123763CB64C213D9E14F4E778E84B2@PH7PR09MB12376.namprd09.prod.outlook.com%') logged
from fs_grant_deadlines where id in ('b98de382-a203-4205-b9e0-af2b51c05d58','38b44632-afbe-433e-8fea-4faf7aa379dc');
