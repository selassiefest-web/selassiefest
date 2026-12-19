-- Park Supervisor page: shared adds and deletes of whole questions (same idea as venue_agenda).
alter table park_agenda add column if not exists adds jsonb not null default '{}';
alter table park_agenda add column if not exists dels jsonb not null default '{}';
drop function if exists park_agenda_merge(jsonb);
create or replace function park_agenda_merge(p_units jsonb, p_adds jsonb, p_dels jsonb) returns bigint
language sql security definer set search_path = public as $$
  update park_agenda set units = units || coalesce(p_units, '{}'::jsonb), adds = adds || coalesce(p_adds, '{}'::jsonb),
    dels = dels || coalesce(p_dels, '{}'::jsonb), rev = rev + 1, updated_at = now()
  where id = 'park-supervisor-2026-12' returning rev
$$;
revoke all on function park_agenda_merge(jsonb, jsonb, jsonb) from public, anon, authenticated;
