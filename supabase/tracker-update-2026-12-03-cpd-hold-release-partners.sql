-- Stephen confirmed Dec 3, 2026: CPD Partnership #8134 approval is the CPD GO.
-- Releases cpd_hold partner rows to us, EXCEPT the Rainbow Legacy dependants (Parade of the States, governors, Guard, veterans, elected-official research),
-- which stay held until the Aug 29, 2027 / memorial request (gate row fc21556e) is answered. Re-runnable.
begin;
update fs_partners set
  ball_with = 'us',
  next_step_due = current_date,
  notes = coalesce(notes,'') || E'\n2026-12-03: CPD GO received (Partnership #8134 approved Dec 3, 2026), hold released.'
where ball_with = 'cpd_hold'
  and (name ilike '%Dunes%' or not (
       name ilike '%obama%' or name ilike '%rainbow beach pac%' or name ilike 'Parade of the States%'
    or next_step ilike '%after Park District approval%' or next_step ilike '%Aug 29%'
    or name ilike '%governor%' or name ilike '%national guard%' or name ilike '%infantry%'
    or name ilike '%veteran%' or next_step ilike '%memorial%' or name ilike '%Coast Guard%'
    or name ilike '%Naval%' or name ilike '%Navy%' or name ilike '%Duckworth%' or name ilike '%NAACP%'
    or name ilike '%Jesse Brown%' or name ilike '%Cook County Board%' or name ilike '%Rainbow Division%'));
select ball_with, count(*) from fs_partners where ball_with in ('cpd_hold','us') and (notes like '%2026-12-03: CPD GO received%' or ball_with='cpd_hold') group by 1;
commit;
