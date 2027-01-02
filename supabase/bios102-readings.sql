-- Course readings shown on a course page. The text is loaded from a private file and is never in this repository.
-- Only someone with a current class code (anonymous token) or a course sign-in can read it.
begin;
create table if not exists bios102_readings (
  doc text not null,
  part int not null,
  seq int not null,
  kind text not null,
  body text not null,
  primary key (doc, part, seq)
);
alter table bios102_readings drop constraint if exists bios102_readings_kind_check;
alter table bios102_readings add constraint bios102_readings_kind_check check (kind in ('title', 'by', 'head', 'date', 'p', 'li', 'img', 'note', 'audio', 'step'));
alter table bios102_readings enable row level security;
revoke all on bios102_readings from anon, authenticated;

create or replace function bios102_reading(p_doc text, p_part int, p_token text default null, p_session uuid default null)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if bios102_anon_account(p_token) is null and (p_session is null or bios102_session_email(p_session) is null) then
    raise exception 'a code is needed to read';
  end if;
  return coalesce((select jsonb_agg(jsonb_build_object('k', kind, 'b', body) order by seq)
                   from bios102_readings where doc = p_doc and part = p_part), '[]'::jsonb);
end; $$;
revoke execute on function bios102_reading(text, int, text, uuid) from public;
grant execute on function bios102_reading(text, int, text, uuid) to anon, authenticated;
select 'ok' as result;
commit;
