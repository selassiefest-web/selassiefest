-- BIOS102 isopod tests (Week 10 In-Lab, manual pp. 123-130): each lab group saves its counts, the class sees every group
-- and the pooled totals that feed the chi-square. Same access pattern as bios102_pilobolus_data: RLS on with no policies,
-- every read and write goes through these session-checked functions; names are returned, never email addresses.
-- One row per (group, test). test: 0 habitat (4 choices), 1 pH (3), 2 light (2). Safe to re-run.
-- Apply with: supabase db query --linked -f supabase/bios102-isopod-class-data.sql
begin;

create table if not exists bios102_isopod_data (
  group_number int not null check (group_number between 1 and 6),
  test int not null check (test between 0 and 2),
  counts int[] not null,
  updated_by_email text,
  updated_by_name text,
  updated_at timestamptz not null default now(),
  primary key (group_number, test),
  check (cardinality(counts) = 4 - test and 0 <= all (counts) and 1000 >= all (counts))
);

alter table bios102_isopod_data enable row level security;
revoke all on table bios102_isopod_data from anon, authenticated;

create or replace function bios102_load_isopods(p_session uuid)
returns table (group_number int, test int, counts int[], updated_by_name text, updated_at timestamptz)
language plpgsql security definer set search_path = public stable
as $$
begin
  if not bios102_sessions_alive() or not exists (select 1 from bios102_login_links l where l.id = p_session and l.status = 'active') then
    raise exception 'invalid or expired BIOS102 session';
  end if;
  return query select d.group_number, d.test, d.counts, d.updated_by_name, d.updated_at from bios102_isopod_data d order by d.test, d.group_number;
end;
$$;

create or replace function bios102_save_isopods(p_session uuid, p_group_number int, p_test int, p_counts int[])
returns void
language plpgsql security definer set search_path = public
as $$
declare v_email text; v_name text;
begin
  select s.email, s.display_name into v_email, v_name
  from bios102_login_links l join bios102_students s on lower(s.email) = lower(l.email)
  where l.id = p_session and l.status = 'active';
  if v_email is null or not bios102_sessions_alive() then
    raise exception 'invalid or expired BIOS102 session';
  end if;
  insert into bios102_isopod_data (group_number, test, counts, updated_by_email, updated_by_name, updated_at)
  values (p_group_number, p_test, p_counts, v_email, v_name, now())
  on conflict on constraint bios102_isopod_data_pkey do update
    set counts = excluded.counts, updated_by_email = excluded.updated_by_email, updated_by_name = excluded.updated_by_name, updated_at = now();
end;
$$;

revoke execute on function bios102_load_isopods(uuid), bios102_save_isopods(uuid, int, int, int[]) from public;
grant execute on function bios102_load_isopods(uuid), bios102_save_isopods(uuid, int, int, int[]) to anon, authenticated;
commit;
