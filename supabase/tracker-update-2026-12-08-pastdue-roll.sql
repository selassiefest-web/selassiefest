-- Autopilot Dec 8, 2026: roll every past-due partner next_step_due (all rows with a due date before Dec 8, not parked) to a staggered future weekday.
-- Text is kept; a visible ROLLED prefix is added. Re-runnable: rows already rolled have a future date and are not selected.
begin;
with t as (
 select id, case when stage in ('in_conversation','committed','confirmed','meeting_set') then 0
                 when stage='reached_out' and ball_with='us' then 1
                 when stage='reached_out' then 2 else 3 end g,
        row_number() over (partition by case when stage in ('in_conversation','committed','confirmed','meeting_set') then 0
                 when stage='reached_out' and ball_with='us' then 1
                 when stage='reached_out' then 2 else 3 end order by name, id) rn
 from fs_partners where next_step_due < date '2026-12-08' and coalesce(ball_with,'')<>'parked'
), d as (
 select id, case g
   when 0 then (array['2026-12-09','2026-12-10'])[1+rn%2]
   when 1 then (array['2026-12-10','2026-12-11','2026-12-14','2026-12-15'])[1+rn%4]
   when 2 then (array['2026-12-14','2026-12-15','2026-12-16','2026-12-17','2026-12-18'])[1+rn%5]
   else (array['2026-12-15','2026-12-16','2026-12-17','2026-12-18','2026-12-21','2026-12-22'])[1+rn%6] end::date nd
 from t)
update fs_partners p set next_step_due=d.nd,
  next_step='ROLLED Dec 8, 2026 (autopilot: the old due date passed with no reply logged; new date is a working-day slot, online only, drafts for Stephen to send): '||coalesce(p.next_step,'')
from d where p.id=d.id;
commit;
select count(*) still_past from fs_partners where next_step_due < date '2026-12-08' and coalesce(ball_with,'')<>'parked';
select next_step_due::text d, count(*) from fs_partners where next_step like 'ROLLED Dec 8, 2026%' group by 1 order by 1;
