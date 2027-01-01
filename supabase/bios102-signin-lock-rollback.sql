-- Undoes supabase/bios102-signin-lock.sql: every roster address may ask for a sign-in link again.
-- Apply with: supabase db query --linked -f supabase/bios102-signin-lock-rollback.sql
begin;

grant execute on function bios102_is_enrolled(text) to public, anon, authenticated;

drop policy if exists "staff can request a bios102 login link" on bios102_login_links;
drop policy if exists "enrolled student can request a bios102 login link" on bios102_login_links;
create policy "enrolled student can request a bios102 login link" on bios102_login_links
  for insert to anon, authenticated
  with check (bios102_is_enrolled(email));

drop function if exists bios102_login_allowed(text);

select policyname, with_check from pg_policies where schemaname = 'public' and tablename = 'bios102_login_links';
commit;
