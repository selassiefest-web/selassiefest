-- BIOS102 write-up hand-ins (Weeks 1, 3 and 10). A student hands in a copy of the worksheet and lab data; instructors read it,
-- send it back with a note, or mark it done. Scores stay in the gradebook (grades.html).
-- No policies: reachable only through these functions, and a student only ever reaches their own rows.
-- Apply with: supabase db query --linked -f supabase/bios102-writeups.sql   (safe to re-run)
begin;

create table if not exists bios102_writeups (
  email text not null,
  week int not null check (week in (1, 3, 10)),
  doc jsonb not null,
  status text not null default 'in' check (status in ('in', 'returned', 'done')),
  note text not null default '' check (char_length(note) <= 2000),
  first_at timestamptz not null default now(),
  submitted_at timestamptz not null default now(),
  reviewed_by text,
  reviewed_at timestamptz,
  primary key (email, week)
);
alter table bios102_writeups enable row level security;
revoke all on bios102_writeups from anon, authenticated;

create or replace function bios102_writeup_mine(p_session uuid, p_week int)
returns jsonb
language plpgsql stable security definer set search_path = public
as $$
declare v_email text := lower(bios102_session_email(p_session));
begin
  if v_email is null then raise exception 'invalid or expired BIOS102 session'; end if;
  return (select jsonb_build_object('status', status, 'note', note, 'first_at', first_at, 'submitted_at', submitted_at, 'doc', doc)
          from bios102_writeups where email = v_email and week = p_week);
end;
$$;

create or replace function bios102_writeup_submit(p_session uuid, p_week int, p_doc jsonb)
returns jsonb
language plpgsql volatile security definer set search_path = public
as $$
declare v_email text := lower(bios102_session_email(p_session));
begin
  if v_email is null then raise exception 'invalid or expired BIOS102 session'; end if;
  if p_doc is null or jsonb_typeof(p_doc) <> 'object' then raise exception 'Nothing to hand in.'; end if;
  if octet_length(p_doc::text) > 300000 then raise exception 'This write-up is too long to hand in.'; end if;
  insert into bios102_writeups as w (email, week, doc) values (v_email, p_week, p_doc)
  on conflict (email, week) do update set doc = excluded.doc, status = 'in', submitted_at = now()
    where w.status <> 'done';
  if not found then raise exception 'Your instructor marked this done. Ask them to send it back if you need to change it.'; end if;
  return bios102_writeup_mine(p_session, p_week);
end;
$$;

create or replace function bios102_writeup_list(p_session uuid)
returns jsonb
language plpgsql stable security definer set search_path = public
as $$
begin
  if not coalesce(bios102_session_is_instructor(p_session), false) then raise exception 'Instructor only.'; end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object('email', w.email, 'name', coalesce(s.display_name, w.email), 'week', w.week, 'status', w.status,
      'note', w.note, 'first_at', w.first_at, 'submitted_at', w.submitted_at, 'doc', w.doc) order by w.submitted_at)
    from bios102_writeups w left join bios102_students s on lower(s.email) = w.email), '[]'::jsonb);
end;
$$;

-- p_seen is the hand-in time the instructor was reading: a newer hand-in is never marked unread
create or replace function bios102_writeup_review(p_session uuid, p_email text, p_week int, p_status text, p_note text, p_seen timestamptz)
returns void
language plpgsql volatile security definer set search_path = public
as $$
begin
  if not coalesce(bios102_session_is_instructor(p_session), false) then raise exception 'Instructor only.'; end if;
  if p_status is null or p_status not in ('returned', 'done') then raise exception 'unknown action'; end if;
  update bios102_writeups
  set status = p_status, note = left(coalesce(p_note, ''), 2000), reviewed_by = lower(bios102_session_email(p_session)), reviewed_at = now()
  where email = lower(p_email) and week = p_week and submitted_at = p_seen;
  if not found then raise exception 'This student handed in a newer copy. Reload to read it.'; end if;
end;
$$;

revoke execute on function bios102_writeup_mine(uuid, int), bios102_writeup_submit(uuid, int, jsonb), bios102_writeup_list(uuid),
  bios102_writeup_review(uuid, text, int, text, text, timestamptz) from public;
grant execute on function bios102_writeup_mine(uuid, int), bios102_writeup_submit(uuid, int, jsonb), bios102_writeup_list(uuid),
  bios102_writeup_review(uuid, text, int, text, text, timestamptz) to anon, authenticated;

select 'ok' as result;
commit;
