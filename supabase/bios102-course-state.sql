-- BIOS102 weekly course: a signed-in student's work (ticks, cards, sketches, written answers, map, plan) follows the account.
-- One row per email and browser storage key. No policies: reachable only through the two functions, and only for the session's own email.
-- Apply with: supabase db query --linked -f supabase/bios102-course-state.sql   (safe to re-run)
begin;

create table if not exists bios102_course_state (
  email text not null,
  key text not null check (key ~ '^bios102v2\.[a-z0-9]{1,20}$'),
  state jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (email, key)
);
alter table bios102_course_state enable row level security;
revoke all on bios102_course_state from anon, authenticated;

create or replace function bios102_course_get(p_session uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare v_email text := bios102_session_email(p_session);
begin
  if v_email is null then raise exception 'invalid or expired BIOS102 session'; end if;
  return coalesce((select jsonb_object_agg(key, state) from bios102_course_state where email = lower(v_email)), '{}'::jsonb);
end;
$$;

create or replace function bios102_course_set(p_session uuid, p_key text, p_state jsonb)
returns void
language plpgsql
volatile
security definer
set search_path = public
as $$
declare v_email text := bios102_session_email(p_session);
begin
  if v_email is null then raise exception 'invalid or expired BIOS102 session'; end if;
  if p_state is null or jsonb_typeof(p_state) <> 'object' then raise exception 'bad state'; end if;
  if octet_length(p_state::text) > 1500000 then raise exception 'state too large'; end if;
  if (select count(*) from bios102_course_state where email = lower(v_email) and key <> p_key) >= 30 then raise exception 'too many keys'; end if;
  insert into bios102_course_state (email, key, state) values (lower(v_email), p_key, p_state)
  on conflict (email, key) do update set state = excluded.state, updated_at = now();
end;
$$;

grant execute on function bios102_course_get(uuid), bios102_course_set(uuid, text, jsonb) to anon, authenticated;

select 'ok' as result;
commit;
