-- Applied Dec 3, 2026 after reviewer pass. Corrective wording after CPD Partnership #8134 approval (Dec 3, 2026).
-- Targeted, re-runnable (markers), expected-current-value checked. Review via partner-grant-data-quality-reviewer first.
begin;

-- 1. Concessions row 1a99fc8c: route the ask through the approved partnership. Due date unchanged (Dec 15).
update fs_grant_deadlines set
  next_step = 'By Tue Dec 15, 2026: ask Ivry Ector (Rainbow Beach Park Supervisor), copying Marie Huels, now that Partnership #8134 is approved, and parkconcessions.com about concession agreements, food giveaways and truck access BEFORE promising any truck or giveaway. Online or by email only. Truck names not verified.',
  notes = concat_ws(chr(10), nullif(notes,''), '[2026-12-03] CPD Partnership #8134 approved; the fieldhouse question can now go to Ivry Ector, copying Marie Huels. Blocking gap above is still open. [src:cpd-release-concessions]'),
  updated_at = now()
where id = '1a99fc8c-ac09-4349-a862-401c65976c14'
  and next_step = 'Ask Rainbow Beach fieldhouse staff about concessions, food giveaways and truck access'
  and strpos(coalesce(notes,''),'[src:cpd-release-concessions]') = 0;

-- 2. Roots & Shoots 38c4ff8b: old note says Ivry's input waits on CPD approval. Append correction; do not rewrite history.
update fs_grant_deadlines set
  notes = concat_ws(chr(10), nullif(notes,''), '[2026-12-03] CORRECTION: the line "Ivry''s input waits on CPD approval" is no longer true; Partnership #8134 was approved Dec 3. Ivry Ector''s lawn choice can be asked after the teens choose the theme. Deadlines unchanged: register 2 showcase tickets by Fri Dec 4, showcase Sat Dec 12, report Dec 30. [src:cpd-release-rs-correction]'),
  updated_at = now()
where id = '38c4ff8b-f15a-4c28-9182-8093fb370263'
  and strpos(coalesce(notes,''),'[src:cpd-release-rs-correction]') = 0;

-- 3. OPTIONAL, partner row (Partner Records Steward owns): AlphaTheta next_step still says WAIT for CPD approval. Terms stay private.
update fs_partners set
  next_step = 'CPD approval arrived Dec 3, 2026. Draft the order note to Israel Rodriguez to place the 13-deck order (draft first, send only after Stephen says send). No nudge beyond that. Arrangement is private; never disclose it. Owner: Stephen Henry / Albert Harris.',
  next_step_due = '2026-12-07',
  notes = coalesce(notes,'') || E'
2026-12-03 [src:cpd-release-alphatheta] CPD approval arrived; next step rewritten (partner-records change).',
  updated_at = now()
where id = 'a2e09e2e-5916-4e5a-b232-2369cfc8b57a'
  and next_step like 'Reply SENT Dec 3, 2026 (XDJ-AN chosen for 13 stations; purchase waits on Chicago Park District ARCS approval).%';

update fs_partners set ball_with='us' where id='a2e09e2e-5916-4e5a-b232-2369cfc8b57a' and ball_with='them' and next_step like 'CPD approval arrived Dec 3%';
commit;
select 'concessions' k, (next_step like 'By Tue Dec 15%') ok from fs_grant_deadlines where id='1a99fc8c-ac09-4349-a862-401c65976c14'
union all select 'rs', strpos(notes,'[src:cpd-release-rs-correction]')>0 from fs_grant_deadlines where id='38c4ff8b-f15a-4c28-9182-8093fb370263'
union all select 'alphatheta', next_step like 'CPD approval arrived Dec 3%' from fs_partners where id='a2e09e2e-5916-4e5a-b232-2369cfc8b57a';
