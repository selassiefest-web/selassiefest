-- Jamaica 65 globe: schools dataset (all public and independent schools and colleges in Jamaica, by parish).
-- Source: Ministry of Education, Youth & Information, "Directory of Educational Institutions 2018-2019" (Statistics Section).
-- Schema and functions only. The rows are loaded from a private seed script, not committed.
-- WHO CAN READ: the table has row-level security and no policies. The website can only call j65_schools_public, which
-- returns name, level, parish, ownership and street address (never phone numbers). Nobody can write from the website.
-- Apply as a targeted block:  supabase db query --linked -f supabase/jamaica65-schools.sql

create table if not exists j65_schools (
  id             uuid primary key default gen_random_uuid(),
  code           text not null,                 -- Ministry school code
  ownership      text not null check (ownership in ('public', 'independent')),
  name           text not null,
  type_raw       text not null,                 -- the Ministry's own heading, e.g. 'Secondary High', 'Technical High'
  level          text not null check (level in ('infant','primary','all_age','primary_junior_high','secondary','special','preparatory','post_secondary','tertiary')),
  is_high_school boolean not null default false,
  parish         text not null,
  parish_key     text not null,                 -- matches the globe's place keys, e.g. JM-st-ann
  region         text,                          -- Ministry region (I to VI office)
  address        text,
  phone          text,
  special_ed_unit boolean not null default false,
  lat            double precision,
  lng            double precision,
  source         text not null default 'MoEYI Directory of Educational Institutions 2018-2019',
  verified       boolean not null default false,
  notes          text,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  unique (code, ownership)
);
create index if not exists j65_schools_parish on j65_schools (parish_key, level);
create index if not exists j65_schools_high on j65_schools (parish_key) where is_high_school;
alter table j65_schools enable row level security;
revoke all on j65_schools from anon, authenticated;

create or replace function j65_schools_public(p_parish_key text default null, p_high_only boolean default false)
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', id, 'c', code, 'n', name, 'l', level, 't', type_raw, 'o', ownership, 'p', parish, 'pk', parish_key, 'a', address, 'hs', is_high_school)
         order by parish, name), '[]'::jsonb)
  from j65_schools
  where (p_parish_key is null or parish_key = p_parish_key) and (not p_high_only or is_high_school);
$$;
grant execute on function j65_schools_public(text, boolean) to anon, authenticated;
notify pgrst, 'reload schema';
