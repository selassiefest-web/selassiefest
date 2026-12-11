-- Adds Spoken Word to the community tables created by reggaerobics-community.sql.
-- board 'rg' = Reggaerobics, 'sw' = Spoken Word. Same locked-down access rules.

alter table rg_posts add column if not exists board text not null default 'rg';
alter table rg_posts add column if not exists piece text;   -- poem id on the page, e.g. poem-until
alter table rg_posts add column if not exists title text;
alter table rg_posts add column if not exists body text;    -- the words of a submitted poem

alter table rg_posts drop constraint if exists rg_posts_kind_check;
alter table rg_posts add constraint rg_posts_kind_check check (kind in ('move','challenge','comment','poem','reading'));
alter table rg_posts drop constraint if exists rg_posts_board_check;
alter table rg_posts add constraint rg_posts_board_check check (board in ('rg','sw'));

create or replace view rg_posts_public as
  select id, created_at, kind, move_slug, move_name, picks, dancer_name, country, creator_credit, crew, song, note,
         video_url, (video_path is not null) as has_upload, board, piece, title, body,
         (video_path ~ '\.(mp3|m4a|ogg|wav|weba)$') as is_audio
  from rg_posts where status = 'approved';
revoke all on rg_posts_public from anon, authenticated;
grant select on rg_posts_public to anon, authenticated;

update storage.buckets set allowed_mime_types = array[
  'video/mp4','video/quicktime','video/webm','video/3gpp','video/x-m4v',
  'audio/mpeg','audio/mp4','audio/webm','audio/ogg','audio/wav','audio/x-m4a']
where id = 'rg-videos';
