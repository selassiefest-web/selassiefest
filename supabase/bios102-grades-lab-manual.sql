-- BIOS102 gradebook: add the "Lab manual (extra credit)" column (0 to 5).
-- Scores live in bios102_grade_rows.data->'ec_lab_manual'; no function changes needed.
-- Safe to re-run: adds the column only where it is missing; touches no student scores.
begin;

update bios102_grade_sets
set columns = columns || jsonb_build_array(jsonb_build_object(
      'key', 'ec_lab_manual', 'label', 'Lab manual (extra credit)',
      'max', 5, 'group', 'Extra credit', 'extra', true)),
    updated_at = now()
where name = 'BIOS 102 L082 - Fall 2026'
  and not columns @> '[{"key":"ec_lab_manual"}]'::jsonb;

commit;

select s.name,
       s.columns -> -1 as last_column,
       count(r.*) as students,
       count(*) filter (where r.data ? 'items') as students_with_item_lists,
       count(*) filter (where jsonb_typeof(r.data -> 'ec_lab_manual') = 'number') as lab_manual_scores
from bios102_grade_sets s join bios102_grade_rows r on r.set_id = s.id
group by s.id, s.name, s.columns;
