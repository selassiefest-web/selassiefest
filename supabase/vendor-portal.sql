-- Vendor application portal (marketplace/my-file/). Schema only: vendor rows are seeded out of band, never committed.
-- Who can read: only the vendor-portal edge function (service role). Row level security on, no policies.
begin;

create table if not exists public.fs_vendor_requests (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (email = lower(email)),
  business_name text not null,
  track text not null default 'unset' check (track in ('food','goods','service','unset')),
  stage int not null default 1 check (stage between 1 and 5),   -- 1 received, 2 in review, 3 shortlist, 4 offer, 5 booked
  public_note text,                                             -- the vendor sees this; never put private notes here
  partner_id uuid references public.fs_partners(id) on delete set null,
  photo_path text,                                              -- object in the private vendor-photos bucket
  source_subject text,                                          -- subject of the email that started the request (private)
  received_on date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.fs_vendor_codes (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  code_hash text not null,
  attempts int not null default 0,
  used boolean not null default false,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);
create index if not exists fs_vendor_codes_email on public.fs_vendor_codes (email, created_at desc);

create table if not exists public.fs_vendor_sessions (
  token_hash text primary key,
  email text not null,
  expires_at timestamptz not null
);

alter table public.fs_vendor_requests enable row level security;
alter table public.fs_vendor_codes enable row level security;
alter table public.fs_vendor_sessions enable row level security;
insert into storage.buckets (id, name, public) values ('vendor-photos', 'vendor-photos', false) on conflict (id) do nothing;

revoke all on public.fs_vendor_requests, public.fs_vendor_codes, public.fs_vendor_sessions from anon, authenticated;


alter table public.fs_vendor_requests
  add column if not exists next_step text,          -- the vendor sees this: what happens next
  add column if not exists decision_by date,        -- the vendor sees this: when we expect to answer
  add column if not exists staff_note text,         -- private: never shown to the vendor
  add column if not exists stage_changed_at timestamptz;

alter table public.fs_vendor_sessions
  add column if not exists is_staff boolean not null default false;

create table if not exists public.fs_vendor_stage_log (
  id bigint generated always as identity primary key,
  request_id uuid not null references public.fs_vendor_requests(id) on delete cascade,
  from_stage int,
  to_stage int not null,
  changed_by text,
  changed_at timestamptz not null default now()
);
create index if not exists fs_vendor_stage_log_request on public.fs_vendor_stage_log (request_id, changed_at desc);
alter table public.fs_vendor_stage_log enable row level security;

create or replace function public.fs_vendor_requests_touch() returns trigger
language plpgsql set search_path = public as $$
begin
  new.updated_at := now();
  if tg_op = 'INSERT' or new.stage is distinct from old.stage then
    new.stage_changed_at := now();
  end if;
  return new;
end $$;

drop trigger if exists fs_vendor_requests_touch on public.fs_vendor_requests;
create trigger fs_vendor_requests_touch before insert or update on public.fs_vendor_requests
  for each row execute function public.fs_vendor_requests_touch();

revoke all on public.fs_vendor_stage_log from anon, authenticated;
revoke all on function public.fs_vendor_requests_touch() from public, anon, authenticated;
grant all on public.fs_vendor_stage_log to service_role;

create table if not exists fs_vendor_messages (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references fs_vendor_requests(id) on delete cascade,
  item text not null,
  body text not null,
  link text,
  handled boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists fs_vendor_messages_request on fs_vendor_messages (request_id, created_at desc);
alter table fs_vendor_messages enable row level security;
alter table fs_vendor_messages enable row level security;
revoke all on fs_vendor_messages from anon, authenticated;
grant all on public.fs_vendor_requests, public.fs_vendor_codes, public.fs_vendor_sessions, public.fs_vendor_messages to service_role;

-- A new application from the public vendor form opens a file at stage 1. Never changes an existing file,
-- and never blocks the form if it fails.
create or replace function public.fs_vendor_intake() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  begin
    insert into public.fs_vendor_requests (email, business_name, stage, received_on)
    values (lower(trim(new.contact_email)), coalesce(nullif(trim(new.business_name), ''), 'Vendor'), 1, current_date)
    on conflict (email) do nothing;
  exception when others then
    raise warning 'fs_vendor_intake: %', sqlerrm;
  end;
  return new;
end $$;
revoke all on function public.fs_vendor_intake() from public, anon, authenticated;
drop trigger if exists fs_vendor_intake on public.vendor_applications;
create trigger fs_vendor_intake after insert on public.vendor_applications
  for each row execute function public.fs_vendor_intake();
alter table public.fs_vendor_requests add column if not exists received jsonb not null default '{}'::jsonb;  -- checklist the vendor sees
commit;
