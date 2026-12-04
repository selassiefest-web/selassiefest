-- Applied Dec 3, 2026 after reviewer pass (run AFTER tracker-update-2026-12-03-cpd-release-next-steps.sql).
-- (a) Re-hold the 16 Rainbow Legacy dependants that the Dec 3 release SQL caught by mistake: its header says they stay held until gate row fc21556e is answered.
--     Their proposed next steps (next-steps.sql) are research only, so applying this loses nothing.
-- (b) Ward 10 row d216cb43: website field holds a site we must never use; replace with the ward page, and add a dated correction.
begin;
update fs_partners set ball_with = 'cpd_hold', next_step_due = null,
  notes = coalesce(notes,'') || E'\n2026-12-03 [src:legacy-rehold-2026-12-03] Re-held: Rainbow Legacy dependant; stays held until gate row fc21556e (Aug 29, 2027 + memorial access) is answered. The Dec 3 release caught this row by mistake.'
where id in ('6fb6e3df-c838-4245-87f5-28a0ebafea21','6e3a06a1-8225-47ab-a401-83148d52d115','ecba2ec7-d98e-464e-a633-8ef312cf3afa','42f80f61-9443-4301-b560-c7b4a9e16ee6','9d850ddb-1f0c-4c36-b3b3-18f0b749037c','410ad4d4-08ad-4154-be8b-5266cadc96e1','539257bb-a09d-4819-b269-443d95e277a5','c4d08601-4fe8-4349-9b9a-4a35d3bd542b','6dc99072-a7f1-4679-9f98-6a3049dc48ba','7f75bf25-c486-4186-96bb-17a2f9edac92','4dd20142-b2a6-4ec0-aa52-6d35ac191db5','f3fc1022-84b1-4642-aba5-6520559f3eab','b1d41673-49e6-4d7f-b2e8-3a4f59cf5381','eec6d502-ffaf-407a-8e97-d30bd989039b','b96f3eba-32af-4741-af12-f79307bbcc91','e42fb2b9-6618-4d8f-88ba-59cb249178c2') and ball_with = 'us' and coalesce(notes,'') not like '%[src:legacy-rehold-2026-12-03]%';
update fs_partners set website = 'https://www.chicago.gov/ward10',
  notes = coalesce(notes,'') || E'\n2026-12-03 [src:ward10-website-fix] website corrected to the ward page (was a site we do not use).'
where id = 'd216cb43-cfcb-4b53-ae36-034c08ae86a9' and website ilike '%obama%';
-- Verify: expect 16 re-held (or 0 if already applied), ward 10 website corrected.
select count(*) as rehold_16 from fs_partners where id in ('6fb6e3df-c838-4245-87f5-28a0ebafea21','6e3a06a1-8225-47ab-a401-83148d52d115','ecba2ec7-d98e-464e-a633-8ef312cf3afa','42f80f61-9443-4301-b560-c7b4a9e16ee6','9d850ddb-1f0c-4c36-b3b3-18f0b749037c','410ad4d4-08ad-4154-be8b-5266cadc96e1','539257bb-a09d-4819-b269-443d95e277a5','c4d08601-4fe8-4349-9b9a-4a35d3bd542b','6dc99072-a7f1-4679-9f98-6a3049dc48ba','7f75bf25-c486-4186-96bb-17a2f9edac92','4dd20142-b2a6-4ec0-aa52-6d35ac191db5','f3fc1022-84b1-4642-aba5-6520559f3eab','b1d41673-49e6-4d7f-b2e8-3a4f59cf5381','eec6d502-ffaf-407a-8e97-d30bd989039b','b96f3eba-32af-4741-af12-f79307bbcc91','e42fb2b9-6618-4d8f-88ba-59cb249178c2') and ball_with = 'cpd_hold';
select name, website from fs_partners where id = 'd216cb43-cfcb-4b53-ae36-034c08ae86a9';
-- Gate row: every Legacy row depends on it; give it a date so it is not orphaned (only if it carries a next step).
update fs_partners set next_step_due = '2026-12-14' where id = 'fc21556e-c021-4b8f-821e-53302166ff9f' and next_step_due is null and next_step is not null;
commit;
