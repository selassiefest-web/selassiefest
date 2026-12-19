-- Shared live state for the Park Supervisor meeting page (rti/park-supervisor-agenda/).
-- Private table: RLS on, no policies; only the park-agenda Edge Function (service role) reads or writes it,
-- and only with the page key (secret PARK_AGENDA_KEY, never committed).
create table if not exists park_agenda (
  id text primary key,
  units jsonb not null default '{}',
  rev bigint not null default 0,
  updated_at timestamptz not null default now()
);
alter table park_agenda enable row level security;
revoke all on park_agenda from anon, authenticated;
insert into park_agenda (id) values ('park-supervisor-2026-12') on conflict do nothing;
create or replace function park_agenda_merge(p_units jsonb) returns bigint
language sql security definer set search_path = public as $$
  update park_agenda set units = units || coalesce(p_units, '{}'::jsonb), rev = rev + 1, updated_at = now()
  where id = 'park-supervisor-2026-12' returning rev
$$;
revoke all on function park_agenda_merge(jsonb) from public, anon, authenticated;
