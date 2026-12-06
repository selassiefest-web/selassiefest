-- Stephen, Dec 6, 2026: curriculum v3 approved and published (pathways, Scratch Lab, lane stamps). Safe to re-run.
begin;
insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select p.id,'note','Dec 6, 2026 (Stephen, in chat): Rainbow DJ Lab curriculum v3 approved and published on the DJ Lab site and live app data. Mission 9 = Serato, Hot Cues, Loops and Word Flip (Serato DJ Pro, Sway as extension); Mission 10 = Scratch Lab (baby scratch; fast cuts on the 3 DDJ-FLX10 stations). Missions 12 and 13 each have one lane-choice stamp. Audima guest class (Mar 30, 2027, Mission 9) unchanged and still pending. [src:curriculum-v3-2026-12-06]',p.stage,'stephen@selassiefest.com','Stephen Henry',now()
from fs_partners p where p.name like 'Audima Labs%' and not exists (select 1 from fs_partner_activity a where a.summary like '%[src:curriculum-v3-2026-12-06]%');
select count(*) from fs_partner_activity where summary like '%[src:curriculum-v3-2026-12-06]%';
commit;
