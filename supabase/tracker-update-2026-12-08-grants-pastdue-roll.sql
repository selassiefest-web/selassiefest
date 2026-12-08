-- Autopilot Dec 8, 2026: roll every past-due grant next_step_due to a staggered future weekday; text kept, ROLLED prefix added. Re-runnable.
begin;
with t as (
 select id, case when status in ('ready','drafting','to_research') then 0 when status in ('submitted') then 1 else 2 end g,
   row_number() over (partition by case when status in ('ready','drafting','to_research') then 0 when status in ('submitted') then 1 else 2 end order by funder, id) rn
 from fs_grant_deadlines where active is not false and next_step_due < date '2026-12-08'
), d as (
 select id, case g
  when 0 then (array['2026-12-09','2026-12-10','2026-12-11'])[1+rn%3]
  when 1 then (array['2026-12-15','2026-12-16','2026-12-17','2026-12-18'])[1+rn%4]
  else '2026-12-21' end::date nd from t)
update fs_grant_deadlines g set next_step_due=d.nd,
 next_step='ROLLED Dec 8, 2026 (autopilot: old due date passed with no reply logged; file or follow up online on the new date, drafts for Stephen to send): '||coalesce(g.next_step,''),
 updated_at=now()
from d where g.id=d.id;
commit;
select count(*) still_past from fs_grant_deadlines where active is not false and next_step_due < date '2026-12-08';
