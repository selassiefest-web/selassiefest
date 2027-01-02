-- BIOS102: the session cutoff (bios102-sessions-expire.sql) ends everyone's sign-in except the lab instructor's
-- (Stephen, Dec 31, 2026). Apply with: supabase db query --linked -f supabase/bios102-sessions-keep.sql   (safe to re-run)
-- Re-run it after re-running any file that redefines a function checking a session.
begin;

create or replace function bios102_sessions_alive_for(p_email text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select bios102_sessions_alive() or lower(p_email) = 'harria01@uwp.edu';
$$;
revoke execute on function bios102_sessions_alive_for(text) from public, anon, authenticated;

do $$
declare
  r record;
  v_def text;
  v_done int := 0;
begin
  for r in
    select p.oid, p.proname from pg_proc p
    where p.pronamespace = 'public'::regnamespace and p.prokind = 'f'
      and p.prosrc ilike '%bios102_sessions_alive()%' and p.proname <> 'bios102_sessions_alive_for'
  loop
    v_def := replace(pg_get_functiondef(r.oid), 'bios102_sessions_alive()', 'bios102_sessions_alive_for(l.email)');
    execute v_def;
    v_done := v_done + 1;
    raise notice 'exemption wired into %', r.proname;
  end loop;
end $$;

-- a function whose query has no alias l compiles but fails when called, so call the session helpers now
select bios102_session_email('00000000-0000-0000-0000-00000000dead'), bios102_session_is_instructor('00000000-0000-0000-0000-00000000dead');

select count(*) as functions_with_exemption from pg_proc
where pronamespace = 'public'::regnamespace and prokind = 'f' and prosrc ilike '%bios102_sessions_alive_for(l.email)%';
commit;
