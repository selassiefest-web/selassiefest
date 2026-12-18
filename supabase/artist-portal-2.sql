-- Artist stage portal, part 2: staff screen (main-stage/book/staff/) and "what happens next" for artists.
-- Schema only. Apply after supabase/artist-portal.sql with: supabase db query --linked -f supabase/artist-portal-2.sql
-- Who can read: only the artist-portal edge function (service role). Row level security stays on with no policies.
-- Staff sign-in addresses live in the edge function secret ARTIST_STAFF_EMAILS, never in this repository.
begin;

alter table public.fs_artist_requests
  add column if not exists next_step text,          -- the artist sees this: what happens next
  add column if not exists decision_by date,        -- the artist sees this: when we expect to answer
  add column if not exists staff_note text,         -- private: never shown to the artist
  add column if not exists stage_changed_at timestamptz;

alter table public.fs_artist_sessions
  add column if not exists is_staff boolean not null default false;

-- Every stage change is kept, so staff can see who moved when.
create table if not exists public.fs_artist_stage_log (
  id bigint generated always as identity primary key,
  request_id uuid not null references public.fs_artist_requests(id) on delete cascade,
  from_stage int,
  to_stage int not null,
  changed_by text,
  changed_at timestamptz not null default now()
);
create index if not exists fs_artist_stage_log_request on public.fs_artist_stage_log (request_id, changed_at desc);
alter table public.fs_artist_stage_log enable row level security;

-- updated_at moves on every change (the artist page shows it); stage_changed_at only when the stage moves.
create or replace function public.fs_artist_requests_touch() returns trigger
language plpgsql set search_path = public as $$
begin
  new.updated_at := now();
  if tg_op = 'INSERT' or new.stage is distinct from old.stage then
    new.stage_changed_at := now();
  end if;
  return new;
end $$;

drop trigger if exists fs_artist_requests_touch on public.fs_artist_requests;
create trigger fs_artist_requests_touch before insert or update on public.fs_artist_requests
  for each row execute function public.fs_artist_requests_touch();

revoke all on public.fs_artist_stage_log from anon, authenticated;
revoke all on function public.fs_artist_requests_touch() from public, anon, authenticated;
grant all on public.fs_artist_stage_log to service_role;

commit;
