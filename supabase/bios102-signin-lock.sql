-- BIOS102: once students use the site without signing in (supabase/bios102-anon.sql), sign-in links are for staff only:
-- the lab instructor, roster rows whose major starts with "Instructor", and invited Studio addresses that are not student
-- addresses. Existing sessions are not touched; only NEW sign-in links are limited.
-- NOT YET APPLIED. Apply only after the anonymous pages are live:
--   supabase db query --linked -f supabase/bios102-signin-lock.sql
-- Undo: supabase/bios102-signin-lock-rollback.sql
begin;

create or replace function bios102_login_allowed(p_email text)
returns boolean language sql stable security definer set search_path = public as $$
  select lower(trim(coalesce(p_email, ''))) = 'harria01@uwp.edu'
    or exists (select 1 from bios102_students s where lower(s.email) = lower(trim(p_email)) and s.major ilike 'Instructor%')
    or (lower(trim(coalesce(p_email, ''))) not like '%@rangers.uwp.edu'
        and exists (select 1 from bios102_studio_access a where lower(a.email) = lower(trim(p_email))));
$$;
revoke all on function bios102_login_allowed(text) from public;
-- the insert policy runs as the visitor, so the visitor needs to be able to call it
grant execute on function bios102_login_allowed(text) to anon, authenticated;

-- a sign-in link also needs a roster row to be redeemed, so stop here if the lab instructor would be locked out
do $$
begin
  if not bios102_login_allowed('harria01@uwp.edu')
     or not exists (select 1 from bios102_students where lower(email) = 'harria01@uwp.edu' and major ilike 'Instructor%') then
    raise exception 'the lab instructor would not be able to sign in: nothing changed';
  end if;
end $$;

drop policy if exists "enrolled student can request a bios102 login link" on bios102_login_links;
drop policy if exists "staff can request a bios102 login link" on bios102_login_links;
create policy "staff can request a bios102 login link" on bios102_login_links
  for insert to anon, authenticated
  with check (bios102_login_allowed(email));

revoke execute on function bios102_is_enrolled(text) from public, anon, authenticated;

select policyname, with_check from pg_policies where schemaname = 'public' and tablename = 'bios102_login_links';
commit;
