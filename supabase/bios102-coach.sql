-- BIOS102 coach queue: a student asks for the coach at a lab checkpoint; instructors work the queue (/BIOS102/coach.html).
-- No policies: reachable only through these functions, each checked against the BIOS102 session.
-- Apply with: supabase db query --linked -f supabase/bios102-coach.sql   (safe to re-run)
begin;

create table if not exists bios102_coach_queue (
  id bigint generated always as identity primary key,
  email text not null,
  week int not null check (week between 1 and 11),
  code text not null check (char_length(code) between 1 and 20),
  note text not null default '' check (char_length(note) <= 500),
  status text not null default 'waiting' check (status in ('waiting', 'with_coach', 'passed', 'again', 'cancelled')),
  coach_email text,
  coach_note text not null default '' check (char_length(coach_note) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists bios102_coach_one_open on bios102_coach_queue (email, week, code) where status in ('waiting', 'with_coach');
alter table bios102_coach_queue enable row level security;
revoke all on bios102_coach_queue from anon, authenticated;

-- the signed-in student's latest request at each checkpoint, with their place in line
create or replace function bios102_coach_mine(p_session uuid)
returns jsonb
language plpgsql stable security definer set search_path = public
as $$
declare v_email text := lower(bios102_session_email(p_session));
begin
  if v_email is null then raise exception 'invalid or expired BIOS102 session'; end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object('week', q.week, 'code', q.code, 'status', q.status, 'coach_note', q.coach_note,
      'ahead', (select count(*) from bios102_coach_queue a where a.status = 'waiting' and a.id < q.id)))
    from (select distinct on (week, code) * from bios102_coach_queue where email = v_email order by week, code, id desc) q
  ), '[]'::jsonb);
end;
$$;

create or replace function bios102_coach_ask(p_session uuid, p_week int, p_code text, p_note text)
returns void
language plpgsql volatile security definer set search_path = public
as $$
declare v_email text := lower(bios102_session_email(p_session));
begin
  if v_email is null then raise exception 'invalid or expired BIOS102 session'; end if;
  if (select count(*) from bios102_coach_queue where email = v_email and created_at > now() - interval '1 day') >= 60 then raise exception 'too many requests today'; end if;
  insert into bios102_coach_queue (email, week, code, note) values (v_email, p_week, p_code, left(coalesce(p_note, ''), 500))
  on conflict (email, week, code) where status in ('waiting', 'with_coach') do update set note = excluded.note, updated_at = now();
end;
$$;

create or replace function bios102_coach_cancel(p_session uuid, p_week int, p_code text)
returns void
language plpgsql volatile security definer set search_path = public
as $$
declare v_email text := lower(bios102_session_email(p_session));
begin
  if v_email is null then raise exception 'invalid or expired BIOS102 session'; end if;
  update bios102_coach_queue set status = 'cancelled', updated_at = now()
  where email = v_email and week = p_week and code = p_code and status = 'waiting';
end;
$$;

-- instructors: who is waiting (oldest first), and every checkpoint passed
create or replace function bios102_coach_queue_load(p_session uuid)
returns jsonb
language plpgsql stable security definer set search_path = public
as $$
begin
  if not coalesce(bios102_session_is_instructor(p_session), false) then raise exception 'Instructor only.'; end if;
  return jsonb_build_object(
    'me', lower(bios102_session_email(p_session)),
    'open', coalesce((
      select jsonb_agg(jsonb_build_object('id', q.id, 'name', coalesce(s.display_name, q.email), 'week', q.week, 'code', q.code,
        'note', q.note, 'status', q.status, 'coach', q.coach_email,
        'minutes', floor(extract(epoch from now() - q.created_at) / 60)) order by q.id)
      from bios102_coach_queue q left join bios102_students s on lower(s.email) = q.email
      where q.status in ('waiting', 'with_coach')), '[]'::jsonb),
    'passed', coalesce((
      select jsonb_agg(distinct jsonb_build_object('name', coalesce(s.display_name, q.email), 'week', q.week, 'code', q.code))
      from bios102_coach_queue q left join bios102_students s on lower(s.email) = q.email
      where q.status = 'passed'), '[]'::jsonb));
end;
$$;

create or replace function bios102_coach_act(p_session uuid, p_id bigint, p_action text, p_note text default '')
returns void
language plpgsql volatile security definer set search_path = public
as $$
declare v_status text;
begin
  if not coalesce(bios102_session_is_instructor(p_session), false) then raise exception 'Instructor only.'; end if;
  v_status := case p_action when 'take' then 'with_coach' when 'release' then 'waiting' when 'pass' then 'passed' when 'again' then 'again' end;
  if v_status is null then raise exception 'unknown action'; end if;
  update bios102_coach_queue
  set status = v_status,
      coach_email = case when p_action = 'release' then null else lower(bios102_session_email(p_session)) end,
      coach_note = left(coalesce(p_note, ''), 500),
      updated_at = now()
  where id = p_id and status in ('waiting', 'with_coach');
  if not found then raise exception 'That request is no longer open.'; end if;
end;
$$;

revoke execute on function bios102_coach_mine(uuid), bios102_coach_ask(uuid, int, text, text), bios102_coach_cancel(uuid, int, text),
  bios102_coach_queue_load(uuid), bios102_coach_act(uuid, bigint, text, text) from public;
grant execute on function bios102_coach_mine(uuid), bios102_coach_ask(uuid, int, text, text), bios102_coach_cancel(uuid, int, text),
  bios102_coach_queue_load(uuid), bios102_coach_act(uuid, bigint, text, text) to anon, authenticated;

select 'ok' as result;
commit;
