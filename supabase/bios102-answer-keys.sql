-- BIOS102 written-answer keys. The keys live only here (seeded from a private file, never committed).
-- A signed-in student gets one key at a time, and only after sending a written answer.
create table if not exists bios102_answer_keys (
  id text primary key,
  key jsonb not null,
  min_words int not null default 3
);
create table if not exists bios102_key_requests (
  email text not null,
  key_id text not null,
  answer text not null,
  asked_at timestamptz not null default now()
);
create index if not exists bios102_key_requests_who on bios102_key_requests (email, asked_at);
alter table bios102_answer_keys enable row level security;
alter table bios102_key_requests enable row level security;
revoke all on bios102_answer_keys, bios102_key_requests from anon, authenticated;

create or replace function bios102_answer_key(p_session uuid, p_id text, p_answer text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_email text := lower(bios102_session_email(p_session));
  v_row bios102_answer_keys%rowtype;
begin
  if v_email is null then raise exception 'invalid or expired BIOS102 session'; end if;
  select * into v_row from bios102_answer_keys where id = p_id;
  if not found then raise exception 'no such question'; end if;
  if (select count(distinct w) from regexp_split_to_table(lower(left(coalesce(p_answer, ''), 2000)), '[^a-z0-9]+') w
      where length(w) >= 2) < v_row.min_words then raise exception 'write a real answer first'; end if;
  -- a person working never gets near this; a script copying every key does
  if (select count(distinct key_id) from bios102_key_requests where email = v_email and asked_at > now() - interval '1 hour') >= 80
     and not exists (select 1 from bios102_key_requests where email = v_email and key_id = p_id) then
    raise exception 'too many answers opened in one hour';
  end if;
  insert into bios102_key_requests (email, key_id, answer) values (v_email, p_id, left(p_answer, 2000));
  return v_row.key;
end;
$$;

revoke all on function bios102_answer_key(uuid, text, text) from public;
grant execute on function bios102_answer_key(uuid, text, text) to anon, authenticated;
