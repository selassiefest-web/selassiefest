-- ─────────────────────────────────────────────────────────────────────────
-- Private notes page (/naacp-notes/): a short document shared with a named
-- list of people, opened with an emailed sign-in link (no passwords).
--
-- Code only. The member list and the document text are inserted out of band
-- (never committed: the repository is public).
--
-- Who can read what:
--   * naacp_notes_members, naacp_notes_login_links, naacp_notes_docs: RLS on,
--     ZERO policies, so the anon key cannot read or write them at all.
--   * Reads happen only through the two security-definer functions below,
--     granted to anon and authenticated (a lingering Supabase Auth session
--     elsewhere on the site makes a visitor 'authenticated').
--   * The login email is sent by the naacp-notes-login Edge Function (service
--     role). The token row IS the session credential once the link is clicked.
--     A link must be opened within 30 minutes; the session then lasts 30 days.
-- ─────────────────────────────────────────────────────────────────────────

create table if not exists naacp_notes_members (
  email text primary key,
  display_name text not null,
  created_at timestamptz not null default now()
);
alter table naacp_notes_members enable row level security;

create table if not exists naacp_notes_login_links (
  token uuid primary key default gen_random_uuid(),
  email text not null,
  status text not null default 'pending' check (status in ('pending', 'active')),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '30 minutes')
);
alter table naacp_notes_login_links enable row level security;
create index if not exists naacp_notes_login_links_email_idx on naacp_notes_login_links (lower(email));

create table if not exists naacp_notes_docs (
  slug text primary key,
  title text not null,
  body_html text not null,
  updated_at timestamptz not null default now()
);
alter table naacp_notes_docs enable row level security;

-- Clicking the emailed link: turns the pending token into a 30-day session.
create or replace function naacp_notes_verify(p_token uuid)
returns table (session_token uuid, display_name text)
language plpgsql security definer set search_path = public
as $$
begin
  update naacp_notes_login_links
     set status = 'active', expires_at = now() + interval '30 days'
   where token = p_token and status = 'pending' and expires_at > now();
  return query
    select l.token, m.display_name
      from naacp_notes_login_links l
      join naacp_notes_members m on lower(m.email) = lower(l.email)
     where l.token = p_token and l.status = 'active' and l.expires_at > now();
end;
$$;
grant execute on function naacp_notes_verify(uuid) to anon, authenticated;

-- The document, only for a live session.
create or replace function naacp_notes_get(p_token uuid, p_slug text)
returns table (title text, body_html text, updated_at timestamptz, display_name text)
language plpgsql security definer set search_path = public stable
as $$
declare v_name text;
begin
  select m.display_name into v_name
    from naacp_notes_login_links l
    join naacp_notes_members m on lower(m.email) = lower(l.email)
   where l.token = p_token and l.status = 'active' and l.expires_at > now();
  if v_name is null then
    raise exception 'not signed in';
  end if;
  return query
    select d.title, d.body_html, d.updated_at, v_name
      from naacp_notes_docs d where d.slug = p_slug;
end;
$$;
grant execute on function naacp_notes_get(uuid, text) to anon, authenticated;
