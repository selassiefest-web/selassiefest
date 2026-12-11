-- Reggaerobics Challenge: moves, community posts and reactions.
-- Base tables are locked (RLS on, no anon/authenticated access). The public reads
-- the *_public views. All public writes go through the rg-community Edge Function.
-- Review actions reuse the partner tracker sign-in (fs_partner_session_user).

create table if not exists rg_moves (
  slug text primary key,
  number int not null unique,
  name text not null,
  pose_status text,
  asset_stem text,                 -- null for community moves (logo is drawn in the browser)
  frame_text text,
  source text not null default 'catalogue' check (source in ('catalogue','community')),
  creator_credit text,
  crew text,
  song text,
  video_url text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists rg_posts (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  kind text not null check (kind in ('move','challenge','comment')),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  move_slug text references rg_moves(slug),
  move_name text,
  aliases text,
  picks text[],
  dancer_name text not null,
  country text,
  creator_credit text,
  crew text,
  song text,
  note text,
  video_url text,
  video_path text,
  email text,
  age_ok boolean not null default false,
  permission boolean not null default false,
  reviewed_by text,
  reviewed_at timestamptz
);
create index if not exists rg_posts_status_idx on rg_posts (status, created_at desc);

create table if not exists rg_reactions (
  target text not null,            -- a move slug, or 'p:<post id>'
  kind text not null check (kind in ('fav','fire','cando')),
  voter uuid not null,
  created_at timestamptz not null default now(),
  primary key (target, kind, voter)
);

alter table rg_moves enable row level security;
alter table rg_posts enable row level security;
alter table rg_reactions enable row level security;
revoke all on rg_moves, rg_posts, rg_reactions from anon, authenticated;

create or replace view rg_moves_public as
  select slug, number, name, pose_status, asset_stem, frame_text, source, creator_credit, crew, song, video_url
  from rg_moves where active;

create or replace view rg_posts_public as
  select id, created_at, kind, move_slug, move_name, picks, dancer_name, country, creator_credit, crew, song, note,
         video_url, (video_path is not null) as has_upload
  from rg_posts where status = 'approved';

create or replace view rg_reaction_counts as
  select target, kind, count(*)::int as n from rg_reactions group by target, kind;

revoke all on rg_moves_public, rg_posts_public, rg_reaction_counts from anon, authenticated;
grant select on rg_moves_public, rg_posts_public, rg_reaction_counts to anon, authenticated;

create or replace function rg_review_load(p_session uuid)
returns jsonb language plpgsql security definer set search_path = public stable as $$
declare u record;
begin
  select * into u from fs_partner_session_user(p_session);
  return coalesce((select jsonb_agg(to_jsonb(p) order by p.created_at desc) from rg_posts p), '[]'::jsonb);
end;
$$;

-- Approve, reject or return a post to pending. With p_add_move, an approved "move"
-- post also becomes the next numbered move in the catalogue.
create or replace function rg_review_set(p_session uuid, p_id uuid, p_status text,
  p_move_name text default null, p_frame text default null, p_add_move boolean default false)
returns jsonb language plpgsql security definer set search_path = public as $$
declare u record; r rg_posts; v_slug text; v_name text; v_number int;
begin
  select * into u from fs_partner_session_user(p_session);
  update rg_posts set status = p_status, reviewed_by = u.v_email, reviewed_at = now(),
    move_name = coalesce(nullif(trim(p_move_name), ''), move_name)
  where id = p_id returning * into r;
  if r.id is null then raise exception 'post not found'; end if;
  if p_add_move and p_status = 'approved' and r.kind = 'move' then
    v_name := trim(r.move_name);
    v_slug := trim(both '-' from regexp_replace(lower(v_name), '[^a-z0-9]+', '-', 'g'));
    if v_slug = '' then raise exception 'move name needed'; end if;
    if not exists (select 1 from rg_moves where slug = v_slug) then
      lock table rg_moves in exclusive mode;
      select coalesce(max(number), 0) + 1 into v_number from rg_moves;
      insert into rg_moves (slug, number, name, frame_text, source, creator_credit, crew, song, video_url)
      values (v_slug, v_number, v_name, nullif(trim(p_frame), ''), 'community', r.creator_credit, r.crew, r.song, r.video_url);
    end if;
    update rg_posts set move_slug = v_slug where id = p_id;
  end if;
  return jsonb_build_object('ok', true, 'slug', v_slug);
end;
$$;

revoke all on function rg_review_load(uuid) from public;
revoke all on function rg_review_set(uuid, uuid, text, text, text, boolean) from public;
grant execute on function rg_review_load(uuid) to anon, authenticated;
grant execute on function rg_review_set(uuid, uuid, text, text, text, boolean) to anon, authenticated;

-- Private bucket: uploads only through signed upload URLs issued by rg-community.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('rg-videos', 'rg-videos', false, 52428800,
        array['video/mp4','video/quicktime','video/webm','video/3gpp','video/x-m4v'])
on conflict (id) do nothing;
