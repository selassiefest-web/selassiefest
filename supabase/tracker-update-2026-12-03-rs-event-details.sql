-- 2026-12-03: registration page read. Replay-safe via [src:rs-event-20261203].
begin;
update fs_grant_deadlines set
  notes = concat_ws(chr(10), nullif(notes,''), 'Registration page (Griffin MSI): Sat Dec 12, 2026 10 am-2 pm; check-in 10, event 10:30, Youth Mixer/VIP reception 12-1 for ages 25 and under; light bites; free garage parking; advance registration required; checkbox waiver (liability, photo/film release) and a medical form by Dec 11 only if registering anyone under 18 without a parent. Stephen must accept the waiver himself. [src:rs-event-20261203]'),
  updated_at = now()
where id='38c4ff8b-f15a-4c28-9182-8093fb370263' and strpos(coalesce(notes,''),'[src:rs-event-20261203]')=0;
commit;
select count(*) from fs_grant_deadlines where id='38c4ff8b-f15a-4c28-9182-8093fb370263' and notes like '%rs-event-20261203%';
