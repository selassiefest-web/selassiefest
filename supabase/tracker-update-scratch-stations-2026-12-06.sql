-- Stephen, Dec 6, 2026: station mix = 10 XDJ-AN + 3 DDJ-FLX10 (scratch / fast-cut stations). Safe to re-run.
begin;
insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select p.id,'note','Dec 6, 2026 (Stephen, in chat): Lab station mix is 10 XDJ-AN + 3 DDJ-FLX10 (scratch and fast-cut stations; 206 mm mechanical jogs, MAGVEL crossfader, 2 mics, Serato Pro hardware unlock). Verified: all four candidate decks scratch in Vinyl mode; XDJ-AN has 132 mm touch jogs and a reported crossfader dead zone (firmware 1.13 improved cut lag, remaining travel unverified: test one unit before grading fast cuts). Budget: decks $17,177 (10 x $1,199 + 3 x $1,729 list), equipment $54,129, first year $129,252. Orders use the private AlphaTheta arrangement; do not publish its terms. Curriculum scratch skill NOT yet added (waiting on Stephen). [src:scratch-stations-2026-12-06]',p.stage,'stephen@selassiefest.com','Stephen Henry',now()
from fs_partners p where p.name ilike 'AlphaTheta%' and not exists (select 1 from fs_partner_activity a where a.summary like '%[src:scratch-stations-2026-12-06]%');
select count(*) from fs_partner_activity where summary like '%[src:scratch-stations-2026-12-06]%';
commit;
