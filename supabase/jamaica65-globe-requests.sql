-- Jamaica65 globe: "Ask to represent a place" requests from the public site.
-- Who can read: nobody through the website. The table has row-level security with no policies and all
-- rights revoked from anon and authenticated; only staff (Supabase service role / CLI) read it.
-- The public can only call j65_request_rep(), which inserts one row after validation and a rate limit.
-- NO PERSONAL DATA IN THIS FILE.
create table if not exists j65_requests (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  place_key   text,
  place_name  text not null,
  level       text,
  lat         double precision,
  lng         double precision,
  parent_key  text,
  name        text not null,
  org         text,
  email       text not null,
  message     text,
  status      text not null default 'new' check (status in ('new','approved','declined','spam')),
  handled_at  timestamptz
);
alter table j65_requests enable row level security;
revoke all on j65_requests from anon, authenticated;

create or replace function j65_request_rep(p_place_key text, p_place_name text, p_level text, p_lat double precision, p_lng double precision,
                                           p_parent_key text, p_name text, p_org text, p_email text, p_message text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare v_email text; v_name text; v_place text;
begin
  v_name  := j65_clean(p_name, 120);
  v_place := j65_clean(p_place_name, 120);
  v_email := lower(coalesce(j65_clean(p_email, 200), ''));
  if v_name is null  then raise exception 'Please tell us your name.'; end if;
  if v_place is null then raise exception 'Please tell us which place (country, state, city or town).'; end if;
  if v_email !~ '^[^@ ]+@[^@ ]+\.[^@ ]+$' then raise exception 'Please enter a valid email address.'; end if;
  if (select count(*) from j65_requests where lower(email) = v_email and created_at > now() - interval '1 day') >= 5 then
    raise exception 'We already have your requests. We will write to you soon.';
  end if;
  if (select count(*) from j65_requests where created_at > now() - interval '1 hour') >= 200 then
    raise exception 'Too many requests right now. Please try again later.';
  end if;
  insert into j65_requests (place_key, place_name, level, lat, lng, parent_key, name, org, email, message)
  values (left(p_place_key, 60), v_place, left(p_level, 20), p_lat, p_lng, left(p_parent_key, 60), v_name, j65_clean(p_org, 160), v_email, j65_clean(p_message, 1000));
  return jsonb_build_object('ok', true);
end $$;
grant execute on function j65_request_rep(text, text, text, double precision, double precision, text, text, text, text, text) to anon, authenticated;
