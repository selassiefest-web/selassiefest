-- BIOS102 gradebook: only the lab instructor (harria01@uwp.edu) works in it. Other instructors get names and final
-- lab scores, and only while the scores are marked final. Safe to re-run.
-- Run this AGAIN after re-applying any other bios102-grades*.sql file, which would restore the older, wider checks.
-- Apply with: supabase db query --linked -f supabase/bios102-grades-owner.sql
begin;

create or replace function bios102_grades_is_owner(p_session uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(bios102_session_is_instructor(p_session), false) and coalesce(lower(bios102_session_email(p_session)), '') = 'harria01@uwp.edu';
$$;

do $do$
declare r record;
begin
  for r in select p.oid, p.proname, pg_get_functiondef(p.oid) as def from pg_proc p
    where p.pronamespace = 'public'::regnamespace
      and p.proname in ('bios102_grades_load', 'bios102_grades_save', 'bios102_grades_delete', 'bios102_grades_view_as', 'bios102_grades_isolation_audit', 'bios102_grades_setting_set', 'bios102_video_quiz_results', 'bios102_grade_scale_set')
  loop
    if position('coalesce(bios102_session_is_instructor(p_session), false)' in r.def) > 0 then
      execute replace(r.def, 'coalesce(bios102_session_is_instructor(p_session), false)', 'bios102_grades_is_owner(p_session)');
    elsif position('bios102_grades_is_owner(p_session)' in r.def) = 0 then
      raise exception 'unexpected check in %', r.proname;
    end if;
  end loop;
end $do$;

create table if not exists bios102_grade_final (
  one boolean primary key default true check (one),
  rows jsonb not null,
  published_at timestamptz not null default now()
);
alter table bios102_grade_final enable row level security;
revoke all on bios102_grade_final from anon, authenticated;

-- rows: [[student, lab score %, share of the final grade], ...], worked out by the grade page
create or replace function bios102_grades_final_publish(p_session uuid, p_rows jsonb)
returns void language plpgsql volatile security definer set search_path = public as $$
begin
  if not bios102_grades_is_owner(p_session) then raise exception 'Lab instructor only.'; end if;
  if p_rows is null or jsonb_typeof(p_rows) <> 'array' then raise exception 'bad rows'; end if;
  insert into bios102_grade_final (rows) values (p_rows) on conflict (one) do update set rows = excluded.rows, published_at = now();
end; $$;

create or replace function bios102_grades_final_get(p_session uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare v_at text;
begin
  if not coalesce(bios102_session_is_instructor(p_session), false) then raise exception 'Instructor only.'; end if;
  select value #>> '{}' into v_at from bios102_grade_settings where key = 'lab_final_at';
  if v_at is null then return jsonb_build_object('final_at', null, 'rows', '[]'::jsonb); end if;
  return jsonb_build_object('final_at', v_at, 'rows', coalesce((select rows from bios102_grade_final), '[]'::jsonb));
end; $$;

grant execute on function bios102_grades_is_owner(uuid), bios102_grades_final_publish(uuid, jsonb), bios102_grades_final_get(uuid) to anon, authenticated;

select 'ok' as result;
commit;
