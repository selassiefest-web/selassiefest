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

-- ─────────────────────────────────────────────────────────────────────────
-- Sign-in for editing (added Dec 20, 2026). Reading needs only the meeting link; editing needs a sign-in.
-- Who may sign in: the people in park_agenda.attendees (set out of band, never committed). They get an emailed
-- 6-digit code and a one-click link. The pending row is valid 30 minutes (5 wrong code tries), then the session lasts 30 days.
-- Every edit is recorded under the signed-in person's name. Private: RLS on, no policies, no anon access.
-- ─────────────────────────────────────────────────────────────────────────
create table if not exists park_agenda_logins (
  token uuid primary key default gen_random_uuid(),
  email text not null,
  code text not null,
  status text not null default 'pending' check (status in ('pending', 'active')),
  attempts int not null default 0,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '30 minutes')
);
alter table park_agenda_logins enable row level security;
revoke all on park_agenda_logins from anon, authenticated;
create index if not exists park_agenda_logins_email_idx on park_agenda_logins (lower(email));

create or replace function park_agenda_member(p_email text) returns text
language sql stable security definer set search_path = public as $$
  select a ->> 'n' from park_agenda p, jsonb_array_elements(p.attendees) a
   where p.id = 'park-supervisor-2026-12' and lower(a ->> 'e') = lower(p_email) limit 1
$$;

create or replace function park_agenda_login_new(p_email text)
returns table (o_token uuid, o_code text, o_name text)
language plpgsql security definer set search_path = public as $$
declare v_name text; v_n int; v_code text; v_token uuid;
begin
  v_name := park_agenda_member(p_email);
  if v_name is null then raise exception 'not_invited'; end if;
  select count(*) into v_n from park_agenda_logins where lower(email) = lower(p_email) and created_at > now() - interval '1 hour';
  if v_n >= 5 then raise exception 'rate'; end if;
  delete from park_agenda_logins where expires_at < now() - interval '7 days';
  v_code := lpad((('x' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 8))::bit(32)::bigint % 1000000)::text, 6, '0');
  insert into park_agenda_logins (email, code) values (lower(p_email), v_code) returning token into v_token;
  return query select v_token, v_code, v_name;
end $$;

-- Either the emailed link (p_token) or the typed code (p_email + p_code). Returns the session on success, nothing otherwise.
create or replace function park_agenda_login_verify(p_token uuid, p_email text, p_code text)
returns table (o_session uuid, o_name text)
language plpgsql security definer set search_path = public as $$
declare r park_agenda_logins%rowtype; v_name text;
begin
  if p_token is not null then
    update park_agenda_logins set status = 'active', expires_at = now() + interval '30 days'
     where token = p_token and status = 'pending' and expires_at > now() returning * into r;
    if not found then
      select * into r from park_agenda_logins where token = p_token and status = 'active' and expires_at > now();
    end if;
  else
    select * into r from park_agenda_logins
     where lower(email) = lower(coalesce(p_email, '')) and status = 'pending' and expires_at > now()
     order by created_at desc limit 1 for update;
    if found then
      if r.attempts >= 5 then return; end if;
      if r.code = coalesce(p_code, '') then
        update park_agenda_logins set status = 'active', expires_at = now() + interval '30 days' where token = r.token returning * into r;
      else
        update park_agenda_logins set attempts = attempts + 1 where token = r.token;
        return;
      end if;
    end if;
  end if;
  if r.token is null then return; end if;
  v_name := park_agenda_member(r.email);
  if v_name is null then return; end if;
  return query select r.token, v_name;
end $$;

create or replace function park_agenda_session(p_token uuid) returns text
language sql stable security definer set search_path = public as $$
  select park_agenda_member(l.email) from park_agenda_logins l
   where l.token = p_token and l.status = 'active' and l.expires_at > now()
$$;
revoke all on function park_agenda_member(text) from public, anon, authenticated;
revoke all on function park_agenda_login_new(text) from public, anon, authenticated;
revoke all on function park_agenda_login_verify(uuid, text, text) from public, anon, authenticated;
revoke all on function park_agenda_session(uuid) from public, anon, authenticated;
