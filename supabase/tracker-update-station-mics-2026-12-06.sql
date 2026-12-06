-- Stephen, Dec 6, 2026: buy 13 station mics (one per station). Shure donated 2 SM58-LC (go to the room PA). Safe to re-run.
begin;
insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select p.id,'note','Dec 6, 2026 (Stephen, in chat): the Lab will BUY 13 station microphones (Shure SM58-LC, $89 each at Sweetwater) plus 13 XLR to 1/4-inch TRS cables ($26.95 each): $1,507 at list, so every student practices mic care at their own deck. Shure''s 2 donated SM58-LC go to the room PA. Not a request to Shure; equipment total now $55,787, first year $130,910. [src:station-mics-2026-12-06]',p.stage,'stephen@selassiefest.com','Stephen Henry',now()
from fs_partners p where p.name ilike 'Shure%' and not exists (select 1 from fs_partner_activity a where a.summary like '%[src:station-mics-2026-12-06]%');
select count(*) from fs_partner_activity where summary like '%[src:station-mics-2026-12-06]%';
commit;
