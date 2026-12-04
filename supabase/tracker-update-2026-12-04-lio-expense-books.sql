-- Dec 3, 2026: LIO general liability payment $698.63 ($675.00 balance + $23.63 fee), Chase Ink card 8759 (Stephen, Dec 4). Ref RURB2F, policy LIO1100198319-00. Safe to re-run.
begin;
update rti_fin_books set data = jsonb_set(data, '{txns}', (data->'txns') || jsonb_build_array(jsonb_build_object(
  'date','2026-12-03','kind','expense','party','LIO Insurance (general liability, policy LIO1100198319-00)',
  'amount',-698.63,'method','Chase Ink card','source','Card 8759','program','General','category','Insurance',
  'note','Payment ref RURB2F: $675.00 balance + $23.63 card fee. Paid Dec 3, 2026 11:56 pm CT.'))),
  updated_at = now()
where id='fy2026' and not exists (select 1 from jsonb_array_elements(data->'txns') t where t->>'note' like '%RURB2F%');
select jsonb_array_length(data->'txns') n, (select t::text from jsonb_array_elements(data->'txns') t where t->>'note' like '%RURB2F%') row from rti_fin_books where id='fy2026';
commit;
