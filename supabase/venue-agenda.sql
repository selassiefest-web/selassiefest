-- Shared live meeting page (rti/venue-partner-agenda/). Table is private: RLS on, no policies; only the venue-agenda Edge Function (service role) reads or writes it, and only with the meeting key (secret VENUE_AGENDA_KEY, never committed).
create table if not exists venue_agenda (
  id text primary key,
  units jsonb not null default '{}',
  adds jsonb not null default '{}',
  dels jsonb not null default '{}',
  rev bigint not null default 0,
  updated_at timestamptz not null default now()
);
alter table venue_agenda enable row level security;
insert into venue_agenda (id) values ('lost-boyz-2026-12') on conflict do nothing;
create or replace function venue_agenda_merge(p_units jsonb, p_adds jsonb, p_dels jsonb) returns bigint
language sql security definer set search_path = public as $$
  update venue_agenda set units = units || coalesce(p_units, '{}'::jsonb), adds = adds || coalesce(p_adds, '{}'::jsonb),
    dels = dels || coalesce(p_dels, '{}'::jsonb), rev = rev + 1, updated_at = now()
  where id = 'lost-boyz-2026-12' returning rev
$$;
revoke all on function venue_agenda_merge(jsonb, jsonb, jsonb) from public, anon, authenticated;
