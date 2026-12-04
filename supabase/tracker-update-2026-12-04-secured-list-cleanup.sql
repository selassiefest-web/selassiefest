-- Dec 4, 2026: secured-list cleanup proposed by grants-awards-steward. NOT YET APPLIED; awaiting reviewer pass.
-- Re-runnable: every update is guarded by an old value or a [src:...] marker.
begin;

-- 1. Portillo's: approved Nov 24 (ref PG-40918). Earned proceeds only, $0 received.
update fs_grant_deadlines set status='awarded', decision_on='2026-11-24',
  next_step='Fundraiser night Tue Jan 19, 2027, 5-8 pm, 520 W. Taylor St (ref PG-40918). Prep Jan 12; promote with the Portillo''s flyer, never on premises. After the night, record the results email (next afternoon) and watch for the check (30-45 days). Earned proceeds only; nothing received yet.',
  next_step_due='2027-01-12',
  notes=notes||E'\n[2026-12-04 secured-list cleanup] Status set from submitted to awarded because Portillo''s approved the night in writing Nov 24 (ref PG-40918). This is an approved fundraiser, NOT cash: 20% of attributed sales, $0 received. [src:secured-list-20261204-portillos]'
where id='fc1eb971-3254-4fb5-b4e5-5a9b1766fd90' and status='submitted'
  and notes not like '%secured-list-20261204-portillos%';

-- 2. Serato: stale due date; next real step is the license check at first install.
update fs_grant_deadlines set next_step_due='2027-01-12',
  next_step='Confirm License Active in Serato DJ Pro at first install (opening Jan 12, 2027); follow the Student Data Policy terms. Thank-you to Brad D already sent (Dec 3 script).',
  notes=notes||E'\n[2026-12-04 secured-list cleanup] Replaced stale Nov 30 due date. [src:secured-list-20261204-serato]'
where id='aaeff4a3-343e-4210-b538-78e14887d5fc' and next_step_due='2026-11-30'
  and notes not like '%secured-list-20261204-serato%';

-- 3. Benevity: clarify not an award.
update fs_grant_deadlines set
  notes=notes||E'\n[2026-12-04 secured-list cleanup] Status "awarded" here means REGISTRATION APPROVED only (Nov 1). It is not a gift or grant; $0 received; never list as secured funding. [src:secured-list-20261204-benevity]'
where id='82577fd2-f0f2-4187-b5b4-2b5d95e7baec' and notes not like '%secured-list-20261204-benevity%';

-- 4. Andy's: offer only, reset past-due step.
update fs_grant_deadlines set next_step_due='2026-12-08',
  next_step='Draft reply to Lindsey Auz (send only after Stephen says send): thank her, accept, and confirm the event date (her email says March 9; our record is the May 18, 2027 Spring Showcase) and pickup. Offer only until accepted and received.',
  notes=notes||E'\n[2026-12-04 secured-list cleanup] Offer only: not accepted, nothing received. Due moved from 2026-12-01 (past, no reply sent). [src:secured-list-20261204-andys]'
where id='8c21a12a-bf69-4a3d-abc4-728d916f34ee' and next_step_due='2026-12-01'
  and notes not like '%secured-list-20261204-andys%';

-- 5. CPD ARCS: wording only, no status change.
update fs_grant_deadlines set
  notes=notes||E'\n[2026-12-04 secured-list cleanup] Wording for outside use: "approved in writing Dec 3, 2026, fees waived, agreement pending signature". Cash $0. The $10,296 in-kind is CPD''s figure, direction unconfirmed; never an amount received. [src:secured-list-20261204-cpd8134]'
where id='b98de382-a203-4205-b9e0-af2b51c05d58' and notes not like '%secured-list-20261204-cpd8134%';

commit;

select funder,status,next_step_due,(notes like '%secured-list-20261204%') as marked
from fs_grant_deadlines
where id in ('fc1eb971-3254-4fb5-b4e5-5a9b1766fd90','aaeff4a3-343e-4210-b538-78e14887d5fc','82577fd2-f0f2-4187-b5b4-2b5d95e7baec','8c21a12a-bf69-4a3d-abc4-728d916f34ee','b98de382-a203-4205-b9e0-af2b51c05d58');
