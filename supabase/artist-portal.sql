-- Artist stage portal (main-stage/book/). Schema only: artist rows are seeded out of band, never committed.
-- Who can read: only the artist-portal edge function (service role) and staff in the Supabase dashboard.
-- Row level security is on with no policies, so anonymous and signed-in web users can neither read nor write.
begin;

create table if not exists public.fs_artist_requests (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (email = lower(email)),
  act_name text not null,
  track text not null default 'unset' check (track in ('local','visiting','unset')),
  stage int not null default 1 check (stage between 1 and 5),   -- 1 received, 2 in review, 3 shortlist, 4 offer, 5 booked
  public_note text,                                             -- the artist sees this; never put private notes here
  partner_id uuid references public.fs_partners(id) on delete set null,
  photo_path text,                                              -- object in the private artist-photos bucket
  source_subject text,                                          -- subject of the email that started the request (private)
  received_on date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.fs_artist_codes (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  code_hash text not null,
  attempts int not null default 0,
  used boolean not null default false,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);
create index if not exists fs_artist_codes_email on public.fs_artist_codes (email, created_at desc);

create table if not exists public.fs_artist_sessions (
  token_hash text primary key,
  email text not null,
  expires_at timestamptz not null
);

alter table public.fs_artist_requests enable row level security;
alter table public.fs_artist_codes enable row level security;
alter table public.fs_artist_sessions enable row level security;
-- Private bucket for artists' own pictures: no public access, links are signed by the edge function.
insert into storage.buckets (id, name, public) values ('artist-photos', 'artist-photos', false) on conflict (id) do nothing;

revoke all on public.fs_artist_requests, public.fs_artist_codes, public.fs_artist_sessions from anon, authenticated;

commit;
