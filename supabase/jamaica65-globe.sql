-- ─────────────────────────────────────────────────────────────────────────
-- Jamaica65 Global Outreach Globe  (selassiefest.com/jamaica65/globe/)
--
-- WHO CAN READ WHAT
--   Every table below has row-level security ON and NO policies, so the public
--   anon key can read or write none of them directly. The site talks only to the
--   functions at the bottom:
--     * j65_snapshot()        public. Places, celebrations and counts. No names
--                             of people, no emails, no phones.
--     * j65_place_public()    public. One place with its sub-places and celebrations.
--     * j65_rep_load(key)     a representative's private key link. Their own place
--                             and everything under it.
--     * j65_rep_save_event(), j65_rep_delete_event(), j65_rep_add_place(),
--       j65_rep_save_place_note()   the same key link. Writes only inside the
--                             representative's own place (a country, state, county
--                             or city and everything below it).
--     * j65_issue_rep(), j65_revoke_rep()   NOT callable by the website. Run only by
--                             Stephen's script through the Supabase CLI.
--   A representative key is stored only as a SHA-256 hash.
--
-- NO PERSONAL DATA IN THIS FILE. The contact register (consuls, missions, JTB
-- offices, diaspora groups) is loaded from a private, gitignored script.
--
-- Apply with:  supabase db query --linked -f supabase/jamaica65-globe.sql
-- Safe to re-run.
-- ─────────────────────────────────────────────────────────────────────────

create extension if not exists pgcrypto with schema extensions;

-- Places: countries, states/regions, counties, cities, towns. geo_key matches the
-- map files on the site: C-<ISO2> for countries, US-<FIPS> for US states and
-- counties, P-<slug> for places added by a representative or by staff.
create table if not exists j65_places (
  id          uuid primary key default gen_random_uuid(),
  geo_key     text not null unique,
  level       text not null check (level in ('country','state','county','region','city','town')),
  name        text not null check (char_length(name) between 1 and 120),
  iso2        text,
  parent_id   uuid references j65_places(id) on delete set null,
  lat         double precision check (lat between -90 and 90),
  lng         double precision check (lng between -180 and 180),
  created_by  text,
  created_at  timestamptz not null default now()
);
create index if not exists j65_places_parent_idx on j65_places(parent_id);

-- Celebrations, trips, galas, parades, festivals, official events. PUBLIC once
-- visible = true. Written by a representative or by staff.
create table if not exists j65_events (
  id          uuid primary key default gen_random_uuid(),
  place_id    uuid not null references j65_places(id) on delete cascade,
  title       text not null check (char_length(title) between 1 and 160),
  org_name    text check (char_length(org_name) <= 160),
  kind        text not null default 'celebration' check (kind in ('celebration','gala','parade','festival','trip','concert','official','community','other')),
  status      text not null default 'idea' check (status in ('idea','planned','confirmed','held')),
  starts_on   date,
  ends_on     date,
  venue       text check (char_length(venue) <= 200),
  website     text check (website is null or website ~* '^https?://'),
  summary     text check (char_length(summary) <= 1200),
  verified    boolean not null default false,
  visible     boolean not null default true,
  source      text not null default 'staff' check (source in ('seed','rep','staff')),
  updated_by  text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists j65_events_place_idx on j65_events(place_id);

-- Public-facing note a representative keeps for their own place (greeting,
-- what they are organising, what they need). Shown on the place page.
create table if not exists j65_place_notes (
  place_id    uuid primary key references j65_places(id) on delete cascade,
  greeting    text check (char_length(greeting) <= 800),
  needs       text check (char_length(needs) <= 800),
  website     text check (website is null or website ~* '^https?://'),
  updated_by  text,
  updated_at  timestamptz not null default now()
);

-- PRIVATE contact register (missions, honorary consuls, JTB, diaspora groups).
-- Never returned by a public function. rep_visible = true lets the representative
-- of that place (and of its parents) see the row inside their portal.
create table if not exists j65_contacts (
  id                  uuid primary key default gen_random_uuid(),
  record_id           text unique,
  place_id            uuid references j65_places(id) on delete set null,
  record_type         text,
  organization        text,
  country             text,
  city                text,
  region              text,
  person              text,
  role                text,
  address             text,
  phone               text,
  email               text,
  website             text,
  research_status     text,
  priority            text check (priority in ('High','Medium','Low')),
  relationship_status text default 'Not contacted',
  outreach_owner      text,
  preferred_channel   text,
  last_contacted      date,
  next_followup       date,
  objective           text,
  last_outcome        text,
  signal              text,
  implication         text,
  source_note         text,
  rep_visible         boolean not null default false,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);
create index if not exists j65_contacts_place_idx on j65_contacts(place_id);

create table if not exists j65_outreach_log (
  id          uuid primary key default gen_random_uuid(),
  contact_id  uuid references j65_contacts(id) on delete cascade,
  logged_on   date not null default current_date,
  person      text,
  channel     text,
  direction   text,
  summary     text,
  next_step   text,
  follow_up   date,
  owner       text,
  created_at  timestamptz not null default now()
);

-- Corrections, conflicts and stale items from the research (private working notes).
create table if not exists j65_reconciliation (
  id        uuid primary key default gen_random_uuid(),
  item      text,
  earlier   text,
  current   text,
  action    text
);

create table if not exists j65_sources (
  id        uuid primary key default gen_random_uuid(),
  used_for  text,
  url       text,
  label     text
);

-- Representatives. One row per person per place. key_hash = sha256 of the key.
create table if not exists j65_reps (
  id           uuid primary key default gen_random_uuid(),
  place_id     uuid not null references j65_places(id) on delete cascade,
  name         text not null,
  org          text,
  email        text,
  role         text not null default 'rep' check (role in ('rep','coordinator')),
  key_hash     text not null unique,
  active       boolean not null default true,
  expires_at   timestamptz,
  last_used_at timestamptz,
  created_at   timestamptz not null default now()
);

create table if not exists j65_audit (
  id        bigserial primary key,
  at        timestamptz not null default now(),
  rep_id    uuid,
  rep_name  text,
  place_key text,
  action    text,
  detail    jsonb
);

alter table j65_places        enable row level security;
alter table j65_events        enable row level security;
alter table j65_place_notes   enable row level security;
alter table j65_contacts      enable row level security;
alter table j65_outreach_log  enable row level security;
alter table j65_reconciliation enable row level security;
alter table j65_sources       enable row level security;
alter table j65_reps          enable row level security;
alter table j65_audit         enable row level security;
-- (no policies on purpose: only the security-definer functions below touch them)
revoke all on j65_places, j65_events, j65_place_notes, j65_contacts, j65_outreach_log,
              j65_reconciliation, j65_sources, j65_reps, j65_audit from anon, authenticated;
revoke all on sequence j65_audit_id_seq from anon, authenticated;

-- ── helpers ──────────────────────────────────────────────────────────────

-- The representative that owns this key, or no row. Also stamps last_used_at.
create or replace function j65_rep_by_key(p_key text)
returns j65_reps language plpgsql security definer set search_path = public, extensions as $$
declare r j65_reps;
begin
  if p_key is null or char_length(p_key) < 16 then return null; end if;
  select * into r from j65_reps
   where key_hash = encode(digest(p_key, 'sha256'), 'hex')
     and active and (expires_at is null or expires_at > now());
  if r.id is null then return null; end if;
  update j65_reps set last_used_at = now() where id = r.id;
  return r;
end $$;
revoke all on function j65_rep_by_key(text) from public, anon, authenticated;

-- Is p_target the root place or somewhere below it?
create or replace function j65_in_scope(p_root uuid, p_target uuid)
returns boolean language sql stable security definer set search_path = public as $$
  with recursive up as (
    select id, parent_id from j65_places where id = p_target
    union all
    select p.id, p.parent_id from j65_places p join up on p.id = up.parent_id
  )
  select exists (select 1 from up where id = p_root);
$$;
revoke all on function j65_in_scope(uuid, uuid) from public, anon, authenticated;

create or replace function j65_clean(p text, p_max int)
returns text language sql immutable as $$
  select nullif(left(btrim(regexp_replace(coalesce(p,''), '[\x01-\x08\x0B\x0C\x0E-\x1F]', '', 'g')), p_max), '');
$$;
revoke all on function j65_clean(text, int) from public, anon, authenticated;

-- ── public reads ─────────────────────────────────────────────────────────

-- One call for the whole globe. No people, no emails, no phone numbers.
create or replace function j65_snapshot()
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'ts', now(),
    'places', coalesce((
      select jsonb_agg(jsonb_build_object(
        'k', p.geo_key, 'l', p.level, 'n', p.name, 'c', p.iso2, 'la', p.lat, 'ln', p.lng,
        'p', par.geo_key,
        'cn', (select count(*) from j65_contacts c where c.place_id = p.id and c.record_type is distinct from 'Legacy / superseded contact — do not assume active'),
        'reps', (select count(*) from j65_reps r where r.place_id = p.id and r.active)
      ) order by p.name)
      from j65_places p left join j65_places par on par.id = p.parent_id), '[]'::jsonb),
    'events', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', e.id, 'pk', p.geo_key, 't', e.title, 'o', e.org_name, 'kd', e.kind, 's', e.status,
        'd', e.starts_on, 'de', e.ends_on, 'v', e.venue, 'w', e.website, 'sm', e.summary,
        'vf', e.verified, 'u', e.updated_at) order by e.starts_on nulls last)
      from j65_events e join j65_places p on p.id = e.place_id where e.visible), '[]'::jsonb)
  );
$$;
grant execute on function j65_snapshot() to anon, authenticated;

-- One place for the place page: the place, its parents, its sub-places, its note and
-- every visible celebration under it.
create or replace function j65_place_public(p_geo_key text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare v_id uuid; out jsonb;
begin
  select id into v_id from j65_places where geo_key = p_geo_key;
  if v_id is null then return null; end if;
  with recursive down as (
    select id, parent_id, 0 as depth from j65_places where id = v_id
    union all
    select p.id, p.parent_id, d.depth + 1 from j65_places p join down d on p.parent_id = d.id
  ), up as (
    select id, parent_id, 0 as depth from j65_places where id = v_id
    union all
    select p.id, p.parent_id, u.depth + 1 from j65_places p join up u on p.id = u.parent_id
  )
  select jsonb_build_object(
    'place', (select jsonb_build_object('k', geo_key, 'l', level, 'n', name, 'c', iso2, 'la', lat, 'ln', lng) from j65_places where id = v_id),
    'parents', coalesce((select jsonb_agg(jsonb_build_object('k', p.geo_key, 'n', p.name, 'l', p.level) order by u.depth desc)
                         from up u join j65_places p on p.id = u.id where u.depth > 0), '[]'::jsonb),
    'children', coalesce((select jsonb_agg(jsonb_build_object('k', p.geo_key, 'n', p.name, 'l', p.level, 'la', p.lat, 'ln', p.lng,
                            'ev', (select count(*) from j65_events e where e.place_id = p.id and e.visible)) order by p.name)
                          from j65_places p where p.parent_id = v_id), '[]'::jsonb),
    'note', (select jsonb_build_object('greeting', greeting, 'needs', needs, 'website', website) from j65_place_notes where place_id = v_id),
    'events', coalesce((select jsonb_agg(jsonb_build_object('id', e.id, 'pk', p.geo_key, 'pn', p.name, 't', e.title, 'o', e.org_name, 'kd', e.kind,
                            's', e.status, 'd', e.starts_on, 'de', e.ends_on, 'v', e.venue, 'w', e.website, 'sm', e.summary, 'vf', e.verified)
                            order by e.starts_on nulls last)
                        from j65_events e join down d on d.id = e.place_id join j65_places p on p.id = e.place_id where e.visible), '[]'::jsonb),
    'orgs_mapped', (select count(*) from j65_contacts c join down d on d.id = c.place_id
                    where c.record_type is distinct from 'Legacy / superseded contact — do not assume active'),
    'reps', (select count(*) from j65_reps r join down d on d.id = r.place_id where r.active)
  ) into out;
  return out;
end $$;
grant execute on function j65_place_public(text) to anon, authenticated;

-- ── representative portal ────────────────────────────────────────────────

create or replace function j65_rep_load(p_key text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare r j65_reps; out jsonb;
begin
  r := j65_rep_by_key(p_key);
  if r.id is null then return null; end if;
  with recursive down as (
    select id, parent_id from j65_places where id = r.place_id
    union all
    select p.id, p.parent_id from j65_places p join down d on p.parent_id = d.id
  )
  select jsonb_build_object(
    'rep', jsonb_build_object('name', r.name, 'org', r.org, 'role', r.role),
    'root', (select jsonb_build_object('k', geo_key, 'n', name, 'l', level, 'la', lat, 'ln', lng) from j65_places where id = r.place_id),
    'places', coalesce((select jsonb_agg(jsonb_build_object('k', p.geo_key, 'n', p.name, 'l', p.level, 'la', p.lat, 'ln', p.lng, 'p', par.geo_key) order by p.name)
                        from down d join j65_places p on p.id = d.id left join j65_places par on par.id = p.parent_id), '[]'::jsonb),
    'events', coalesce((select jsonb_agg(jsonb_build_object('id', e.id, 'pk', p.geo_key, 't', e.title, 'o', e.org_name, 'kd', e.kind, 's', e.status,
                          'd', e.starts_on, 'de', e.ends_on, 'v', e.venue, 'w', e.website, 'sm', e.summary, 'vf', e.verified, 'vis', e.visible) order by e.starts_on nulls last)
                        from j65_events e join down d on d.id = e.place_id join j65_places p on p.id = e.place_id), '[]'::jsonb),
    'notes', coalesce((select jsonb_agg(jsonb_build_object('pk', p.geo_key, 'greeting', n.greeting, 'needs', n.needs, 'website', n.website))
                       from j65_place_notes n join down d on d.id = n.place_id join j65_places p on p.id = n.place_id), '[]'::jsonb),
    'contacts', coalesce((select jsonb_agg(jsonb_build_object('pk', p.geo_key, 'org', c.organization, 'type', c.record_type, 'person', c.person, 'role', c.role,
                            'address', c.address, 'phone', c.phone, 'email', c.email, 'website', c.website, 'note', c.research_status)
                            order by c.organization)
                          from j65_contacts c join down d on d.id = c.place_id join j65_places p on p.id = c.place_id where c.rep_visible), '[]'::jsonb)
  ) into out;
  return out;
end $$;
grant execute on function j65_rep_load(text) to anon, authenticated;

create or replace function j65_rep_save_event(p_key text, p_place_key text, p jsonb)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare r j65_reps; v_place uuid; v_id uuid; v_status text; v_kind text; v_web text; v_title text; v_start date; v_end date;
begin
  r := j65_rep_by_key(p_key);
  if r.id is null then raise exception 'This link is not active.'; end if;
  select id into v_place from j65_places where geo_key = p_place_key;
  if v_place is null or not j65_in_scope(r.place_id, v_place) then raise exception 'That place is outside your area.'; end if;

  v_title  := j65_clean(p->>'title', 160);
  if v_title is null then raise exception 'Give the celebration a name.'; end if;
  v_status := coalesce(nullif(p->>'status',''), 'idea');
  if v_status not in ('idea','planned','confirmed','held') then raise exception 'Unknown status.'; end if;
  v_kind   := coalesce(nullif(p->>'kind',''), 'celebration');
  if v_kind not in ('celebration','gala','parade','festival','trip','concert','official','community','other') then v_kind := 'other'; end if;
  v_web    := j65_clean(p->>'website', 300);
  if v_web is not null and v_web !~* '^https?://[^ ]+$' then raise exception 'The website must start with http:// or https://'; end if;
  v_start  := nullif(p->>'starts_on','')::date;
  v_end    := nullif(p->>'ends_on','')::date;
  if v_end is not null and v_start is not null and v_end < v_start then raise exception 'The end date is before the start date.'; end if;

  v_id := nullif(p->>'id','')::uuid;
  if v_id is not null then
    if not exists (select 1 from j65_events e where e.id = v_id and j65_in_scope(r.place_id, e.place_id)) then
      raise exception 'That celebration is outside your area.';
    end if;
    update j65_events set place_id = v_place, title = v_title, org_name = j65_clean(p->>'org_name', 160), kind = v_kind, status = v_status,
           starts_on = v_start, ends_on = v_end, venue = j65_clean(p->>'venue', 200), website = v_web, summary = j65_clean(p->>'summary', 1200),
           visible = true, source = 'rep', updated_by = r.name, updated_at = now(), verified = false
     where id = v_id;
  else
    insert into j65_events (place_id, title, org_name, kind, status, starts_on, ends_on, venue, website, summary, source, updated_by)
    values (v_place, v_title, j65_clean(p->>'org_name', 160), v_kind, v_status, v_start, v_end, j65_clean(p->>'venue', 200), v_web,
            j65_clean(p->>'summary', 1200), 'rep', r.name)
    returning id into v_id;
  end if;
  insert into j65_audit (rep_id, rep_name, place_key, action, detail) values (r.id, r.name, p_place_key, 'save_event', jsonb_build_object('event', v_id, 'title', v_title, 'status', v_status));
  return jsonb_build_object('ok', true, 'id', v_id);
end $$;
grant execute on function j65_rep_save_event(text, text, jsonb) to anon, authenticated;

create or replace function j65_rep_delete_event(p_key text, p_event_id uuid)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare r j65_reps;
begin
  r := j65_rep_by_key(p_key);
  if r.id is null then raise exception 'This link is not active.'; end if;
  if not exists (select 1 from j65_events e where e.id = p_event_id and j65_in_scope(r.place_id, e.place_id)) then
    raise exception 'That celebration is outside your area.';
  end if;
  update j65_events set visible = false, updated_by = r.name, updated_at = now() where id = p_event_id;
  insert into j65_audit (rep_id, rep_name, action, detail) values (r.id, r.name, 'hide_event', jsonb_build_object('event', p_event_id));
  return jsonb_build_object('ok', true);
end $$;
grant execute on function j65_rep_delete_event(text, uuid) to anon, authenticated;

-- Add a place under one the representative owns, or claim a map place (a US state or
-- county, say) that has no row yet. Returns the place's geo_key.
create or replace function j65_rep_add_place(p_key text, p_parent_key text, p_geo_key text, p_level text, p_name text, p_lat double precision, p_lng double precision)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare r j65_reps; v_parent uuid; v_name text; v_key text; v_id uuid; v_iso text;
begin
  r := j65_rep_by_key(p_key);
  if r.id is null then raise exception 'This link is not active.'; end if;
  select id, iso2 into v_parent, v_iso from j65_places where geo_key = p_parent_key;
  if v_parent is null or not j65_in_scope(r.place_id, v_parent) then raise exception 'That parent place is outside your area.'; end if;
  if p_level not in ('state','county','region','city','town') then raise exception 'Choose state, county, region, city or town.'; end if;
  v_name := j65_clean(p_name, 120);
  if v_name is null then raise exception 'Give the place a name.'; end if;
  if p_lat is not null and (p_lat < -90 or p_lat > 90) then raise exception 'Latitude is out of range.'; end if;
  if p_lng is not null and (p_lng < -180 or p_lng > 180) then raise exception 'Longitude is out of range.'; end if;

  if p_geo_key is not null and p_geo_key ~ '^US-[0-9]{2,5}$' then
    v_key := p_geo_key;   -- a US state or county from the map file
  else
    v_key := 'P-' || left(regexp_replace(lower(v_name), '[^a-z0-9]+', '-', 'g'), 40) || '-' || substr(encode(gen_random_bytes(4), 'hex'), 1, 6);
  end if;
  select id into v_id from j65_places where geo_key = v_key;
  if v_id is null then
    insert into j65_places (geo_key, level, name, iso2, parent_id, lat, lng, created_by)
    values (v_key, p_level, v_name, v_iso, v_parent, p_lat, p_lng, 'rep: ' || r.name) returning id into v_id;
  elsif not j65_in_scope(r.place_id, v_id) then
    raise exception 'That place already belongs to another area.';
  end if;
  insert into j65_audit (rep_id, rep_name, place_key, action, detail) values (r.id, r.name, v_key, 'add_place', jsonb_build_object('name', v_name, 'level', p_level));
  return jsonb_build_object('ok', true, 'k', v_key);
end $$;
grant execute on function j65_rep_add_place(text, text, text, text, text, double precision, double precision) to anon, authenticated;

create or replace function j65_rep_save_place_note(p_key text, p_place_key text, p jsonb)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare r j65_reps; v_place uuid; v_web text;
begin
  r := j65_rep_by_key(p_key);
  if r.id is null then raise exception 'This link is not active.'; end if;
  select id into v_place from j65_places where geo_key = p_place_key;
  if v_place is null or not j65_in_scope(r.place_id, v_place) then raise exception 'That place is outside your area.'; end if;
  v_web := j65_clean(p->>'website', 300);
  if v_web is not null and v_web !~* '^https?://[^ ]+$' then raise exception 'The website must start with http:// or https://'; end if;
  insert into j65_place_notes (place_id, greeting, needs, website, updated_by)
  values (v_place, j65_clean(p->>'greeting', 800), j65_clean(p->>'needs', 800), v_web, r.name)
  on conflict (place_id) do update set greeting = excluded.greeting, needs = excluded.needs, website = excluded.website,
         updated_by = excluded.updated_by, updated_at = now();
  insert into j65_audit (rep_id, rep_name, place_key, action) values (r.id, r.name, p_place_key, 'save_note');
  return jsonb_build_object('ok', true);
end $$;
grant execute on function j65_rep_save_place_note(text, text, jsonb) to anon, authenticated;

-- ── staff only (run through the Supabase CLI; never granted to the website) ──

-- Create a representative for a place and return the key ONCE. The place is created if
-- it does not exist yet (country, state or city).
create or replace function j65_issue_rep(p_geo_key text, p_place_name text, p_level text, p_lat double precision, p_lng double precision,
                                         p_name text, p_org text, p_email text, p_role text default 'rep', p_days int default null)
returns text language plpgsql security definer set search_path = public, extensions as $$
declare v_place uuid; v_key text;
begin
  select id into v_place from j65_places where geo_key = p_geo_key;
  if v_place is null then
    insert into j65_places (geo_key, level, name, lat, lng, created_by) values (p_geo_key, p_level, p_place_name, p_lat, p_lng, 'staff') returning id into v_place;
  end if;
  v_key := encode(gen_random_bytes(18), 'hex');   -- 36 characters
  insert into j65_reps (place_id, name, org, email, role, key_hash, expires_at)
  values (v_place, p_name, p_org, p_email, p_role, encode(digest(v_key, 'sha256'), 'hex'),
          case when p_days is null then null else now() + make_interval(days => p_days) end);
  return v_key;
end $$;
revoke all on function j65_issue_rep(text, text, text, double precision, double precision, text, text, text, text, int) from public, anon, authenticated;

create or replace function j65_revoke_rep(p_rep_id uuid)
returns void language sql security definer set search_path = public as $$
  update j65_reps set active = false where id = p_rep_id;
$$;
revoke all on function j65_revoke_rep(uuid) from public, anon, authenticated;
