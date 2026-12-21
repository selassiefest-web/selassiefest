-- Jamaica 65: places list with alternate names, so "Chicago", "chi-town" and "Chicago, IL" all land on one real place.
-- Who can read: the website can only call j65_gazetteer_public() (names and coordinates of places, nothing about people)
-- and j65_place_resolve(). Both tables have row-level security with no policies and all rights revoked from anon and authenticated.
-- NO PERSONAL DATA IN THIS FILE. The seed rows are in jamaica65-places-seed.sql.
create extension if not exists pg_trgm with schema extensions;
create extension if not exists fuzzystrmatch with schema extensions;

create table if not exists j65_gazetteer (
  key     text primary key,
  name    text not null,
  level   text not null,
  country text,
  admin   text,
  lat     double precision not null,
  lng     double precision not null
);
create table if not exists j65_place_aliases (
  alias      text primary key,                                   -- normalized text: lower case, letters and digits, single spaces
  gkey       text not null references j65_gazetteer(key) on delete cascade,
  source     text not null default 'seed',                       -- seed | review | learned
  created_at timestamptz not null default now()
);
create index if not exists j65_alias_trgm on j65_place_aliases using gin (alias extensions.gin_trgm_ops);
alter table j65_gazetteer enable row level security;
alter table j65_place_aliases enable row level security;
revoke all on j65_gazetteer, j65_place_aliases from anon, authenticated;

alter table j65_pullups add column if not exists home_key   text;   -- the real place the person means (j65_gazetteer.key)
alter table j65_pullups add column if not exists home_match text;   -- picked | exact | trimmed | fuzzy | review | none

-- Normalize what a person typed.
create or replace function j65_norm(p text) returns text language sql immutable as $$
  select btrim(regexp_replace(regexp_replace(lower(translate(coalesce(p,''), 'éèêëáàâäíìîïóòôöúùûüçñ', 'eeeeaaaaiiiioooouuuucn')), '[^a-z0-9]+', ' ', 'g'), '\s+', ' ', 'g'))
$$;

-- Resolve free text to a place. Order: exact alias, then trimmed ("chicago illinois" -> "chicago"), then close spelling.
create or replace function j65_place_resolve(p_text text)
returns table(gkey text, how text) language plpgsql stable security definer set search_path = public, extensions as $$
declare n text := j65_norm(p_text); w text[]; i int; cand text; r text; q text; qc text; rc text; d1 int; dist int; cnt int;
begin
  if n = '' then return; end if;
  select a.gkey into r from j65_place_aliases a where a.alias = n;
  if r is not null then gkey := r; how := 'exact'; return next; return; end if;
  w := string_to_array(n, ' ');
  for i in reverse array_length(w,1)-1 .. 1 loop                       -- drop trailing words: "chicago il usa", "kingston jamaica west indies"
    cand := array_to_string(w[1:i], ' ');
    select a.gkey into r from j65_place_aliases a where a.alias = cand;
    if r is not null then
      -- if the words we dropped name a different country or US state than the place we found, do not guess ("birmingham alabama")
      select a2.gkey into q from j65_place_aliases a2 where a2.alias = array_to_string(w[i+1:array_length(w,1)], ' ');
      qc := case when q like 'C-%' then substr(q, 3) when q like 'S-US-%' then 'US' else null end;
      select g.country into rc from j65_gazetteer g where g.key = r;
      if qc is not null and rc is not null and qc <> rc then return; end if;
      gkey := r; how := 'trimmed'; return next; return;
    end if;
  end loop;
  if char_length(n) >= 4 then                                          -- close spelling (a letter off, swapped or missing): only when one place is clearly nearest
    d1 := case when char_length(n) <= 5 then 1 else 2 end;
    select x.gkey, x.dist into r, dist from (select a.gkey, min(levenshtein(a.alias, n)) dist from j65_place_aliases a
                                              where abs(char_length(a.alias) - char_length(n)) <= d1 group by a.gkey) x where x.dist <= d1 order by x.dist limit 1;
    if r is not null then
      select count(*) into cnt from (select a.gkey from j65_place_aliases a where abs(char_length(a.alias) - char_length(n)) <= d1 group by a.gkey having min(levenshtein(a.alias, n)) <= dist) y;
      if cnt = 1 then gkey := r; how := 'fuzzy'; return next; return; end if;
    end if;
  end if;
  return;
end $$;
grant execute on function j65_place_resolve(text) to anon, authenticated;

-- The list the sign-up form uses for its suggestions (places only; no people).
create or replace function j65_gazetteer_public() returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_array(g.key, g.name, coalesce(g.admin,''), coalesce(g.country,''), g.level,
         (select coalesce(jsonb_agg(a.alias order by a.alias), '[]'::jsonb) from j65_place_aliases a where a.gkey = g.key)) order by g.name), '[]'::jsonb)
  from j65_gazetteer g
$$;
grant execute on function j65_gazetteer_public() to anon, authenticated;

-- "Add more about myself": now also saves the real place the person picked or that we could match.
drop function if exists j65_pullup_enrich(text, text, text, uuid, text, text);
create or replace function j65_pullup_enrich(p_token text, p_home text, p_roots text, p_school_id uuid, p_school_other text, p_role text, p_home_key text default null)
returns boolean language plpgsql security definer set search_path = public, extensions as $$
declare c int; v_role text := nullif(btrim(coalesce(p_role,'')), ''); v_home text := j65_clean(p_home, 120); v_key text; v_how text;
begin
  if p_token is null or char_length(p_token) < 16 then return false; end if;
  if v_role is not null and v_role not in ('alumni','student','teacher','parent','supporter') then raise exception 'Choose how you are connected to the school.'; end if;
  if p_school_id is not null and not exists (select 1 from j65_schools where id = p_school_id) then raise exception 'That school could not be found.'; end if;
  if p_home_key is not null and exists (select 1 from j65_gazetteer where key = p_home_key) then v_key := p_home_key; v_how := 'picked';
  elsif v_home is not null then
    select r.gkey, r.how into v_key, v_how from j65_place_resolve(v_home) r;
    if v_key is null then v_how := 'none'; end if;
  end if;
  update j65_pullups set
      home_place   = coalesce(v_home, home_place),
      home_key     = case when v_home is not null then v_key else home_key end,
      home_match   = case when v_home is not null then v_how else home_match end,
      roots_parish = coalesce(j65_clean(p_roots, 40), roots_parish),
      school_id    = coalesce(p_school_id, school_id),
      school_other = coalesce(j65_clean(p_school_other, 120), school_other),
      school_role  = coalesce(v_role, school_role)
   where token_hash = encode(digest(p_token, 'sha256'), 'hex') and cancelled_at is null;
  get diagnostics c = row_count;
  return c > 0;
end $$;
grant execute on function j65_pullup_enrich(text, text, text, uuid, text, text, text) to anon, authenticated;
notify pgrst, 'reload schema';
