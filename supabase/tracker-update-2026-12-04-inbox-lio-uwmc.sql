-- Inbox processing, Dec 3-4, 2026. Applied Dec 4, 2026 after reviewer pass. Re-runnable via [src:...] tags and expected-current-value guards.
-- Needs reviewer pass, then main session applies. Row ids verified live Dec 4, 2026.
begin;

-- 1. LIO payment RURB2F (broker row c3f702e4). Email from noreply@lioinsurance.com, Thu Dec 3 2026 11:56 pm CT (05:56 UTC Dec 4); payment date 12/04/2026 per email.
update fs_partners set
  stage = 'committed',
  commitment = 'PAID: LIO general liability policy LIO1100198319-00 (account 142617, policyholder prints "Ras tafari"): $698.63 = $675.00 balance + $23.63 transaction fee, Reference ID RURB2F, via LIO Payment Center (PortalPayment), payment date 12/04/2026. LIO states payments on cancelled or expired policies do not automatically reinstate. Coverage not yet confirmed active by LIO in writing.',
  next_step = 'Fri Dec 4: Stephen sends the ticket #148379 note after saying send. Policy PAID Dec 3-4 (RURB2F, $698.63); Dec 16 cancellation should be avoided. WAIT for LIO to confirm in writing the policy is active, and ask whether the Park District certificate must be reissued because the policyholder prints "Ras tafari". Draft: Claude outputs\inbox-2026-12-03\draft-lio-ticket-148379-payment.txt. Check Mon Dec 7 for LIO confirmation; if none by Wed Dec 9, one reply on ticket 148379. Extension request is moot. Owner: Stephen.',
  next_step_due = '2026-12-04',
  last_contact_at = greatest(last_contact_at, '2026-12-04 05:56:00+00'),
  notes = concat_ws(chr(10), nullif(notes,''), '2026-12-03 11:56 pm CT: noreply@lioinsurance.com "Confirmation for Payment RURB2F": total $698.63 (subtotal $675.00 + $23.63 transaction fee), Reference ID RURB2F, PortalPayment, payment date 12/04/2026; "payments on cancelled/expired policies do not automatically reinstate". Ticket #148379 extension request now moot. [src:lio-payment-RURB2F]'),
  updated_at = now()
where id = 'c3f702e4-7d9c-4051-9e83-2f4bad6c9a33'
  and strpos(coalesce(notes,''), '[src:lio-payment-RURB2F]') = 0
  and next_step_due = '2026-12-07' and stage = 'on_hold';

-- trigger fs_partners_ball_auto resets ball_with on stage change: restore 'them' in a separate statement
update fs_partners set ball_with='them' where id='c3f702e4-7d9c-4051-9e83-2f4bad6c9a33' and stage='committed' and ball_with<>'them' and strpos(notes,'[src:lio-payment-RURB2F]')>0;

insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select 'c3f702e4-7d9c-4051-9e83-2f4bad6c9a33','email',
 'Thu Dec 3, 2026 11:56 pm CT (05:56 UTC Dec 4): LIO (noreply@lioinsurance.com) "Confirmation for Payment RURB2F": Stephen PAID the policy balance through the LIO Payment Center: $698.63 total ($675.00 + $23.63 transaction fee), Reference ID RURB2F, payment date 12/04/2026, policy LIO1100198319-00, account 142617. LIO notes payments on cancelled/expired policies do not automatically reinstate; the policy was not yet cancelled (cancel date Dec 16). Next: ask LIO (ticket #148379) to confirm the policy is active and whether the Park District certificate needs reissuing (policyholder prints "Ras tafari"). Owner Stephen. [src:lio-payment-RURB2F]',
 'committed','stephen@selassiefest.com','Claude','2026-12-04 05:56:00+00'
where not exists (select 1 from fs_partner_activity where partner_id='c3f702e4-7d9c-4051-9e83-2f4bad6c9a33' and strpos(summary,'[src:lio-payment-RURB2F]')>0);

-- 2. United Way of Metro Chicago: e-CImpact "Received" and "Approved: RAS TAFARI INC" emails from admin@e-cimpact.com, Thu Dec 3 2026 4:22 pm CT (22:22 UTC).
-- Registration itself and confirmation #63682 are already logged ([src:ecimpact-registered-20261203]); this adds the approval emails and the Profile check.
update fs_partners set
  ball_with = 'us',
  next_step = 'Fri Dec 4: Stephen logs in at https://agency.e-cimpact.com/login.aspx?org=15085 (username stephen@selassiefest.com; password stays with Stephen, never recorded) and verifies the Profile information (agency name RAS TAFARI INC, EIN 42-3036705, IRS-matched address 765 E 154th St South Holland, contact Stephen Henry, President). Then WAIT for Kyle Landgraf (UWMC Grant Operations) to answer whether an organization incorporated June 2026 can apply directly to the Chicago BridgeBuilders Fund or needs a fiscal sponsor (reply SENT Dec 3, 6:31 pm CT). Check Thu Dec 10; if silent, one nudge. Owner: Stephen.',
  next_step_due = '2026-12-04',
  updated_at = now()
where id = '5c0d3a7e-9b1f-4c2a-8e64-0a7bd2f1c9e3'
  and next_step_due = '2026-12-10' and strpos(coalesce(next_step,''),'verifies the Profile information') = 0;

update fs_grant_deadlines set
  notes = concat_ws(chr(10), nullif(notes,''), '2026-12-03 4:22 pm CT: admin@e-cimpact.com sent "Registration with UWMC has been Received" and "Registration with UWMC has been Approved: RAS TAFARI INC" (approval is account access only; no award, no application window). Stephen verifies the agency Profile Fri Dec 4. BridgeBuilders eligibility (2-year rule / fiscal sponsor) still awaits Kyle Landgraf. [src:uwmc-approved-20261203]'),
  updated_at = now()
where id = '85bff1e5-1cc5-430b-888b-e26890c808af' and strpos(coalesce(notes,''),'[src:uwmc-approved-20261203]') = 0;

insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select '5c0d3a7e-9b1f-4c2a-8e64-0a7bd2f1c9e3','email',
 'Thu Dec 3, 2026 4:22 pm CT (22:22 UTC): admin@e-cimpact.com sent two system emails: "Registration with UWMC has been Received" and "Registration with UWMC has been Approved: RAS TAFARI INC". The agency account is approved (agency login https://agency.e-cimpact.com/login.aspx?org=15085, username stephen@selassiefest.com). Approval is portal access only, not funding or BridgeBuilders eligibility. Message-IDs not captured (Outlook-only; not in BOB). Next: Stephen verifies the Profile information Fri Dec 4; Kyle Landgraf answer pending. [src:uwmc-approved-20261203]',
 'reached_out','stephen@selassiefest.com','Claude','2026-12-03 22:22:30+00'
where not exists (select 1 from fs_partner_activity where partner_id='5c0d3a7e-9b1f-4c2a-8e64-0a7bd2f1c9e3' and strpos(summary,'[src:uwmc-approved-20261203]')>0);

-- 3a. Roots & Shoots: Alex Biswas reply with registration link (BOB 20261204-010902Z). Sent Thu Dec 3 2026 7:08:52 pm CT (01:08:52 UTC Dec 4).
-- Grant next step already correct ([src:rs-link-20261203]); this adds the Message-ID and an activity entry on the companion partner row (no separate R&S partner row exists).
update fs_grant_deadlines set
  notes = concat_ws(chr(10), nullif(notes,''), 'Message-ID of Alex Biswas reply of Dec 3 7:08 pm CT: <BY3PR13MB497866A4C8CAB439EE65A86DB04A2@BY3PR13MB4978.namprd13.prod.outlook.com> (In-Reply-To our 7:07 pm 2-ticket reply). Her emails of Nov 24 and Dec 1 quote the showcase as 10 am-1 pm; the registration page says 10 am-2 pm with the youth mixer 12-1: use the registration page. Delivery of tickets is NOT confirmed until Stephen registers and saves the confirmation. [src:rs-msgid-BY3PR13MB497866]'),
  updated_at = now()
where id = '38c4ff8b-f15a-4c28-9182-8093fb370263' and strpos(coalesce(notes,''),'[src:rs-msgid-BY3PR13MB497866]') = 0;

insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select '381db08e-a28a-4466-b74b-261cd248a4a1','email',
 'Thu Dec 3, 2026 7:08 pm CT (01:08:52 UTC Dec 4): Alex Biswas (Roots & Shoots Chicago, Jane Goodall Institute USA, abiswas@janegoodall.org) replied "Fantastic! We can''t wait to meet you" to our 2-ticket request (Stephen Henry, Albert Harris) and sent the registration link https://tickets.msichicago.org/events/01a22e41-4ca2-eec7-d1bb-d1c05e629883 for the Sat Dec 12 Youth Showcase (Griffin MSI). Guests only; no project to present. Not a registration: Stephen must register and accept the waiver himself by Fri Dec 4. Grant row 38c4ff8b (Chicago Basecamp Project Grant, $250 awarded Nov 17, report due Dec 30). Message-ID <BY3PR13MB497866A4C8CAB439EE65A86DB04A2@BY3PR13MB4978.namprd13.prod.outlook.com>. [src:rs-msgid-BY3PR13MB497866]',
 'committed','abiswas@janegoodall.org','Alex Biswas','2026-12-04 01:08:52+00'
where not exists (select 1 from fs_partner_activity where partner_id='381db08e-a28a-4466-b74b-261cd248a4a1' and strpos(summary,'[src:rs-msgid-BY3PR13MB497866]')>0);

-- 3b. Serato: Brad D "You're welcome, happy to help out" (ticket #1244233), Thu Dec 3 2026 8:03 pm CT (02:03:04 UTC Dec 4). Courtesy only.
update fs_partners set
  last_contact_at = '2026-12-04 02:03:04+00',
  updated_at = now()
where id = '85a2975b-ae91-4f6f-b7d7-7dd14181c167' and last_contact_at < '2026-12-04 02:03:04+00';

insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select '85a2975b-ae91-4f6f-b7d7-7dd14181c167','email',
 'Thu Dec 3, 2026 8:03 pm CT (02:03:04 UTC Dec 4): Brad D, Serato Sales (sales@serato.com), replied on ticket #1244233: "You''re welcome, happy to help out." Courtesy acknowledgment of our Dec 3 thank-you; no new license, value, term or ask. Thread Message-IDs: our thank-you <010001a23de1b412-b2ae6813-d868-4296-87d0-ba563315d25e-000000@email.amazonses.com> (Dec 3 3:48 pm CT); Serato auto-acks <ZKDK9Y5N9XN_6b11e3caaf1e1_9d7d808b914509_sprut@zendesk.com> and <ZKDK9Y5N9XN_6b11e3caa90ae_649e08a6f652b2_sprut@zendesk.com> (3:48 pm CT, already logged as #1244233 ack); this reply <ZKDK9Y5N9XN_6b121f582ca81_567ec658e34c00_sprut@zendesk.com>. Nothing owed to Serato. Still ours: activate Serato DJ Pro on 14 computers and set up the student profile by Fri Dec 18; Odyssey contact ask to Brad D Jan 5, 2027. [src:serato-welcome-20261203]',
 'confirmed','sales@serato.com','Brad D','2026-12-04 02:03:04+00'
where not exists (select 1 from fs_partner_activity where partner_id='85a2975b-ae91-4f6f-b7d7-7dd14181c167' and strpos(summary,'[src:serato-welcome-20261203]')>0);

-- 3c. Drummond / Humphries-subject thread: our Dec 3 package email is already logged (Resend id); record its Message-ID on the row (no new activity).
update fs_partners set
  notes = concat_ws(chr(10), nullif(notes,''), 'Message-ID of our Dec 3, 2:28 pm CT package email (BOB 20261203-202839Z): <010001a23d983690-cf1fc5c3-1e0a-494c-946b-af50cc9adb80-000000@email.amazonses.com>, In-Reply-To <DM8PR09MB64695CCEE1DD70F915414620E04D2@DM8PR09MB6469.namprd09.prod.outlook.com>. Reply-all thread: use these for the Dec 10 nudge. [src:drummond-msgid-ef77ae08]'),
  updated_at = now()
where id = 'b7e41c20-5d93-4a6e-8f12-3c9d0e7a1b51' and strpos(coalesce(notes,''),'[src:drummond-msgid-ef77ae08]') = 0;

-- 3d. Office of Mayor Brandon Johnson (Humphries / Addison Rao / Travis Moore-Murray): next step due Dec 3 passed; no reply from Travis in BOB newer than Dec 1.
-- Outlook was not read in this pass; the main session should look at Inbox/Partnered before applying this block.
update fs_partners set
  next_step = 'Travis Moore-Murray had not picked a video slot as of Dec 3 evening (nothing in BOB after the Dec 1 "Re: Connecting" thread; Outlook not checked in this pass). Offered slot still open: Fri Dec 4, 10:00 am-12:00 pm CT. Check Fri Dec 4 morning; if he picks, send the video link the same day and add the calendar event. If silent after Dec 4, one short reply-all nudge (draft only; Stephen sends after saying send; CPD hold lifted Dec 3, Legacy rows stay held). Letter of support from Humphries still unanswered. Owner: Albert/Stephen.',
  next_step_due = '2026-12-04',
  updated_at = now()
where id = 'b0678615-8298-438c-9cbd-8cdf20c73110' and next_step_due = '2026-12-03' and ball_with = 'them';

commit;

-- Verifying select
select 'lio_row' k, stage||' / '||next_step_due::text||' / '||coalesce(commitment_value::text,'null') v from fs_partners where id='c3f702e4-7d9c-4051-9e83-2f4bad6c9a33'
union all select 'uw_row', ball_with||' / '||next_step_due::text from fs_partners where id='5c0d3a7e-9b1f-4c2a-8e64-0a7bd2f1c9e3'
union all select 'mayor_row', next_step_due::text from fs_partners where id='b0678615-8298-438c-9cbd-8cdf20c73110'
union all select 'serato_last_contact', last_contact_at::text from fs_partners where id='85a2975b-ae91-4f6f-b7d7-7dd14181c167'
union all select 'activity_new', count(*)::text from fs_partner_activity where summary like '%[src:lio-payment-RURB2F]%' or summary like '%[src:uwmc-approved-20261203]%' or summary like '%[src:rs-msgid-BY3PR13MB497866]%' or summary like '%[src:serato-welcome-20261203]%'
union all select 'notes_tagged', count(*)::text from (select 1 from fs_grant_deadlines where notes like '%[src:uwmc-approved-20261203]%' or notes like '%[src:rs-msgid-BY3PR13MB497866]%' union all select 1 from fs_partners where notes like '%[src:drummond-msgid-ef77ae08]%' or notes like '%[src:lio-payment-RURB2F]%') t;
-- Expected after first apply: activity_new = 4, notes_tagged = 4.
