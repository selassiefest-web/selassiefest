-- Stephen, Mon Nov 30, 2026: "leave all nudges until this Friday" (Dec 4). Grant rows only.
-- Moves next_step_due; next_step gets a hold prefix. Old date and text appended to notes. Safe to re-run.
begin;

update fs_grant_deadlines g set
  next_step_due = '2026-12-04',
  next_step = 'NO NUDGE BEFORE Fri Dec 4, 2026 (Stephen, Nov 30); draft only, send only after Stephen says send. A reply that arrives sooner is handled the same day. Earlier step (its nudge dates are replaced by Dec 4): '||coalesce(g.next_step,'(none)'),
  notes = concat_ws(chr(10), nullif(g.notes,''),
    '2026-11-30: Stephen: leave all nudges until Friday Dec 4. Previous next_step_due '||g.next_step_due||'; previous next_step: '||coalesce(g.next_step,'(none)')||' [src:nudges-to-dec04]'),
  updated_at = now()
from (values
  ('06db1d00-db13-42da-81ba-bf16b308e00b'::uuid, 'ready', '2026-11-30'::date) /* Frankie Knuckles Foundation */,
  ('7fc0186e-1364-4d3f-bac1-5df510c708fd'::uuid, 'submitted', '2026-11-30'::date) /* LPMC Foundation */,
  ('df7926e4-abf2-4038-b15e-d158dbbae4bf'::uuid, 'submitted', '2026-11-30'::date) /* Prince Charitable Trusts */,
  ('ebb1afe5-1d4b-4dd4-a7b2-5bcdb6e9aa8c'::uuid, 'submitted', '2026-11-30'::date) /* Walmart / Sam's Club */,
  ('1536294b-1312-4d23-835f-98e4b7ab0864'::uuid, 'submitted', '2026-12-01'::date) /* Busey Bank */,
  ('dc25d586-f390-4553-964a-01fd8090c8e1'::uuid, 'drafting', '2026-12-01'::date) /* Joyce Foundation */,
  ('e95fcd7b-e7eb-4976-8c07-a3fd7dbdf9d5'::uuid, 'awarded', '2026-12-01'::date) /* Shure */,
  ('88468f2f-0dd2-45d9-b3ea-9c750cf997c0'::uuid, 'submitted', '2026-12-01'::date) /* The Kresge Foundation */,
  ('2508b7fb-42de-4c95-8b9d-1154b468f620'::uuid, 'submitted', '2026-12-01'::date) /* Wallace Foundation */,
  ('ad4a1484-d980-4972-87a3-5712f388acfd'::uuid, 'submitted', '2026-12-02'::date) /* CHAUVET DJ */,
  ('84dbf68e-238e-4553-b27a-942e0add164d'::uuid, 'to_research', '2026-12-02'::date) /* Chicago Bulls Community Assist Fund (a McCormick Foundation fund) */,
  ('acf259fe-568c-407d-a2f9-b4b61ef2ed46'::uuid, 'ready', '2026-12-02'::date) /* ComEd / League of Chicago Theatres */,
  ('90726f1a-d282-4981-b441-1ea2cef8f593'::uuid, 'submitted', '2026-12-02'::date) /* Illinois Humanities */,
  ('27809596-c036-4007-8aa1-bc1239138800'::uuid, 'drafting', '2026-12-02'::date) /* NAMM Foundation */,
  ('d80a476f-ce3c-4afa-b686-30065b45266f'::uuid, 'submitted', '2026-12-02'::date) /* PCs for People */,
  ('fb277887-9f0d-441f-9967-37fa7f6c58bf'::uuid, 'ready', '2026-12-02'::date) /* Pritzker Traubert Foundation */,
  ('e797da22-4502-4169-ae2c-1bc1ba732244'::uuid, 'ready', '2026-12-02'::date) /* Roland */,
  ('9293acbf-a6e5-44db-9f5d-0687000ee953'::uuid, 'submitted', '2026-12-03'::date) /* Archer Daniels Midland */,
  ('f251c8a6-f843-4965-9ef7-03572bc250e1'::uuid, 'submitted', '2026-12-03'::date) /* Dreyer's Grand Ice Cream (Edy's, Drumstick, Outshine) / Froneri */,
  ('1de3d9d8-99c5-4bc4-a313-94b7d372b691'::uuid, 'submitted', '2026-12-03'::date) /* Haagen-Dazs / Froneri */,
  ('9b5e05b5-77e2-46bd-83d0-f616ae11dffa'::uuid, 'submitted', '2026-12-03'::date) /* Sennheiser */,
  ('40bdd4a5-e420-417c-a4ea-3172d93bcd0b'::uuid, 'submitted', '2026-12-03'::date) /* SocialWorks (Chance the Rapper) */
) v(id, status, old_due)
where g.id = v.id and g.status = v.status and g.next_step_due = v.old_due
  and strpos(coalesce(g.notes,''), '[src:nudges-to-dec04]') = 0;

-- Companion rows that wait on the Rebuild follow-up (partner df05922a moves to Dec 4)
update fs_grant_deadlines g set
  next_step_due = '2026-12-04',
  next_step = 'Moved with the Rebuild follow-up, now Fri Dec 4 (Stephen, Nov 30): no park or revisit decision before then. Earlier step (its Dec 2 date is replaced): '||coalesce(g.next_step,'(none)'),
  notes = concat_ws(chr(10), nullif(g.notes,''),
    '2026-11-30: aligned with the Rebuild nudge hold. Previous next_step_due '||g.next_step_due||'; previous next_step: '||coalesce(g.next_step,'(none)')||' [src:nudges-to-dec04]'),
  updated_at = now()
where g.id in ('1d1db2f7-40c3-4594-928e-12bb2e27ed21','b32c816f-bdfa-42b5-869e-45b17f4a7eae','d496bdc7-ea3e-4045-b728-0114eadd56cb','2590e614-8a93-47e5-9183-f231a9deef18','8b426b40-c5c0-4770-82a9-30a018d297e8')
  and g.status = 'drafting' and g.next_step_due = '2026-12-02'
  and strpos(coalesce(g.notes,''), '[src:nudges-to-dec04]') = 0;

commit;

-- Verify: expect 27 rows, due 2026-12-04, tagged = true
select funder, status, next_step_due, strpos(coalesce(notes,''), '[src:nudges-to-dec04]') > 0 as tagged
from fs_grant_deadlines
where id in (
  '1d1db2f7-40c3-4594-928e-12bb2e27ed21','b32c816f-bdfa-42b5-869e-45b17f4a7eae','d496bdc7-ea3e-4045-b728-0114eadd56cb','2590e614-8a93-47e5-9183-f231a9deef18','8b426b40-c5c0-4770-82a9-30a018d297e8',
  '06db1d00-db13-42da-81ba-bf16b308e00b',
  '7fc0186e-1364-4d3f-bac1-5df510c708fd',
  'df7926e4-abf2-4038-b15e-d158dbbae4bf',
  'ebb1afe5-1d4b-4dd4-a7b2-5bcdb6e9aa8c',
  '1536294b-1312-4d23-835f-98e4b7ab0864',
  'dc25d586-f390-4553-964a-01fd8090c8e1',
  'e95fcd7b-e7eb-4976-8c07-a3fd7dbdf9d5',
  '88468f2f-0dd2-45d9-b3ea-9c750cf997c0',
  '2508b7fb-42de-4c95-8b9d-1154b468f620',
  'ad4a1484-d980-4972-87a3-5712f388acfd',
  '84dbf68e-238e-4553-b27a-942e0add164d',
  'acf259fe-568c-407d-a2f9-b4b61ef2ed46',
  '90726f1a-d282-4981-b441-1ea2cef8f593',
  '27809596-c036-4007-8aa1-bc1239138800',
  'd80a476f-ce3c-4afa-b686-30065b45266f',
  'fb277887-9f0d-441f-9967-37fa7f6c58bf',
  'e797da22-4502-4169-ae2c-1bc1ba732244',
  '9293acbf-a6e5-44db-9f5d-0687000ee953',
  'f251c8a6-f843-4965-9ef7-03572bc250e1',
  '1de3d9d8-99c5-4bc4-a313-94b7d372b691',
  '9b5e05b5-77e2-46bd-83d0-f616ae11dffa',
  '40bdd4a5-e420-417c-a4ea-3172d93bcd0b'
)
order by tagged, funder;
