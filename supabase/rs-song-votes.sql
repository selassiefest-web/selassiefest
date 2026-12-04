-- Roots & Shoots song ranking: write-only from anon (insert only, never select). Safe to re-run.
begin;
create table if not exists rs_song_votes (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  evaluator text not null check (char_length(evaluator) between 1 and 80),
  ranks jsonb not null,
  notes jsonb not null default '{}'::jsonb
);
alter table rs_song_votes enable row level security;
drop policy if exists rs_song_votes_anon_insert on rs_song_votes;
create policy rs_song_votes_anon_insert on rs_song_votes for insert to anon
  with check (jsonb_typeof(ranks)='object' and pg_column_size(ranks) < 500 and pg_column_size(notes) < 6000);
grant insert on rs_song_votes to anon;
commit;
select relrowsecurity as rls_on, (select count(*) from pg_policies where tablename='rs_song_votes') as policies from pg_class where relname='rs_song_votes';
