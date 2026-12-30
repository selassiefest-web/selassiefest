-- BIOS102 "A Strange Fish Indeed": three locked parts, instructor approval (/BIOS102/fish.html).
-- Every submission is a new row, so the student's original answers are never overwritten.
-- No policies: reachable only through these functions. Students see only their own rows; only harria01@uwp.edu sees and reviews all.
-- Apply with: supabase db query --linked -f supabase/bios102-fish.sql   (safe to re-run)
begin;

create table if not exists bios102_fish_work (
  id bigint generated always as identity primary key,
  email text not null,
  part int not null check (part between 1 and 3),
  attempt int not null,
  answers jsonb not null,
  status text not null default 'submitted' check (status in ('submitted', 'approved', 'returned')),
  note text not null default '',
  submitted_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by text,
  unique (email, part, attempt)
);
alter table bios102_fish_work enable row level security;
revoke all on bios102_fish_work from anon, authenticated;

-- only the lab instructor: other instructors see final grades and nothing else
create or replace function bios102_fish_is_grader(p_session uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(bios102_session_is_instructor(p_session), false) and coalesce(lower(bios102_session_email(p_session)), '') = 'harria01@uwp.edu';
$$;

create or replace function bios102_fish_mine(p_session uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare v_email text := lower(bios102_session_email(p_session));
begin
  if v_email is null then raise exception 'invalid or expired BIOS102 session'; end if;
  return coalesce((select jsonb_agg(to_jsonb(w) - 'reviewed_by' order by w.id) from bios102_fish_work w where w.email = v_email), '[]'::jsonb);
end; $$;

create or replace function bios102_fish_submit(p_session uuid, p_part int, p_answers jsonb)
returns void language plpgsql volatile security definer set search_path = public as $$
declare v_email text := lower(bios102_session_email(p_session)); v_last bios102_fish_work;
begin
  if v_email is null then raise exception 'invalid or expired BIOS102 session'; end if;
  if p_part not between 1 and 3 or p_answers is null or jsonb_typeof(p_answers) <> 'object' or octet_length(p_answers::text) > 200000 then
    raise exception 'bad submission';
  end if;
  -- the lock: the part before must be approved
  if p_part > 1 and coalesce((select status from bios102_fish_work where email = v_email and part = p_part - 1 order by attempt desc limit 1), '') <> 'approved' then
    raise exception 'part is locked';
  end if;
  select * into v_last from bios102_fish_work where email = v_email and part = p_part order by attempt desc limit 1;
  if v_last.status in ('submitted', 'approved') then raise exception 'already submitted'; end if;
  insert into bios102_fish_work (email, part, attempt, answers) values (v_email, p_part, coalesce(v_last.attempt, 0) + 1, p_answers);
end; $$;

create or replace function bios102_fish_all(p_session uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not bios102_fish_is_grader(p_session) then raise exception 'Lab instructor only.'; end if;
  return coalesce((select jsonb_agg(to_jsonb(w) order by w.id) from bios102_fish_work w), '[]'::jsonb);
end; $$;

create or replace function bios102_fish_review(p_session uuid, p_id bigint, p_status text, p_note text)
returns void language plpgsql volatile security definer set search_path = public as $$
begin
  if not bios102_fish_is_grader(p_session) then raise exception 'Lab instructor only.'; end if;
  if p_status not in ('approved', 'returned') then raise exception 'bad status'; end if;
  update bios102_fish_work w set status = p_status, note = coalesce(p_note, ''), reviewed_at = now(), reviewed_by = lower(bios102_session_email(p_session))
  where w.id = p_id and w.attempt = (select max(attempt) from bios102_fish_work x where x.email = w.email and x.part = w.part);
  if not found then raise exception 'not the newest attempt'; end if;
end; $$;

grant execute on function bios102_fish_is_grader(uuid), bios102_fish_mine(uuid), bios102_fish_submit(uuid, int, jsonb), bios102_fish_all(uuid), bios102_fish_review(uuid, bigint, text, text) to anon, authenticated;

select 'ok' as result;
commit;
