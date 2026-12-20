-- Shared live state for the Park Supervisor meeting page (rti/park-supervisor-agenda/).
-- Private table: RLS on, no policies, no anon or authenticated access; only the park-agenda Edge Function
-- (service role) reads or writes it, and only with the page key (secret PARK_AGENDA_KEY, never committed).
-- No personal data lives in this file. The invite attendee list (column attendees) and any seeded text are set out of band.
--
-- units:    { "<permanent field name>": { "v": value, "r": revision that wrote it, "by": who, "t": when } }
-- adds:     { "<question or row id>": { "kind": "q"|"row", "sec": section id } }   (added by people on the page)
-- dels:     { "<question id>": {} }                                                 (deleted by people on the page)
-- presence: { "<client id>": { "name", "field", "ts" } }                           (who is typing where, expires fast)
-- A save of a unit carries the revision it was based on ("base"). If someone else saved that unit since, the save is
-- NOT applied and the unit comes back in "conflicts", so nobody is ever overwritten silently.
create table if not exists park_agenda (
  id text primary key,
  units jsonb not null default '{}',
  adds jsonb not null default '{}',
  dels jsonb not null default '{}',
  presence jsonb not null default '{}',
  attendees jsonb not null default '[]',
  rev bigint not null default 0,
  updated_at timestamptz not null default now()
);
alter table park_agenda add column if not exists adds jsonb not null default '{}';
alter table park_agenda add column if not exists dels jsonb not null default '{}';
alter table park_agenda add column if not exists presence jsonb not null default '{}';
alter table park_agenda add column if not exists attendees jsonb not null default '[]';
alter table park_agenda enable row level security;
revoke all on park_agenda from anon, authenticated;
insert into park_agenda (id) values ('park-supervisor-2026-12') on conflict do nothing;

drop function if exists park_agenda_merge(jsonb);
drop function if exists park_agenda_merge(jsonb, jsonb, jsonb);

create or replace function park_agenda_apply(p_name text, p_cid text, p_units jsonb, p_adds jsonb, p_dels jsonb, p_presence jsonb)
returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  r park_agenda%rowtype;
  k text;
  u jsonb;
  cur jsonb;
  conflicts jsonb := '[]'::jsonb;
  nr bigint;
  changed boolean := false;
  now_s double precision := extract(epoch from now());
begin
  select * into r from park_agenda where id = 'park-supervisor-2026-12' for update;
  nr := r.rev + 1;
  for k, u in select * from jsonb_each(coalesce(p_units, '{}'::jsonb)) loop
    cur := r.units -> k;
    if (u ? 'force') or coalesce((cur ->> 'r')::bigint, 0) = coalesce((u ->> 'base')::bigint, 0) then
      r.units := r.units || jsonb_build_object(k, jsonb_build_object('v', u -> 'v', 'r', nr, 'by', p_name, 't', now()));
      changed := true;
    else
      conflicts := conflicts || to_jsonb(k);
    end if;
  end loop;
  if coalesce(p_adds, '{}'::jsonb) <> '{}'::jsonb then r.adds := r.adds || p_adds; changed := true; end if;
  if coalesce(p_dels, '{}'::jsonb) <> '{}'::jsonb then r.dels := r.dels || p_dels; changed := true; end if;
  -- presence: drop stale entries, then set or clear this client's entry
  r.presence := coalesce((select jsonb_object_agg(key, value) from jsonb_each(r.presence)
                          where (value ->> 'ts')::double precision > now_s - 30), '{}'::jsonb) - p_cid;
  if p_presence is not null and nullif(p_presence ->> 'field', '') is not null then
    r.presence := r.presence || jsonb_build_object(p_cid, jsonb_build_object('name', p_name, 'field', p_presence ->> 'field', 'ts', now_s));
  end if;
  update park_agenda set units = r.units, adds = r.adds, dels = r.dels, presence = r.presence,
    rev = case when changed then nr else r.rev end, updated_at = case when changed then now() else r.updated_at end
  where id = r.id;
  return jsonb_build_object('conflicts', conflicts);
end $$;
revoke all on function park_agenda_apply(text, text, jsonb, jsonb, jsonb, jsonb) from public, anon, authenticated;
