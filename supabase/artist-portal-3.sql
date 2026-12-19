-- Follow-ups an artist sends from inside their signed-in file. Read and written only by the artist-portal Edge Function (service role).
create table if not exists fs_artist_messages (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references fs_artist_requests(id) on delete cascade,
  item text not null,
  body text not null,
  link text,
  handled boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists fs_artist_messages_request on fs_artist_messages (request_id, created_at desc);
alter table fs_artist_messages enable row level security;
