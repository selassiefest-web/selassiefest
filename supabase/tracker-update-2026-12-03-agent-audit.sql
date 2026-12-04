-- 2026-12-03 evening. Reviewed by partner-grant-data-quality-reviewer. Replay-safe (expected-value / [src:] guards).
-- Held (human call): Washington Park Advisory Council; Illinois Humanities; Andy's grant status; Night Out in the Parks; Old Republic; Taproot; Southwest; Jerky Jerk/Tropic Island.
begin;
-- 1 Andy's
update fs_partners set next_step_due='2026-12-04', updated_at=now()
 where id='a1d5e0c2-5b7a-4e3f-9c61-0d2f8b4a7e11' and ball_with='us' and next_step_due='2026-12-01';
-- 2 Giving Others Dreams
update fs_partners set
 notes = concat_ws(chr(10), nullif(notes,''), '[prior next_step, superseded 2026-12-03] '||next_step||' [src:god-dec3-passed-20261203]'),
 next_step = 'Thu Dec 3 video slot PASSED with no reply logged (none in BOB or tracker as of Dec 3, 2026, evening). Tue Dec 8 after 11 am CT is still offered (Nov 27 offer); send the video link the same day she picks, then add the calendar event. Fri Dec 4: ONE short draft nudge only if the CPD hold allows (draft only; send only after Stephen says send). A reply that arrives sooner is handled the same day. Owner: Stephen.',
 updated_at = now()
 where id='2c3d4e5f-6071-4b82-9ca3-b4d5e6f7a812' and next_step_due='2026-12-04' and strpos(coalesce(notes,''),'[src:god-dec3-passed-20261203]')=0;
-- 3 United Way grant
update fs_grant_deadlines set
 notes = concat_ws(chr(10), nullif(notes,''), '[prior next_step, superseded 2026-12-03] '||next_step||' [src:uw-grant-dec3-20261203]'),
 next_step = 'Dec 3, 2026 reply SENT 6:31 pm CT (stephen@selassiefest.com) to Kyle Landgraf: asked whether an organization incorporated June 2026 can apply directly or needs a fiscal sponsor. WAIT; check Thu Dec 10. e-CImpact account created Dec 3 (confirmation #63682). 2027 cohort expected late summer 2027; check from Mon Aug 2, 2027; file the first day it opens if eligible. Owner: Stephen.',
 eligibility = concat_ws(' ', eligibility, 'Two-year / fiscal-sponsor rule is UNVERIFIED against the FY26 guidelines PDF; answer from Kyle Landgraf pending (asked Dec 3, 2026).'),
 updated_at = now()
 where id='85bff1e5-1cc5-430b-888b-e26890c808af' and status='to_research' and next_step_due='2026-12-10' and strpos(coalesce(notes,''),'[src:uw-grant-dec3-20261203]')=0;
-- 4 FOIA rows
update fs_partners set
 notes = concat_ws(chr(10), nullif(notes,''), '[prior next_step, superseded 2026-12-03] '||next_step||' [src:foia-overdue-20261203]'),
 next_step = 'Owner Stephen Henry. Written agreements are NOT on record and are DRAFTED, UNSENT, at C:\Users\mkepr\Documents\GitHub\selassiefest\Claude outputs\foia\overdue-agreements-2026-12-03.md: (1) FOIA 6925, agreement to Mon Dec 7 COB (was due Dec 1, OVERDUE); (2) FOIA 6838, agreement to Dec 1 COB (that date has passed; draft apologizes for lateness). Send both ONLY from rastafari501c3@gmail.com, in the existing CPD threads, after checking that account''s Sent folder first (not checked since Nov 23). (3) FOIA 6903: agreed in writing Nov 30, 7:03 pm CST, from stephen@selassiefest.com (CPD wrote to that address); correct, no draft needed. The Dec 2, 10 am review outcome at CPD HQ is UNRECORDED (photos, fee, completeness): ask Albert Harris. All agency dates are Mon Dec 7 COB; if nothing by then, ask firm date Dec 8. Stephen sends only after saying send.',
 next_step_due = '2026-12-04', updated_at = now()
 where id='91fad49d-bff1-4b1f-a611-e6de12145eb5' and next_step_due='2026-12-01' and strpos(coalesce(notes,''),'[src:foia-overdue-20261203]')=0;
update fs_partners set
 notes = concat_ws(chr(10), nullif(notes,''), '[prior next_step, superseded 2026-12-03] '||next_step||' [src:foia6929-overdue-20261203]'),
 next_step = 'FOIA 6929 (owner Steven Peters): written agreement to extend to Mon Dec 7 COB (CPD Part 1 message of Nov 30, Message-ID DS3PR09MB131255EF70C07B3808B547610894E2@DS3PR09MB13125.namprd09.prod.outlook.com) is NOT on record (was due Dec 1, OVERDUE). Draft, unsent, at C:\Users\mkepr\Documents\GitHub\selassiefest\Claude outputs\foia\overdue-agreements-2026-12-03.md. Steven sends it ONLY from jamaicanstevie87@gmail.com, after checking that account''s Sent folder. Steven also reviews the 4 Part 1 PDFs against items 1-4. Mon Dec 7 COB agency due; if incomplete, ask firm date Dec 8. Stephen reminds Steven by Fri Dec 4.',
 next_step_due = '2026-12-04', updated_at = now()
 where id='a0eaeac2-9987-41b3-8206-e465a11a9463' and next_step_due='2026-12-01' and strpos(coalesce(notes,''),'[src:foia6929-overdue-20261203]')=0;
-- 5 LIO message id
update fs_partner_activity set
 summary = replace(summary,'PDF attached (not yet read).','PDF attached and now READ: balance $650 + $25 late fee = $675.00; policy cancels if not received by 12/16/2026; account 142617. Message-ID <IA0PPFD6A4B8EA89C7ACC5ACBC8BBA2792E9C4C2@IA0PPFD6A4B8EA8.namprd18.prod.outlook.com> [src:lio-cancel-msgid-20261202].')
 where partner_id='c3f702e4-7d9c-4051-9e83-2f4bad6c9a33' and strpos(summary,'[src:lio-cancel-20261202]')>0 and strpos(summary,'[src:lio-cancel-msgid-20261202]')=0;
-- 6 Serato
update fs_partners set ball_with='us', next_step_due='2026-12-18',
 next_step = 'Stephen activates Serato DJ Pro on the 14 computers, confirms License Active, and sets up the generic student profile per the signed Student Data Policy by Fri Dec 18, 2026. Thank-you to Brad D SENT Dec 3 (ticket 1244233 auto-ack; no ask in it). Do not nudge about the software or the account name. The Odyssey contact ask to Brad D is a separate step on Tue Jan 5, 2027 (Odyssey row 43075ae7). Owner: Stephen.',
 updated_at = now()
 where id='85a2975b-ae91-4f6f-b7d7-7dd14181c167' and next_step_due is null and strpos(next_step,'by Fri Dec 18, 2026')=0;
-- 7a cpd_hold rows
update fs_partners set next_step_due = null, updated_at = now()
 where id in ('6699127a-58dd-4727-8a5b-159a0afa6a0f','ac8a5377-ada8-4074-ab2f-7df6f7b93b36','a04aaeeb-406c-4fb2-bc7a-43ad2c69e9d7','4a3b98db-c22b-490f-bd45-84d2469c246c','f184e732-350c-43f6-8c1e-1f55e22df8df','aa7137af-d0de-4616-b852-28c915bef0d1')
   and ball_with='cpd_hold' and next_step_due='2026-11-26';
-- 7c United Airlines + Siragusa (partner and grant dates)
update fs_partners set next_step_due=null,
 next_step = replace(next_step,'Check by Mon Nov 30, 2026 for the MileagePlus account email and create the password; then recheck Aug 31, 2027.','Create the MileagePlus charity account password when United''s account email arrives (arrival not yet recorded); no fixed date. Window paused; recheck Aug 31, 2027.'),
 updated_at=now()
 where id='2dc7bd53-77f9-4c0e-bbea-e75bf4aa00e2' and next_step_due='2026-11-30';
update fs_partners set next_step_due=null,
 next_step='I.M.P.A.C.T. Council replied Nov 2: you are on next year''s mailing list (the Oct 26 deadline was missed; no 2026 round). Watch for the next round announcement; no date set (window paused until the next round).',
 updated_at=now()
 where id='91fc75dc-2373-4e37-a9cf-130ef88200a6' and next_step_due='2026-12-01';
update fs_grant_deadlines set next_step_due=null, updated_at=now() where id in ('e621a665-f5d3-41a6-b067-cb90b1104afa','709fde8f-9497-40c2-b105-077499626a2e') and next_step_due in ('2026-11-30','2026-12-01');
commit;
select 'andys' k, next_step_due::text v from fs_partners where id='a1d5e0c2-5b7a-4e3f-9c61-0d2f8b4a7e11'
union all select 'god', next_step_due::text from fs_partners where id='2c3d4e5f-6071-4b82-9ca3-b4d5e6f7a812'
union all select 'foia', next_step_due::text from fs_partners where id in ('91fad49d-bff1-4b1f-a611-e6de12145eb5','a0eaeac2-9987-41b3-8206-e465a11a9463')
union all select 'serato', ball_with||' '||next_step_due::text from fs_partners where id='85a2975b-ae91-4f6f-b7d7-7dd14181c167'
union all select 'cpdhold_nulled', count(*)::text from fs_partners where id in ('6699127a-58dd-4727-8a5b-159a0afa6a0f','ac8a5377-ada8-4074-ab2f-7df6f7b93b36','a04aaeeb-406c-4fb2-bc7a-43ad2c69e9d7','4a3b98db-c22b-490f-bd45-84d2469c246c','f184e732-350c-43f6-8c1e-1f55e22df8df','aa7137af-d0de-4616-b852-28c915bef0d1') and next_step_due is null
union all select 'united_text', left(next_step,60) from fs_partners where id='2dc7bd53-77f9-4c0e-bbea-e75bf4aa00e2'
union all select 'lio_msgid', count(*)::text from fs_partner_activity where summary like '%lio-cancel-msgid-20261202%'
union all select 'uw_grant', next_step_due::text||' '||status from fs_grant_deadlines where id='85bff1e5-1cc5-430b-888b-e26890c808af';
