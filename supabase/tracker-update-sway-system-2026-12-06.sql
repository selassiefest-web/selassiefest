-- Sway + XDJ-AN + Serato system finding (Stephen asked Dec 6, 2026). Safe to re-run. No AlphaTheta terms recorded.
begin;
insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select p.id, 'note',
 'Dec 6, 2026 SYSTEM FINDING (answers Audima''s "which controller works best with Sway"): Sway only works with DJ software on a computer, not standalone decks (Audima FAQ). Serato granted DJ Pro on 14 computers (Nov 23), and Serato DJ Pro is what allows MIDI mapping. The AlphaTheta XDJ-AN runs as a Serato DJ Pro controller over USB-C (SOURCE > SOFTWARE CONTROL; needs XDJ-AN firmware 1.10+ and Serato DJ Pro 4.0.9+, per Serato quickstart guide). So the instructor deck = one XDJ-AN + Lab laptop with Serato DJ Pro + Sway on a second USB port, Sway mapped in Serato MIDI assign mode. No extra Pioneer controller needed; DDJ-GRV6 (unlocks Serato Pro free per Serato page) is only a fallback. Ableton Live runs on the same laptop and Sway has Ableton remote scripts. Not tested by anyone with a Sway yet: test the day the Sway arrives. [src:sway-system-2026-12-06]',
 p.stage, 'stephen@selassiefest.com', 'Stephen Henry', now()
from fs_partners p where p.name like 'Audima Labs%'
 and not exists (select 1 from fs_partner_activity a where a.summary like '%[src:sway-system-2026-12-06]%');
select count(*) from fs_partner_activity where summary like '%[src:sway-system-2026-12-06]%';
commit;
