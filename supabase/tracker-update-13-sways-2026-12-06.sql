-- Stephen, Dec 6, 2026 (chat): we are getting 13 Sways, one per station. Safe to re-run.
begin;
insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select p.id,'note','Dec 6, 2026 (Stephen, in chat): the Lab is getting 13 Sways, one at every station (not one shared Sway). Per-unit price and Audima terms for 13 are not stated; the budget carries 13 kits at $777 each ($10,101: $615 + power supply, cables, surge protector), equipment $52,380, first year $127,503, pending Audima confirmation. [src:13-sways-2026-12-06]',p.stage,'stephen@selassiefest.com','Stephen Henry',now()
from fs_partners p where p.name like 'Audima Labs%' and not exists (select 1 from fs_partner_activity a where a.summary like '%[src:13-sways-2026-12-06]%');
select count(*) from fs_partner_activity where summary like '%[src:13-sways-2026-12-06]%';
commit;
