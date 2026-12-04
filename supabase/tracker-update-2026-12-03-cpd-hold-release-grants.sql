-- CPD hold release for grant rows. Stephen confirmed GO Dec 3, 2026 (was: APPLY ONLY AFTER Stephen confirms the Dec 3 approval of Partnership #8134 is the CPD "GO for Full Spectrum" (CPD-HOLD-RULES.md)). Re-runnable.
begin;

update fs_grant_deadlines set
  next_step = $q$CPD hold released Dec 3, 2026 (Partnership #8134 approved). Email info@fotp.org (verified https://www.fotp.org/contact) asking whether any small-grant round for children's programs in parks exists (draft: Claude outputs\friends-of-the-parks\fotp-inquiry-draft-HOLD.md; rename to ready). Send only after Stephen says send. Not a fit for an application per Nov 24 check; Stephen may drop.$q$,
  next_step_due = '2026-12-04',
  notes = coalesce(notes,'') || E'\n[2026-12-03] CPD hold released: partnership #8134 approved. [src:cpd-release-5d85459f]',
  updated_at = now()
where id = '5d85459f-4226-46a0-8af3-d07cfa3cdffc' and next_step like 'HOLD until CPD GO%';

update fs_grant_deadlines set
  next_step = $q$CPD hold released Dec 3, 2026 (Partnership #8134 approved). Email (not a call; online only) Principal Barlow at Powell Elementary (sbbarlow@cps.edu) to reopen the CLGS partner-school ask. Facts to respect: FY28 CLGS guidelines Dec 16, 2026; deadline Feb 17, 2027; schools awarded in FY26/FY27 are ineligible; CPS partnerships need approved-vendor status and RTI is not a CPS-approved vendor. Draft the email first (DRAFTS-NOT-SENT.txt holds only the old call script). Send only after Stephen says send.$q$,
  next_step_due = '2026-12-04',
  notes = coalesce(notes,'') || E'\n[2026-12-03] CPD hold released: partnership #8134 approved. [src:cpd-release-d2ecf4c4]',
  updated_at = now()
where id = 'd2ecf4c4-d513-48cd-a7ea-888edfb2cf34' and next_step like 'ON HOLD until CPD gives the GO%';

update fs_grant_deadlines set
  next_step = $q$CPD hold released Dec 3, 2026 (Partnership #8134 approved). Send the drafted follow-up (Claude outputs/overdue-2026-11-16/DRAFTS-NOT-SENT.txt) only after Stephen says send; status still Requested on raisingcanescommunity.com/events/donation-org as of Nov 16.$q$,
  next_step_due = '2026-12-04',
  notes = coalesce(notes,'') || E'\n[2026-12-03] CPD hold released: partnership #8134 approved. [src:cpd-release-53fda21e]',
  updated_at = now()
where id = '53fda21e-a4a8-4797-8b73-d5cd54534456' and next_step like 'TABLED until CPD gives the GO%';

update fs_grant_deadlines set
  next_step = replace(next_step, 're-read the Nov 26 CPD outcome', 'CPD outcome is in: Partnership #8134 approved Dec 3, 2026, LOI unchanged'),
  notes = coalesce(notes,'') || E'
[2026-12-03] CPD hold released: partnership #8134 approved. [src:cpd-release-cbc6cfeb]',
  updated_at = now()
where id = 'cbc6cfeb-6afd-40e1-9260-b2b8f1bc7459' and next_step like '%re-read the Nov 26 CPD outcome%';

update fs_grant_deadlines set
  next_step = replace(next_step, '(c) after the CPD hold lifts, ask', '(c) the CPD hold lifted Dec 3, 2026; ask'),
  notes = coalesce(notes,'') || E'
[2026-12-03] CPD hold released: partnership #8134 approved. [src:cpd-release-97a26ab7]',
  updated_at = now()
where id = '97a26ab7-1c5e-49ab-bcc4-25233f8a7b3f' and next_step like '%after the CPD hold lifts, ask%';

commit;

select id, funder, status, next_step_due, left(next_step,100) ns from fs_grant_deadlines
where id in ('5d85459f-4226-46a0-8af3-d07cfa3cdffc','d2ecf4c4-d513-48cd-a7ea-888edfb2cf34','53fda21e-a4a8-4797-8b73-d5cd54534456','cbc6cfeb-6afd-40e1-9260-b2b8f1bc7459','97a26ab7-1c5e-49ab-bcc4-25233f8a7b3f');
