-- 2026-12-04 partner tracker repair. Replay-safe: every update is guarded by the old value.
-- Only dates, decision dates and last-contact fills. No stage, status or amount changes.
begin;

-- A. Past-due partner next steps re-dated (old date kept in notes)
with m(nm, old_d, new_d) as (values
 ('160 Driving Academy','2026-11-23','2026-12-07'),
 ('Old Republic International','2026-11-23','2026-12-07'),
 ('Deed (Bonterra)','2026-11-24','2026-12-07'),
 ('Taproot Foundation','2026-11-24','2026-12-09'),
 ('South Shore Works (South Shore Planning and Preservation Coalition)','2026-11-24','2026-12-07'),
 ('Southwest Airlines','2026-11-24','2026-12-07'),
 ('Tropic Island Jerk Chicken','2026-11-27','2026-12-14'),
 ('Jerky Jerk','2026-11-27','2026-12-14'),
 ('Chicago DFSS Youth Services: My CHI. My Future. public inbox','2026-12-01','2026-12-08'),
 ('Oriental Trading','2026-12-01','2026-12-07'),
 ('Chicago White Sox Charities','2026-12-01','2026-12-07'),
 ('Pep Rally Takeover','2026-12-02','2026-12-07'))
update fs_partners p set
  notes = concat_ws(chr(10), nullif(p.notes,''), '[2026-12-04 repair] next_step_due moved '||m.old_d||' -> '||m.new_d||' (date had passed, nothing logged as done). [src:partner-repair-20261204]'),
  next_step_due = m.new_d::date, updated_at = now()
from m where p.name = m.nm and p.next_step_due = m.old_d::date
  and strpos(coalesce(p.notes,''),'[src:partner-repair-20261204]')=0;

-- B. Declined grants missing a decision date (dates are in their own notes)
update fs_grant_deadlines set decision_on='2026-12-04', updated_at=now()
 where funder='Consumers Credit Union' and status='declined' and decision_on is null;
update fs_grant_deadlines set decision_on='2026-11-02', updated_at=now()
 where funder='Fox Valley Farms' and status='declined' and decision_on is null;

-- C. Past-due grant next steps re-dated
with g(f, st, old_d, new_d) as (values
 ('Illinois Department of Commerce and Economic Opportunity (DCEO)','drafting','2026-12-01','2026-12-08'),
 ('Kraft Heinz','drafting','2026-12-01','2026-12-08'),
 ('Oriental Trading','drafting','2026-12-01','2026-12-07'),
 ('Reimagining the Civic Commons','drafting','2026-12-01','2026-12-08'),
 ('Strong Mind Strong Body Foundation','drafting','2026-12-02','2026-12-08'),
 ('The Theresa Foundation','drafting','2026-12-01','2026-12-08'),
 ('TransUnion','drafting','2026-12-01','2026-12-08'),
 ('Old Republic International','ready','2026-11-23','2026-12-07'),
 ('Wells Enterprises (Blue Bunny, Bomb Pop, Halo Top)','submitted','2026-12-01','2026-12-08'),
 ('Bally''s Chicago (casino community giving)','to_research','2026-12-02','2026-12-11'),
 ('Boeing (corporate giving)','to_research','2026-12-02','2026-12-11'),
 ('Mariano''s / Roundy''s Fund (Kroger)','to_research','2026-12-01','2026-12-11'),
 ('Motorola Solutions Foundation','to_research','2026-12-02','2026-12-11'),
 ('Nike (community giving)','to_research','2026-12-02','2026-12-11'),
 ('Partnership for Safe and Peaceful Communities (PSPC): Chicago Fund','to_research','2026-12-01','2026-12-11'),
 ('Taproot Foundation','to_research','2026-11-24','2026-12-09'))
update fs_grant_deadlines d set
  notes = concat_ws(chr(10), nullif(d.notes,''), '[2026-12-04 repair] next_step_due moved '||g.old_d||' -> '||g.new_d||' (date had passed). [src:grant-repair-20261204]'),
  next_step_due = g.new_d::date, updated_at = now()
from g where d.funder=g.f and d.status=g.st and d.next_step_due=g.old_d::date
  and strpos(coalesce(d.notes,''),'[src:grant-repair-20261204]')=0;

-- D. last_contact_at missing where activity exists (use latest activity date)
update fs_partners p set last_contact_at = x.mx, updated_at=now()
from (select partner_id, max(created_at) mx from fs_partner_activity group by 1) x
where x.partner_id=p.id and p.last_contact_at is null and p.stage not in ('not_contacted','not_qualified');

commit;

select 'partner pastdue' k, count(*) from fs_partners where next_step_due < current_date
union all select 'grant pastdue active', count(*) from fs_grant_deadlines where next_step_due<current_date and status not in ('skip','not_eligible','declined')
union all select 'declined no dec date', count(*) from fs_grant_deadlines where status='declined' and decision_on is null
union all select 'active no last_contact', count(*) from fs_partners where last_contact_at is null and stage not in ('not_contacted','not_qualified');
