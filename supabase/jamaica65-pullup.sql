-- Jamaica 65 globe: "Pull Up" (I'm going) sign-ups.
-- Apply to the live project as a targeted block:  supabase db query --linked -f supabase/jamaica65-pullup.sql
-- Contains schema and function code only, no personal data.
--
-- WHO CAN READ: nobody through the website. j65_pullups has row-level security and no policies, and all rights are
-- revoked from anon and authenticated. The website can only call the functions below, which return counts and the
-- display names people chose to show. Emails stay private (staff read them with the project's own credentials).
-- WHO CAN WRITE: anyone, only through j65_pullup_add (validated and rate limited). Nobody can edit or read other rows.

create table if not exists j65_pullups (
  id          uuid primary key default gen_random_uuid(),
  event_id    uuid not null references j65_events(id) on delete cascade,
  name        text not null,
  show_name   boolean not null default false,
  party       int  not null default 1 check (party between 1 and 10),
  email       text,
  remind      boolean not null default false,
  token_hash  text not null,
  hidden      boolean not null default false,
  created_at  timestamptz not null default now(),
  cancelled_at timestamptz
);
create index if not exists j65_pullups_event on j65_pullups (event_id) where cancelled_at is null;
create unique index if not exists j65_pullups_one_per_email on j65_pullups (event_id, lower(email)) where email is not null and cancelled_at is null;
alter table j65_pullups enable row level security;
revoke all on j65_pullups from anon, authenticated;

-- Say "I'm pulling up". Returns a private cancel token, shown once to the person.
create or replace function j65_pullup_add(p_event_id uuid, p_name text, p_party int, p_show boolean, p_email text, p_remind boolean)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare v_name text; v_email text; v_tok text; v_id uuid; v_n int; v_p int;
begin
  if not exists (select 1 from j65_events where id = p_event_id and visible) then
    raise exception 'That celebration could not be found.';
  end if;
  v_name := j65_clean(p_name, 40);
  if v_name is null then raise exception 'Please add a first name or nickname.'; end if;
  if p_party is null or p_party < 1 or p_party > 10 then raise exception 'Choose 1 to 10 people, counting yourself.'; end if;
  v_email := lower(j65_clean(p_email, 200));
  if v_email is not null and v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'That email does not look right.'; end if;
  if p_remind and v_email is null then raise exception 'Add your email if you would like a reminder.'; end if;
  if (select count(*) from j65_pullups where created_at > now() - interval '1 hour') >= 20000 then
    raise exception 'Many people are signing up right now. Please try again in a few minutes.';
  end if;
  if v_email is not null and (select count(*) from j65_pullups where lower(email) = v_email and created_at > now() - interval '1 day') >= 12 then
    raise exception 'That email has signed up several times today. Please try again tomorrow.';
  end if;
  if v_email is not null and exists (select 1 from j65_pullups where event_id = p_event_id and lower(email) = v_email and cancelled_at is null) then
    raise exception 'That email is already on the list for this celebration.';
  end if;
  v_tok := encode(gen_random_bytes(18), 'hex');
  insert into j65_pullups (event_id, name, show_name, party, email, remind, token_hash)
  values (p_event_id, v_name, coalesce(p_show, false), p_party, v_email, coalesce(p_remind, false), encode(digest(v_tok, 'sha256'), 'hex'))
  returning id into v_id;
  select coalesce(sum(party), 0), count(*) into v_n, v_p from j65_pullups where event_id = p_event_id and cancelled_at is null and not hidden;
  return jsonb_build_object('ok', true, 'token', v_tok, 'n', v_n, 'p', v_p);
end $$;
grant execute on function j65_pullup_add(uuid, text, int, boolean, text, boolean) to anon, authenticated;

-- Change my mind: remove my own sign-up using the private token.
create or replace function j65_pullup_cancel(p_token text)
returns boolean language plpgsql security definer set search_path = public, extensions as $$
declare c int;
begin
  if p_token is null or char_length(p_token) < 16 then return false; end if;
  update j65_pullups set cancelled_at = now()
   where token_hash = encode(digest(p_token, 'sha256'), 'hex') and cancelled_at is null;
  get diagnostics c = row_count;
  return c > 0;
end $$;
grant execute on function j65_pullup_cancel(text) to anon, authenticated;

-- Public counts for every visible celebration: { "<event id>": { "n": people, "p": sign-ups }, ... }
create or replace function j65_pullup_counts()
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_object_agg(event_id::text, jsonb_build_object('n', n, 'p', p)), '{}'::jsonb)
  from (
    select u.event_id, sum(u.party)::int as n, count(*)::int as p
    from j65_pullups u join j65_events e on e.id = u.event_id
    where u.cancelled_at is null and not u.hidden and e.visible
    group by u.event_id
  ) t;
$$;
grant execute on function j65_pullup_counts() to anon, authenticated;

-- One celebration: the count and the names people chose to show (never emails).
create or replace function j65_pullup_event(p_event_id uuid)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'n', coalesce((select sum(party) from j65_pullups where event_id = p_event_id and cancelled_at is null and not hidden), 0),
    'p', (select count(*) from j65_pullups where event_id = p_event_id and cancelled_at is null and not hidden),
    'names', coalesce((select jsonb_agg(name order by created_at desc) from (
        select name, created_at from j65_pullups
        where event_id = p_event_id and cancelled_at is null and not hidden and show_name
        order by created_at desc limit 60) s), '[]'::jsonb)
  );
$$;
grant execute on function j65_pullup_event(uuid) to anon, authenticated;

notify pgrst, 'reload schema';

-- ═══ v2: the email must be confirmed by a 6-digit code (the site's standard) before a sign-up is saved ═══
-- The Edge Function j65-pullup (supabase/functions/j65-pullup/index.ts) emails the code and, once it is entered,
-- calls j65_pullup_add_verified with the service role. Visitors can no longer call j65_pullup_add directly.
create table if not exists j65_pullup_pending (
  email      text primary key,
  event_id   uuid not null,
  payload    jsonb not null,
  code_hash  text not null,
  attempts   int  not null default 0,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);
alter table j65_pullup_pending enable row level security;
revoke all on j65_pullup_pending from anon, authenticated;

revoke execute on function j65_pullup_add(uuid, text, int, boolean, text, boolean) from anon, authenticated, public;
create or replace function j65_pullup_add_verified(p_event_id uuid, p_name text, p_party int, p_show boolean, p_email text, p_remind boolean)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare v_email text := lower(j65_clean(p_email, 200));
begin
  if v_email is null then raise exception 'An email is required.'; end if;
  return j65_pullup_add(p_event_id, p_name, p_party, p_show, v_email, p_remind);
end $$;
revoke all on function j65_pullup_add_verified(uuid, text, int, boolean, text, boolean) from public, anon, authenticated;
grant execute on function j65_pullup_add_verified(uuid, text, int, boolean, text, boolean) to service_role;
grant execute on function j65_pullup_add(uuid, text, int, boolean, text, boolean) to service_role;
alter table j65_pullups alter column email set not null;
notify pgrst, 'reload schema';

-- ═══ v3: what each pull-up tells us (all optional, added after the email is confirmed) ═══
-- home_place: where they live now (free text). roots_parish: where the family is from in Jamaica.
-- school_*: the Jamaican school they are connected to, and how (links to j65_schools).
alter table j65_pullups add column if not exists home_place   text;
alter table j65_pullups add column if not exists roots_parish text;
alter table j65_pullups add column if not exists school_id    uuid references j65_schools(id) on delete set null;
alter table j65_pullups add column if not exists school_other text;
alter table j65_pullups add column if not exists school_role  text check (school_role in ('alumni','student','teacher','parent','supporter'));
create index if not exists j65_pullups_school on j65_pullups (school_id) where school_id is not null;

-- Add more about myself, using the private token from the browser that signed up.
create or replace function j65_pullup_enrich(p_token text, p_home text, p_roots text, p_school_id uuid, p_school_other text, p_role text)
returns boolean language plpgsql security definer set search_path = public, extensions as $$
declare c int; v_role text := nullif(btrim(coalesce(p_role,'')), '');
begin
  if p_token is null or char_length(p_token) < 16 then return false; end if;
  if v_role is not null and v_role not in ('alumni','student','teacher','parent','supporter') then raise exception 'Choose how you are connected to the school.'; end if;
  if p_school_id is not null and not exists (select 1 from j65_schools where id = p_school_id) then raise exception 'That school could not be found.'; end if;
  update j65_pullups set
      home_place   = coalesce(j65_clean(p_home, 120), home_place),
      roots_parish = coalesce(j65_clean(p_roots, 40), roots_parish),
      school_id    = coalesce(p_school_id, school_id),
      school_other = coalesce(j65_clean(p_school_other, 120), school_other),
      school_role  = coalesce(v_role, school_role)
   where token_hash = encode(digest(p_token, 'sha256'), 'hex') and cancelled_at is null;
  get diagnostics c = row_count;
  return c > 0;
end $$;
grant execute on function j65_pullup_enrich(text, text, text, uuid, text, text) to anon, authenticated;
notify pgrst, 'reload schema';
