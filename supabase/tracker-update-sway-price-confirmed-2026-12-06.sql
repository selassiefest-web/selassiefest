-- Stephen, Dec 6, 2026 (chat): the Sway price is CONFIRMED for all 13 units. Safe to re-run.
begin;
insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select p.id,'note','CONFIRMED by Stephen Dec 6, 2026: the Audima Batch 5 Sway price ($615 per unit) is confirmed for all 13 Sways, one at every station. Do not question or re-ask it. Budget: 13 kits at $777 each ($615 + power supply, cables, surge protector) = $10,101; equipment $52,380; first year $127,503. Supersedes the "pending Audima confirmation" wording in [src:13-sways-2026-12-06]. [src:sway-price-confirmed-2026-12-06]',p.stage,'stephen@selassiefest.com','Stephen Henry',now()
from fs_partners p where p.name like 'Audima Labs%' and not exists (select 1 from fs_partner_activity a where a.summary like '%[src:sway-price-confirmed-2026-12-06]%');
select count(*) from fs_partner_activity where summary like '%[src:sway-price-confirmed-2026-12-06]%';
commit;
