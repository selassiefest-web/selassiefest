-- Dec 6, 2026: YOUmedia / After School Matters DJ research (leads UNVERIFIED unless marked VERIFIED).
-- Re-runnable: activity keyed on [src:youmedia-research-2026-12-06]; updates guarded on the old due date.
-- NOT YET APPLIED: awaiting reviewer pass and Stephen's go-ahead. Optional new rows (Yollocalli, Legler) are in a separate block at the end, commented out.
begin;

-- 1. YOUmedia (Teen Services)
insert into fs_partner_activity (partner_id, kind, summary, by_name, by_email)
select '57ab2744-9456-48c4-9840-f1d5d899cc41','note',
 'Dec 6, 2026 [src:youmedia-research-2026-12-06] Stephen added the CPL YOUmedia Advisory Council Info Session (Mon Dec 7, 2026, 4-5 pm, Harold Washington Library Center) to his Outlook calendar. VERIFIED on chipublib.org/youmedia-teens: session listing; HWLC is high school only, most other locations age 13+; teenservices@chipublib.org is the partnering contact. UNVERIFIED research leads: HWLC turntables and studio but no DJ curriculum found; South Shore YOUmedia recording studio (DJ gear unknown); Altgeld DJ Scholar in Residence (Jun 30, 2025); Legler Learn to DJ with Gemini Jones (Jul 1, 2026, ages 14-19); Woodson, Chicago Bee and Whitney Young audio programs with no DJ listing. Evidence only, not a commitment from CPL.','partner-records-steward','stephen@selassiefest.com'
where not exists (select 1 from fs_partner_activity where partner_id='57ab2744-9456-48c4-9840-f1d5d899cc41' and summary like '%[src:youmedia-research-2026-12-06]%');

update fs_partners set
 notes = coalesce(notes,'')||E'\n[2026-12-06][src:youmedia-research-2026-12-06] YOUmedia Advisory Council Info Session Mon Dec 7, 2026 4-5 pm at HWLC (launches Jan 2027, high-school teens; staff ymhwlc@chipublib.org, 312-747-5260 UNVERIFIED). Branch leads (UNVERIFIED): South Shore studio 312-747-5281; Altgeld 312-747-3270; Legler Learn to DJ (Gemini Jones, Jul 1, 2026, ages 14-19).',
 next_step = 'Mon Dec 7, 2026 4-5 pm: Stephen attends or follows up on the YOUmedia Advisory Council Info Session (HWLC; high school only, branches 13+). After it, draft (do not send until Stephen says send) one short email to teenservices@chipublib.org with the questions: DJ gear and teen access, supervised practice, ages, Lab fit (free Tuesdays 4-6 pm, opening Jan 12, 2027), existing Altgeld/Legler DJ sessions, advisory council route, right staff contact. Online only. Replaces the lapsed Dec 4 nudge date.',
 next_step_due = '2026-12-08'
where id='57ab2744-9456-48c4-9840-f1d5d899cc41' and next_step_due = '2026-12-04';

-- 2. South Shore branch
insert into fs_partner_activity (partner_id, kind, summary, by_name, by_email)
select 'ea9e500d-78af-4b8d-a763-d329452a8f7c','note',
 'Dec 6, 2026 [src:youmedia-research-2026-12-06] Research lead (UNVERIFIED): South Shore YOUmedia has a teen recording studio (312-747-5281); DJ controllers or turntables not confirmed. Question list prepared; no outreach yet.','partner-records-steward','stephen@selassiefest.com'
where not exists (select 1 from fs_partner_activity where partner_id='ea9e500d-78af-4b8d-a763-d329452a8f7c' and summary like '%[src:youmedia-research-2026-12-06]%');

update fs_partners set
 notes = coalesce(notes,'')||E'\n[2026-12-06][src:youmedia-research-2026-12-06] South Shore YOUmedia studio lead (UNVERIFIED). Ask about DJ gear, supervised practice and Lab instruction or practice time.',
 next_step = 'Send the YOUmedia questions once (covers South Shore; see the YOUmedia Teen Services row) after the Dec 7 info session; draft only, Stephen sends. Online only. The Dec 4 nudge date lapsed with no reply logged.',
 next_step_due = '2026-12-08',
 ball_with = 'us'
where id='ea9e500d-78af-4b8d-a763-d329452a8f7c' and next_step_due = '2026-12-04';

-- 3. After School Matters: note only
insert into fs_partner_activity (partner_id, kind, summary, by_name, by_email)
select 'ffa174aa-db33-4f38-b21c-af00273717f2','note',
 'Dec 6, 2026 [src:youmedia-research-2026-12-06] Research leads (UNVERIFIED, ChatGPT-sourced): ASM DJ programs DJ Fundamentals @ Orleans (fall 2026 advanced apprenticeship, full, ends Dec 10), DJing and Music Production @ Lutz Center (pre-apprenticeship, full, ends Dec 9), Yollocalli From Scratch (2358 S. Whipple, ages 16-24), Music Movement Mix Masters @ BBF (spring 2026), Gately Park Nu Sounds Studio (no deck instruction). Spring applications reportedly open in January. Existing Jan 4, 2027 next step stands; confirm on afterschoolmatters.org before use.','partner-records-steward','stephen@selassiefest.com'
where not exists (select 1 from fs_partner_activity where partner_id='ffa174aa-db33-4f38-b21c-af00273717f2' and summary like '%[src:youmedia-research-2026-12-06]%');

commit;

select p.name, p.stage, p.ball_with, p.next_step_due,
 (select count(*) from fs_partner_activity a where a.partner_id=p.id and a.summary like '%[src:youmedia-research-2026-12-06]%') marker_rows
from fs_partners p
where p.id in ('57ab2744-9456-48c4-9840-f1d5d899cc41','ea9e500d-78af-4b8d-a763-d329452a8f7c','ffa174aa-db33-4f38-b21c-af00273717f2');

-- OPTIONAL (reviewer/Stephen decide; contacts unverified, no send):
-- insert into fs_partners (name, category, stage, ball_with, next_step, notes)
-- select 'Yollocalli Arts Reach (From Scratch DJ program)','Youth program','not_contacted','us','Research only, NO SEND: verify From Scratch (2358 S. Whipple, ages 16-24) and a contact.','[2026-12-06][src:youmedia-research-2026-12-06] UNVERIFIED lead.'
-- where not exists (select 1 from fs_partners where name ilike '%yollocalli%');
