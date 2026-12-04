-- Walk reset (Stephen, Dec 4, 2026): "nothing was delivered, we are starting from scratch."
-- The Nov 3 cleanup inferred "letter delivered" from next-step text; no letter was ever hand-delivered.
-- Resets the parked walk-stop rows to not_contacted for the Mon Dec 7, 2026 walk. Safe to re-run (keyed on the old PARKED text).
begin;
create temp table walk_ids on commit drop as
select id from fs_partners
where ball_with = 'parked'
  and (next_step like 'PARKED (Nov 19 online-only rule)%' or next_step like 'Parked: no electronic route%')
  and address ~ 'Chicago, IL'
  and last_contact_at is null
  and category in ('Small business','Restaurant & food','Faith','School','Child care','Arts & culture','Health & seniors','Community org');

insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name)
select p.id, 'stage', 'Stephen, Dec 4, 2026: no letter was ever hand-delivered to this stop; the "delivered" note came from a Nov 3 cleanup inference. Reset to not_contacted and ball with us for the Mon Dec 7, 2026 walk (flyer with sign-up QR).', 'not_contacted', 'stephen@selassiefest.com', 'Stephen Henry'
from fs_partners p join walk_ids w on w.id = p.id;

update fs_partners p set stage = 'not_contacted', ball_with = 'us', next_step_due = date '2026-12-07',
  next_step = 'Mon Dec 7 walk: hand over the Rainbow DJ Lab flyer (QR to selassiefest.com/join) and ask for the owner or manager name and email. No letter was ever delivered here.'
from walk_ids w where w.id = p.id;

-- Walk page load: Monday Dec 7 stops (plus anything already logged on the walk).
create or replace function fs_walk_load(p_session uuid)
returns jsonb language plpgsql security definer set search_path = public stable as $$
declare u record;
begin
  select * into u from fs_partner_session_user(p_session);
  return jsonb_build_object(
    'partners', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', p.id, 'name', p.name, 'category', p.category, 'address', p.address, 'phone', p.phone,
        'stage', p.stage, 'next_step', p.next_step, 'next_step_due', p.next_step_due, 'hours_note', p.hours_note,
        'pitch_key', p.pitch_key,
        'walk_last', (select a.summary from fs_partner_activity a where a.partner_id = p.id and a.summary like 'Walk %' order by a.created_at desc limit 1),
        'walk_log', (select coalesce(jsonb_agg(jsonb_build_object('by', a.by_name, 'at', a.created_at, 'text', a.summary) order by a.created_at desc), '[]'::jsonb) from fs_partner_activity a where a.partner_id = p.id and a.summary like 'Walk %'),
        'walk_by', (select a.by_name from fs_partner_activity a where a.partner_id = p.id and a.summary like 'Walk %' order by a.created_at desc limit 1),
        'walk_at', (select a.created_at from fs_partner_activity a where a.partner_id = p.id and a.summary like 'Walk %' order by a.created_at desc limit 1),
        'scans', (select count(*) from fs_partner_scans s where s.pitch_key = p.pitch_key),
        'scan_last', (select max(s.created_at) from fs_partner_scans s where s.pitch_key = p.pitch_key)
      ) order by p.name)
      from fs_partners p
      where p.next_step like 'Mon Dec 7 walk:%'
         or exists (select 1 from fs_partner_activity a where a.partner_id = p.id and a.summary like 'Walk %')
    ), '[]'::jsonb)
  );
end $$;
commit;
select stage, ball_with, next_step_due, count(*) from fs_partners where next_step like 'Mon Dec 7 walk:%' group by 1,2,3;
