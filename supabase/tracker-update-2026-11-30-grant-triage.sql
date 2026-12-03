-- Grant tracker triage, Mon Nov 30, 2026. Safe to re-run (tag + expected-value guards).
begin;

-- A. Two funder replies read in Outlook Nov 30 (not in BOB)
-- The Awesome Foundation (Chicago chapter)
update fs_grant_deadlines set
  status = 'declined',
  decision_on = '2026-11-30',
  amount_requested = coalesce(amount_requested,1000),
  amount_awarded = 0,
  next_step = 'DECLINED Nov 30, 2026: Awesome Chicago elected not to fund the proposal at this time. Nothing awarded or received. No reapply date given. No action due.',
  next_step_due = null,
  notes = concat_ws(chr(10), nullif(notes,''), '2026-11-30 8:23 am CT: Awesome Chicago <chicago@awesomefoundation.org>, subject "Your Awesome Foundation proposal" (in Junk; read in Outlook by the main session; Message-ID not captured): form letter, elected not to fund at this time; no amount, no reapply date. Receipt of the Oct 28 application: Message-ID <6ae293e274ed8_750cbc101094@07e820cc-4fa6-45c7-9b02-fb325837813f.mail>. Previous next_step: applied Oct 28, $1,000 for 7 station tables, 13 volume-limited headphones, earplugs; contact chicago@awesomefoundation.org. [src:awesome-decline-20261130-0823CT]'),
  updated_at = now()
where id = 'a6428d42-9cd8-423e-bff9-36b3e943185c' and status = 'submitted' and next_step_due is not distinct from '2026-11-25'::date
  and strpos(coalesce(notes,''), '[src:awesome-decline-20261130-0823CT]') = 0;

-- United Way of Metro Chicago
update fs_grant_deadlines set
  kind = 'expected',
  next_step = 'Kyle Landgraf replied Nov 30: next BridgeBuilders cohort application expected late summer 2027, guidelines about then. Stephen creates the e-CImpact account (joins the mailing list; also the submission portal); save the attached 2026 guidelines PDF and check eligibility. Then recheck Mon Aug 2, 2027 (our date). No Dec 9 nudge.',
  next_step_due = '2026-12-02',
  notes = concat_ws(chr(10), nullif(notes,''), '2026-11-30 9:39 am CT: Kyle Landgraf, Manager, Grant Operations, United Way of Metro Chicago, from communityimpact@liveunitedchicago.org, replied to our Nov 26 question (read in Outlook by the main session; Message-ID not captured): next cohort application expected to open late summer 2027, guidelines released about then; attached FY26-Chicago-BridgeBuilders-Fund-Guidelines_Sept2025 (3).pdf (2026 rules); recommends an e-CImpact account. No exact date. Supersedes the Dec 9 nudge. [src:uw-landgraf-reply-20261130-0939CT]', 'Previous next_step (superseded Nov 30): '||nullif(next_step,'')),
  updated_at = now()
where id = '85bff1e5-1cc5-430b-888b-e26890c808af' and status = 'to_research' and next_step_due is not distinct from '2026-12-09'::date
  and strpos(coalesce(notes,''), '[src:uw-landgraf-reply-20261130-0939CT]') = 0;

-- B. Stale statuses and past-due next steps
-- Casey's
update fs_grant_deadlines set
  status = 'skip',
  next_step = 'Skipped: the Nov 13, 2026 close passed with no application; a school must apply, not Ras Tafari.',
  next_step_due = null,
  notes = concat_ws(chr(10), nullif(notes,''), '2026-11-30 triage: deadline 2026-11-13 passed; no submission evidenced. Previous next_step: probably skip, confirm a partner school before Nov 13. [src:triage-20261130-caseys]'),
  updated_at = now()
where id = 'e3f1f98a-dabd-4ecc-9c20-9611c2956b56' and status = 'to_research' and next_step_due is not distinct from null
  and strpos(coalesce(notes,''), '[src:triage-20261130-caseys]') = 0;

-- Sparkplug Foundation
update fs_grant_deadlines set
  next_step_due = null,
  notes = concat_ws(chr(10), nullif(notes,''), '2026-11-30 triage: cleared next_step_due 2026-11-01 on a skipped row. [src:triage-20261130-sparkplug]'),
  updated_at = now()
where id = 'bfa00fff-f552-4a43-a5d8-bb08b637a23d' and status = 'skip' and next_step_due is not distinct from '2026-11-01'::date
  and strpos(coalesce(notes,''), '[src:triage-20261130-sparkplug]') = 0;

-- Illinois Arts Council
update fs_grant_deadlines set
  next_step_due = null,
  notes = concat_ws(chr(10), nullif(notes,''), '2026-11-30 triage: cleared next_step_due 2026-11-09; row is not_eligible with no IAC action. [src:triage-20261130-iac-rap]'),
  updated_at = now()
where id = '56222681-2b8d-467f-9262-b827684dc3b0' and status = 'not_eligible' and next_step_due is not distinct from '2026-11-09'::date
  and strpos(coalesce(notes,''), '[src:triage-20261130-iac-rap]') = 0;

-- Chicago Park District
update fs_grant_deadlines set
  next_step_due = '2026-12-02',
  notes = concat_ws(chr(10), nullif(notes,''), '2026-11-30 triage: due moved 2026-11-26 to 2026-12-02 (existing Dec 2 reply check); waiting on CPD since the Nov 27 reply from Marie Huels. [src:triage-20261130-arcs]'),
  updated_at = now()
where id = 'b98de382-a203-4205-b9e0-af2b51c05d58' and status = 'submitted' and next_step_due is not distinct from '2026-11-26'::date
  and strpos(coalesce(notes,''), '[src:triage-20261130-arcs]') = 0;

-- Illinois Humanities
update fs_grant_deadlines set
  next_step = 'No reply to the Oct 31 pre-LOI question found in BOB (Nov 21 follow-up not evidenced). Check Inbox and Junk; if silent, draft one email to communitygrants@ilhumanities.org (send only after Stephen says send). LOI expected mid-Jan to mid-Feb 2027, dates not posted; no application has been filed.',
  next_step_due = '2026-12-02',
  notes = concat_ws(chr(10), nullif(notes,''), '2026-11-30 triage: due moved 2026-11-21 to 2026-12-02 (internal). [src:triage-20261130-ilhum]', 'Previous next_step (superseded Nov 30): '||nullif(next_step,'')),
  updated_at = now()
where id = '90726f1a-d282-4981-b441-1ea2cef8f593' and status = 'submitted' and next_step_due is not distinct from '2026-11-21'::date
  and strpos(coalesce(notes,''), '[src:triage-20261130-ilhum]') = 0;

-- Hercules
update fs_grant_deadlines set
  next_step = 'Hercules said Nov 2: no reply within 3 weeks (about Nov 23) means they will not follow up. None found in BOB. One dashboard check of RQT-730795-2026; Stephen decides whether to close the row. No written decline.',
  next_step_due = '2026-12-07',
  notes = concat_ws(chr(10), nullif(notes,''), '2026-11-30 triage: Nov 2 auto-reply (Message-ID <246E5432B92B43559C7BED34B8E818401DD6AE9EF6C4@SUPPORT.HERCULES.COM>) was on the partner record but not here. Due moved 2026-11-24 to 2026-12-07 (internal). Status unchanged. [src:triage-20261130-hercules]', 'Previous next_step (superseded Nov 30): '||nullif(next_step,'')),
  updated_at = now()
where id = '3085968b-3fbd-40d5-956d-ee89dce2af78' and status = 'submitted' and next_step_due is not distinct from '2026-11-24'::date
  and strpos(coalesce(notes,''), '[src:triage-20261130-hercules]') = 0;

-- Odyssey
update fs_grant_deadlines set
  next_step = 'Ask Brad D for the right Odyssey contact in the Serato thank-you (ticket 1231468; draft first, send only after Stephen says send), then send the booth request to that contact. Online only. Fallback if no name by Dec 8: Instagram DM to @odysseygear.',
  next_step_due = '2026-12-01',
  notes = concat_ws(chr(10), nullif(notes,''), '2026-11-30 triage: due moved 2026-11-25 to 2026-12-01; no send of the thank-you found. [src:triage-20261130-odyssey]', 'Previous next_step (superseded Nov 30): '||nullif(next_step,'')),
  updated_at = now()
where id = '95fcca73-11d4-4d8d-afdd-0420c2382c7a' and status = 'drafting' and next_step_due is not distinct from '2026-11-25'::date
  and strpos(coalesce(notes,''), '[src:triage-20261130-odyssey]') = 0;

-- Andy's Frozen Custard
update fs_grant_deadlines set
  next_step_due = '2026-12-01',
  notes = concat_ws(chr(10), nullif(notes,''), '2026-11-30 triage: due moved 2026-11-27 to 2026-12-01; no reply to Lindsey Auz found. Date conflict (March 9 vs May 18, 2027) still open. [src:triage-20261130-andys]'),
  updated_at = now()
where id = '8c21a12a-bf69-4a3d-abc4-728d916f34ee' and status = 'awarded' and next_step_due is not distinct from '2026-11-27'::date
  and strpos(coalesce(notes,''), '[src:triage-20261130-andys]') = 0;

-- Oriental Trading
update fs_grant_deadlines set
  next_step_due = '2026-12-01',
  owner = coalesce(nullif(owner,''),'Stephen'),
  notes = concat_ws(chr(10), nullif(notes,''), '2026-11-30 triage: due moved 2026-11-27 to 2026-12-01; no reapplication or receipt found. [src:triage-20261130-oriental]'),
  updated_at = now()
where id = '063cf5e5-a908-48cb-bbec-0e7aab5b1f58' and status = 'drafting' and next_step_due is not distinct from '2026-11-27'::date
  and strpos(coalesce(notes,''), '[src:triage-20261130-oriental]') = 0;

-- Benevity Causes Portal
update fs_grant_deadlines set
  next_step = 'Registration is active. Open, Stephen: change the 2-factor SMS phone if not already done (old number is off; no evidence either way); (1) Declaration at https://app.causes.benevity.org/attestations/840-423036705; (2) Donation Method (EFT), blocked until Chase gives an account verification letter (the Nov 5 meeting did not happen); (3) then Account Completion and logo.',
  next_step_due = '2026-12-07',
  notes = concat_ws(chr(10), nullif(notes,''), '2026-11-30 triage: stale Nov 5 meeting wording replaced; due moved 2026-11-23 to 2026-12-07 (internal). [src:triage-20261130-benevity]', 'Previous next_step (superseded Nov 30): '||nullif(next_step,'')),
  updated_at = now()
where id = '82577fd2-f0f2-4187-b5b4-2b5d95e7baec' and status = 'awarded' and next_step_due is not distinct from '2026-11-23'::date
  and strpos(coalesce(notes,''), '[src:triage-20261130-benevity]') = 0;

-- Barry Callebaut
update fs_grant_deadlines set
  next_step_due = '2026-12-07',
  notes = concat_ws(chr(10), nullif(notes,''), '2026-11-30 triage: due moved 2026-11-23 to 2026-12-07; the decision by Stephen on the head-office form is still open. [src:triage-20261130-barry]'),
  updated_at = now()
where id = 'e562dd73-084f-45fa-be5f-5c8e8bca8910' and status = 'to_research' and next_step_due is not distinct from '2026-11-23'::date
  and strpos(coalesce(notes,''), '[src:triage-20261130-barry]') = 0;

-- C. decision_on held an expected date, not a decision (same fix as Wisdom, Nov 26)
update fs_grant_deadlines g set
  decision_on = null,
  notes = concat_ws(chr(10), nullif(g.notes,''), '2026-11-30: decision_on '||v.d||' cleared: no decision yet; '||v.why||'. '||v.tag),
  updated_at = now()
from (values
  ('b75a3cdc-bd1c-49c0-840f-c1eb561f2d2c'::uuid, '2026-12-07'::date, 'invitations expected by 2026-12-07', '[src:triage-20261130-decisionon-angell]'),
  ('38b44632-afbe-433e-8fea-4faf7aa379dc'::uuid, '2027-03-01'::date, 'acceptances expected by early March 2027', '[src:triage-20261130-decisionon-noitp]'),
  ('6568f74b-8a4b-40f8-857f-87792a476991'::uuid, '2027-01-29'::date, 'status update expected about 2027-01-29', '[src:triage-20261130-decisionon-levitate]'),
  ('6766027b-2bf6-4aa7-a9d2-974879c8ec93'::uuid, '2027-02-01'::date, 'recipients announced 2027-02-01', '[src:triage-20261130-decisionon-levitt]')
) v(id, d, why, tag)
where g.id = v.id and g.status = 'submitted' and g.decision_on = v.d
  and strpos(coalesce(g.notes,''), v.tag) = 0;

-- D. submitted_on backfill (date of our first inquiry or form)
update fs_grant_deadlines g set
  submitted_on = v.d,
  notes = concat_ws(chr(10), nullif(g.notes,''), '2026-11-30: submitted_on set to '||v.d||', from '||v.src||'. [src:triage-20261130-subdate]'),
  updated_at = now()
from (values
  ('b45586d5-095c-4c58-8f8c-334a08e7c2e6'::uuid, '2026-11-01'::date, 'sent-mail Message-ID <010001a196678379-a8a81921-947b-43b4-9127-8399329a72f8-000000@email.amazonses.com>'),
  ('0665f49d-8f64-400f-bdc8-c338c6ea4dc1'::uuid, '2026-11-01'::date, 'sent-mail Message-ID <010001a19667ac8f-7f0de3d2-f2fa-4739-8b6e-a23a6c01772e-000000@email.amazonses.com>'),
  ('43b90602-c7f6-4d64-a3b1-49659ab13c10'::uuid, '2026-11-01'::date, 'sent-mail Message-ID <010001a19667c119-a71eff93-f68f-450f-b84a-7991a58ac8d2-000000@email.amazonses.com>'),
  ('6b719593-c8fb-445d-9f88-f4cb80e52cea'::uuid, '2026-11-01'::date, 'sent-mail Message-ID <010001a196679843-b9f989d6-8b6f-4adb-b209-63789e34b128-000000@email.amazonses.com>'),
  ('7eae75b5-3648-4acb-87bd-8dbff0e10f69'::uuid, '2026-11-01'::date, 'sent-mail Message-ID <010001a1966545ff-9aae0bbb-70e2-4a5e-b4ea-28ae66d4af5a-000000@email.amazonses.com>'),
  ('c9a46f60-c560-4eb3-b0d3-4eeb89bd7db3'::uuid, '2026-11-01'::date, 'sent-mail Message-ID <010001a19667d5d1-18c7983c-846b-4bc2-b3e2-31f6d5bcab22-000000@email.amazonses.com>'),
  ('218ec91c-a38c-4a80-b89d-733880aab5d2'::uuid, '2026-11-01'::date, 'sent-mail Message-ID <010001a19667ea9e-57194054-fe0b-4e55-84c2-5c43ee9b9551-000000@email.amazonses.com>'),
  ('a6fc195a-8b31-4c11-bae3-7e69d53903fe'::uuid, '2026-11-01'::date, 'sent-mail Message-ID <010001a1966546df-d59bebfb-b058-4d47-a762-dc3cd38f927d-000000@email.amazonses.com>'),
  ('8df83cd3-7f31-4789-8d2d-114efae29760'::uuid, '2026-10-28'::date, 'sent-mail Message-ID <010001a1845b83f6-548deaff-cc77-4006-803e-0793bf068972-000000@email.amazonses.com>'),
  ('2c6c3a2f-1be7-4beb-bbea-1b0e214ae779'::uuid, '2026-11-01'::date, 'the form submission already recorded in these notes (no receipt on file)'),
  ('f251c8a6-f843-4965-9ef7-03572bc250e1'::uuid, '2026-11-01'::date, 'the form submission already recorded in these notes (no receipt on file)'),
  ('1de3d9d8-99c5-4bc4-a313-94b7d372b691'::uuid, '2026-11-01'::date, 'the form submission already recorded in these notes (no receipt on file)')
) v(id, d, src)
where g.id = v.id and g.submitted_on is null and g.status in ('submitted','declined')
  and strpos(coalesce(g.notes,''), '[src:triage-20261130-subdate]') = 0;

-- Algoriddim: in-kind delivered Nov 2, grant row still says waiting
update fs_grant_deadlines set
  status = 'awarded',
  decision_on = '2026-11-02',
  next_step = 'RECEIVED Nov 2, 2026: 13 djay Pro voucher codes (ticket 262652), each valid 1 year once redeemed; in kind, no value stated. Redeem close to the Jan 12, 2027 opening; keep codes private.',
  next_step_due = '2027-01-05',
  notes = concat_ws(chr(10), nullif(notes,''), '2026-11-30 triage: Algoriddim Support delivered 13 voucher codes Mon Nov 2, 2026 7:53 am CT, Message-ID <1ZX9W9XYRWE_6ae895c3967a1_4da381ac4ecf9b_sprut@zendesk.com>. Prior status submitted, next step due 2026-12-03. [src:triage-20261130-algoriddim]', 'Previous next_step (superseded Nov 30): '||nullif(next_step,'')),
  updated_at = now()
where id = '40d029c4-2d62-4f43-92af-fbaad027c003' and status = 'submitted' and next_step_due is not distinct from '2026-12-03'::date
  and strpos(coalesce(notes,''), '[src:triage-20261130-algoriddim]') = 0;

-- Calendar alerts that would otherwise repeat a superseded nudge
update rti_calendar_events set notes = concat(notes, ' [2026-11-30: United Way replied Nov 30, do NOT nudge; Menards answered Nov 28 (mail only), parked, do NOT nudge.]')
where key = 'triage-followups-2026-12-09' and strpos(coalesce(notes,''), 'United Way replied Nov 30') = 0;
update rti_calendar_events set notes = concat(notes, ' [2026-11-30: Algoriddim G 40d029c4 delivered Nov 2; no follow-up.]')
where key = 'dec03-followups-2026-12-03' and strpos(coalesce(notes,''), 'delivered Nov 2; no follow-up') = 0;

commit;

-- Verify: expect 30 rows, all applied = true
select g.funder, g.status, g.submitted_on, g.decision_on, g.amount_awarded, g.next_step_due,
  g.notes ~ '\[src:(awesome-decline-20261130|uw-landgraf-reply-20261130|triage-20261130)' as applied
from fs_grant_deadlines g
where g.id in (
  '40d029c4-2d62-4f43-92af-fbaad027c003',
  'a6428d42-9cd8-423e-bff9-36b3e943185c',
  '85bff1e5-1cc5-430b-888b-e26890c808af',
  'e3f1f98a-dabd-4ecc-9c20-9611c2956b56',
  'bfa00fff-f552-4a43-a5d8-bb08b637a23d',
  '56222681-2b8d-467f-9262-b827684dc3b0',
  'b98de382-a203-4205-b9e0-af2b51c05d58',
  '90726f1a-d282-4981-b441-1ea2cef8f593',
  '3085968b-3fbd-40d5-956d-ee89dce2af78',
  '95fcca73-11d4-4d8d-afdd-0420c2382c7a',
  '8c21a12a-bf69-4a3d-abc4-728d916f34ee',
  '063cf5e5-a908-48cb-bbec-0e7aab5b1f58',
  '82577fd2-f0f2-4187-b5b4-2b5d95e7baec',
  'e562dd73-084f-45fa-be5f-5c8e8bca8910',
  'b75a3cdc-bd1c-49c0-840f-c1eb561f2d2c',
  '38b44632-afbe-433e-8fea-4faf7aa379dc',
  '6568f74b-8a4b-40f8-857f-87792a476991',
  '6766027b-2bf6-4aa7-a9d2-974879c8ec93',
  'b45586d5-095c-4c58-8f8c-334a08e7c2e6',
  '0665f49d-8f64-400f-bdc8-c338c6ea4dc1',
  '43b90602-c7f6-4d64-a3b1-49659ab13c10',
  '6b719593-c8fb-445d-9f88-f4cb80e52cea',
  '7eae75b5-3648-4acb-87bd-8dbff0e10f69',
  'c9a46f60-c560-4eb3-b0d3-4eeb89bd7db3',
  '218ec91c-a38c-4a80-b89d-733880aab5d2',
  'a6fc195a-8b31-4c11-bae3-7e69d53903fe',
  '8df83cd3-7f31-4789-8d2d-114efae29760',
  '2c6c3a2f-1be7-4beb-bbea-1b0e214ae779',
  'f251c8a6-f843-4965-9ef7-03572bc250e1',
  '1de3d9d8-99c5-4bc4-a313-94b7d372b691'
)
order by applied, g.funder;
