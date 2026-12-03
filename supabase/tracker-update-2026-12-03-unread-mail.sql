-- PROPOSED, NOT APPLIED (2026-12-03). Four BOB .eml files. Replay-safe: every write is guarded by a
-- [src:...] tag or an expected-current-value check, so a second run changes nothing.
--   1. U.S. Bank Foundation DECLINE, Request #30857 (Wed Dec 2, 2026 16:08:46 UTC = 10:08 am CST)  grant-only, no partner row
--   2. D'Addario Foundation eligibility-quiz DECLINE (Tue Dec 1, 2026 17:39:56 UTC = 11:39 am CST)  grant row e51fa940 + partner row e78be2ab
--   3. Square dispute notice (Dec 1, 2026 21:04:21 UTC): NO row (not a partner or funder). See report.
--   4. United Way of Metro Chicago, Kyle Landgraf reply (Mon Nov 30, 2026 15:38:50 UTC = 9:38 am CST)  grant row 85bff1e5 + NEW partner row (none exists)
begin;

-- ===== 1. U.S. Bank Foundation (grant row b960d2f2; no partner row exists, so no activity row: partner_id is NOT NULL) =====
update fs_grant_deadlines set
  status = 'declined',
  amount_awarded = 0.00,
  decision_on = '2026-12-02',
  next_step = 'DECLINED Dec 2, 2026 (10:08 am CST): U.S. Bank Foundation (Versaic, Request #30857) declined our request; they receive more requests than they can fund; not a reflection on the organization; no invitation to reapply. Nothing awarded. No follow-up due; the Dec 1 status check is closed.',
  next_step_due = null,
  notes = concat_ws(chr(10), nullif(notes,''),
    '2026-12-02 16:08:46 UTC: noreply@system.versaic.com ("U.S. Bank") to stephen@selassiefest.com, subject "Request #30857 has been declined", Message-ID <010001a23783fb81-e0777363-586e-4ae0-91cc-71d0dad58252-000000@email.amazonses.com>: declined; too many requests; decision does not reflect on the work of the organization. Matched by funder: this is our only U.S. Bank row (LOI submitted Nov 1; the Nov 1 confirmation shows no request number, so #30857 is assumed to be that LOI). Previous next_step_due '||coalesce(next_step_due::text,'none')||'; previous next_step: '||coalesce(next_step,'(none)')||' [src:msgid-010001a23783fb81-e0777363-586e-4ae0-91cc-71d0dad58252-000000]'),
  updated_at = now()
where id = 'b960d2f2-4687-4f75-aa08-8dfe15d452cd' and status = 'submitted' and next_step_due = '2026-12-01'
  and strpos(coalesce(notes,''), '[src:msgid-010001a23783fb81-e0777363-586e-4ae0-91cc-71d0dad58252-000000]') = 0;

-- Dec 1 alert (already past) still lists G b960d2f2; mark it closed in the note only
update rti_calendar_events set
  notes = concat(notes, ' [usbank-declined-20261202: G b960d2f2 U.S. Bank DECLINED Dec 2; no follow-up.]')
where key = 'dec01-tasks-2026-12-01' and strpos(coalesce(notes,''), '[usbank-declined-20261202:') = 0;

-- ===== 2. D'Addario Foundation (grant e51fa940, partner e78be2ab) =====
update fs_grant_deadlines set
  status = 'declined',
  decision_on = '2026-12-01',
  next_step = 'DECLINED at eligibility Dec 1, 2026 (11:39 am CST): D''Addario Foundation says our programming "does not align with our funding priorities." Quiz only, nothing requested or awarded. No reapply invitation and no reason beyond that. CLOSED: the Dec 17 status check and any in-kind-path-first follow-up are cancelled.',
  next_step_due = null,
  notes = concat_ws(chr(10), nullif(notes,''),
    '2026-12-01 17:39:56 UTC: no-reply@email.zenginehq.com (D''Addario Foundation; Reply-To foundation@daddario.com) to stephen@selassiefest.com, subject "D''Addario Foundation Eligibility Quiz - Follow-Up", Message-ID <u8jnSe_lRQKxy3HqoXCmag@geopod-ismtpd-200>: "your programming does not align with our funding priorities." Supersedes the Nov 26 wait-for-follow-up step. Previous next_step_due '||coalesce(next_step_due::text,'none')||'; previous next_step: '||coalesce(next_step,'(none)')||' [src:msgid-u8jnSe_lRQKxy3HqoXCmag@geopod-ismtpd-200]'),
  updated_at = now()
where id = 'e51fa940-be24-47ba-9b5c-e1304830f8b8' and status = 'submitted' and next_step_due = '2026-12-17'
  and strpos(coalesce(notes,''), '[src:msgid-u8jnSe_lRQKxy3HqoXCmag@geopod-ismtpd-200]') = 0;

update fs_partners set
  stage = 'declined',
  ball_with = 'parked',
  last_contact_at = '2026-12-01 17:39:56+00',
  next_step = 'CLOSED: D''Addario Foundation declined at the eligibility quiz Dec 1, 2026 ("programming does not align with our funding priorities"). No follow-up, no reapply, no status question. Grant row e51fa940.',
  next_step_due = null,
  notes = concat_ws(chr(10), nullif(notes,''),
    '2026-12-01 DECLINED at eligibility (Message-ID <u8jnSe_lRQKxy3HqoXCmag@geopod-ismtpd-200>). Previous stage reached_out, ball_with them, next_step_due '||coalesce(next_step_due::text,'none')||'; previous next_step: '||coalesce(next_step,'(none)')||' [src:msgid-u8jnSe_lRQKxy3HqoXCmag@geopod-ismtpd-200]'),
  updated_at = now()
where id = 'e78be2ab-7724-46e8-8828-48f72e20be6b' and stage = 'reached_out' and next_step_due = '2026-12-17'
  and strpos(coalesce(notes,''), '[src:msgid-u8jnSe_lRQKxy3HqoXCmag@geopod-ismtpd-200]') = 0;

insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select 'e78be2ab-7724-46e8-8828-48f72e20be6b', 'email',
  'Tue Dec 1, 2026 11:39 am CST (17:39:56 UTC): D''Addario Foundation (no-reply@email.zenginehq.com; Reply-To foundation@daddario.com) answered our Nov 26 eligibility quiz: "your programming does not align with our funding priorities." Declined at eligibility; no application was invited, nothing requested or awarded; no reapply invitation. Closed; Dec 17 check cancelled. Subject "D''Addario Foundation Eligibility Quiz - Follow-Up", Message-ID <u8jnSe_lRQKxy3HqoXCmag@geopod-ismtpd-200> [src:msgid-u8jnSe_lRQKxy3HqoXCmag@geopod-ismtpd-200]',
  'declined', 'stephen@selassiefest.com', 'Claude', '2026-12-01 17:39:56+00'
where not exists (select 1 from fs_partner_activity
  where partner_id = 'e78be2ab-7724-46e8-8828-48f72e20be6b'
    and strpos(summary, '[src:msgid-u8jnSe_lRQKxy3HqoXCmag@geopod-ismtpd-200]') > 0);

-- Cancel the Dec 17 D'Addario check alert; note it on the Dec 1 era sentinel is not needed (quiz alert already retired)
update rti_calendar_events set active = false,
  notes = concat(notes, ' [dadd-declined-20261201: D''Addario declined at eligibility Dec 1; check cancelled.]')
where key = 'dadd-check-2026-12-17' and active;

-- ===== 4. United Way of Metro Chicago (grant 85bff1e5; NO partner row existed, so one is created) =====
insert into fs_partners (id, name, category, website, email, contacts, stage, ball_with,
  ask, next_step, next_step_due, source, notes, last_contact_at)
select '5c0d3a7e-9b1f-4c2a-8e64-0a7bd2f1c9e3', 'United Way of Metro Chicago (Chicago BridgeBuilders Fund)', 'Foundations - Chicago',
  'https://liveunitedchicago.org/', 'communityimpact@liveunitedchicago.org',
  '[{"name":"Kyle Landgraf","role":"Manager, Grant Operations (UWMC Community Strategy inbox)","email":"communityimpact@liveunitedchicago.org"}]'::jsonb,
  'reached_out', 'us',
  'Chicago BridgeBuilders Fund, next cohort (application opens late summer 2027)',
  'Create the e-CImpact agency account by Fri Dec 4, 2026 (https://agency.e-cimpact.com/login.aspx?org=15085; Stephen): it adds us to the mailing list and is where the application is submitted. Save the FY26 guidelines PDF and check eligibility. Then check e-CImpact and the mailing list from Mon Aug 2, 2027 and file the first day the 2027 window opens. Grant row 85bff1e5.',
  '2026-12-04',
  'Our Nov 26, 2026 question; reply Nov 30, 2026',
  'Companion grant row 85bff1e5-1cc5-430b-888b-e26890c808af (grant-led; partner row created Dec 3, 2026 because none existed). Our Nov 26 question went to CommunityImpact@uwchicago.org; the reply came from communityimpact@liveunitedchicago.org (current domain, use it going forward). Separate from the Morningstar Commitment to Chicago Fund interest form (Morningstar row 640f3190), which is a different United Way-hosted fund. No dollar commitment; no public credit. [src:uw-partner-created-20261203]',
  '2026-11-30 15:38:50+00'
where not exists (select 1 from fs_partners where id = '5c0d3a7e-9b1f-4c2a-8e64-0a7bd2f1c9e3');

insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select '5c0d3a7e-9b1f-4c2a-8e64-0a7bd2f1c9e3', 'email',
  'Mon Nov 30, 2026 9:38 am CST (15:38:50 UTC): Kyle Landgraf, Manager, Grant Operations, United Way of Metro Chicago (communityimpact@liveunitedchicago.org), replied to our Nov 26 question (In-Reply-To <CO6P220MB0338096773199DB29D016AF0D7422@CO6P220MB0338.NAMP220.PROD.OUTLOOK.COM>): the next Chicago BridgeBuilders Fund cohort application is expected to open late summer 2027, guidelines released about then and largely similar to the attached FY26 guidelines PDF ("FY26-Chicago-BridgeBuilders-Fund-Guidelines_Sept2025 (3).pdf"); recommends an e-CImpact account (agency site) to join the mailing list and later submit. No exact date, no amount, no commitment. Subject "RE: Chicago BridgeBuilders Fund: when does the next cohort open?", Message-ID <DS3PR10MB99774875EAF5D14809C4360097F74E2@DS3PR10MB997748.namprd10.prod.outlook.com> [src:msgid-DS3PR10MB99774875EAF5D14809C4360097F74E2@DS3PR10MB997748.namprd10.prod.outlook.com]',
  'reached_out', 'communityimpact@liveunitedchicago.org', 'Kyle Landgraf', '2026-11-30 15:38:50+00'
where not exists (select 1 from fs_partner_activity
  where partner_id = '5c0d3a7e-9b1f-4c2a-8e64-0a7bd2f1c9e3'
    and strpos(summary, '[src:msgid-DS3PR10MB99774875EAF5D14809C4360097F74E2@DS3PR10MB997748.namprd10.prod.outlook.com]') > 0);

update fs_grant_deadlines set
  next_step = 'Next BridgeBuilders cohort application opens late summer 2027 (no exact date; guidelines then, largely like the FY26 PDF). Owner Stephen: create the e-CImpact agency account by Fri Dec 4, 2026 (https://agency.e-cimpact.com/login.aspx?org=15085; joins the mailing list and is the submission portal); save the FY26 guidelines PDF and check eligibility. Then check e-CImpact and the mailing list from Mon Aug 2, 2027 and file the first day the 2027 window opens (file early). Ball with us. No Dec 9 nudge.',
  next_step_due = '2026-12-04',
  notes = concat_ws(chr(10), nullif(notes,''),
    '2026-11-30 15:38:50 UTC: Message-ID captured: <DS3PR10MB99774875EAF5D14809C4360097F74E2@DS3PR10MB997748.namprd10.prod.outlook.com> (In-Reply-To our Nov 26 sent message <CO6P220MB0338096773199DB29D016AF0D7422@CO6P220MB0338.NAMP220.PROD.OUTLOOK.COM>). Sender domain is liveunitedchicago.org (our Nov 26 note said unitedwaychicago.org; the reply domain is the live one). Companion partner row 5c0d3a7e-9b1f-4c2a-8e64-0a7bd2f1c9e3 created. Previous next_step_due '||coalesce(next_step_due::text,'none')||' (past, account not yet created) [src:msgid-DS3PR10MB99774875EAF5D14809C4360097F74E2@DS3PR10MB997748.namprd10.prod.outlook.com]'),
  updated_at = now()
where id = '85bff1e5-1cc5-430b-888b-e26890c808af' and status = 'to_research' and next_step_due = '2026-12-02'
  and strpos(coalesce(notes,''), '[src:msgid-DS3PR10MB99774875EAF5D14809C4360097F74E2@DS3PR10MB997748.namprd10.prod.outlook.com]') = 0;

-- Move the past e-CImpact alert to Dec 4 (2 pm CST); main session: confirm the sentinel re-fires, else add via add-event.js
update rti_calendar_events set starts_at = '2026-12-04 20:00:00+00',
  title = 'United Way: create e-CImpact account and save the 2026 BridgeBuilders guidelines (moved from Dec 2)',
  notes = concat(notes, ' [uw-reply-20261130: moved Dec 2 to Dec 4; ball with us; file the first day the 2027 window opens. G 85bff1e5 / P 5c0d3a7e]')
where key = 'uw-ecimpact-2026-12-02' and starts_at = '2026-12-02 20:00:00+00';

commit;

-- Verify. Expect: usbank declined / 0.00 / 2026-12-02 / null due / tagged;  daddario grant declined, partner declined+parked, activity 1;
-- united way grant due 2026-12-04 tagged, partner exists (us, 2026-12-04), activity 1; alerts: dadd-check inactive, uw event 2026-12-04.
select 'grant' k, funder n, status s, amount_awarded::text a, decision_on::text d, next_step_due::text due,
  (strpos(coalesce(notes,''),'[src:msgid-') > 0) tagged
from fs_grant_deadlines where id in ('b960d2f2-4687-4f75-aa08-8dfe15d452cd','e51fa940-be24-47ba-9b5c-e1304830f8b8','85bff1e5-1cc5-430b-888b-e26890c808af')
union all
select 'partner', name, stage||'/'||ball_with, null, last_contact_at::text, next_step_due::text,
  (select count(*) from fs_partner_activity a where a.partner_id = p.id and strpos(a.summary,'[src:msgid-') > 0) = 1
from fs_partners p where id in ('e78be2ab-7724-46e8-8828-48f72e20be6b','5c0d3a7e-9b1f-4c2a-8e64-0a7bd2f1c9e3')
union all
select 'alert', key, active::text, null, starts_at::text, null, null
from rti_calendar_events where key in ('dadd-check-2026-12-17','uw-ecimpact-2026-12-02','dec01-tasks-2026-12-01');
