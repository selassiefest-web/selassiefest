-- SelassieFest Supabase schema.
-- Run this in the Supabase SQL editor (or `supabase db push`) for this project.

create table if not exists newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists anansi_story_submissions (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  story_title text not null,
  story_text text not null,
  created_at timestamptz not null default now()
);

alter table newsletter_subscribers enable row level security;
alter table anansi_story_submissions enable row level security;

-- Both forms are public and submit with the anon key. Only INSERT is granted to
-- anon, and there is no SELECT policy, so the anon key can never read back
-- other people's emails or stories.
-- newsletter_subscribers: no anon insert any more (10/7/2026). Bots used the
-- open insert to sign up strangers; signups now go through the
-- newsletter-signup edge function (Turnstile + honeypot + per-IP throttle),
-- which writes with the service role.
drop policy if exists "Allow anon insert" on newsletter_subscribers;

create policy "Allow anon insert" on anansi_story_submissions
  for insert to anon
  with check (true);

-- RLS policies alone are not sufficient — Postgres checks the base table
-- privilege first. Without these grants, anon gets a generic RLS-violation
-- error on every insert even though the policy above is satisfied.
grant usage on schema public to anon;
revoke insert on newsletter_subscribers from anon, authenticated;
grant insert on anansi_story_submissions to anon;

-- ─────────────────────────────────────────────────────────────────────────
-- Calendar (TRC Events dashboard, replacing the static /calendar/ hub)
-- ─────────────────────────────────────────────────────────────────────────

-- A "series" is the constant identity of a recurring or one-off event —
-- e.g. "Dancehall 101", "Soul Sundays", or a single-occurrence festival
-- like "Curry Fest Chicago". category drives which dashboard filter tab
-- (festival / special / weekly / games) an occurrence shows up under.
create table if not exists event_series (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  category text not null check (category in ('festival', 'special', 'weekly', 'games')),
  description text,
  created_at timestamptz not null default now()
);

-- An "occurrence" is one dated instance of a series — the actual "lesson"
-- for weekly series like Dancehall 101, where the DJ/lineup and write-up
-- change every week even though the series name doesn't. For one-off
-- festivals or special events, a series simply has a single occurrence.
create table if not exists event_occurrences (
  id uuid primary key default gen_random_uuid(),
  series_id uuid not null references event_series(id) on delete cascade,
  occurrence_date timestamptz not null,
  theme_title text not null,      -- e.g. "1960s Ska & Rocksteady", or "Curry Fest Chicago" for a one-off
  unit_label text,                -- optional curriculum framing, e.g. "Winter Sem: Foundations — Week 3"
  summary text not null,          -- short blurb shown on the dashboard card
  body text,                      -- long-form detail content, used only when detail_url is null
  lineup jsonb not null default '[]'::jsonb,  -- [{ "name": "...", "role": "DJ" | "Host" | "Performer" }]
  venue text,
  ticket_url text,
  hero_image text,
  -- When set, "View Details" on the dashboard links straight to an existing
  -- hand-built static page (e.g. /calendar/festivals/curry-fest.html)
  -- instead of the generic Supabase-rendered template. Curated festival and
  -- special-event pages keep their own custom content; only the
  -- high-volume weekly "lesson" pages actually need the generic template.
  detail_url text,
  created_at timestamptz not null default now(),
  unique (series_id, occurrence_date)
);

create index if not exists event_occurrences_date_idx on event_occurrences (occurrence_date);

-- Ras Tafari Inc (the nonprofit) runs both selassiefest.com and trcevent.com
-- (TRC Events, its marketing/promotion arm) off this same Supabase project.
-- brand marks which site owns/displays a given series so each site's
-- dashboard can filter to its own events (e.g. `where brand = 'trc'`)
-- without a second copy of this table. Defaults to 'selassiefest' since
-- every series predates TRC Events having its own site.
alter table event_series add column if not exists brand text not null default 'selassiefest' check (brand in ('selassiefest', 'trc'));

alter table event_series enable row level security;
alter table event_occurrences enable row level security;

-- Calendar data is public information (unlike the newsletter/Anansi forms
-- above, which are write-only for anon). Anon gets read-only access; there
-- is no insert/update/delete policy, so events are managed from the
-- Supabase Table Editor (or a future authenticated admin tool), never from
-- the public site.
--
-- IMPORTANT: also grant `authenticated` the same read access, not just
-- anon. supabase-js persists an auth session for the whole selassiefest.com
-- origin, not per-subpath -- once real logins existed on this site (the
-- /chicago-dancehall/ and /dancehall101/checkin/ password gates), any
-- visitor who had signed into either of those in the same browser started
-- getting queried here as `authenticated`, and an anon-only policy meant
-- the public /calendar/ dashboard silently showed all-zero counts for them
-- (a real incident, not theoretical -- caught 2026-07-11). Same fix as
-- dh101_schools/dh101_ambassadors: this data has no PII, so there's no
-- reason to withhold it from `authenticated` too.
create policy "Allow anon read" on event_series
  for select to anon
  using (true);

create policy "Allow anon read" on event_occurrences
  for select to anon
  using (true);

create policy "authenticated read" on event_series
  for select to authenticated
  using (true);

create policy "authenticated read" on event_occurrences
  for select to authenticated
  using (true);

grant select on event_series to anon, authenticated;
grant select on event_occurrences to anon, authenticated;

-- ─────────────────────────────────────────────────────────────────────────
-- Marketplace pre-orders
-- ─────────────────────────────────────────────────────────────────────────
-- This form previously had no real backend: pre-orders were only
-- console.log'd behind a fake "check your email" success message. This
-- table gives it a real, durable destination.

create table if not exists marketplace_preorders (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  customer_email text not null,
  customer_phone text not null,
  pickup_time text,
  guest_count text,
  items jsonb not null,
  total_amount numeric(10,2) not null,
  created_at timestamptz not null default now()
);

alter table marketplace_preorders enable row level security;

-- marketplace_preorders is intentionally NOT anon-insertable. A row here is
-- only ever supposed to exist because Stripe confirmed a real charge; anon
-- insert was removed (previously `with check (true)` + `grant insert ...
-- to anon`, a leftover from before Stripe checkout existed) because it let
-- anyone holding the public anon key write arbitrary fake "paid" orders
-- directly, bypassing payment entirely and indistinguishable from a real
-- one. The only writer now is handle_stripe_payment_succeeded (see below),
-- a SECURITY DEFINER trigger function owned by the table owner, which
-- bypasses RLS regardless of anon's grants.

-- ─────────────────────────────────────────────────────────────────────────
-- Volunteer signup, sponsor inquiries, camp registration
-- ─────────────────────────────────────────────────────────────────────────
-- All three previously only built a mailto: link and relied on the visitor
-- having a desktop mail client configured to actually send anything.

create table if not exists volunteer_signups (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  phone text not null,
  age int,
  role_choice text,
  shift_preference text,
  tshirt_size text,
  emergency_contact text,
  accommodations text,
  referral_source text,
  waiver_accepted boolean not null default false,
  created_at timestamptz not null default now()
);

-- The 13 sponsor pages all collect the same way (generic loop over every
-- input/select/textarea, using each field's placeholder as its label), and
-- the exact field set varies slightly page to page, so `fields` keeps the
-- full generic {label, value} list rather than forcing per-page columns.
-- `source_page` and `email` are pulled out since every page has them.
-- `email` is required (not just nullable) so the verification gate below
-- always has an address to check against -- every live form already
-- `required`s an <input type="email">, this just codifies it in the DB.
create table if not exists sponsor_inquiries (
  id uuid primary key default gen_random_uuid(),
  source_page text not null,
  email text not null,
  fields jsonb not null,
  created_at timestamptz not null default now()
);

-- Camp registration has ~30 fields (camper info, two guardians, medical/
-- consent details, week selections). A few common fields are broken out for
-- quick scanning in the Table Editor; everything else lives in
-- registration_data so the form can evolve without a migration each time.
create table if not exists camp_registrations (
  id uuid primary key default gen_random_uuid(),
  camper_name text not null,
  guardian_name text not null,
  guardian_email text not null,
  guardian_phone text not null,
  registration_data jsonb not null,
  created_at timestamptz not null default now()
);

alter table volunteer_signups enable row level security;
alter table sponsor_inquiries enable row level security;
alter table camp_registrations enable row level security;

-- volunteer_signups and sponsor_inquiries are gated on a verified email
-- (see the "Volunteer + sponsor email verification" block further down) --
-- an unconditional `with check (true)` on either let anyone with the
-- published anon key insert spam rows directly, no human required.
create policy "public can submit a verified volunteer signup" on volunteer_signups
  for insert to anon
  with check (volunteer_email_is_verified(email));

create policy "public can submit a verified sponsor inquiry" on sponsor_inquiries
  for insert to anon
  with check (sponsor_email_is_verified(email));

create policy "Allow anon insert" on camp_registrations
  for insert to anon
  with check (true);

grant insert on volunteer_signups to anon;
grant insert on sponsor_inquiries to anon;
grant insert on camp_registrations to anon;

-- ─────────────────────────────────────────────────────────────────────────
-- Volunteer + sponsor email verification
-- ─────────────────────────────────────────────────────────────────────────
-- A short-lived one-time code emailed to the address before the real
-- insert above is allowed through. Mirrors the comp_verifications /
-- email_is_verified pattern used elsewhere in this project (see the
-- request-comp-verification / verify-comp-code Edge Functions). The
-- request-volunteer-verification / verify-volunteer-code and
-- request-sponsor-verification / verify-sponsor-code Edge Functions are
-- the only things that ever touch these two tables (via the service
-- role) -- there are deliberately zero RLS policies on either, so anon
-- has no path to read or forge a verified row.

create table if not exists volunteer_verifications (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  code_hash text not null,
  verified boolean not null default false,
  attempts int not null default 0,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null
);

create table if not exists sponsor_verifications (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  code_hash text not null,
  verified boolean not null default false,
  attempts int not null default 0,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null
);

alter table volunteer_verifications enable row level security;
alter table sponsor_verifications enable row level security;

create or replace function volunteer_email_is_verified(check_email text)
returns boolean
language sql
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.volunteer_verifications
    where lower(email) = lower(check_email)
    and verified = true
    and expires_at > now()
  );
$$;

create or replace function sponsor_email_is_verified(check_email text)
returns boolean
language sql
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.sponsor_verifications
    where lower(email) = lower(check_email)
    and verified = true
    and expires_at > now()
  );
$$;

-- ─────────────────────────────────────────────────────────────────────────
-- IP-based rate limiting for the request-*-verification functions
-- ─────────────────────────────────────────────────────────────────────────
-- The 60-second-per-email cooldown enforced inside each request-*-
-- verification Edge Function only throttles repeated codes to the SAME
-- address -- it does nothing to stop a script rotating through many
-- different addresses and using this project's Resend account to blast
-- verification-code emails at strangers who never asked for one. Every
-- request-*-verification function (bbpac membership, bbpac directory,
-- volunteer, sponsor) logs one row here per attempt and checks the count
-- for its own purpose+IP combo in the last few minutes before sending
-- anything -- service role only, zero RLS policies, so anon has no path to
-- read or clear its own throttle history.
create table if not exists verification_ip_rate_limits (
  id uuid primary key default gen_random_uuid(),
  ip text not null,
  purpose text not null,
  created_at timestamptz not null default now()
);

create index if not exists verification_ip_rate_limits_lookup_idx
  on verification_ip_rate_limits (purpose, ip, created_at);

alter table verification_ip_rate_limits enable row level security;

-- Pickney Time games archive submissions ("Did You Play [Game]?" on each
-- of the 110 calendar/games/*.html pages). photo_path/video_path are
-- storage object paths within the `game-submissions` Storage bucket (not
-- full URLs) -- see the bucket/policy setup below. video_path is meant to
-- be TEMPORARY: staff review the submission, manually upload approved
-- videos to the org's YouTube channel, then update video_path to the
-- YouTube URL and delete the temp object from Storage (kept deliberately
-- small on the free tier's 1GB/50MB-per-file limits). Staff approve a
-- submission by setting status = 'approved' in the Table Editor (same
-- manual-review pattern as every other form on this site) -- approved rows
-- then appear automatically in each game's "Community Photos & Stories"
-- section via the game_submissions_public view below, no HTML editing
-- required.
create table if not exists game_submissions (
  id uuid primary key default gen_random_uuid(),
  game_slug text not null,
  game_name text not null,
  submitter_name text not null,
  submitter_email text,
  story_text text,
  photo_path text,
  video_path text,
  status text not null default 'pending_verification',
  created_at timestamptz not null default now()
);

alter table game_submissions enable row level security;

create policy "Allow anon insert" on game_submissions
  for insert to anon
  with check (true);

grant insert on game_submissions to anon;

-- Storage bucket for the above: photos stay long-term (served publicly so
-- approved ones can be linked from the static pages), videos are a
-- temporary staging area only (see comment above). 50MB matches Supabase's
-- own free-tier per-file cap, so there's no point allowing more.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'game-submissions', 'game-submissions', true, 52428800,
  array['image/jpeg','image/png','image/webp','image/heic','video/mp4','video/quicktime','video/webm']
)
on conflict (id) do nothing;

create policy "Allow anon insert to game-submissions" on storage.objects
  for insert to anon
  with check (bucket_id = 'game-submissions');

create policy "Allow public read of game-submissions" on storage.objects
  for select to anon
  using (bucket_id = 'game-submissions');

-- game_submissions itself has NO anon select policy (write-only, like every
-- other form table here) -- submitter_email in particular must never be
-- publicly readable. This view is the one sanctioned way anon can read
-- anything back: it drops submitter_email entirely and is pre-filtered to
-- approved rows only. Views run with the privileges of their owner by
-- default (not the querying role), so this correctly bypasses RLS on the
-- base table for just this narrow, already-filtered shape -- do not add
-- `security_invoker` to it, that would break the filtering.
create or replace view game_submissions_public as
select id, game_slug, game_name, submitter_name, story_text, photo_path, video_path, created_at
from game_submissions
where status = 'approved';

grant select on game_submissions_public to anon;

-- The Ital Marketplace email-capture form ("notify me about Ital menu
-- updates") reuses newsletter_subscribers rather than a dedicated table —
-- it's the same shape (just an email address) — tagged via `source` so it
-- can be told apart from the general newsletter signup. Existing rows get
-- source = null, meaning "general newsletter."
alter table newsletter_subscribers add column if not exists source text;

-- Email notifications: an AFTER INSERT trigger on each table above (plus
-- newsletter_subscribers — see below) calls the deployed `notify-submission`
-- Edge Function (supabase/functions/notify-submission/index.ts) via pg_net.
-- For every table except newsletter_subscribers, this emails the org
-- through Resend with the submission details. newsletter_subscribers is
-- the one exception: instead of notifying staff (which would be one email
-- per signup — too noisy), notify-submission special-cases that table and
-- sends a "you're on the list" confirmation to the subscriber's own email
-- instead (see notify-submission's TABLE_CONFIG). The trigger function is
-- intentionally NOT reproduced here: it embeds a shared webhook secret
-- (checked by the Edge Function to reject unauthenticated calls to its
-- public URL) that must never be committed to git. It was applied directly
-- against the database instead. If the function ever needs to be
-- recreated, see the (uncommitted) setup script referenced in the PR/
-- commit that introduced this feature, or regenerate it fresh: a plpgsql
-- function, security definer, that does
-- `perform net.http_post(url := '<function-url>', headers := jsonb_build_object('Content-Type','application/json','x-webhook-secret','<secret>'), body := jsonb_build_object('table', TG_TABLE_NAME, 'record', row_to_json(NEW)))`,
-- attached as an AFTER INSERT trigger on marketplace_preorders,
-- volunteer_signups, sponsor_inquiries,
-- camp_registrations, newsletter_subscribers, and game_submissions. The
-- secret is also stored as the Edge Function's
-- WEBHOOK_SECRET environment secret (`supabase secrets set`).

-- ─────────────────────────────────────────────────────────────────────────
-- Stripe Checkout (marketplace payment + donations)
-- ─────────────────────────────────────────────────────────────────────────
-- Real payment now runs through the org's existing live Stripe account
-- (see the `stripe` schema below — the Stripe Sync Engine already mirrors
-- it here). The `create-checkout-session` Edge Function
-- (supabase/functions/create-checkout-session/index.ts) creates a Stripe
-- Checkout Session for either mode: 'marketplace' (ad-hoc line items from
-- the cart, metadata carries customer/pickup info + a compact items_json)
-- or mode: 'donation' (a dynamic price against one of the existing Stripe
-- products, one-time or recurring monthly).
--
-- Nothing is treated as a real order or donation until Stripe actually
-- confirms the charge. A trigger (handle_stripe_payment_succeeded,
-- intentionally NOT reproduced here for the same reason as
-- notify_submission_webhook above — it embeds the same webhook secret) sits
-- on stripe.payment_intents, fires only when status transitions to
-- 'succeeded', and branches on metadata->>'order_type':
--   - 'marketplace': inserts into marketplace_preorders (which then fires
--     the existing notify trigger above automatically — no separate
--     donation-specific insert/table needed).
--   - 'donation': calls notify-submission directly with a synthetic
--     table name ('stripe_donations') built from the payment intent's
--     amount/currency/receipt_email, since Stripe's own synced tables are
--     already the durable donation record — no app table required.
--
-- The trigger function wraps its entire body in an exception handler so a
-- bug in this app-specific logic can never fail the Stripe Sync Engine's
-- own insert/update of a table it owns, not this repo.

-- The `stripe` schema below is provisioned and owned by an external Stripe
-- sync tool (customers/charges/subscriptions/etc. tables), not by this repo,
-- so it is not represented here in full. These two trigger functions are
-- tracked in this file only because the Supabase Security Advisor flagged
-- them for a mutable search_path, and fixing that requires a full
-- CREATE OR REPLACE. Logic is unchanged from what is live in the database —
-- only `SET search_path = ''` was added. Neither function body references
-- any table or schema-qualified object (only pg_catalog builtins:
-- jsonb_populate_record, jsonb_build_object, now()), which are always
-- resolved regardless of search_path, so no qualification was needed.
create or replace function stripe.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $function$
BEGIN
  -- Support both legacy "updated_at" and newer "_updated_at" columns.
  -- jsonb_populate_record silently ignores keys that are not present on NEW.
  NEW := jsonb_populate_record(
    NEW,
    jsonb_build_object(
      'updated_at', now(),
      '_updated_at', now()
    )
  );
  RETURN NEW;
END;
$function$;

create or replace function stripe.set_updated_at_metadata()
returns trigger
language plpgsql
set search_path = ''
as $function$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$function$;

-- ─────────────────────────────────────────────────────────────────────────
-- Chicago Dancehall Scene dashboard (password-gated, synced from Notion)
-- ─────────────────────────────────────────────────────────────────────────
-- Read-only mirror of the "Chicago Dancehall Scene" Notion database (a
-- separate community-tracking project from SelassieFest's own calendar
-- above), kept in sync by a scheduled Edge Function
-- (supabase/functions/sync-notion-dancehall/index.ts) that reads the Notion
-- API and upserts here on notion_page_id. Flattened (region/venue/promoter
-- as plain text, not FKs) since this is a one-way display mirror feeding a
-- chart, not a system that needs relational integrity of its own.
--
-- Restricted to the `authenticated` role only -- there is no anon policy at
-- all -- because this feeds the password-gated /chicago-dancehall/ page,
-- guarded by a single shared Supabase Auth login. The Edge Function itself
-- writes using the service role key (set as a function secret), which
-- bypasses RLS entirely, so no insert/update policy is needed here.
create table if not exists dancehall_occurrences (
  id uuid primary key default gen_random_uuid(),
  notion_page_id text not null unique,
  name text not null,
  occurrence_date date,
  region text,
  venue text,
  promoter text,
  status text,
  notes text,
  synced_at timestamptz not null default now()
);

create index if not exists dancehall_occurrences_date_idx on dancehall_occurrences (occurrence_date);

alter table dancehall_occurrences enable row level security;

create policy "Allow authenticated read" on dancehall_occurrences
  for select to authenticated
  using (true);

grant select on dancehall_occurrences to authenticated;

-- Kept in sync by a pg_cron job ('sync-notion-dancehall', every 3 hours)
-- that calls net.http_post against the deployed sync-notion-dancehall Edge
-- Function. The job is intentionally NOT reproduced here: it embeds a
-- shared x-sync-secret header value (checked by the Edge Function to reject
-- unauthenticated calls to its public URL) that must never be committed to
-- git -- same pattern as notify_submission_webhook above. It was applied
-- directly against the database instead. If it ever needs to be recreated:
-- `select cron.schedule('sync-notion-dancehall', '0 */3 * * *', $$ select
-- net.http_post(url := '<function-url>', headers := jsonb_build_object(
-- 'Content-Type','application/json','x-sync-secret','<secret>'), body :=
-- '{}'::jsonb); $$);`. The secret is also stored as the Edge Function's
-- SYNC_SECRET environment secret (`supabase secrets set`), alongside a
-- NOTION_TOKEN secret for the Notion integration used to read the source
-- "Chicago Dancehall Scene" database.

-- ─────────────────────────────────────────────────────────────────────────
-- Dancehall 101 free student ticketing (dh101_*)
-- ─────────────────────────────────────────────────────────────────────────
-- Dancehall 101 (weekly, Uptown Lounge) is TRC Events' signature event --
-- TRC Events being Ras Tafari Inc's marketing/promotion arm, a sibling brand
-- to SelassieFest, not a sub-feature of it. Originally hosted at
-- /dancehall101/ on selassiefest.com purely for convenience while TRC Events
-- had no site of its own; being rebuilt on trcevent.com against these same
-- tables (no schema changes needed for the move -- dh101_ prefix already
-- keeps this cluster fully separate from SelassieFest's own
-- event_series/event_occurrences tables). 21+ students at 20 partner schools
-- get free entry by verifying a .edu email; each gets a branded digital
-- ticket (QR + redemption code) unique to their school.
create table if not exists dh101_schools (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  short_code text not null unique,      -- ticket prefix, e.g. 'SAIC' -> SAIC-000001
  edu_domains text[] not null,          -- lowercase, e.g. {'saic.edu'}
  -- NULL until a real logo file is confirmed cleared for this partner-
  -- listing use case (school's own official brand/press page, publicly
  -- downloadable, no login wall) and uploaded to the dh101-branding bucket.
  -- Most school logos are trademarked and many brand pages gate the actual
  -- files behind a login or an explicit "licensed vendors only" clause
  -- (checked individually per school -- do not assume a public brand page
  -- means the logo is cleared for this use). When null, the client renders
  -- a styled text wordmark (school name/short_code + colors) instead of an
  -- image -- see dancehall101/assets/dancehall101-client.js -- rather than
  -- a generic placeholder icon. IMPORTANT: a publicly-downloadable file is
  -- not automatically a clean logo -- always open and visually inspect the
  -- actual image before using it. DePaul's official brand-page PNG was
  -- caught (post-upload) to have a large "DO NOT USE" watermark baked into
  -- the image itself -- a purely text/terms-based check of the brand page
  -- would never catch that; only looking at the pixels does.
  logo_url text,
  -- Some official logo files are white-on-transparent, meant for a dark
  -- header on the school's own site (e.g. Columbia College Chicago's) --
  -- rendered invisible against this site's default light logo-badge
  -- background. 'light' (default) or 'dark' -- which backing color the
  -- client should use so a given school's specific file is actually
  -- visible. Check each file visually, don't assume 'light'.
  logo_bg text not null default 'light',
  color_primary text not null default '#0E5E36',
  color_secondary text not null default '#E5A93C',
  -- Only set for schools with a well-established, unambiguous athletics
  -- mascot/nickname (checked individually) -- left null rather than
  -- guessed for schools with no athletics program or an ambiguous/informal
  -- one. Used in landing-page copy to feel specific to that school instead
  -- of a generic reskin.
  mascot text,
  is_active boolean not null default true,
  default_campaign_code text,           -- e.g. 'SAIC-FALL26' -- the landing page reads this and auto-stamps it onto the signup row; update per-semester without touching any page code
  created_at timestamptz not null default now()
);

-- One row per school; advanced by dh101_next_ticket_id (below) via an atomic
-- UPDATE...RETURNING, never by a read-then-write from the client.
create table if not exists dh101_school_ticket_counters (
  school_id uuid primary key references dh101_schools(id) on delete cascade,
  next_seq int not null default 1
);

-- No email/contact column by design, so the whole table can be safely
-- anon-readable (public leaderboard + shareable-link display) with zero PII.
create table if not exists dh101_ambassadors (
  id uuid primary key default gen_random_uuid(),
  school_id uuid references dh101_schools(id) on delete cascade,
  code text not null unique,
  display_name text not null,
  created_at timestamptz not null default now()
);

-- ticket_id/redemption_code/verified_at are NEVER set by the client -- see
-- dh101_enforce_signup_rules below, which server-overwrites all of them on
-- every insert regardless of what anon sends. DOB/edu-email checks here are
-- a speed bump, not proof of age/enrollment; the real gate is door staff
-- checking physical ID against the name shown by dh101_check_in_ticket.
create table if not exists dh101_signups (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references dh101_schools(id),
  full_name text not null,
  edu_email text not null,
  dob date not null,
  referral_code text,
  ambassador_id uuid references dh101_ambassadors(id),
  campaign_code text,
  student_segment text default 'UNDERGRAD',
  verification_token text unique,
  verification_token_expires_at timestamptz not null default (now() + interval '7 days'),
  verified_at timestamptz,
  ticket_id text unique,
  redemption_code text unique,
  checked_in boolean not null default false,
  checked_in_at timestamptz,
  created_at timestamptz not null default now(),
  check (edu_email ~* '@.+\.edu$'),
  check (dob <= (current_date - interval '21 years'))
);

create unique index if not exists dh101_signups_edu_email_uidx on dh101_signups (lower(edu_email));

-- Auto-seeds a counter row whenever a school is added.
create or replace function dh101_seed_counter()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.dh101_school_ticket_counters (school_id) values (new.id)
  on conflict (school_id) do nothing;
  return new;
end;
$$;

drop trigger if exists dh101_schools_after_insert on dh101_schools;
create trigger dh101_schools_after_insert
  after insert on dh101_schools
  for each row execute function dh101_seed_counter();

-- Race-free sequential ticket ID. Never called at signup time -- only from
-- dh101_verify_and_get_ticket below, at first verification -- so spam/
-- duplicate/unverified inserts can never burn real sequence numbers. Note:
-- pgcrypto's functions live in the `extensions` schema on this project, so
-- with `set search_path = ''` (deliberate, prevents search-path hijacking)
-- gen_random_bytes must be called as extensions.gen_random_bytes -- an
-- unqualified call fails with "function gen_random_bytes does not exist"
-- even though the extension is enabled.
create or replace function dh101_next_ticket_id(p_school_id uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_seq int;
  v_code text;
begin
  update public.dh101_school_ticket_counters
    set next_seq = next_seq + 1
    where school_id = p_school_id
    returning next_seq - 1 into v_seq;

  if v_seq is null then
    raise exception 'no ticket counter row for school %', p_school_id;
  end if;

  select short_code into v_code from public.dh101_schools where id = p_school_id;

  return v_code || '-' || lpad(v_seq::text, 6, '0');
end;
$$;

-- IMPORTANT: `revoke ... from public` alone is NOT enough on this project --
-- Supabase's default-privilege scaffold auto-grants EXECUTE on every new
-- public-schema function directly to the anon/authenticated roles (a
-- separate grant from PUBLIC's), so anon could otherwise call this directly
-- and burn through real ticket sequence numbers. Revoke from anon and
-- authenticated explicitly, every time a function like this is added.
revoke execute on function dh101_next_ticket_id(uuid) from public, anon, authenticated;

-- Validates school is active + email domain match, and -- critically --
-- server-overwrites every verification/ticket/check-in field regardless of
-- client input, so anon can never forge a pre-verified/pre-checked-in row.
create or replace function dh101_enforce_signup_rules()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_domains text[];
  v_active boolean;
  v_email_domain text;
  v_ok boolean := false;
  v_d text;
begin
  select edu_domains, is_active into v_domains, v_active
  from public.dh101_schools where id = new.school_id;

  if v_domains is null then
    raise exception 'unknown school_id';
  end if;
  if not v_active then
    raise exception 'school is not currently accepting signups';
  end if;

  v_email_domain := lower(split_part(new.edu_email, '@', 2));
  foreach v_d in array v_domains loop
    if v_email_domain = v_d or v_email_domain like ('%.' || v_d) then
      v_ok := true;
    end if;
  end loop;
  if not v_ok then
    raise exception 'email domain % is not recognized for this school', v_email_domain;
  end if;

  new.verification_token := encode(extensions.gen_random_bytes(32), 'hex');
  new.verification_token_expires_at := now() + interval '7 days';
  new.verified_at := null;
  new.ticket_id := null;
  new.redemption_code := null;
  new.checked_in := false;
  new.checked_in_at := null;

  -- Silently null on a typo/garbage referral code -- no error, no leak of
  -- which codes are valid.
  if new.referral_code is not null then
    select id into new.ambassador_id from public.dh101_ambassadors where code = new.referral_code;
  end if;

  return new;
end;
$$;

drop trigger if exists dh101_signups_before_insert on dh101_signups;
create trigger dh101_signups_before_insert
  before insert on dh101_signups
  for each row execute function dh101_enforce_signup_rules();

revoke execute on function dh101_enforce_signup_rules() from public, anon, authenticated;
revoke execute on function dh101_seed_counter() from public, anon, authenticated;

alter table dh101_schools enable row level security;
alter table dh101_ambassadors enable row level security;
alter table dh101_signups enable row level security;

-- Granted to BOTH anon and authenticated, deliberately -- there is no PII
-- in either table, so there is no reason to restrict this to a role. This
-- matters in practice: supabase-js persists an auth session in localStorage
-- for the whole selassiefest.com origin, not scoped per-subpath, so anyone
-- who has ever logged into /chicago-dancehall/ or /dancehall101/checkin/ in
-- the same browser will be treated as `authenticated` on every other page
-- on the site afterward, including the public /dancehall101/ picker/landing
-- pages. An anon-only policy here would silently 404 the schools list for
-- exactly that visitor (a real bug hit once already -- door staff testing
-- check-in, then browsing the public signup flow in the same browser, saw
-- zero schools).
create policy "anon read active schools" on dh101_schools
  for select to anon
  using (is_active);

create policy "authenticated read active schools" on dh101_schools
  for select to authenticated
  using (is_active);

create policy "anon read ambassadors" on dh101_ambassadors
  for select to anon
  using (true);

create policy "authenticated read ambassadors" on dh101_ambassadors
  for select to authenticated
  using (true);

-- No select/update policy at all on dh101_signups, for anon OR
-- authenticated -- every read/write beyond the initial insert goes through
-- the security-definer functions/view below instead.
create policy "anon insert signups" on dh101_signups
  for insert to anon
  with check (true);

grant select on dh101_schools to anon, authenticated;
grant select on dh101_ambassadors to anon, authenticated;
grant insert on dh101_signups to anon;

-- Verification RPC: looks up by token, checks expiry (only matters
-- pre-first-verification -- once verified the token stays valid forever for
-- re-viewing the ticket, since it's the student's only credential and the
-- real redemption credential checked at the door is ticket_id/QR, not this
-- token), atomically flips verified_at exactly once (guards against e.g. an
-- email client's link-preview prefetch racing the real click), and mints
-- the ticket_id/redemption_code only on the row that won that race. Returns
-- only the safe-to-display fields -- never verification_token itself.
create or replace function dh101_verify_and_get_ticket(p_token text)
returns table (
  status text,
  ticket_id text,
  redemption_code text,
  full_name text,
  school_slug text,
  school_name text,
  school_logo_url text,
  school_logo_bg text,
  school_mascot text,
  color_primary text,
  color_secondary text,
  campaign_code text,
  student_segment text,
  verified_at timestamptz
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
  v_school_id uuid;
  v_expires timestamptz;
  v_verified timestamptz;
  v_claimed int;
begin
  select s.id, s.school_id, s.verification_token_expires_at, s.verified_at
    into v_id, v_school_id, v_expires, v_verified
  from public.dh101_signups s where s.verification_token = p_token;

  if v_id is null then
    return query select 'not_found'::text, null::text, null::text, null::text, null::text,
      null::text, null::text, null::text, null::text, null::text, null::text, null::text, null::text, null::timestamptz;
    return;
  end if;

  if v_verified is null and now() > v_expires then
    return query select 'expired'::text, null::text, null::text, null::text, null::text,
      null::text, null::text, null::text, null::text, null::text, null::text, null::text, null::text, null::timestamptz;
    return;
  end if;

  -- Table alias `s` is required in this UPDATE's WHERE clause: a bare
  -- `verified_at` is ambiguous between the table column and the RETURNS
  -- TABLE's implicit `verified_at` OUT-parameter variable of the same name.
  update public.dh101_signups s set verified_at = now()
    where s.id = v_id and s.verified_at is null;
  get diagnostics v_claimed = row_count;

  if v_claimed > 0 then
    update public.dh101_signups s
      set ticket_id = public.dh101_next_ticket_id(v_school_id),
          redemption_code = upper(substr(encode(extensions.gen_random_bytes(6), 'hex'), 1, 8))
      where s.id = v_id;
  end if;

  return query
    select 'ok'::text, s.ticket_id, s.redemption_code, s.full_name, sc.slug, sc.name, sc.logo_url,
           sc.logo_bg, sc.mascot, sc.color_primary, sc.color_secondary, s.campaign_code, s.student_segment, s.verified_at
    from public.dh101_signups s join public.dh101_schools sc on sc.id = s.school_id
    where s.id = v_id;
end;
$$;

revoke execute on function dh101_verify_and_get_ticket(text) from public;
grant execute on function dh101_verify_and_get_ticket(text) to anon;

-- Door check-in: deliberately NOT a broad `authenticated` grant on the base
-- table -- dh101_signups holds edu_email/dob/verification_token, more
-- sensitive than the read-only dancehall_occurrences table guarded the same
-- way for /chicago-dancehall/. A shared door-staff password is the kind of
-- credential that ends up screenshotted/texted around; if it leaks, a broad
-- grant would hand over every student's PII and let someone rewrite
-- ticket_id/verified_at arbitrarily. This RPC also solves the "two staff
-- scan the same code at once" race via one atomic guarded UPDATE.
create or replace function dh101_check_in_ticket(p_code text)
returns table (
  status text,
  ticket_id text,
  full_name text,
  school_name text,
  checked_in_at timestamptz
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
  v_verified timestamptz;
  v_rows int;
begin
  select s.id, s.verified_at into v_id, v_verified
  from public.dh101_signups s where s.ticket_id = p_code or s.redemption_code = p_code;

  if v_id is null then
    return query select 'not_found'::text, null::text, null::text, null::text, null::timestamptz;
    return;
  end if;

  if v_verified is null then
    return query select 'not_verified'::text, s.ticket_id, s.full_name, sc.name, null::timestamptz
      from public.dh101_signups s join public.dh101_schools sc on sc.id = s.school_id where s.id = v_id;
    return;
  end if;

  update public.dh101_signups s set checked_in = true, checked_in_at = now()
    where s.id = v_id and s.checked_in = false;
  get diagnostics v_rows = row_count;

  return query
    select (case when v_rows > 0 then 'checked_in' else 'already_checked_in' end)::text,
           s.ticket_id, s.full_name, sc.name, s.checked_in_at
    from public.dh101_signups s join public.dh101_schools sc on sc.id = s.school_id where s.id = v_id;
end;
$$;

-- See the dh101_next_ticket_id comment above -- `from public` alone leaves
-- anon's separate default-privilege grant intact, so it must be revoked
-- explicitly too, even though only `authenticated` should ever call this.
revoke execute on function dh101_check_in_ticket(text) from public, anon;
grant execute on function dh101_check_in_ticket(text) to authenticated;

-- Read-only browse/search for door staff (e.g. name lookup when a phone is
-- dead) -- deliberately omits edu_email/dob/verification_token.
create or replace view dh101_door_checkin as
select s.id, s.ticket_id, s.redemption_code, s.full_name, sc.name as school_name,
  (s.verified_at is not null) as is_verified, s.checked_in, s.checked_in_at,
  s.campaign_code, s.student_segment, s.created_at
from dh101_signups s join dh101_schools sc on sc.id = s.school_id;

grant select on dh101_door_checkin to authenticated;

-- School logos. No anon insert policy -- staff upload via the Supabase
-- dashboard, not client code (unlike game-submissions, there's no
-- legitimate anon-write use case here).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('dh101-branding', 'dh101-branding', true, 5242880,
  array['image/png','image/jpeg','image/webp','image/svg+xml'])
on conflict (id) do nothing;

create policy "public read dh101-branding" on storage.objects
  for select to anon
  using (bucket_id = 'dh101-branding');

-- Public ambassador leaderboard: counts only, zero signup PII (no name/
-- email/dob ever selected here), safe for anon.
create or replace view dh101_ambassador_leaderboard as
select a.id as ambassador_id, a.code, a.display_name, a.school_id, sc.slug as school_slug, sc.name as school_name,
  count(s.id) as signup_count
from dh101_ambassadors a
join dh101_schools sc on sc.id = a.school_id
left join dh101_signups s on s.ambassador_id = a.id
group by a.id, a.code, a.display_name, a.school_id, sc.slug, sc.name;

grant select on dh101_ambassador_leaderboard to anon;

-- ─────────────────────────────────────────────────────────────────────────
-- Chicago Dancehall Oscars -- production dashboard (password-gated mirror)
-- ─────────────────────────────────────────────────────────────────────────
-- Read-only mirror of the "Chicago Dancehall Oscars -- Master Production
-- Bible" Notion workspace (a separate internal planning tool from the
-- public-facing dh101_*/dancehall_occurrences data above), kept in sync by
-- a scheduled Edge Function (supabase/functions/sync-notion-oscars/
-- index.ts). Feeds a password-gated page for the small production team --
-- NOT public-facing.
--
-- Deliberately AUTHENTICATED-ONLY on every table below, no anon policy at
-- all -- unlike dh101_schools/event_series (public calendar/signup data),
-- this is internal production-planning content: real team member names,
-- unconfirmed sponsor/nominee talks, task assignments. This matches the
-- ORIGINAL dancehall_occurrences pattern from the /chicago-dancehall/
-- build, not the anon+authenticated pattern used for public tables.
create table if not exists oscars_timeline (
  id uuid primary key default gen_random_uuid(),
  notion_page_id text not null unique,
  task text not null,
  phase text,
  owner text,
  due_date date,
  status text,
  notes text,
  synced_at timestamptz not null default now()
);

create table if not exists oscars_team (
  id uuid primary key default gen_random_uuid(),
  notion_page_id text not null unique,
  name text not null,
  organization text,
  role text,
  email text,
  phone text,
  raci_nominations text,
  raci_production text,
  raci_marketing text,
  raci_sponsors text,
  notes text,
  synced_at timestamptz not null default now()
);

create table if not exists oscars_categories (
  id uuid primary key default gen_random_uuid(),
  notion_page_id text not null unique,
  category text not null,
  segment text,
  description text,
  synced_at timestamptz not null default now()
);

create table if not exists oscars_nominees (
  id uuid primary key default gen_random_uuid(),
  notion_page_id text not null unique,
  name text not null,
  category_notion_id text,
  category_name text,
  is_finalist boolean,
  public_votes int,
  is_winner boolean,
  notes text,
  synced_at timestamptz not null default now()
);

create table if not exists oscars_sponsors (
  id uuid primary key default gen_random_uuid(),
  notion_page_id text not null unique,
  sponsor text not null,
  touchpoint text,
  status text,
  contact text,
  value text,
  synced_at timestamptz not null default now()
);

create table if not exists oscars_risks (
  id uuid primary key default gen_random_uuid(),
  notion_page_id text not null unique,
  risk text not null,
  likelihood text,
  impact text,
  mitigation text,
  owner text,
  synced_at timestamptz not null default now()
);

create table if not exists oscars_run_of_show (
  id uuid primary key default gen_random_uuid(),
  notion_page_id text not null unique,
  segment text not null,
  time_label text,
  duration_min int,
  owner text,
  notes text,
  synced_at timestamptz not null default now()
);

-- Applies RLS uniformly across all 7 tables above via a loop, rather than
-- repeating the same three statements seven times.
do $$
declare
  t text;
begin
  foreach t in array array['oscars_timeline','oscars_team','oscars_categories','oscars_nominees','oscars_sponsors','oscars_risks','oscars_run_of_show']
  loop
    execute format('alter table %I enable row level security', t);
    execute format('create policy "Allow authenticated read" on %I for select to authenticated using (true)', t);
    execute format('grant select on %I to authenticated', t);
  end loop;
end $$;

-- Kept in sync by a pg_cron job ('sync-notion-oscars', every 3 hours) that
-- calls net.http_post against the deployed sync-notion-oscars Edge
-- Function. Same not-reproduced-here pattern as sync-notion-dancehall's
-- job (embeds a shared x-sync-secret header value that must never be
-- committed to git) -- applied directly against the database instead. If
-- it ever needs to be recreated: `select cron.schedule('sync-notion-
-- oscars', '0 */3 * * *', $$ select net.http_post(url := '<function-url>',
-- headers := jsonb_build_object('Content-Type','application/json',
-- 'x-sync-secret','<secret>'), body := '{}'::jsonb); $$);`. Reuses the same
-- SYNC_SECRET and NOTION_TOKEN Edge Function secrets already set for
-- sync-notion-dancehall (shared across functions in this project).

-- ─────────────────────────────────────────────────────────────────────────
-- Event "notify me when tickets go live" signups
-- ─────────────────────────────────────────────────────────────────────────
-- Reusable across any TRC/SelassieFest event's ticket waitlist, rather than
-- a one-off table per event (first use: Charly Black — Good Times, on
-- trcevent.com, added because that page had no way to capture a ready-to-
-- buy visitor while its real ticket links weren't live yet).
--
-- event_name and brand are denormalized here (rather than joined against
-- event_series at notify time) so notify-submission's Edge Function can
-- build the confirmation email and pick the right "from" display name
-- without needing its own Supabase client/query.
create table if not exists event_notify_signups (
  id uuid primary key default gen_random_uuid(),
  event_slug text not null references event_series(slug),
  event_name text not null,
  brand text not null check (brand in ('trc', 'selassiefest')),
  email text not null,
  created_at timestamptz not null default now(),
  unique (event_slug, email)
);

alter table event_notify_signups enable row level security;

-- Public form, submits with the anon key. Only INSERT is granted -- no
-- SELECT policy, so the anon key can never read back other people's
-- signups. Same pattern as newsletter_subscribers/anansi_story_submissions
-- above.
create policy "Allow anon insert" on event_notify_signups
  for insert to anon
  with check (true);

grant insert on event_notify_signups to anon;

-- Reuses the existing notify_submission_webhook() function (already live
-- in the database with its webhook secret embedded -- see the
-- notify-submission section above) rather than redefining it, so no
-- secret needs to be committed here.
create trigger event_notify_signups_after_insert
  after insert on event_notify_signups
  for each row execute function notify_submission_webhook();

-- ─────────────────────────────────────────────────────────────────────────
-- Ticket Tailor event setup (internal collaborative form, /ticket-event-setup/)
-- ─────────────────────────────────────────────────────────────────────────
-- A dedicated intake tool: several staff fill in different fields of the
-- same in-progress event over time (venue, dates, ticket tiers, images,
-- etc.), and an admin/Ticket Tailor operator later transfers the finished
-- draft into Ticket Tailor by hand. Unlike every write-only form above,
-- this needs real read+write for the team (autosave per field, live
-- multi-editor sync).
--
-- Originally gated behind its own Supabase Auth login (one specific
-- account's email); removed by request for zero-friction team access --
-- open to anon, no login at all. This means anyone who has the
-- /ticket-event-setup/ URL can read, edit, or delete any draft or upload
-- images to it; there's no access check beyond the URL itself not being
-- linked from anywhere public. Revisit if this page's link ever leaks or
-- needs to be shared outside the immediate team.
create table if not exists ticket_event_drafts (
  id uuid primary key default gen_random_uuid(),
  event_name text,
  event_description text,
  venue_name text,
  venue_address text,
  event_date date,
  start_time text,
  end_time text,
  time_zone text not null default 'Central',
  is_recurring boolean not null default false,
  recurrence_note text,
  promo_codes_needed text,
  booking_fee_handling text,
  age_restriction text,
  refund_policy text,
  custom_checkout_questions text,
  confirmation_message text,
  event_image_path text,
  organizer_logo_path text,
  status text not null default 'draft'
    check (status in ('draft', 'ready_for_ticket_tailor', 'entered_in_ticket_tailor')),
  last_edited_by text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- One row per ticket tier (GA, VIP, Early Bird, ...) for a draft -- the
-- fill-in sheet's "repeat this block for each tier" becomes repeatable
-- child rows instead of a fixed set of columns.
create table if not exists ticket_event_ticket_types (
  id uuid primary key default gen_random_uuid(),
  draft_id uuid not null references ticket_event_drafts(id) on delete cascade,
  sort_order int not null default 0,
  ticket_name text,
  price numeric(10,2),
  quantity_available int,
  min_per_order int,
  max_per_order int,
  sale_start timestamptz,
  sale_end timestamptz,
  ticket_description text,
  last_edited_by text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table ticket_event_drafts enable row level security;
alter table ticket_event_ticket_types enable row level security;

-- No login gate anymore -- open to anon (see the page's own comment for
-- why: the team wanted zero login friction and accepted that this means
-- anyone with the URL can read/edit/delete any draft, relying on the link
-- staying unlinked/unshared for privacy rather than a real access check).
-- `drop policy if exists` on the old email-gated names so this file stays
-- re-runnable whether it's a fresh install or an upgrade from the earlier
-- password-gated version.
drop policy if exists "ticket setup account full access" on ticket_event_drafts;
drop policy if exists "ticket setup account full access" on ticket_event_ticket_types;

create policy "public full access" on ticket_event_drafts
  for all to anon, authenticated
  using (true)
  with check (true);

create policy "public full access" on ticket_event_ticket_types
  for all to anon, authenticated
  using (true)
  with check (true);

grant select, insert, update, delete on ticket_event_drafts to anon, authenticated;
grant select, insert, update, delete on ticket_event_ticket_types to anon, authenticated;

-- The editor page subscribes to postgres_changes (Supabase Realtime) on
-- both tables so teammates editing the same draft see each other's fields
-- update live. That requires the tables to be added to the
-- `supabase_realtime` publication -- wrapped in existence checks so this
-- file stays safely re-runnable, matching the rest of this schema.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'ticket_event_drafts'
  ) then
    alter publication supabase_realtime add table ticket_event_drafts;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'ticket_event_ticket_types'
  ) then
    alter publication supabase_realtime add table ticket_event_ticket_types;
  end if;
end $$;

-- Event promo image + organizer logo uploads. Public read/write -- same
-- no-login-gate tradeoff as the tables above.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('ticket-event-images', 'ticket-event-images', true, 10485760,
  array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

drop policy if exists "ticket setup account upload images" on storage.objects;
drop policy if exists "ticket setup account manage images" on storage.objects;
drop policy if exists "ticket setup account delete images" on storage.objects;

create policy "public upload ticket-event-images" on storage.objects
  for insert to anon, authenticated
  with check (bucket_id = 'ticket-event-images');

create policy "public manage ticket-event-images" on storage.objects
  for update to anon, authenticated
  using (bucket_id = 'ticket-event-images');

create policy "public delete ticket-event-images" on storage.objects
  for delete to anon, authenticated
  using (bucket_id = 'ticket-event-images');

drop policy if exists "public read of ticket-event-images" on storage.objects;

create policy "public read of ticket-event-images" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'ticket-event-images');

-- ─────────────────────────────────────────────────────────────────────────
-- Heritage Village vendor applications (contact/vendorpackage.html)
-- ─────────────────────────────────────────────────────────────────────────
-- Previously only a mailto: link, same "relies on the visitor having a
-- desktop mail client configured" problem as volunteer/sponsor/camp forms
-- had before their own tables above -- and in this case it silently did
-- nothing at all for visitors with no mail client registered. logo_path and
-- photo_paths are storage object paths within the vendor-applications
-- bucket (not full URLs), same convention as game_submissions.photo_path.
create table if not exists vendor_applications (
  id uuid primary key default gen_random_uuid(),
  business_name text not null,
  contact_email text not null,
  product_description text not null,
  webpage_highlight text,
  marketing_plan text not null,
  preferred_space text,
  logo_path text,
  photo_paths text[] not null default '{}',
  status text not null default 'pending_review',
  created_at timestamptz not null default now()
);

alter table vendor_applications enable row level security;

-- Same write-only pattern as every other public form table above: anon can
-- insert an application but never read one back (business_name/email stay
-- private to the org, reviewed via the Supabase Table Editor).
create policy "Allow anon insert" on vendor_applications
  for insert to anon
  with check (true);

grant insert on vendor_applications to anon;

-- Reuses the existing notify_submission_webhook() function (see the
-- notify-submission section above) rather than redefining it, so no secret
-- needs to be committed here. Staff should add vendor_applications to
-- notify-submission's TABLE_CONFIG (see supabase/functions/notify-submission)
-- the same way the other tables using this trigger already are.
create trigger vendor_applications_after_insert
  after insert on vendor_applications
  for each row execute function notify_submission_webhook();

-- Business logo + product photos. Public read (so an accepted vendor's
-- photos can eventually be shown on their dedicated webpage per the
-- package's "What We Provide" promise), anon insert only -- same shape as
-- the game-submissions bucket above. 10MB/file matches ticket-event-images
-- rather than game-submissions' 50MB, since these are static photos, not
-- video.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'vendor-applications', 'vendor-applications', true, 10485760,
  array['image/jpeg','image/png','image/webp','image/heic']
)
on conflict (id) do nothing;

create policy "Allow anon insert to vendor-applications" on storage.objects
  for insert to anon
  with check (bucket_id = 'vendor-applications');

create policy "Allow public read of vendor-applications" on storage.objects
  for select to anon
  using (bucket_id = 'vendor-applications');

-- ─────────────────────────────────────────────────────────────────────────
-- Security guard contract e-sign (/contracts/security-guard-2026-07-25.html)
-- ─────────────────────────────────────────────────────────────────────────
-- One-off vendor-facing e-sign page for the July 25, 2026 gate security
-- contract. The vendor fills in their company info and types a signature;
-- the page generates a signed PDF client-side and uploads it here. Unlike
-- every other form table above, there is no public-facing reason for this
-- one to exist beyond routing the signed copy to Stephen -- see the
-- notify-submission TABLE_CONFIG entry, which emails stephen@selassiefest.com
-- (not the general NOTIFY_TO inbox) with the PDF attached.
create table if not exists security_guard_contracts (
  id uuid primary key default gen_random_uuid(),
  vendor_company_name text not null,
  vendor_address text,
  vendor_contact text,
  guard_names text,
  signer_name text not null,
  signer_title text,
  pdf_path text not null,
  created_at timestamptz not null default now()
);

alter table security_guard_contracts enable row level security;

create policy "Allow anon insert" on security_guard_contracts
  for insert to anon
  with check (true);

grant insert on security_guard_contracts to anon;

-- Reuses the existing notify_submission_webhook() function (see the
-- notify-submission section above) rather than redefining it, so no secret
-- needs to be committed here.
create trigger security_guard_contracts_after_insert
  after insert on security_guard_contracts
  for each row execute function notify_submission_webhook();

-- Signed PDF copies. Deliberately private (public = false, no anon select
-- policy) -- this is a signed business contract, not user-facing content
-- like the other buckets above. Anon can only insert (the signing page
-- uploads directly with the anon key); the notify-submission Edge Function
-- reads it back with the auto-injected service role key, which bypasses RLS.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('security-guard-contracts', 'security-guard-contracts', false, 5242880, array['application/pdf'])
on conflict (id) do nothing;

create policy "Allow anon insert to security-guard-contracts" on storage.objects
  for insert to anon
  with check (bucket_id = 'security-guard-contracts');

-- ─────────────────────────────────────────────────────────────────────────
-- Main Stage DJ run-of-show (/run-of-show/, internal production tool)
-- ─────────────────────────────────────────────────────────────────────────
-- Same "no login, anyone with the link can edit, last write wins" tradeoff
-- as ticket_event_drafts above -- a small production team coordinating one
-- show, not a general-purpose doc editor. slug (not id) is what seeding
-- below keys off of, so re-running this file is safe.
--
-- The whole point of this tool: the DJ lineup isn't 6 fixed people in 6
-- fixed slots -- times are approximate and a selector may swap chapters
-- day-of, so every selector should be "warmed up" on at least 2, ideally 3
-- chapters, not just the one they're nominally scheduled for. chapter_djs
-- is the many-to-many that makes that visible: a chapter can list several
-- prepared selectors, and a selector can appear under several chapters.
-- role distinguishes "who's actually slated to play this chapter" (primary)
-- from "warmed up and ready if needed" (backup).
create table if not exists run_of_show_chapters (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  sort_order int not null default 0,
  chapter_label text,       -- e.g. "Chapter 1" -- kept as free text, not an auto-numbered column, since chapters can be inserted/reordered
  title text not null,      -- e.g. "The Foundation"
  time_label text,          -- free text, e.g. "4:00-4:30 PM" -- deliberately not a real time range, since times are approximate and this is edited as a label, not scheduled
  musical_direction text,
  description text,
  notes text,
  last_edited_by text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists run_of_show_chapter_djs (
  id uuid primary key default gen_random_uuid(),
  chapter_id uuid not null references run_of_show_chapters(id) on delete cascade,
  dj_name text not null,
  role text not null default 'primary' check (role in ('primary', 'backup')),
  sort_order int not null default 0,
  notes text,
  last_edited_by text,
  created_at timestamptz not null default now(),
  unique (chapter_id, dj_name)
);

alter table run_of_show_chapters enable row level security;
alter table run_of_show_chapter_djs enable row level security;

-- Deliberately open to anon AND authenticated, no login gate at all -- same
-- tradeoff as ticket_event_drafts/ticket_event_ticket_types above (the team
-- wanted zero-friction access via a shared link, not per-member accounts).
create policy "public full access" on run_of_show_chapters
  for all to anon, authenticated
  using (true)
  with check (true);

create policy "public full access" on run_of_show_chapter_djs
  for all to anon, authenticated
  using (true)
  with check (true);

grant select, insert, update, delete on run_of_show_chapters to anon, authenticated;
grant select, insert, update, delete on run_of_show_chapter_djs to anon, authenticated;

-- Live multi-editor sync, same as ticket_event_drafts/ticket_event_ticket_types.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'run_of_show_chapters'
  ) then
    alter publication supabase_realtime add table run_of_show_chapters;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'run_of_show_chapter_djs'
  ) then
    alter publication supabase_realtime add table run_of_show_chapter_djs;
  end if;
end $$;

-- Seed tonight's proposed running order, reframed around Bob Marley's
-- discography (revised 2026-07-21): each chapter maps to an era of his
-- studio/live catalog, anchored by the fact that "War" (Rastaman
-- Vibration, 1976) sets Emperor Haile Selassie I's 1963 UN address to
-- music almost verbatim -- the clearest direct Marley/Selassie thread.
-- on conflict (slug) do nothing keeps this re-runnable -- once the team
-- starts editing in the tool, this INSERT becomes a no-op forever (it will
-- never overwrite live edits, even a deliberate content revision like this
-- one -- that was applied directly against the database instead, same as
-- every other one-off content change in this file).
insert into run_of_show_chapters (slug, sort_order, chapter_label, title, time_label, musical_direction, description, notes)
values
  ('foundation', 1, 'Chapter 1', 'The Wailing Wailers', '4:00-4:30 PM', 'Foundation ska, rocksteady, and early roots — the raw, rebellious sound of Trench Town before the world knew the name Rastafari.', 'Where the story begins. The Wailing Wailers (1965), Soul Rebels (1970), and Soul Revolution (1971) — three young voices laying the rhythmic and spiritual foundation everything after is built on.', 'Reference albums: The Wailing Wailers (1965), Soul Rebels (1970), Soul Revolution (1971), The Best of the Wailers (1971).'),
  ('revival', 2, 'Chapter 2', 'Catch a Fire & Burnin''', '4:30-5:15 PM', 'The Wailers go international — raw roots reggae and righteous fire. "Get Up, Stand Up," "I Shot the Sheriff," "Concrete Jungle," "Burnin'' and Lootin''."', 'The message leaves Jamaica and reaches the world — reggae''s message of justice, unity, and hope, carried by the modern generation.', 'Reference albums: Catch a Fire (1973), Burnin'' (1973). Also: Talkin'' Blues (1991), archival live/interview material from this era, released posthumously.'),
  ('rastafari-message', 3, 'Chapter 3', 'Natty Dread & Rastaman Vibration', '5:15-6:00 PM', 'Deep roots and Rastafari consciousness. "War" lifts its lyrics directly from Emperor Haile Selassie I''s 1963 address to the United Nations — the clearest bridge between Bob Marley''s music and His Imperial Majesty''s own words.', 'Why the music exists — Rastafari faith, African identity, and liberation theology, spoken plainly.', 'Reference albums: Natty Dread (1974), Rastaman Vibration (1976), plus the live album Live! (1975), recorded on the Natty Dread tour. Selassie connection: "War" (Rastaman Vibration) sets Emperor Haile Selassie I''s 1963 UN address to music, nearly word for word.'),
  ('celebration-of-the-people', 4, 'Chapter 4', 'Exodus & Kaya', '6:30-7:15 PM', 'Exile, movement, and joy — "Exodus," "Jamming," "Is This Love," "One Love." Uplifting reggae, lovers rock, sing-alongs, cultural anthems, positive dancehall. Keep the energy rising without abandoning the festival''s mission.', 'The culture in everyday life — even written in exile after the 1976 assassination attempt, this music turns toward love, unity, and celebration.', 'Reference albums: Exodus (1977), Kaya (1978), plus the live album Babylon by Bus (1978).'),
  ('fire-of-the-lion', 5, 'Chapter 5', 'Survival & Uprising', '7:15-8:00 PM', 'Pan-African liberation and righteous resistance — "Zimbabwe," "Africa Unite," "Redemption Song," "Could You Be Loved." High-energy conscious reggae and roots-influenced dancehall centered on righteousness, African pride, resistance, and empowerment. Dubplates are welcome if they support the message rather than overshadow it.', 'The strength, resilience, and spirit of the movement — Marley''s most overtly Pan-Africanist, activist chapter.', 'Reference albums: Survival (1979), Uprising (1980).'),
  ('one-love-one-people-one-africa', 6, 'Chapter 6', 'Confrontation & Legend', '9:25-10:00 PM', '"Buffalo Soldier," "Chant Down Babylon," "Redemption Song" reprise — a collaborative finale for all selectors together.', 'The message outlives the man. Confrontation (1983), released after Marley''s passing, and Legend (1984) — the best-selling reggae album of all time — carried his message, and Emperor Haile Selassie I''s, to generations who never saw him perform live. A collaborative finale celebrating unity, freedom, and that enduring legacy.', 'Reference albums: Confrontation (1983, posthumous). Legacy: Legend (1984), the best-selling reggae album of all time.')
on conflict (slug) do nothing;

-- dj_name/role below reflect the current live roster as of 2026-07-21
-- (Donavan was originally seeded as "St. Louis"; Prestige Sound was added
-- directly in the tool, not by this seed, but is included here so a fresh
-- install matches reality). Each chapter's description field in the live
-- table also carries a bulleted "other artists/albums of this era" list and
-- notable-cover notes -- not mirrored in the short seed text below to keep
-- this file readable; see the live table for the full curated content.
insert into run_of_show_chapter_djs (chapter_id, dj_name, role, sort_order)
select c.id, v.dj_name, v.role, v.sort_order
from (values
  ('foundation', 'Tallas', 'primary', 1),
  ('revival', 'Donavan', 'primary', 1),
  ('rastafari-message', 'Innovation', 'primary', 1),
  ('rastafari-message', 'Prestige Sound', 'backup', 2),
  ('celebration-of-the-people', 'Money Movements', 'primary', 1),
  ('fire-of-the-lion', 'Fatta Fyah', 'primary', 1),
  ('one-love-one-people-one-africa', 'Tallas', 'primary', 1),
  ('one-love-one-people-one-africa', 'Donavan', 'primary', 2),
  ('one-love-one-people-one-africa', 'Innovation', 'primary', 3),
  ('one-love-one-people-one-africa', 'Money Movements', 'primary', 4),
  ('one-love-one-people-one-africa', 'Fatta Fyah', 'primary', 5),
  ('one-love-one-people-one-africa', 'Prestige Sound', 'primary', 6)
) as v(chapter_slug, dj_name, role, sort_order)
join run_of_show_chapters c on c.slug = v.chapter_slug
on conflict (chapter_id, dj_name) do nothing;

-- ─────────────────────────────────────────────────────────────────────────
-- SelassieFest 2027 proposal — per-person editable notes
-- (/organization/selassiefest-2027-proposal.html)
-- ─────────────────────────────────────────────────────────────────────────
-- The named contacts/committee members in the 2027 site-use proposal (DCASE's
-- Camille and Jackie, Park District's Denise, Alderman Pat Powell's office,
-- community committee members Denise and Diedra, and Brother JahSyll) each
-- get one editable note directly on the page. section_key is the natural
-- key (one row per named block), matching run_of_show_chapters' slug
-- pattern above. Same "no login, anyone with the link can edit, last write
-- wins" tradeoff as ticket_event_drafts/run_of_show_chapters -- this is a
-- small known group updating their own notes, not a general-purpose doc
-- editor open to the public web.
create table if not exists proposal_2027_sections (
  section_key text primary key,
  label text not null,
  content text not null default '',
  last_edited_by text,
  updated_at timestamptz not null default now()
);

alter table proposal_2027_sections enable row level security;

create policy "public full access" on proposal_2027_sections
  for all to anon, authenticated
  using (true)
  with check (true);

grant select, insert, update, delete on proposal_2027_sections to anon, authenticated;

-- Live multi-editor sync, same as ticket_event_drafts/run_of_show_chapters.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'proposal_2027_sections'
  ) then
    alter publication supabase_realtime add table proposal_2027_sections;
  end if;
end $$;

-- Seed with the current draft text from the page itself, so a fresh
-- install matches what's already live. on conflict (section_key) do nothing
-- keeps this re-runnable and never overwrites a real edit made in the tool.
insert into proposal_2027_sections (section_key, label, content)
values
  ('contact_camille', 'Camille — DCASE', 'Special event permitting & coordination contact'),
  ('contact_jackie', 'Jackie — DCASE', 'Cultural programming & community engagement contact'),
  ('contact_denise_park', 'Denise — Chicago Park District', 'Permits & park operations liaison for Washington Park — also serves on our community planning committee (see below)'),
  ('contact_alderman', 'Office of Alderman Pat Powell — 3rd Ward', 'Aldermanic support & community notification for events in Washington Park'),
  ('committee_bio', 'Denise & Diedra — bio', 'Both attended the original SelassieFest during its 1981-1997 run and describe it as a profound cultural experience Chicago hasn''t seen replicated since. When asked directly whether they wanted to be part of bringing it back, the answer from both was immediate and unprompted: "I needed this."

They''ve since joined the planning committee for the 2027 revival — not as honorary guests, but as working members helping shape site logistics, programming, and community outreach — driven by wanting their grandchildren to have the same experience they did.'),
  ('committee_quote', 'Denise & Diedra — quote', 'This isn''t nostalgia for its own sake. Something real happened here between 1981 and 1997, and it''s been missing ever since. We want our grandchildren to feel what we felt.'),
  ('jahsyll_note', 'Brother JahSyll', 'Brother JahSyll brought the 2026 historical display and has since agreed to join the SelassieFest organizing body for 2027 — adding a direct cultural/historical resource to the planning team alongside Denise and Diedra''s lived-experience perspective.')
on conflict (section_key) do nothing;

-- Voice notes: each editable section can carry one recorded audio note (a
-- "voice note" button next to the text edit button) in place of, or
-- alongside, typing a text edit. voice_note_path is a storage object path
-- within the proposal-voice-notes bucket below (not a full URL), same
-- convention as game_submissions.photo_path.
alter table proposal_2027_sections add column if not exists voice_note_path text;

-- Public bucket (so the recorded note can be played back by anyone viewing
-- the page, no auth) -- anon can upload (the page records with the anon
-- key) and read. 10MB/file is plenty for a short spoken note; MediaRecorder
-- output is typically audio/webm, but Safari/iOS may produce audio/mp4, so
-- both (plus a couple of other common encodings) are allowed.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'proposal-voice-notes', 'proposal-voice-notes', true, 10485760,
  array['audio/webm', 'audio/ogg', 'audio/mp4', 'audio/mpeg', 'audio/wav', 'audio/x-m4a']
)
on conflict (id) do nothing;

create policy "Allow anon insert to proposal-voice-notes" on storage.objects
  for insert to anon
  with check (bucket_id = 'proposal-voice-notes');

create policy "Allow public read of proposal-voice-notes" on storage.objects
  for select to anon
  using (bucket_id = 'proposal-voice-notes');

-- Editing was expanded from just the 7 named-person notes above to every
-- prose block, stat tile, cost-breakdown row, timeline entry, and ask item
-- in the proposal (~71 additional section_key rows) -- same table, no
-- schema change needed, since section_key was already a free-text natural
-- key. Seeded with the current draft text so a fresh install matches
-- what's live; on conflict do nothing keeps this re-runnable and never
-- overwrites a real edit made in the tool.
insert into proposal_2027_sections (section_key, label, content)
values
  ('cover_title', 'Cover — Title', 'SelassieFest 2027 — Site Use & Special Event Proposal'),
  ('cover_subhead', 'Cover — Subhead', 'Venue to be confirmed · Chicago, IL'),
  ('cover_meta', 'Cover — Prepared for', 'Prepared for: Chicago Park District · Dept. of Cultural Affairs & Special Events (DCASE) · Office of Alderman Pat Powell, 3rd Ward'),
  ('cover_date_block', 'Cover — Date line', 'Event date requested: Saturday, July 24, 2027 · Draft — for internal review before submission'),
  ('exec_summary_p1', 'Executive Summary — paragraph 1', 'Ras Tafari Inc., a 501(c)(3) nonprofit, respectfully requests a site-use and special event permit to hold SelassieFest 2027 at a Chicago Park District venue to be confirmed on Saturday, July 24, 2027. SelassieFest is Chicago''s roots reggae and Rastafari cultural festival, tracing its lineage to the city''s original Caribbean cultural gatherings held between 1981 and 1997 — a run of festivals that, for many who attended, has never been matched since.'),
  ('exec_summary_p2', 'Executive Summary — paragraph 2', 'This is not a cold request. Over the past several months a cross-agency working group has already come together around this proposal: two DCASE contacts (Camille and Jackie), a Chicago Park District contact (Denise), and two community members — Denise and Diedra — who lived the original festival era first-hand and have joined the planning committee specifically to help bring it back. This document lays out the case for the festival, the team already assembled, and what we''re asking the City and the 3rd Ward to help us secure next.'),
  ('stat_days', '2026 stat — Planning to show', '47 days'),
  ('stat_attendance', '2026 stat — Peak attendance', '273'),
  ('stat_acts', '2026 stat — Performing acts', '11'),
  ('stat_cost', '2026 stat — Production cost', '$11,325'),
  ('track_record_intro', '2026 — Built in 47 days', 'Planning for SelassieFest 2026 began June 8, 2026, and the event was successfully produced 47 days later on July 25, 2026 — proof that this organizing team can deliver under a tight runway. For 2027, that same team now has a full year of lead time instead of seven weeks.'),
  ('lineup_music_label', 'Lineup — Music', 'Music — 6 DJs, plus Indika Reggae Band headlining with 4 opening acts'),
  ('lineup_music_val', 'Lineup — Music count', '11 acts'),
  ('lineup_host_label', 'Lineup — Host', 'Host — full-day emcee carrying the show'),
  ('lineup_host_val', 'Lineup — Host count', '1'),
  ('lineup_food_label', 'Lineup — Food vendors', 'Food vendors — Jamaican kitchen & Ital kitchen'),
  ('lineup_food_val', 'Lineup — Food count', '2'),
  ('lineup_cannabis_label', 'Lineup — Cannabis vendors', 'Cannabis vendors'),
  ('lineup_cannabis_val', 'Lineup — Cannabis count', '5'),
  ('lineup_crafts_label', 'Lineup — Arts and crafts vendor', 'Arts & crafts vendor'),
  ('lineup_crafts_val', 'Lineup — Crafts count', '1'),
  ('lineup_historical_label', 'Lineup — Historical display', 'Historical display — Brother JahSyll''s cultural/historical exhibit'),
  ('lineup_historical_val', 'Lineup — Historical count', '1'),
  ('cost_breakdown_intro', '2026 cost breakdown — intro', 'Total production cost for 2026 was $11,325, tracked in the Ras Tafari Inc. finance system we''ll scale up for 2027 planning and City reporting:'),
  ('cost_venue', '2026 cost — Venue and Site', '$1,800'),
  ('cost_stage', '2026 cost — Stage and Production', '$1,150'),
  ('cost_security', '2026 cost — Security', '$1,100'),
  ('cost_sanitation', '2026 cost — Sanitation', '$1,050'),
  ('cost_food', '2026 cost — Food and Beverage', '$1,000'),
  ('cost_tents', '2026 cost — Tents and Structures', '$900'),
  ('cost_print', '2026 cost — Print Materials', '$725'),
  ('cost_hospitality', '2026 cost — Artist Hospitality', '$700'),
  ('cost_artist_fees', '2026 cost — Artist Fees', '$600'),
  ('cost_merch', '2026 cost — Merchandise', '$500'),
  ('cost_insurance', '2026 cost — Insurance', '$500'),
  ('cost_dj', '2026 cost — DJ Fees', '$450'),
  ('cost_marketing', '2026 cost — Marketing', '$300'),
  ('cost_staffing', '2026 cost — Staffing', '$300'),
  ('cost_photo', '2026 cost — Photography', '$150'),
  ('cost_furniture', '2026 cost — Furniture', '$100'),
  ('cost_total', '2026 cost — Total', '$11,325'),
  ('goals_2027', 'Turning 2026 into 2027 goals', '2026 proved the concept at small scale: a real crowd, a full day of programming, a diverse vendor mix, and a team that can execute fast. 2027''s goals build directly from that baseline — a fixed year-long runway instead of 47 days, an expected attendance of 500 at a civic-scaled site instead of 273 at a constrained one, and an organizing body now including Denise, Diedra, and Brother JahSyll in addition to the core team that delivered 2026.'),
  ('permitting_team_intro', 'Permitting team — intro', 'Click directly into any note below to edit it — it saves automatically as you type, and everyone viewing this page sees the latest version.'),
  ('ov_date', 'Event Overview — Date', 'Saturday, July 24, 2027 (rain date TBD)'),
  ('ov_site', 'Event Overview — Site', 'Venue to be confirmed (Rainbow Beach Park is under consideration)'),
  ('ov_hours', 'Event Overview — Hours', '10:00 AM – 10:00 PM, running to the park''s standard closing time'),
  ('ov_footprint', 'Event Overview — Footprint', 'Main stage set into the natural bowl, with Ital Marketplace, Heritage Village, Healing Grove, Higher Learning Roots pavilion, and a dedicated Pickney Time kids zone on the surrounding lawn.'),
  ('ov_attendance', 'Event Overview — Expected attendance', '500 people'),
  ('ov_admission', 'Event Overview — Admission', 'Free to enter'),
  ('ov_loadinout', 'Event Overview — Load-in and load-out', 'TBD — request multi-day access for stage build and teardown'),
  ('tl_1', 'Timeline — August to September 2026', 'Joint site walk at the candidate venue with Denise, Chicago Park District, to confirm footprint, capacity, and any site restrictions.'),
  ('tl_2', 'Timeline — September to October 2026', 'Submit the Chicago Park District Special Event Permit application for the confirmed venue, Saturday, July 24, 2027, including requested load-in and load-out dates. The application carries a 45 dollar fee, a minimum 14 day review, and must be filed 30 to 90 days before the reservation depending on event size.'),
  ('tl_3', 'Timeline — October to November 2026', 'DCASE special event registration with Camille and Jackie; coordinate multi-agency review with Police, Fire, and Public Health as required for the event''s scale.'),
  ('tl_4', 'Timeline — November 2, 2026', 'Night Out in the Parks and Chicago Onscreen 2027 season application opens through the Chicago Park District. Apply separately for this program to seek supplemental city-backed programming support and promotion alongside the main site permit.'),
  ('tl_5', 'Timeline — November 2026', 'Request a letter of support from Alderman Pat Powell''s office and begin the required 3rd Ward community notification.'),
  ('tl_6', 'Timeline — December 14, 2026', 'Night Out in the Parks 2027 proposal deadline, 11:59 PM, if applying to that program.'),
  ('tl_7', 'Timeline — December 2026 to February 2027', 'Finalize insurance certificates, the security and medical plan, and the traffic and pedestrian management plan for submission.'),
  ('tl_8', 'Timeline — March 2027', 'If selected for Night Out in the Parks, confirm the performance schedule, matching that program''s usual mid-March confirmation deadline.'),
  ('tl_9', 'Timeline — March to May 2027', 'Lock in vendor contracts, sponsorships, and the public marketing rollout.'),
  ('tl_10', 'Timeline — June 2027', 'Final walk-through with the Park District and DCASE; confirm all permits issued and load-in logistics.'),
  ('tl_11', 'Timeline — Early July 2027', 'Submit the special event liquor license application (Special Event Retailer''s License, Not-For-Profit track), if alcohol service is planned. City rules require filing at least 20 calendar days before the event, with the ward alderman notified at least 5 days before the license is issued — submitting in early July gives buffer ahead of that 20 day floor.'),
  ('tl_12', 'Timeline — Event day', 'SelassieFest 2027, event day.'),
  ('impact_p1', 'Community and Cultural Impact', 'SelassieFest 2027 continues Ras Tafari Inc.''s mission of preserving and reviving Rastafari and Caribbean cultural heritage in Chicago, and directly supports the organization''s ongoing Historical Reconstruction Project documenting the festival''s 1981-1997 era. Hosting in Washington Park roots this revival in the 3rd Ward, bringing foot traffic and vendor opportunity to local businesses and giving the community that lived the original festival — and the generation that never got to — a shared, intergenerational gathering.'),
  ('ask_1', 'The Ask — item 1', 'Chicago Park District site-use / special event permit for the confirmed venue, for July 24, 2027, plus requested load-in/out days.'),
  ('ask_2', 'The Ask — item 2', 'DCASE special event registration and coordination support, including guidance on required city departments and timelines.'),
  ('ask_3', 'The Ask — item 3', 'A letter of support and community notification assistance from Alderman Pat Powell''s 3rd Ward office.'),
  ('ask_4', 'The Ask — item 4', 'A scheduled joint site walk-through at the candidate venue with Park District staff in the coming months to finalize the footprint.'),
  ('closing_p1', 'Closing statement', 'SelassieFest 2027 is a chance to give Chicago back something it lost — not as a recreation, but as a living continuation, led in part by the very people who experienced its original run. With DCASE, the Chicago Park District, and the 3rd Ward''s office already engaged and a community planning committee in place, we''re asking the City to help us bring this home to Washington Park.'),
  ('footer_note_text', 'Footer note', 'This is a draft proposal prepared for internal review. Fields marked TBD and the committee quote must be finalized before this document is submitted to the Chicago Park District, DCASE, or the 3rd Ward office.')
on conflict (section_key) do nothing;

-- ─────────────────────────────────────────────────────────────────────────
-- SelassieFest 2027 planning & committee structure
-- (/organization/selassiefest-2027-committee-structure.html)
-- ─────────────────────────────────────────────────────────────────────────
-- A second editable document reusing this same table (section_key is a
-- free-text natural key, so no schema change needed) -- the 15 standing
-- committees, executive/steering committee, subcommittees, Chicago
-- compliance notes, and day-of command team, all editable inline the same
-- way as the proposal above. Keys are prefixed cs_ to stay distinct from
-- the proposal's own keys sharing this table.
insert into proposal_2027_sections (section_key, label, content)
values
  ('cs_cover_title', 'Cover — Title', 'SelassieFest 2027 Planning Structure'),
  ('cs_cover_subhead', 'Cover — Subhead', '15 standing committees, a festival executive and steering committee, and a separate day-of command structure'),
  ('cs_intro', 'Overview', 'For SelassieFest — July 24, 2027, we recommend forming 15 standing committees, supported by one centralized festival leadership team and a separate day-of command structure. The committees reflect SelassieFest''s identity as a celebration of roots, culture, music, wellness, knowledge, unity and community, while professionally managing a large, multicultural and multigenerational outdoor festival.'),
  ('cs_exec_members', 'Executive Committee — Members', 'Festival Founder/Executive Producer
Festival Director
Operations Director
Finance Director
Cultural Director
Safety Director
Sponsorship/Revenue Director
Community representative
Legal adviser'),
  ('cs_exec_responsibilities', 'Executive Committee — Responsibilities', 'Establish the mission, size and goals of SelassieFest 2027
Approve budgets, contracts, major performers and sponsors
Resolve disputes between committees
Approve policies and major public announcements
Maintain the master timeline
Protect the SelassieFest name, reputation and cultural integrity
Decide whether admission remains free, becomes ticketed or uses a hybrid model
Establish attendance targets and financial success measures'),
  ('cs_pmo_note', 'Project Management Office', 'A smaller Festival Project Management Office should report to this committee and maintain the master calendar, meeting notes, task tracker, contracts, risk register and decision log.'),
  ('cs_c1', 'Committee 1 — Cultural Integrity, Rastafari and Community Advisory', 'Protect the meaning and cultural integrity of SelassieFest; advise on the representation of His Imperial Majesty Haile Selassie I; develop the "One Love/One People" message; engage Rastafari elders, faith leaders, historians, Jamaican, Ethiopian, African and Caribbean organizations; review cultural language, imagery, ceremonies and educational content.'),
  ('cs_c2', 'Committee 2 — Festival Programming', 'Develop the complete noon-to-midnight program; music, DJs, bands, speakers, tributes, reasoning sessions, cultural presentations, wellness programming, children''s activities, elder recognition, lion-themed processions, contests and community performances; prevent gaps or conflicts in the schedule.'),
  ('cs_c3', 'Committee 3 — Finance, Budget and Cash-Control', 'Build the complete festival budget; maintain cash-flow projections; approve expenditures; process deposits and invoices; establish purchase-order rules; manage petty cash, vendor payments and reimbursements; conduct post-event reconciliation; protect against unauthorized spending.'),
  ('cs_c4', 'Committee 4 — Sponsorship, Grants and Fundraising', 'Create sponsorship packages; recruit presenting, stage, community, wellness, transportation and in-kind sponsors; manage grant applications; organize fundraising events; assign sponsor benefits; collect logos and advertising materials; ensure every promised sponsor benefit is delivered.'),
  ('cs_c5', 'Committee 5 — Legal, Permits, Insurance and Compliance', 'Manage venue agreements, performer contracts, vendor agreements, music licensing, releases, insurance, permits, tax documentation and regulatory compliance; review alcohol, food, cannabis, security, fire, medical and accessibility requirements; maintain copies of all licenses and certificates.'),
  ('cs_c6', 'Committee 6 — Venue, Site Design and Infrastructure', 'Confirm the property; create the site map; determine capacity; position the giant One Umbrella stage, entrances, exits, emergency lanes, vendors, restrooms, first aid, backstage, VIP areas, children''s areas, seating, accessibility routes, sponsor activations, waste stations and utilities.'),
  ('cs_c7', 'Committee 7 — Stage Production and Technical', 'Manage staging, the One Umbrella roof, sound, lighting, power, generators, video, screens, microphones, backline, DJ equipment, livestreaming, internet, stage barricades and technical labor; develop soundcheck, changeover and shutdown schedules.'),
  ('cs_c8', 'Committee 8 — Talent Booking and Artist Relations', 'Recruit performers, DJs, bands, hosts, speakers and cultural presenters; negotiate fees; secure contracts; collect technical riders; arrange transportation, lodging and meals; manage backstage credentials, dressing rooms, hospitality and artist arrival/departure schedules.'),
  ('cs_c9', 'Committee 9 — Vendors, Food, Beverage and Marketplace', 'Recruit and approve food vendors, merchandise vendors, cultural exhibitors, nonprofit organizations and wellness providers; prevent duplicate offerings; collect licenses and insurance; assign spaces; manage vendor fees, arrival instructions, inspections, utilities and cleanup requirements.'),
  ('cs_c10', 'Committee 10 — Cannabis, Wellness and Responsible Participation', 'Define what cannabis-related education, sponsorship, branding or activity is legally permissible; screen cannabis-related businesses; prevent unauthorized or black-market sales; develop age-control and prohibited-item procedures; coordinate wellness education, harm reduction and responsible-use messaging.'),
  ('cs_c11', 'Committee 11 — Public Safety, Security, Medical and Emergency', 'Create the safety plan; hire licensed security; coordinate police, fire and EMS requirements; establish emergency exits, missing-child procedures, severe-weather plans, evacuation, crowd management, incident reporting, lost property, prohibited-item enforcement and emergency communications.'),
  ('cs_c12', 'Committee 12 — Guest Experience, Accessibility and Entry Operations', 'Design the complete guest journey; entrance signage, bag checks, ticket or RSVP scanning, wristbands, information booths, lost-and-found, complaint resolution, hydration, seating and shade; accommodate elders, families and people with disabilities; train hospitality ambassadors.'),
  ('cs_c13', 'Committee 13 — Marketing, Public Relations and Creative', 'Create the campaign strategy; flyers, social media, website, email, radio, press releases, community outreach, performer announcements, countdowns and sponsor content; maintain brand consistency; manage photography, video and media credentials; protect accuracy of dates, addresses and event rules.'),
  ('cs_c14', 'Committee 14 — Staffing, Volunteers and Training', 'Determine every paid and volunteer position; recruit, screen and schedule workers; prepare job descriptions; conduct orientation and safety training; manage check-in, uniforms, meals, breaks, radios, credential levels, supervision and volunteer appreciation.'),
  ('cs_c15', 'Committee 15 — Transportation, Neighborhood, Sanitation and Sustainability', 'Coordinate parking, rideshare, artist transportation, buses, loading areas, street access and traffic flow; communicate with residents and neighboring organizations; manage toilets, handwashing, trash, recycling, overnight cleanup, noise concerns and site restoration.'),
  ('cs_tech_workstream', 'Technology and Data Workstream', 'Festival email accounts and shared files
Website and registration systems
Ticketing or free RSVP registration
QR codes and credential databases
Sponsor and vendor databases
Staff communication systems
Radios and radio assignments
Wi-Fi and internet access
Payment systems
Attendance counting
Surveys and post-event reporting
Data privacy and backups
Cybersecurity and scam prevention'),
  ('cs_sub_elder', 'Elder and Accessibility Council', 'Shaded elder seating
Accessible Rasta-style chairs
Walker and wheelchair routes
Close restroom access
Drop-off areas
Medical support
Quiet rest areas
Elder hosts or escorts
Reserved viewing areas
Recognition of Rastafari and community elders'),
  ('cs_sub_family', 'Children and Family Team', 'Child-friendly programming
Family seating and shade
Missing-child procedures
Parent/guardian wristbands
Safe activity areas
Age-appropriate cultural education
Youth performers
Family restroom considerations
Separation from any age-restricted areas'),
  ('cs_sub_culture', 'Cultural Education and Reasoning Team', 'Haile Selassie I history presentations
Ethiopian and Jamaican history
Rastafari reasoning sessions
Reggae history
Community wellness discussions
Art and literature displays
"Out of Many, One People" programming
African diaspora presentations
Youth education
Community-resource booths'),
  ('cs_sub_entrance', 'Entrance Policy Team', 'Two or more clearly organized entrances
Posted prohibited-item signs
Weapons policy
Glass and cooler restrictions
Alcohol controls
Cannabis policy
Bag-search procedures
Confiscation/refusal procedures
Re-entry rules
Staff scripts for handling disputes
Escalation to supervisors or security'),
  ('cs_compliance_1', 'Compliance — Special Event Permit', 'Assuming SelassieFest remains an outdoor Chicago festival, the Legal and Permits Committee should begin early. Chicago currently requires a Festival/Athletic Event Permit Application for applicable outdoor events, and the application process collects information concerning the event site, organizers, emergency contacts and operating plans. The rules and forms should be checked again when the 2027 application period opens.'),
  ('cs_compliance_2', 'Compliance — Food Safety', 'Food booths and food trucks have separate special-event licensing and food-safety requirements, so the festival should not accept a vendor solely on the basis of payment or popularity. Licensing, sanitation, cooking equipment, insurance and food-handling documentation need to be reviewed before final approval.'),
  ('cs_compliance_3', 'Compliance — EMS and Fire', 'Chicago also publishes outdoor-event EMS and fire-safety requirements. Medical coverage, cooking fuel, generators, tents, stage equipment and any special effects should be reviewed by the Safety Committee and the appropriate authorities before the site plan is finalized.'),
  ('cs_compliance_4', 'Compliance — Cannabis', 'Cannabis-related activities need especially careful legal review. Illinois regulates cannabis businesses, sales and dispensing through licensed programs. SelassieFest should not assume that cannabis-themed sponsorship, possession, sale, sampling and consumption are governed by the same rules. Every proposed activation should be approved individually by legal counsel and the appropriate regulators.'),
  ('cs_dayof_intro', 'Day-of Command — Intro', 'The committees should not attempt to make decisions collectively during the festival. On July 24, 2027, control should transfer to a clearly identified command team.'),
  ('cs_cmd_1', 'Command — Festival Director', 'Final operational authority'),
  ('cs_cmd_2', 'Command — Operations Chief', 'Site, vendors, transportation and infrastructure'),
  ('cs_cmd_3', 'Command — Safety Officer', 'Security, medical, weather and emergency authority'),
  ('cs_cmd_4', 'Command — Production Manager', 'Stage, artists, sound and schedule'),
  ('cs_cmd_5', 'Command — Guest Services Manager', 'Entrances, accessibility, complaints and information'),
  ('cs_cmd_6', 'Command — Volunteer Manager', 'Staffing, breaks and redeployment'),
  ('cs_cmd_7', 'Command — Communications Officer', 'Radios, public announcements and internal updates'),
  ('cs_cmd_8', 'Command — Finance/Cash Manager', 'Onsite financial controls'),
  ('cs_cmd_9', 'Command — Media Representative', 'Press, public statements and crisis messaging'),
  ('cs_cmd_10', 'Command — Documentation Officer', 'Incident log, attendance and operational records'),
  ('cs_cmd_note', 'Command — Safety Officer authority note', 'The Safety Officer should have the authority to pause or stop an activity when conditions become unsafe.'),
  ('cs_deliverables', 'Required Deliverables', 'Written scope and responsibilities
Committee chair and deputy
Budget and spending authority
Timeline with deadlines
Risk and problem register
Day-of staffing and operating procedure
Post-event report and financial closeout'),
  ('cs_deliverables_note', 'Required Deliverables — note', 'This prevents committees from becoming discussion groups without measurable results.'),
  ('cs_first_committees', 'Committees to Form First', 'Executive and Project Management
Cultural Integrity and Community
Finance and Budget
Legal, Permits and Insurance
Venue and Site Operations
Sponsorship and Fundraising
Public Safety and Emergency Planning'),
  ('cs_first_committees_note', 'Committees to Form First — note', 'After those teams establish the festival''s scope, site, budget, capacity and legal framework, the remaining committees can begin booking, recruiting, marketing and detailed production planning.')
on conflict (section_key) do nothing;

-- ─────────────────────────────────────────────────────────────────────────
-- 2026 cost breakdown -- fully editable rows (add / delete / edit)
-- (/organization/selassiefest-2027-proposal.html)
-- ─────────────────────────────────────────────────────────────────────────
-- The cost breakdown table was originally a fixed set of 16 category rows
-- stored as individual proposal_2027_sections keys (cost_venue, cost_stage,
-- ...). That only supports editing existing values, not adding or removing
-- rows, so it's superseded by this dedicated table: one row per line item,
-- with the Total calculated client-side from whatever rows currently
-- exist rather than stored/edited as its own row (so it can never go stale
-- after an add/delete). The old cost_* keys above are left in place,
-- unused, rather than deleted -- harmless dead data, not worth a
-- destructive cleanup step.
--
-- Same "no login, anyone with the link can edit" tradeoff as every other
-- collaborative table in this file (ticket_event_drafts,
-- run_of_show_chapters, proposal_2027_sections).
create table if not exists proposal_2027_cost_rows (
  id uuid primary key default gen_random_uuid(),
  sort_order int not null default 0,
  label text not null default '',
  amount text not null default '',
  last_edited_by text,
  updated_at timestamptz not null default now()
);

alter table proposal_2027_cost_rows enable row level security;

create policy "public full access" on proposal_2027_cost_rows
  for all to anon, authenticated
  using (true)
  with check (true);

grant select, insert, update, delete on proposal_2027_cost_rows to anon, authenticated;

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'proposal_2027_cost_rows'
  ) then
    alter publication supabase_realtime add table proposal_2027_cost_rows;
  end if;
end $$;

-- Seed with the same 16 line items the static table used to show, only if
-- the table is currently empty -- unlike the section_key tables above,
-- there's no natural per-row conflict key to guard a plain re-run with, so
-- emptiness is the idempotency check instead. This never re-seeds once
-- anyone has added or deleted a real row.
insert into proposal_2027_cost_rows (sort_order, label, amount)
select v.sort_order, v.label, v.amount from (values
  (1, 'Venue & Site', '$1,800'),
  (2, 'Stage & Production', '$1,150'),
  (3, 'Security', '$1,100'),
  (4, 'Portable Toilets & Sanitation', '$1,050'),
  (5, 'Food & Beverage — Org', '$1,000'),
  (6, 'Tents & Structures', '$900'),
  (7, 'Print Materials', '$725'),
  (8, 'Artist Hospitality / Rider', '$700'),
  (9, 'Artist Fees', '$600'),
  (10, 'Merchandise & Apparel', '$500'),
  (11, 'Insurance', '$500'),
  (12, 'DJ Fees', '$450'),
  (13, 'Marketing & Advertising', '$300'),
  (14, 'Staffing (uniforms)', '$300'),
  (15, 'Photography & Videography', '$150'),
  (16, 'Tables, Chairs & Furniture', '$100')
) as v(sort_order, label, amount)
where not exists (select 1 from proposal_2027_cost_rows);

-- ─────────────────────────────────────────────────────────────────────────
-- Venue approval gates, site feasibility issues, and master planning
-- sequence added to the committee-structure page
-- (/organization/selassiefest-2027-committee-structure.html)
-- ─────────────────────────────────────────────────────────────────────────
-- Same proposal_2027_sections table, 28 more section_key rows covering the
-- three-gate approval framework (application submitted / pending permit /
-- final permit), the three site-feasibility issues for the venue, venue/ward contacts, the 8-phase planning sequence, the
-- 90/60/45/30/14-day countdown milestones, and the three approval-gate risk
-- tiers (start now / wait for pending permit / wait for final permit).
insert into proposal_2027_sections (section_key, label, content)
values
  ('gate_intro', 'Venue Gates — Intro', 'Planning should not stop while waiting to secure Washington Park. The work required to determine whether the site is feasible and to submit a complete permit application must begin immediately. However, major public or irreversible commitments should wait until the venue reaches the appropriate approval stage.'),
  ('gate_stages', 'Venue Gates — Three Stages', 'Application submitted — the venue is not secured.
Pending permit / conditional approval received — the date and location are tentatively accepted, subject to payments, insurance, plans and other permits.
Final Special Event Permit issued — the event is authorized to proceed under the approved conditions.'),
  ('gate_note', 'Venue Gates — Park District note', 'Chicago Park District states that submitting an application or paying the application fee does not grant permission to conduct the event. After at least 14 business days, an accepted application receives a pending permit identifying additional requirements and deadlines. The final permit is issued only after all requirements and payments are satisfied.'),
  ('siteissue_1', 'Site Issue 1 — Official site identification', 'The permit must name the park by its official Chicago Park District name and show the exact field, lawn or geographic footprint of the festival on a detailed site map. Community nicknames for an area are not enough on their own. The Park District must confirm the approved official description.'),
  ('siteissue_2', 'Site Issue 2 — Operating hours', 'Washington Park currently publishes park hours of 6:00 AM to 9:00 PM, and Park District permit rules generally restrict events to a park''s posted public operating hours. If SelassieFest intends to operate from noon until midnight, do not assume Washington Park can accommodate that schedule. Ask in writing whether the Park District would approve amplified music after 9:00 PM, audience presence after 9:00 PM, vendor shutdown after 9:00 PM, stage strike and equipment removal after public hours, and overnight security or next-morning teardown. This is a venue-killing question — resolve it before spending money on application design, stage engineering or artist bookings.'),
  ('siteissue_3', 'Site Issue 3 — Cannabis restrictions', 'The current Park District application states that cannabis-derived products may not be consumed, sampled, sold or promoted through signage on Park District property. That potentially affects cannabis sponsor logos, cannabis swag bags, infused-product promotion, cannabis vendors, sampling or giveaways, consumption areas, and cannabis-related signs or banners. SelassieFest can still discuss Rastafari culture and history, but commercial cannabis promotion at this particular venue may need to be removed or substantially restructured. Obtain a written interpretation from the assigned permit coordinator.'),
  ('venuecontact_park_supervisor', 'Contact — Park Supervisor', 'Washington Park supervisor · Washington Park main office: 773-256-1248 · 5531 S. King Drive'),
  ('venuecontact_ward3', 'Contact — Ward 3 Office', 'ward03@cityofchicago.org · 773-373-9273. Note: this source (ward03chicago.com) lists the alderperson as Pat Dowell — this conflicts with "Alderman Pat Powell" used in the companion Site-Use & Permit Proposal. Confirm which name is correct before using either publicly.'),
  ('venuecontact_advisory_council', 'Contact — Advisory Council', 'Generally meets the third Wednesday of the month. Park District guidance encourages early contact with the alderperson, Park Advisory Council, police commander and community organizations whenever an event may affect public access to park amenities.'),
  ('seq_phase1', 'Phase 1 — Establish the Applicant and Proposed Event', 'Step 1 — Select the legal permit applicant: the organization or person who will legally hold the Park District permit. Determine its legal entity name, authorized signatory, EIN/nonprofit status, mailing address, festival bank account, and who is responsible for insurance, permit compliance, and Park District communication. The application and permit are not transferable, so the correct entity must apply from the start.

Step 2 — Approve a preliminary festival scope: expected attendance, admission model, festival hours, setup/teardown dates, stage count and design, vendor counts, sponsors, alcohol, generators, fencing, toilets, security/medical, children''s area, elder/accessible seating, and parking/rideshare/loading needs. Attendance matters because the permit level, deposit, fees and review requirements change with crowd size — 1,001-3,000 attendees is Event Level 4; 3,001-10,000 is Event Level 5; 10,000+ is Event Level 6, which requires provisional Park District Board approval and additional community engagement. At an expected 500 attendees, SelassieFest currently falls below the Level 4 threshold.'),
  ('seq_phase2', 'Phase 2 — Conduct Venue Feasibility Before Applying', 'Step 3 — Request a formal site walk with the Washington Park supervisor (Janie M. Collins, 773-256-1248, 5531 S. King Drive). Bring a printed aerial map, proposed stage dimensions, estimated attendance, proposed entrance locations, operating hours, preliminary vendor count, setup/teardown requirements, utility questions, and photographs of the proposed festival area.

Step 4 — Obtain preliminary answers on: Venue availability for July 24, 2027; the official name/designation to use; whether the lawn can handle the anticipated crowd; roofed-stage installation; staking permission; equipment truck access; noon-to-midnight hours; amplified music permission; approved stage speaker direction; alcohol; cannabis sponsorship restrictions; restroom/dumpster locations; accessible routes; emergency vehicle access; conflicts with other park programming; setup/teardown dates; rain and turf-restoration requirements; and a backup area within the park.

Step 5 — Decide whether Washington Park passes the feasibility test with a written go/no-go decision, proceeding only if the venue can support the desired hours, capacity, stage and roof, amplified programming, vendors, security/emergency access, cultural and sponsor plans, and adequate setup/teardown. If hours, cannabis promotion, or stage/vehicle access can''t be resolved, leadership must decide whether to modify SelassieFest or select another site.'),
  ('seq_phase3', 'Phase 3 — Begin Community Engagement', 'Step 6 — Brief the Ward 3 office on SelassieFest''s cultural mission, proposed date/hours, estimated attendance, community benefits, youth/elder programming, local-vendor opportunities, safety plan concept, neighborhood notification plan, cleanup commitment, transportation concept, and preliminary site plan. The alderperson''s office does not replace Park District permitting authority, but early support and issue identification matters.

Step 7 — Meet the Washington Park Advisory Council (generally the third Wednesday of the month) for community input, knowledge of the proposed festival area, information about competing park uses, neighborhood concerns, local organization participation, and recommendations on sound, traffic and cleanup. Park District guidance encourages early contact with the alderperson, Park Advisory Council, police commander and community organizations whenever an event may affect public access to park amenities.'),
  ('seq_phase4', 'Phase 4 — Prepare the Park District Application Package', 'Step 8 — Produce the preliminary site plan showing the exact festival boundary, stage/roof footprint, speaker locations and sound direction, FOH position, emergency exits, public entrances, security screening lanes, fencing, barricades, vendors, sponsor booths, children''s area, elder/accessible seating, first-aid station, ambulance position, command post, toilets, generators, dumpsters, water stations, artist compound, staff/volunteer check-in, equipment paths, loading areas, and any requested street or sidewalk use. The Park District requires a site map for every special-event application showing all major structures and operational features.

Step 9 — Prepare three choices: first choice is July 24, 2027 at the exact festival footprint; second choice is an alternate area within Washington Park; third choice is an alternate date or Park District location. Availability generally can''t be confirmed before application review, so alternatives are recommended.

Step 10 — Prepare an application-ready package before the 2027 window opens: as of July 2026 the Park District site shows 2025 and 2026 application links but not yet 2027. Have applicant information, event narrative, attendance estimate, site plan, setup/event/teardown schedule, marketing description, vendor plan, preliminary security/medical plans, alcohol decision, sponsorship/activation list, stage/tent/generator specifications, and backup dates/sites ready in advance. For the 2026 cycle, applications opened in November of the prior year, with the fee establishing processing position and the completed application due within three business days — the 2027 procedure and opening date must be confirmed once published.'),
  ('seq_phase5', 'Phase 5 — Submit Immediately When 2027 Applications Open', 'Step 11 — Pay the application fee first, following the 2027 instructions exactly; the current procedure requires the nonrefundable application fee before submission because the receipt number is required.

Step 12 — Submit the completed application and site plan; do not submit a placeholder, since an incomplete submission may lose its processing position or be delayed.

Step 13 — Monitor the application daily. Review takes a minimum of 14 business days and can result in conditional approval for the requested date/site, a request for more information, an offer of an alternate site or date, or denial with explanation.'),
  ('seq_phase6', 'Phase 6 — Submit the City of Chicago Permit Package', 'Step 14 — File with DCASE as early as permitted. SelassieFest will almost certainly require a separate City of Chicago/DCASE process if it includes merchandise sales, alcohol, food preparation triggering city review, tents exceeding 400 square feet, a stage taller than two feet, or street/public-way use. DCASE currently allows applications up to 180 days before the event and requires them at least 21 days before — for July 24, 2027, the 180-day point is approximately January 25, 2027. A major festival should submit at the earliest opportunity rather than relying on the minimum.'),
  ('seq_phase7', 'Phase 7 — Finalize Production and Operating Plans', 'Step 15 — Contract the stage and production team. The One Umbrella roof will likely be treated as a roofed stage or platform requiring additional review — stages over two feet high, more than 400 square feet, or with roofing/wings require a Department of Buildings permit and a Park District verification letter, and that process should begin at least 60 days before the event. Obtain engineered stage drawings, wind-rating documentation, ballast/staking plan, structural calculations, lighting plot, sound-system specifications, generator/grounding plan, emergency stage-evacuation procedure, and load-in/out schedule.

Step 16 — Finalize security and medical providers. Current Park District requirements call for security and medical provisions for events with 500 or more attendees or events involving alcohol — SelassieFest''s planned 500 attendance sits right at that threshold. Security plans are subject to Park District approval. Complete the security staffing matrix, entrance screening plan, prohibited-items procedure, emergency evacuation plan, severe-weather plan, missing-child procedure, artist security, cash-handling security, medical staffing, ambulance access, incident-reporting system, and command-post structure.

Step 17 — Finalize insurance. Current requirements include at least $1 million in general liability coverage, with the Park District named as an additional insured on a primary, noncontributory basis, covering all setup, event and teardown dates, with both a certificate and endorsement required. Additional coverage may be needed for alcohol, animals, inflatables, amusement devices, contractors, vehicles and workers'' compensation.'),
  ('seq_90', 'Countdown — 90 days out', 'Freeze the fundamental event footprint; confirm final attendance projection; confirm stage count; confirm the alcohol decision; confirm sponsor activation types; confirm all major contractors; complete the community presentation; establish refund and cancellation exposure.'),
  ('seq_60', 'Countdown — 60 days out', 'Begin or complete stage and tent Department of Buildings permits, Park District verification letters, the DCASE alcohol process, the liquor-license process, generator permits if required, food and vendor licensing, fire-safety review, final structural engineering, and the transportation and traffic plan. Park District instructions specifically advise at least 60 days for qualifying stage/tent applications and alcohol paperwork.'),
  ('seq_45', 'Countdown — 45 days out', 'Where alcohol or relevant public-way activity is involved: obtain police district review, submit material to the alderperson''s office, confirm licensed security, finalize the crowd-control plan, and finalize the alcohol perimeter and age verification. Current alcohol instructions specify submission to the appropriate police commander and alderperson''s office at least 45 days before the event.'),
  ('seq_30', 'Countdown — 30 days out', 'Submit all outside agency permits to the Park District; freeze the site plan; submit final security and medical plans; submit stage, tent and generator approvals; submit vendor and food documentation; submit sanitation and waste plans; submit the accessibility plan; confirm emergency contacts; confirm setup and teardown schedules. Event Levels 3-5 and festivals of 10,000 or more must provide required city, state and federal approvals at least 30 days before the reservation begins.'),
  ('seq_14', 'Countdown — 14 days out', 'Subject to final 2027 permit terms: pay the remaining Park District balance; confirm the insurance certificate and endorsement; confirm all contractor certificates; confirm the accessible toilet count; issue final credentials; submit the final vendor roster; complete the final Park District walkthrough; confirm final permit issuance. The current fee schedule uses 14 days before the reservation as a key balance and documentation deadline, though the exact 2027 pending permit will control.'),
  ('seq_finalweek', 'Countdown — Final week', 'Conduct a command-team tabletop exercise; test radios; confirm weather-monitoring responsibility; issue vendor arrival appointments; mark the approved site; verify underground utilities before staking; inspect the stage and tents; conduct a sound-system test only during approved hours; place toilets, waste stations and barricades; complete fire, building and Park District inspections; and keep a copy of the permit onsite.'),
  ('gate_start_now', 'Gate — Start now', 'Legal applicant selection
Site feasibility
Park meeting
Community outreach
Attendance planning
Preliminary budgeting
Preliminary site design
Permit preparation
Backup-site research'),
  ('gate_wait_pending', 'Gate — Wait for pending permit', 'Nonrefundable artist deposits
Nonrefundable equipment deposits
Guaranteed sponsor benefits tied to Washington Park
Final vendor-space sales
Major printing
Public announcement that Washington Park is confirmed'),
  ('gate_after_pending_ok', 'Gate — OK after pending permit', 'Artist negotiations
Sponsor agreements
Vendor recruitment
Production bids
Stage engineering
Security-company negotiations
Medical-provider negotiations
Equipment rentals
Volunteer recruitment
Community outreach
Grant applications'),
  ('gate_pending_note', 'Gate — Pending permit note', 'Contracts should include language making performance dependent upon receipt and continued validity of all government and Park District permits. Public promotion before the final permit remains at the organizer''s risk — the Park District expressly warns that an application does not guarantee approval and that promotional expenses incurred before permit issuance are the organizer''s responsibility.'),
  ('gate_wait_final', 'Gate — Wait for final permit', 'Ticket sales
Unconditional artist contracts
Unconditional production contracts
Large media purchases
Nonrefundable travel
Public claims that the event is officially approved'),
  ('gate_immediate_action', 'Immediate next action', 'The immediate next action is not artist booking or sponsor recruitment. It is a formal site walk and written feasibility meeting addressing the exact festival footprint, the 9:00 PM park closing time, the One Umbrella stage and the cannabis-promotion restrictions.')
on conflict (section_key) do nothing;

-- ─────────────────────────────────────────────────────────────────────────
-- 2027 goal bullets (added under "Turning 2026 into 2027 goals")
-- (/organization/selassiefest-2027-proposal.html)
-- ─────────────────────────────────────────────────────────────────────────
insert into proposal_2027_sections (section_key, label, content)
values
  ('goal_bullet_1', '2027 Goal — Planning runway', 'Increase planning and promotion time from 47 days to approximately 300 days'),
  ('goal_bullet_2', '2027 Goal — Attendance', 'Double the attendance from 273 to 550 attendees'),
  ('goal_bullet_3', '2027 Goal — Partnership dollars', 'Increase partnership dollars from $0.00 to approximately $20,000')
on conflict (section_key) do nothing;

-- ─────────────────────────────────────────────────────────────────────────
-- Corrected expected attendance (500 -> 550) and rewritten "Why Seven
-- Hills" section (historic 1981-1997 home, DuSable Museum, Obama
-- Presidential Center, Olmsted's South Park system)
-- (/organization/selassiefest-2027-proposal.html)
-- ─────────────────────────────────────────────────────────────────────────
-- Plain UPDATEs, not seed inserts -- these section_keys already exist from
-- earlier migrations and need their content corrected/replaced outright,
-- not left alone by an on-conflict-do-nothing seed.
update proposal_2027_sections set content = '2026 proved the concept at small scale: a real crowd, a full day of programming, a diverse vendor mix, and a team that can execute fast. 2027''s goals build directly from that baseline — a fixed year-long runway instead of 47 days, an expected attendance of 550 at a civic-scaled site instead of 273 at a constrained one, and an organizing body now including Denise, Diedra, and Brother JahSyll in addition to the core team that delivered 2026.', updated_at = now()
where section_key = 'goals_2027';

update proposal_2027_sections set content = '550 people', updated_at = now()
where section_key = 'ov_attendance';

update proposal_2027_sections set content = 'Step 1 — Select the legal permit applicant: the organization or person who will legally hold the Park District permit. Determine its legal entity name, authorized signatory, EIN/nonprofit status, mailing address, festival bank account, and who is responsible for insurance, permit compliance, and Park District communication. The application and permit are not transferable, so the correct entity must apply from the start.

Step 2 — Approve a preliminary festival scope: expected attendance, admission model, festival hours, setup/teardown dates, stage count and design, vendor counts, sponsors, alcohol, generators, fencing, toilets, security/medical, children''s area, elder/accessible seating, and parking/rideshare/loading needs. Attendance matters because the permit level, deposit, fees and review requirements change with crowd size — 1,001-3,000 attendees is Event Level 4; 3,001-10,000 is Event Level 5; 10,000+ is Event Level 6, which requires provisional Park District Board approval and additional community engagement. At an expected 550 attendees, SelassieFest currently falls below the Level 4 threshold.', updated_at = now()
where section_key = 'seq_phase1';

update proposal_2027_sections set content = 'Step 15 — Contract the stage and production team. The One Umbrella roof will likely be treated as a roofed stage or platform requiring additional review — stages over two feet high, more than 400 square feet, or with roofing/wings require a Department of Buildings permit and a Park District verification letter, and that process should begin at least 60 days before the event. Obtain engineered stage drawings, wind-rating documentation, ballast/staking plan, structural calculations, lighting plot, sound-system specifications, generator/grounding plan, emergency stage-evacuation procedure, and load-in/out schedule.

Step 16 — Finalize security and medical providers. Current Park District requirements call for security and medical provisions for events with 500 or more attendees or events involving alcohol — SelassieFest''s planned 550 attendance exceeds that threshold. Security plans are subject to Park District approval. Complete the security staffing matrix, entrance screening plan, prohibited-items procedure, emergency evacuation plan, severe-weather plan, missing-child procedure, artist security, cash-handling security, medical staffing, ambulance access, incident-reporting system, and command-post structure.

Step 17 — Finalize insurance. Current requirements include at least $1 million in general liability coverage, with the Park District named as an additional insured on a primary, noncontributory basis, covering all setup, event and teardown dates, with both a certificate and endorsement required. Additional coverage may be needed for alcohol, animals, inflatables, amusement devices, contractors, vehicles and workers'' compensation.', updated_at = now()
where section_key = 'seq_phase7';

-- ─────────────────────────────────────────────────────────────────────────
-- Cross-agency team roster -- blank, add/delete rows by agency
-- (/organization/selassiefest-2027-proposal.html)
-- ─────────────────────────────────────────────────────────────────────────
-- Replaces the four named contact_camille/contact_jackie/contact_denise_park/
-- contact_alderman cards (left in proposal_2027_sections, unused, rather
-- than deleted) -- the team is not actually confirmed yet, so presenting
-- specific names as already-secured contacts was misleading. This table
-- holds a variable number of blank rows per agency instead, same
-- add/delete-row shape as proposal_2027_cost_rows.
create table if not exists proposal_2027_team_contacts (
  id uuid primary key default gen_random_uuid(),
  agency text not null,
  sort_order int not null default 0,
  role_needed text not null default '',
  name text not null default '',
  title text not null default '',
  last_edited_by text,
  updated_at timestamptz not null default now()
);

alter table proposal_2027_team_contacts enable row level security;

create policy "public full access" on proposal_2027_team_contacts
  for all to anon, authenticated
  using (true)
  with check (true);

grant select, insert, update, delete on proposal_2027_team_contacts to anon, authenticated;

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'proposal_2027_team_contacts'
  ) then
    alter publication supabase_realtime add table proposal_2027_team_contacts;
  end if;
end $$;

-- Blank starter rows (name/title empty) seeded only if the table is
-- currently empty, matching proposal_2027_cost_rows' idempotency pattern --
-- role_needed carries over what each contact card used to describe, so
-- the "what kind of contact do we need here" context isn't lost.
insert into proposal_2027_team_contacts (agency, sort_order, role_needed, name, title)
select v.agency, v.sort_order, v.role_needed, '', '' from (values
  ('DCASE', 1, 'Special event permitting & coordination contact'),
  ('DCASE', 2, 'Cultural programming & community engagement contact'),
  ('Chicago Park District', 1, 'Permits & park operations liaison for Washington Park'),
  ('3rd Ward', 1, 'Aldermanic support & community notification for events in Washington Park')
) as v(agency, sort_order, role_needed)
where not exists (select 1 from proposal_2027_team_contacts);

-- Corrected copy that previously named specific contacts (Camille, Jackie,
-- Denise, Alderman Pat Powell) as already-secured/engaged, which
-- contradicted the team not actually being confirmed yet.
update proposal_2027_sections set content = 'The team is not yet in place. Add names and titles below as each contact is confirmed, organized by agency — every field saves automatically as you type.', updated_at = now()
where section_key = 'permitting_team_intro';

update proposal_2027_sections set content = 'This is not a cold request. We are actively building the cross-agency relationships this proposal depends on — DCASE, the Chicago Park District, and the 3rd Ward''s office — alongside two community members already on board, Denise and Diedra, who lived the original festival era first-hand and have joined the planning committee specifically to help bring it back. This document lays out the case for the festival, the team we are assembling, and what we''re asking the City and the 3rd Ward to help us secure next.', updated_at = now()
where section_key = 'exec_summary_p2';

update proposal_2027_sections set content = 'DCASE special event registration with the assigned DCASE contacts; coordinate multi-agency review with Police, Fire, and Public Health as required for the event''s scale.', updated_at = now()
where section_key = 'tl_3';

update proposal_2027_sections set content = 'SelassieFest 2027 is a chance to give Chicago back something it lost — not as a recreation, but as a living continuation, led in part by the very people who experienced its original run. With DCASE, the Chicago Park District, and the 3rd Ward''s office as the partners this plan depends on, and a community planning committee already in place, we''re asking the City to help us bring this home to Washington Park.', updated_at = now()
where section_key = 'closing_p1';

-- ─────────────────────────────────────────────────────────────────────────
-- Concise pass on the cover, plus two more 2027 goal bullets
-- (/organization/selassiefest-2027-proposal.html)
-- ─────────────────────────────────────────────────────────────────────────
-- Cover date-block dropped the redundant "Event date requested" line
-- (already stated in the executive summary and event overview) and kept
-- just the draft disclaimer. Note: "Planning committee already formed" ->
-- "Planning committee forming" is a static badge, not stored here.
update proposal_2027_sections set content = 'Draft — for internal review before submission', updated_at = now()
where section_key = 'cover_date_block';

insert into proposal_2027_sections (section_key, label, content)
values
  ('goal_bullet_4', '2027 Goal — Organizing body size', 'Increase the number of people on the organizing body'),
  ('goal_bullet_5', '2027 Goal — Address deficiencies', 'Improve all areas noted to be deficient')
on conflict (section_key) do nothing;

-- ─────────────────────────────────────────────────────────────────────────
-- Venue feasibility & master planning sequence -- verified, with owner
-- pills per phase (/organization/selassiefest-2027-proposal.html)
-- ─────────────────────────────────────────────────────────────────────────
-- Replaces the old, shorter tl_1..tl_12 roadmap (left in place, unused) with
-- a verified, phase-by-phase sequence -- fact-checked against Chicago Park
-- District and City of Chicago sources (see commit message for what was
-- corrected: Pat Dowell not Pat Powell, Event Level thresholds, the DOB
-- stage/tent 45-day deadline not 60, and the DCASE fee-tier schedule).
-- Keys are prefixed vf_ ("venue feasibility") to stay distinct from this
-- table's other prefixes (cs_, seq_, gate_, siteissue_, cost_, etc.).
insert into proposal_2027_sections (section_key, label, content)
values
  ('vf_intro', 'Venue feasibility — intro', 'This is the detailed, verified version of our timeline — every claim below has been checked against Chicago Park District and City of Chicago sources. Dates marked "inferred" are projected from the last two years'' pattern and should be reconfirmed closer to the date.'),
  ('vf_gate_intro', 'Venue Gates — Intro', 'Planning should not stop while waiting to secure Washington Park. The work required to determine whether the site is feasible and to submit a complete permit application must begin immediately. However, major public or irreversible commitments should wait until the venue reaches the appropriate approval stage.'),
  ('vf_gate_stage_1', 'Gate stage 1', 'Application submitted — the venue is not secured.'),
  ('vf_gate_stage_2', 'Gate stage 2', 'Pending permit / conditional approval received — the date and location are tentatively accepted, subject to payments, insurance, plans and other permits.'),
  ('vf_gate_stage_3', 'Gate stage 3', 'Final Special Event Permit issued — the event is authorized to proceed under the approved conditions.'),
  ('vf_gate_note', 'Venue Gates — Park District note', 'Confirmed: submitting an application or paying the application fee does not grant permission to conduct the event. An accepted application receives a pending permit after a minimum 14-day review, identifying additional requirements and deadlines. The final permit is issued only after all requirements and payments are satisfied.'),
  ('vf_siteissue_1', 'Site Issue 1 — Official site identification', 'The permit must name the park by its official Chicago Park District name and show the exact field, lawn or geographic footprint of the festival on a detailed site map. Community nicknames for an area are not enough on their own. The Park District must confirm the approved official description.'),
  ('vf_siteissue_2', 'Site Issue 2 — Operating hours', 'Confirmed: Washington Park''s posted hours are 6:00 AM to 9:00 PM daily, and Park District rules generally restrict events to a park''s posted public operating hours. If SelassieFest intends to run noon to midnight, do not assume the park can accommodate that schedule — ask the Park District in writing whether it would approve amplified music after 9:00 PM, audience presence after 9:00 PM, vendor shutdown after 9:00 PM, stage strike and equipment removal after public hours, and overnight security or next-morning teardown. This is a venue-defining question — resolve it before spending money on application design, stage engineering or artist bookings.'),
  ('vf_siteissue_3', 'Site Issue 3 — Cannabis restrictions', 'The Park District''s application states that cannabis-derived products may not be consumed, sampled, sold or promoted through signage on Park District property. That potentially affects cannabis sponsor logos, swag bags, infused-product promotion, cannabis vendors, sampling or giveaways, consumption areas, and cannabis-related signage. SelassieFest can still discuss Rastafari culture and history, but commercial cannabis promotion at this venue may need to be removed or substantially restructured. Obtain a written interpretation from the assigned permit coordinator before finalizing any cannabis sponsorship.'),
  ('vf_phase1', 'Phase 1 — Applicant and Scope', 'Select the legal permit applicant — the organization that will legally hold the Park District permit, with its legal entity name, authorized signatory, EIN/nonprofit status, mailing address, festival bank account, and named people responsible for insurance, permit compliance, and Park District communication. The permit is not transferable, so the correct entity must apply from the start.

Approve a preliminary festival scope: expected attendance, admission model, hours, setup/teardown dates, stage design, vendor counts, sponsors, alcohol, generators, fencing, toilets, security/medical, children''s area, elder/accessible seating, and parking/loading needs. Confirmed Event Levels: 1-200 (Level 1), 201-500 (Level 2), 501-1,000 (Level 3), 1,001-3,000 (Level 4), 3,001-10,000 (Level 5), 10,000+ (Level 6, requiring provisional Park District Board approval). At 550 expected attendees, SelassieFest falls into Event Level 3.'),
  ('vf_phase2', 'Phase 2 — Venue Feasibility', 'Request a formal site walk with the Washington Park supervisor, Janie M. Collins (773-256-1248, 5531 S. King Drive). Bring an aerial map, proposed stage dimensions, attendance estimate, entrance locations, hours, vendor count, setup/teardown needs, utility questions, and photos of the proposed festival area.

Get preliminary answers on: Venue availability for July 24, 2027; the official site designation; crowd/lawn capacity; roofed-stage feasibility; staking and equipment truck access; noon-to-midnight hours; amplified music and speaker direction; alcohol and cannabis restrictions; restroom/dumpster placement; accessible and emergency-vehicle routes; conflicts with other park programming; setup/teardown dates; rain/turf restoration; and a backup area within the park.

Make a written go/no-go decision. Proceed only if the venue supports the desired hours, capacity, stage and roof, amplified programming, vendors, security/emergency access, and adequate setup/teardown.'),
  ('vf_phase3', 'Phase 3 — Community Engagement', 'Brief the 3rd Ward office (Alderman Pat Dowell, ward03@cityofchicago.org, 773-373-9273) on the cultural mission, proposed date/hours, attendance estimate, community benefits, safety concept, notification plan, cleanup commitment, and preliminary site plan. The alderperson''s office doesn''t replace Park District permitting authority, but early support matters.

Meet the Washington Park Advisory Council (President Cecilia Butler, 773-667-4160; meets the 3rd Wednesday of the month at 7:00 PM) for community input, knowledge of the proposed festival area, and recommendations on sound, traffic, and cleanup.'),
  ('vf_phase4', 'Phase 4 — Application Package', 'Produce the preliminary site plan: festival boundary, stage/roof footprint, speaker locations, FOH position, exits, entrances, security screening, fencing, vendor and sponsor booths, children''s area, elder/accessible seating, first-aid, ambulance position, command post, toilets, generators, dumpsters, water stations, artist compound, staff check-in, and any requested street or sidewalk use.

Prepare three choices: first choice is July 24, 2027 at the exact festival footprint; second choice is an alternate area within Washington Park; third choice is an alternate date or Park District location — availability generally can''t be confirmed before review, so alternatives are recommended.

Prepare an application-ready package before the 2027 portal opens (as of this writing, the Park District site shows 2025 and 2026 links but not yet 2027): applicant info, event narrative, attendance estimate, site plan, schedule, vendor plan, preliminary security/medical plans, alcohol decision, sponsorship list, stage/tent/generator specs, and backup dates/sites.'),
  ('vf_now_dates', 'Night Out in the Parks — application opens', 'Night Out in the Parks and Chicago Onscreen 2027 season application opens through the Chicago Park District — a separate, supplemental city-backed programming opportunity alongside the main site permit.'),
  ('vf_phase5', 'Phase 5 — Submit', 'Pay the application fee first — the current procedure requires the non-refundable, non-transferable fee before submission because the receipt number is required (confirm the current amount when the 2027 cycle opens).

Submit the completed application and site plan — not a placeholder, which can lose its processing position or be delayed.

Monitor daily. Review takes a minimum of 14 days and can result in conditional approval, a request for more information, an alternate site/date offer, or denial with explanation.'),
  ('vf_now_deadline', 'Night Out in the Parks — proposal deadline', 'Night Out in the Parks 2027 proposal deadline, 11:59 PM, if applying to that program.'),
  ('vf_phase6', 'Phase 6 — City of Chicago / DCASE Permit', 'File with DCASE as early as possible if the event includes merchandise sales, alcohol, food preparation triggering city review, tents over 400 sq ft, a stage over two feet, or street/public-way use. Confirmed: DCASE will not accept applications less than 21 days before the event, and processing fees rise the later you file — $100 (180-60 days out), $200 (59-45 days), $500 (44-37 days), $1,000 (36-29 days), $2,000 (28-21 days). For July 24, 2027, the 180-day point is approximately January 25, 2027 — filing early is a real cost saving, not just a best practice.'),
  ('vf_now_confirm', 'Night Out in the Parks — confirm schedule', 'If selected for Night Out in the Parks, confirm the performance schedule — that program''s usual mid-March deadline.'),
  ('vf_phase7', 'Phase 7 — Production and Compliance', 'Contract the stage and production team. The One Umbrella roof will likely need a City of Chicago Department of Buildings (DOB) permit — tents/canopies over 400 sq ft, or stages over two feet high or with roofing/wings, require a DOB permit supported by a Park District verification letter (template in the DCASE special events package). Submit this paperwork to DOB at least 45 days before the event.

Finalize security and medical: confirmed Park District rules require a security plan for 500+ attendees or any event with alcohol — our planned 550 exceeds that threshold. An EMS Region XI-approved medical provider must be on site for the full permit duration.

Finalize insurance: confirmed at least $1 million in general liability ($2 million if serving alcohol), Park District named as additional insured on a primary, non-contributory basis, covering all setup/event/teardown dates. Certificate and endorsement must be received and approved at least 48 hours before setup begins.'),
  ('vf_gate1', 'Gate 1 — Conditional venue approval', 'This is the point the venue becomes tentatively secured. Upon receiving the pending permit: review every deadline and condition, pay the first required installment or deposit, confirm the exact permitted footprint and hours, confirm the attendance classification, confirm alcohol/cannabis restrictions, request required Park District support letters, and update the master site plan and compliance calendar. Only after this gate should major festival commitments begin.'),
  ('vf_90', 'Countdown — 90 days out', 'Freeze the event footprint; confirm final attendance projection, stage count, alcohol decision, sponsor activation types, and major contractors; complete the community presentation; establish refund/cancellation exposure.'),
  ('vf_60', 'Countdown — 60 days out', 'Begin the DCASE alcohol process (if applicable), liquor-license process, generator permits, food/vendor licensing, fire-safety review, final structural engineering, and the transportation/traffic plan, so nothing is rushed against the 45-day deadlines below.'),
  ('vf_45', 'Countdown — 45 days out', 'Two confirmed 45-day deadlines: submit stage/tent DOB paperwork and Park District verification letters, and — if serving alcohol or using the public way — submit to the police district commander and Alderman Dowell''s office, confirm licensed security, and finalize the crowd-control and alcohol-perimeter/age-verification plans.'),
  ('vf_30', 'Countdown — 30 days out', 'Submit all outside agency permits to the Park District; freeze the site plan; submit final security, medical, stage, tent, generator, vendor, food, sanitation, and accessibility plans; confirm emergency contacts and setup/teardown schedules.'),
  ('vf_liquor', 'Countdown — Liquor license', 'Submit the special event liquor license application (Special Event Retailer''s License, Not-For-Profit track), if alcohol service is planned. City rules require filing at least 20 calendar days before the event, with the ward alderman notified at least 5 days before the license is issued.'),
  ('vf_14', 'Countdown — 14 days out', 'Pay the remaining Park District balance; confirm the insurance certificate and endorsement, contractor certificates, and accessible toilet count; issue final credentials; submit the final vendor roster; complete the final Park District walkthrough; confirm final permit issuance.'),
  ('vf_finalweek', 'Countdown — Final week', 'Command-team tabletop exercise; test radios; confirm weather-monitoring responsibility; issue vendor arrival appointments; mark the approved site; verify underground utilities before staking; inspect stage and tents; sound-system test only during approved hours; place toilets, waste stations, and barricades; complete fire, building, and Park District inspections; keep a copy of the permit onsite.'),
  ('vf_eventday', 'Countdown — Event day', 'SelassieFest 2027, event day.'),
  ('vf_start_now', 'Gate — Start now', 'Legal applicant selection
Site feasibility
Park meeting
Community outreach
Attendance planning
Preliminary budgeting
Preliminary site design
Permit preparation
Backup-site research'),
  ('vf_wait_pending', 'Gate — Wait for pending permit', 'Nonrefundable artist deposits
Nonrefundable equipment deposits
Guaranteed sponsor benefits tied to Washington Park
Final vendor-space sales
Major printing
Public announcement that Washington Park is confirmed'),
  ('vf_after_pending', 'Gate — OK after pending permit', 'Artist negotiations
Sponsor agreements
Vendor recruitment
Production bids
Stage engineering
Security-company negotiations
Medical-provider negotiations
Equipment rentals
Volunteer recruitment
Community outreach
Grant applications'),
  ('vf_pending_note', 'Gate — Pending permit note', 'Contracts should be contingent on receipt and continued validity of all government and Park District permits. Public promotion before the final permit remains at the organizer''s risk — the Park District doesn''t guarantee approval, and promotional expenses before permit issuance are the organizer''s responsibility.'),
  ('vf_wait_final', 'Gate — Wait for final permit', 'Ticket sales
Unconditional artist contracts
Unconditional production contracts
Large media purchases
Nonrefundable travel
Public claims that the event is officially approved'),
  ('vf_immediate_action', 'Immediate next action', 'Not artist booking or sponsor recruitment. It is a formal site walk and written feasibility meeting addressing the exact festival footprint, the 9:00 PM park closing time, the One Umbrella stage, and the cannabis-promotion restrictions.')
on conflict (section_key) do nothing;

-- ─────────────────────────────────────────────────────────────────────────
-- Title change to "Planning Committee" and the confirmed Pat Dowell
-- corrections applied directly in the proposal's own HTML this round
-- (/organization/selassiefest-2027-proposal.html)
-- ─────────────────────────────────────────────────────────────────────────
update proposal_2027_sections set content = 'SelassieFest Saturday, July 24, 2027 — Planning Committee', updated_at = now()
where section_key = 'cover_title';

update proposal_2027_sections set content = 'Prepared for: Chicago Park District · Dept. of Cultural Affairs & Special Events (DCASE) · Office of Alderman Pat Dowell, 3rd Ward', updated_at = now()
where section_key = 'cover_meta';

update proposal_2027_sections set content = 'Request a letter of support from Alderman Pat Dowell''s office and begin the required 3rd Ward community notification.', updated_at = now()
where section_key = 'tl_5';

update proposal_2027_sections set content = 'A letter of support and community notification assistance from Alderman Pat Dowell''s 3rd Ward office.', updated_at = now()
where section_key = 'ask_3';

-- ─────────────────────────────────────────────────────────────────────────
-- Same-round corrections applied to the committee-structure page's own
-- copy of this content (/organization/selassiefest-2027-committee-structure.html)
-- ─────────────────────────────────────────────────────────────────────────
update proposal_2027_sections set content = 'ward03@cityofchicago.org · 773-373-9273. Alderman Pat Dowell is confirmed correct (verified against chicago.gov''s official ward page and Wikipedia) — "Alderman Pat Powell," used earlier in this proposal''s drafting, was incorrect and has been corrected throughout.', updated_at = now()
where section_key = 'venuecontact_ward3';

update proposal_2027_sections set content = 'Step 2 — Approve a preliminary festival scope: expected attendance, admission model, festival hours, setup/teardown dates, stage count and design, vendor counts, sponsors, alcohol, generators, fencing, toilets, security/medical, children''s area, elder/accessible seating, and parking/rideshare/loading needs. Attendance matters because the permit level, deposit, fees and review requirements change with crowd size — verified Event Levels are 1-200 (Level 1), 201-500 (Level 2), 501-1,000 (Level 3), 1,001-3,000 (Level 4), 3,001-10,000 (Level 5), and 10,000+ (Level 6, which requires provisional Park District Board approval and additional community engagement). At an expected 550 attendees, SelassieFest falls into Event Level 3.', updated_at = now()
where section_key = 'seq_phase1';

update proposal_2027_sections set content = 'Step 15 — Contract the stage and production team. The One Umbrella roof will likely be treated as a roofed stage or platform requiring additional review — tents/canopies over 400 square feet, or stages/platforms over two feet high or with roofing or wings, require a City of Chicago Department of Buildings (DOB) permit, supported by a Park District verification letter (using the template in the DCASE special events package). Submit this paperwork to DOB at least 45 days before the event. Obtain engineered stage drawings, wind-rating documentation, ballast/staking plan, structural calculations, lighting plot, sound-system specifications, generator/grounding plan, emergency stage-evacuation procedure, and load-in/out schedule.

Step 16 — Finalize security and medical providers. Confirmed Park District requirements call for a security plan for events with 500 or more attendees or events involving alcohol — SelassieFest''s planned 550 attendance exceeds that threshold. An EMS Region XI-approved medical provider must be on site for the full permit duration. Security plans are subject to Park District approval. Complete the security staffing matrix, entrance screening plan, prohibited-items procedure, emergency evacuation plan, severe-weather plan, missing-child procedure, artist security, cash-handling security, medical staffing, ambulance access, incident-reporting system, and command-post structure.

Step 17 — Finalize insurance. Confirmed requirements: at least $1 million in general liability coverage ($2 million if serving alcohol), with the Park District named as an additional insured on a primary, non-contributory basis, covering all setup, event and teardown dates. Both a certificate of insurance and a policy endorsement are required, and must be received and approved at least 48 hours before event setup begins. Additional coverage may be needed for alcohol liquor liability, animals, inflatables, amusement devices, contractors, vehicles and workers'' compensation.', updated_at = now()
where section_key = 'seq_phase7';

update proposal_2027_sections set content = 'Begin the DCASE alcohol process (if applicable), the liquor-license process, generator permits if required, food and vendor licensing, fire-safety review, final structural engineering, and the transportation and traffic plan, so nothing is rushed against the 45-day deadlines below.', updated_at = now()
where section_key = 'seq_60';

update proposal_2027_sections set content = 'Two confirmed 45-day deadlines: submit stage/tent Department of Buildings paperwork and Park District verification letters, and — where alcohol or relevant public-way activity is involved — submit material to the appropriate police commander and Alderman Dowell''s 3rd Ward office, confirm licensed security, and finalize the crowd-control plan and alcohol perimeter/age verification.', updated_at = now()
where section_key = 'seq_45';

-- ─────────────────────────────────────────────────────────────────────────
-- Ras Tafari Inc.'s confirmed legal entity facts (IRS determination letter
-- + Illinois certified Articles of Incorporation), replacing the
-- hypothetical "select a legal applicant" framing in Phase 1 on both pages
-- ─────────────────────────────────────────────────────────────────────────
update proposal_2027_sections set content = 'Legal permit applicant confirmed: Ras Tafari Inc., an Illinois domestic not-for-profit corporation (incorporated June 8, 2026, in good standing, File #7559-872-6) and an IRS-recognized 501(c)(3) public charity under 509(a)(2) — EIN 42-3036705, exemption effective June 9, 2026, annual Form 990/990-EZ/990-N filing required. Registered agent and incorporator: Stephen Henry. Mailing address: 765 E 154th St, South Holland, IL 60473. Board of Directors: Stephen Henry, Paul Kelly, and Albert Harris. Still open: the dedicated festival bank account, and which of these three (or another named person) is assigned insurance, permit compliance, and Park District communication responsibility — that assignment should come from the Board, not be assumed. The permit is not transferable, so this is the correct entity to apply from the start.', updated_at = now()
where section_key = 'vf_phase1';

update proposal_2027_sections set content = 'Step 1 — Legal permit applicant confirmed: Ras Tafari Inc., an Illinois domestic not-for-profit corporation (incorporated June 8, 2026, in good standing, File #7559-872-6) and an IRS-recognized 501(c)(3) public charity under 509(a)(2) — EIN 42-3036705, exemption effective June 9, 2026, annual Form 990/990-EZ/990-N filing required. Registered agent and incorporator: Stephen Henry. Mailing address: 765 E 154th St, South Holland, IL 60473. Board of Directors: Stephen Henry, Paul Kelly, and Albert Harris. Still open: the dedicated festival bank account, and which of these three (or another named person) is assigned insurance, permit compliance, and Park District communication responsibility — that assignment should come from the Board, not be assumed. The application and permit are not transferable, so this is the correct entity to apply from the start.', updated_at = now()
where section_key = 'seq_phase1';

insert into proposal_2027_sections (section_key, label, content)
values
  ('legal_entity_summary', 'Legal Entity — Confirmed', 'Ras Tafari Inc. is an Illinois domestic not-for-profit corporation, incorporated June 8, 2026 and in good standing (File #7559-872-6), and an IRS-recognized 501(c)(3) public charity under 509(a)(2) — EIN 42-3036705, exemption effective June 9, 2026, with annual Form 990/990-EZ/990-N filing required. Registered agent and incorporator: Stephen Henry. Mailing address: 765 E 154th St, South Holland, IL 60473. This is the confirmed legal entity that will hold the Park District permit.'),
  ('legal_entity_board', 'Legal Entity — Board of Directors', 'Board of Directors (per the Articles of Incorporation):
Stephen Henry
Paul Kelly
Albert Harris'),
  ('legal_entity_open', 'Legal Entity — Still open', 'Still open, and a Board decision rather than an assumption: the dedicated festival bank account, and which of these three (or another named person) is formally assigned insurance, permit compliance, and Park District communication responsibility.')
on conflict (section_key) do nothing;

-- ─────────────────────────────────────────────────────────────────────────
-- Bank account and responsibility assignments confirmed (Chase Bank /
-- Field Marshall / Brother JahSyll), resolving what the legal_entity_open
-- field above had flagged as still needing a Board decision
-- ─────────────────────────────────────────────────────────────────────────
update proposal_2027_sections set content = 'Legal permit applicant confirmed: Ras Tafari Inc., an Illinois domestic not-for-profit corporation (incorporated June 8, 2026, in good standing, File #7559-872-6) and an IRS-recognized 501(c)(3) public charity under 509(a)(2) — EIN 42-3036705, exemption effective June 9, 2026, annual Form 990/990-EZ/990-N filing required. Registered agent and incorporator: Stephen Henry. Mailing address: 765 E 154th St, South Holland, IL 60473. Board of Directors: Stephen Henry, Paul Kelly, and Albert Harris. Festival bank account: Chase Bank. Insurance and permit-compliance responsibility: Field Marshall. Park District communication responsibility: Brother JahSyll. The permit is not transferable, so this is the correct entity to apply from the start.', updated_at = now()
where section_key = 'vf_phase1';

update proposal_2027_sections set content = 'Step 1 — Legal permit applicant confirmed: Ras Tafari Inc., an Illinois domestic not-for-profit corporation (incorporated June 8, 2026, in good standing, File #7559-872-6) and an IRS-recognized 501(c)(3) public charity under 509(a)(2) — EIN 42-3036705, exemption effective June 9, 2026, annual Form 990/990-EZ/990-N filing required. Registered agent and incorporator: Stephen Henry. Mailing address: 765 E 154th St, South Holland, IL 60473. Board of Directors: Stephen Henry, Paul Kelly, and Albert Harris. Festival bank account: Chase Bank. Insurance and permit-compliance responsibility: Field Marshall. Park District communication responsibility: Brother JahSyll. The application and permit are not transferable, so this is the correct entity to apply from the start.', updated_at = now()
where section_key = 'seq_phase1';

update proposal_2027_sections set label = 'Legal Entity — Assignments', content = 'Confirmed assignments: festival bank account is held at Chase Bank; insurance and permit-compliance responsibility is assigned to Field Marshall; Park District communication responsibility is assigned to Brother JahSyll.', updated_at = now()
where section_key = 'legal_entity_open';

-- ─────────────────────────────────────────────────────────────────────────
-- Restructured the legal-applicant facts into a bulleted list (bold label +
-- editable content per line, e.g. "Applicant: Ras Tafari Inc.") in all
-- three places it appears: the proposal's Phase 1 row (vf_app_*), the
-- committee-structure page's Phase 1 row (cs_app_*), and the standalone
-- "Legal entity — confirmed" card (legal_entity_applicant etc., reusing
-- legal_entity_board with a shorter single-line value now that the label
-- itself is a separate bold heading). vf_phase1 and seq_phase1 are
-- narrowed to hold only the Step 2 "preliminary festival scope" text now
-- that Step 1's content lives in its own bullet fields. legal_entity_summary
-- and legal_entity_open are left in place, unused.
-- ─────────────────────────────────────────────────────────────────────────
update proposal_2027_sections set label = 'Phase 1 — Scope', content = 'Approve a preliminary festival scope: expected attendance, admission model, hours, setup/teardown dates, stage design, vendor counts, sponsors, alcohol, generators, fencing, toilets, security/medical, children''s area, elder/accessible seating, and parking/loading needs. Confirmed Event Levels: 1-200 (Level 1), 201-500 (Level 2), 501-1,000 (Level 3), 1,001-3,000 (Level 4), 3,001-10,000 (Level 5), 10,000+ (Level 6, requiring provisional Park District Board approval). At 550 expected attendees, SelassieFest falls into Event Level 3.', updated_at = now()
where section_key = 'vf_phase1';

update proposal_2027_sections set label = 'Phase 1 — Scope', content = 'Approve a preliminary festival scope: expected attendance, admission model, festival hours, setup/teardown dates, stage count and design, vendor counts, sponsors, alcohol, generators, fencing, toilets, security/medical, children''s area, elder/accessible seating, and parking/rideshare/loading needs. Attendance matters because the permit level, deposit, fees and review requirements change with crowd size — verified Event Levels are 1-200 (Level 1), 201-500 (Level 2), 501-1,000 (Level 3), 1,001-3,000 (Level 4), 3,001-10,000 (Level 5), and 10,000+ (Level 6, which requires provisional Park District Board approval and additional community engagement). At an expected 550 attendees, SelassieFest falls into Event Level 3.', updated_at = now()
where section_key = 'seq_phase1';

update proposal_2027_sections set content = 'Stephen Henry, Paul Kelly, and Albert Harris', updated_at = now()
where section_key = 'legal_entity_board';

insert into proposal_2027_sections (section_key, label, content)
values
  ('vf_app_entity', 'Applicant — Legal entity', 'Ras Tafari Inc., an Illinois domestic not-for-profit corporation (incorporated June 8, 2026, in good standing, File #7559-872-6)'),
  ('vf_app_tax', 'Applicant — Tax status', 'IRS-recognized 501(c)(3) public charity under 509(a)(2)'),
  ('vf_app_ein', 'Applicant — EIN', '42-3036705 (exemption effective June 9, 2026; annual Form 990/990-EZ/990-N filing required)'),
  ('vf_app_agent', 'Applicant — Registered agent', 'Stephen Henry'),
  ('vf_app_address', 'Applicant — Mailing address', '765 E 154th St, South Holland, IL 60473'),
  ('vf_app_board', 'Applicant — Board of Directors', 'Stephen Henry, Paul Kelly, and Albert Harris'),
  ('vf_app_bank', 'Applicant — Bank account', 'Chase Bank'),
  ('vf_app_insurance', 'Applicant — Insurance and compliance', 'Field Marshall'),
  ('vf_app_parkcomm', 'Applicant — Park District communication', 'Brother JahSyll'),
  ('vf_app_note', 'Applicant — note', 'The permit is not transferable, so this is the correct entity to apply from the start.'),
  ('cs_app_entity', 'Applicant — Legal entity', 'Ras Tafari Inc., an Illinois domestic not-for-profit corporation (incorporated June 8, 2026, in good standing, File #7559-872-6)'),
  ('cs_app_tax', 'Applicant — Tax status', 'IRS-recognized 501(c)(3) public charity under 509(a)(2)'),
  ('cs_app_ein', 'Applicant — EIN', '42-3036705 (exemption effective June 9, 2026; annual Form 990/990-EZ/990-N filing required)'),
  ('cs_app_agent', 'Applicant — Registered agent', 'Stephen Henry'),
  ('cs_app_address', 'Applicant — Mailing address', '765 E 154th St, South Holland, IL 60473'),
  ('cs_app_board', 'Applicant — Board of Directors', 'Stephen Henry, Paul Kelly, and Albert Harris'),
  ('cs_app_bank', 'Applicant — Bank account', 'Chase Bank'),
  ('cs_app_insurance', 'Applicant — Insurance and compliance', 'Field Marshall'),
  ('cs_app_parkcomm', 'Applicant — Park District communication', 'Brother JahSyll'),
  ('cs_app_note', 'Applicant — note', 'The application and permit are not transferable, so this is the correct entity to apply from the start.'),
  ('legal_entity_applicant', 'Legal Entity — Applicant', 'Ras Tafari Inc., an Illinois domestic not-for-profit corporation (incorporated June 8, 2026, in good standing, File #7559-872-6)'),
  ('legal_entity_tax', 'Legal Entity — Tax status', 'IRS-recognized 501(c)(3) public charity under 509(a)(2)'),
  ('legal_entity_ein', 'Legal Entity — EIN', '42-3036705 (exemption effective June 9, 2026; annual Form 990/990-EZ/990-N filing required)'),
  ('legal_entity_agent', 'Legal Entity — Registered agent', 'Stephen Henry'),
  ('legal_entity_address', 'Legal Entity — Mailing address', '765 E 154th St, South Holland, IL 60473'),
  ('legal_entity_bank', 'Legal Entity — Bank account', 'Chase Bank'),
  ('legal_entity_insurance', 'Legal Entity — Insurance and compliance', 'Field Marshall'),
  ('legal_entity_parkcomm', 'Legal Entity — Park District communication', 'Brother JahSyll'),
  ('legal_entity_note', 'Legal Entity — note', 'This is the confirmed legal entity that will hold the Park District permit.')
on conflict (section_key) do nothing;

-- ─────────────────────────────────────────────────────────────────────────
-- Broke the proposal's Master Planning Sequence (Phases 2-7) and Countdown
-- Milestones out of single run-on paragraphs into bold-label bullet lists,
-- matching the Phase 1 row's format, and paired each phase/milestone card
-- with a date/phase pill alongside its committee owner-pill(s) (markup-only
-- change, see proposal.html). Also surfaced two already-confirmed real facts
-- that were previously only stated in Phase 1 (vf_phase2_parkcomm =
-- Brother JahSyll, vf_phase5_payment = Chase Bank; vf_phase7_owner =
-- Field Marshall) into the specific phases they're actually relevant to.
-- The old single-paragraph keys they replace (vf_phase2 .. vf_phase7,
-- vf_90, vf_60, vf_45, vf_30, vf_liquor, vf_14, vf_finalweek) are deleted
-- below. vf_now_dates, vf_now_deadline, vf_now_confirm, vf_eventday and
-- vf_gate1 are unchanged in content — only their surrounding markup moved
-- into the new card format.
-- ─────────────────────────────────────────────────────────────────────────
delete from proposal_2027_sections
where section_key in (
  'vf_phase2', 'vf_phase3', 'vf_phase4', 'vf_phase5', 'vf_phase6', 'vf_phase7',
  'vf_90', 'vf_60', 'vf_45', 'vf_30', 'vf_liquor', 'vf_14', 'vf_finalweek'
);

insert into proposal_2027_sections (section_key, label, content)
values
  ('vf_phase2_contact', 'Phase 2 — Site walk contact', 'Washington Park supervisor Janie M. Collins (773-256-1248, 5531 S. King Drive)'),
  ('vf_phase2_bring', 'Phase 2 — Bring to the walk', 'An aerial map, proposed stage dimensions, attendance estimate, entrance locations, hours, vendor count, setup/teardown needs, utility questions, and photos of the proposed festival area'),
  ('vf_phase2_questions', 'Phase 2 — Preliminary answers needed', 'Venue availability for July 24, 2027; the official site designation; crowd/lawn capacity; roofed-stage feasibility; staking and equipment truck access; noon-to-midnight hours; amplified music and speaker direction; alcohol and cannabis restrictions; restroom/dumpster placement; accessible and emergency-vehicle routes; conflicts with other park programming; setup/teardown dates; rain/turf restoration; and a backup area within the park'),
  ('vf_phase2_decision', 'Phase 2 — Go/no-go decision', 'Proceed only if the venue supports the desired hours, capacity, stage and roof, amplified programming, vendors, security/emergency access, and adequate setup/teardown'),
  ('vf_phase2_parkcomm', 'Phase 2 — Park District communication owner', 'Brother JahSyll'),

  ('vf_phase3_ward', 'Phase 3 — 3rd Ward briefing', 'Brief the 3rd Ward office (Alderman Pat Dowell, ward03@cityofchicago.org, 773-373-9273) on the cultural mission, proposed date/hours, attendance estimate, community benefits, safety concept, notification plan, cleanup commitment, and preliminary site plan. The alderperson''s office doesn''t replace Park District permitting authority, but early support matters'),
  ('vf_phase3_council', 'Phase 3 — Community advisory council', 'Meet the Washington Park Advisory Council (President Cecilia Butler, 773-667-4160; meets the 3rd Wednesday of the month at 7:00 PM) for community input, knowledge of the proposed festival area, and recommendations on sound, traffic, and cleanup'),

  ('vf_phase4_siteplan', 'Phase 4 — Site plan elements', 'Festival boundary, stage/roof footprint, speaker locations, FOH position, exits, entrances, security screening, fencing, vendor and sponsor booths, children''s area, elder/accessible seating, first-aid, ambulance position, command post, toilets, generators, dumpsters, water stations, artist compound, staff check-in, and any requested street or sidewalk use'),
  ('vf_phase4_choices', 'Phase 4 — Site/date choices', 'First choice — July 24, 2027 at the exact festival footprint. Second choice — an alternate area within Washington Park. Third choice — an alternate date or Park District location. Availability generally can''t be confirmed before review, so alternatives are recommended'),
  ('vf_phase4_package', 'Phase 4 — Application package contents', 'Applicant info, event narrative, attendance estimate, site plan, schedule, vendor plan, preliminary security/medical plans, alcohol decision, sponsorship list, stage/tent/generator specs, and backup dates/sites'),
  ('vf_phase4_portal', 'Phase 4 — 2027 portal status', 'As of this writing, the Park District site shows 2025 and 2026 links but not yet 2027 — prepare the package ready to submit the moment the 2027 portal opens'),

  ('vf_phase5_fee', 'Phase 5 — Pay the application fee first', 'The current procedure requires the non-refundable, non-transferable fee before submission because the receipt number is required (confirm the current amount when the 2027 cycle opens)'),
  ('vf_phase5_payment', 'Phase 5 — Payment source', 'Chase Bank festival account'),
  ('vf_phase5_submit', 'Phase 5 — Submit the complete package', 'The completed application and site plan — not a placeholder, which can lose its processing position or be delayed'),
  ('vf_phase5_monitor', 'Phase 5 — Monitor daily', 'Review takes a minimum of 14 days and can result in conditional approval, a request for more information, an alternate site/date offer, or denial with explanation'),

  ('vf_phase6_trigger', 'Phase 6 — When filing is required', 'If the event includes merchandise sales, alcohol, food preparation triggering city review, tents over 400 sq ft, a stage over two feet, or street/public-way use'),
  ('vf_phase6_notice', 'Phase 6 — Minimum notice', 'DCASE will not accept applications less than 21 days before the event'),
  ('vf_phase6_fees', 'Phase 6 — Fee schedule', '$100 (180-60 days out), $200 (59-45 days), $500 (44-37 days), $1,000 (36-29 days), $2,000 (28-21 days)'),
  ('vf_phase6_deadline', 'Phase 6 — Filing deadline for this date', 'For July 24, 2027, the 180-day point is approximately January 25, 2027 — filing early is a real cost saving, not just a best practice'),

  ('vf_phase7_stage', 'Phase 7 — Stage/roof permit', 'The One Umbrella roof will likely need a City of Chicago Department of Buildings (DOB) permit — tents/canopies over 400 sq ft, or stages over two feet high or with roofing/wings, require a DOB permit supported by a Park District verification letter (template in the DCASE special events package). Submit this paperwork to DOB at least 45 days before the event'),
  ('vf_phase7_security', 'Phase 7 — Security and medical', 'Confirmed Park District rules require a security plan for 500+ attendees or any event with alcohol — our planned 550 exceeds that threshold. An EMS Region XI-approved medical provider must be on site for the full permit duration'),
  ('vf_phase7_insurance', 'Phase 7 — Insurance', 'Confirmed at least $1 million in general liability ($2 million if serving alcohol), Park District named as additional insured on a primary, non-contributory basis, covering all setup/event/teardown dates. Certificate and endorsement must be received and approved at least 48 hours before setup begins'),
  ('vf_phase7_owner', 'Phase 7 — Insurance and permit-compliance owner', 'Field Marshall'),

  ('vf_90_freeze', 'Countdown 90 — Freeze', 'The event footprint'),
  ('vf_90_confirm', 'Countdown 90 — Confirm', 'Final attendance projection, stage count, alcohol decision, sponsor activation types, and major contractors'),
  ('vf_90_presentation', 'Countdown 90 — Complete', 'The community presentation'),
  ('vf_90_exposure', 'Countdown 90 — Establish', 'Refund/cancellation exposure'),

  ('vf_60_begin', 'Countdown 60 — Begin these processes', 'DCASE alcohol process (if applicable), liquor-license process, generator permits, food/vendor licensing, fire-safety review, final structural engineering, and the transportation/traffic plan'),
  ('vf_60_why', 'Countdown 60 — Why now', 'So nothing is rushed against the 45-day deadlines below'),

  ('vf_45_dob', 'Countdown 45 — DOB deadline', 'Submit stage/tent DOB paperwork and Park District verification letters'),
  ('vf_45_safety', 'Countdown 45 — Public safety deadline', 'Submit to the police district commander and Alderman Dowell''s office, confirm licensed security, and finalize the crowd-control and alcohol-perimeter/age-verification plans'),

  ('vf_30_submitagency', 'Countdown 30 — Submit', 'All outside agency permits to the Park District'),
  ('vf_30_freeze', 'Countdown 30 — Freeze', 'The site plan'),
  ('vf_30_finalplans', 'Countdown 30 — Submit final plans', 'Security, medical, stage, tent, generator, vendor, food, sanitation, and accessibility plans'),
  ('vf_30_confirm', 'Countdown 30 — Confirm', 'Emergency contacts and setup/teardown schedules'),

  ('vf_liquor_app', 'Countdown — Liquor license application', 'Special Event Retailer''s License, Not-For-Profit track — if alcohol service is planned'),
  ('vf_liquor_deadline', 'Countdown — Liquor license filing deadline', 'At least 20 calendar days before the event'),
  ('vf_liquor_notice', 'Countdown — Liquor license alderman notice', 'Ward alderman notified at least 5 days before the license is issued'),

  ('vf_14_pay', 'Countdown 14 — Pay', 'The remaining Park District balance'),
  ('vf_14_confirminsurance', 'Countdown 14 — Confirm insurance', 'The insurance certificate and endorsement, contractor certificates, and accessible toilet count'),
  ('vf_14_credentials', 'Countdown 14 — Issue credentials', 'Final credentials'),
  ('vf_14_vendor', 'Countdown 14 — Submit vendor roster', 'The final vendor roster'),
  ('vf_14_walkthrough', 'Countdown 14 — Complete walkthrough', 'The final Park District walkthrough'),
  ('vf_14_permit', 'Countdown 14 — Confirm permit issuance', 'Final permit issuance'),

  ('vf_finalweek_1', 'Final week — Item 1', 'Command-team tabletop exercise'),
  ('vf_finalweek_2', 'Final week — Item 2', 'Test radios'),
  ('vf_finalweek_3', 'Final week — Item 3', 'Confirm weather-monitoring responsibility'),
  ('vf_finalweek_4', 'Final week — Item 4', 'Issue vendor arrival appointments'),
  ('vf_finalweek_5', 'Final week — Item 5', 'Mark the approved site'),
  ('vf_finalweek_6', 'Final week — Item 6', 'Verify underground utilities before staking'),
  ('vf_finalweek_7', 'Final week — Item 7', 'Inspect stage and tents'),
  ('vf_finalweek_8', 'Final week — Item 8', 'Sound-system test only during approved hours'),
  ('vf_finalweek_9', 'Final week — Item 9', 'Place toilets, waste stations, and barricades'),
  ('vf_finalweek_10', 'Final week — Item 10', 'Complete fire, building, and Park District inspections'),
  ('vf_finalweek_11', 'Final week — Item 11', 'Keep a copy of the permit onsite')
on conflict (section_key) do nothing;

-- ─────────────────────────────────────────────────────────────────────────
-- Sourced from DCASE's official "Special Event Permit Tutorial" PDF
-- (chicago.gov/.../dca/permit_app/sepermittutorial.pdf), replacing generic/
-- hypothetical language in Phase 4, Phase 6, Phase 7 and the Liquor License
-- countdown card with confirmed specifics: named Service Providers
-- (incl. Streets & Sanitation contact and the Police/Fire prohibition),
-- the real required-document list and application mechanics, a corrected
-- explanation of the DCASE fee-tier timing (no savings from filing right
-- at 180 days vs. any time past 60 days), refined liquor-license facts
-- (COI content, Police Commander/property letter, City app not required
-- for a not-for-profit), and a new Food Vendor Licensing card that also
-- fills the previously-identified gap of no phase/countdown card carrying
-- the "Vendors, Food, Beverage & Marketplace" committee pill.
-- ─────────────────────────────────────────────────────────────────────────
update proposal_2027_sections set label = 'Phase 6 — Earliest submission date', content = 'Confirmed: DCASE accepts applications starting 180 days before the event and will not accept them less than 21 days before. For July 24, 2027, the 180-day mark is January 25, 2027 — the earliest possible submission day (the tutorial specifies no particular time of day)', updated_at = now()
where section_key = 'vf_phase6_notice';

update proposal_2027_sections set label = 'Phase 6 — When filing is required', content = 'Confirmed per DCASE''s Special Event Permit Tutorial: streets closed or private property open to the public, liquor sold, food prepared outdoors, merchandise sold, tent(s) over 20''x20''/400 sq ft, and/or stage(s) over 24" tall', updated_at = now()
where section_key = 'vf_phase6_trigger';

update proposal_2027_sections set label = 'Phase 6 — Fee schedule', content = '$100 (60+ days out), $200 (59-45 days), $500 (44-37 days), $1,000 (36-29 days), $2,000 (28-21 days). Fees are based on when the application is COMPLETE and ready for DCASE review, not just submitted', updated_at = now()
where section_key = 'vf_phase6_fees';

update proposal_2027_sections set label = 'Phase 6 — Filing deadline for this date', content = 'Correction to an earlier assumption: the $100 minimum fee applies to any complete application filed more than 60 days before the event — there''s no added cost saving to filing at the 180-day mark specifically versus any time before the 60-day cutoff. The real benefit of filing as early as possible is avoiding the escalating fee tiers and leaving time to resolve follow-up questions', updated_at = now()
where section_key = 'vf_phase6_deadline';

update proposal_2027_sections set content = 'At least 20 calendar days before the event, confirmed per DCASE''s tutorial', updated_at = now()
where section_key = 'vf_liquor_deadline';

insert into proposal_2027_sections (section_key, label, content)
values
  ('vf_phase4_serviceproviders', 'Phase 4 — Named service providers', 'DCASE''s application has a dedicated "Service Providers" step requiring an actual named company (not a description) for each of: Ambulance/EMS Provider, Security Company, Type III Barricade/Traffic Management Company (only if closing a street), Portable Toilet Vendor, Propane Company, Producing Agent, and Waste Management Company. Chicago Police and Chicago Fire Department cannot be listed as the Security Company or Ambulance/EMS Provider — a licensed private security firm and private EMS provider must be named'),
  ('vf_streets_contact', 'Phase 4 — Streets and Sanitation contact', '(312) 744-1912 — contact at least 1 week before the event to arrange "No Parking" signage around the site, and ensure the named Waste Management Company (trash hauler/dumpster vendor) is entered on the Service Providers step; a generic waste-management description without a named vendor will be rejected'),
  ('vf_phase6_docs', 'Phase 6 — Required documents at submittal', 'Confirmed required for every event: Site Map, Security/Safety Plan, Certificate of Insurance, Emergency Action Plan, and Emergency Medical Services Plan, plus Marketing Materials. A Street Closure Template is required only if requesting a street closure — not expected to apply if the festival footprint stays entirely within the park'),
  ('vf_phase6_mechanics', 'Phase 6 — Application mechanics', 'Online only (no paper applications), submitted via Google Chrome; uploaded documents must be PDF or JPEG. Reference the application number in all DCASE correspondence. General Special Event Permit questions go to SEPermits@cityofchicago.org'),
  ('vf_phase7_policefire', 'Phase 7 — Cannot list Police or Fire as providers', 'Confirmed per DCASE''s Special Event Permit Tutorial: Chicago Police Department and Chicago Fire Department cannot be listed as the application''s Security Company or Ambulance/EMS Provider — a licensed private security firm and private EMS provider must be named instead'),
  ('vf_liquor_coi', 'Countdown — Liquor license COI', 'Confirmed required: must name the event, date(s), and location, and include liquor liability coverage'),
  ('vf_liquor_letter', 'Countdown — Liquor license police and property letter', 'Confirmed required: a letter from the police district commander and from the Park District as the property owner'),
  ('vf_liquor_stateapp', 'Countdown — City vs State liquor applications', 'Confirmed: because Ras Tafari Inc. is a registered not-for-profit, the separate City Liquor Application is not required (for-profit organizers only). A State of Illinois Liquor Application is still required regardless of nonprofit status, processed through the City of Chicago'),
  ('vf_food_deadline', 'Countdown — Food vendor filing deadline', 'Confirmed: each Single Event Food Booth or Food Truck application must be submitted at least 20 days before the event'),
  ('vf_food_docs', 'Countdown — Food vendor required documents', 'A Chicago Business Account number; a restaurant health inspection dated within the last 6 months (date of inspection if based in Chicago, a copy of the inspection if based outside Chicago); a food booth layout; a shared-kitchen affidavit if applicable; and Chicago Summer Sanitation Certification')
on conflict (section_key) do nothing;

-- ─────────────────────────────────────────────────────────────────────────
-- Confirmed the DCASE earliest-submission date (Monday, January 25, 2027)
-- with day-of-week added for calendaring. Expanded the "Start now" gate
-- list from a vague "Permit preparation" line into the specific DCASE
-- documents that can be drafted immediately, and added non-binding vendor
-- permit-readiness outreach. Added a 2027 food-vendor goal (2 -> 15) and,
-- on the Food Vendor Licensing countdown card, task-assignment bullets for
-- recruiting and tracking compliance for both food and non-food vendors —
-- tying the food-vendor task directly back to the 2026 Health Department
-- review's real "incomplete" note (missing inspection documentation).
-- ─────────────────────────────────────────────────────────────────────────
update proposal_2027_sections set content = 'Confirmed: DCASE accepts applications starting 180 days before the event and will not accept them less than 21 days before. For July 24, 2027, the 180-day mark is Monday, January 25, 2027 — the first day the application can be submitted (the tutorial specifies no particular time of day)', updated_at = now()
where section_key = 'vf_phase6_notice';

update proposal_2027_sections set content = 'Legal applicant selection
Site feasibility
Park meeting
Community outreach
Attendance planning
Preliminary budgeting
Preliminary site design
DCASE document drafting — Site Map, Security/Safety Plan, Emergency Action Plan, and Emergency Medical Services Plan can all be drafted now, well ahead of the January 25, 2027 earliest submission date (Certificate of Insurance and Marketing Materials are finalized closer to submission)
Vendor permit-readiness outreach — begin informal, non-binding solicitation of food and non-food vendors now so each has time to line up licenses/inspections before formal space is confirmed (final vendor-space sales still wait for conditional approval, below)
Backup-site research', updated_at = now()
where section_key = 'vf_start_now';

insert into proposal_2027_sections (section_key, label, content)
values
  ('goal_bullet_6', '2027 Goal — Food vendor count', 'Increase food vendors from 2 to 15'),
  ('vf_food_target', 'Countdown — 2027 food vendor target and owner', 'Target: 15 food vendors for 2027 (up from 2 in 2026). Assign a team member from the Vendors, Food, Beverage & Marketplace committee to solicit all 15 and confirm each has completed their Chicago Business Account, health inspection, and Chicago Summer Sanitation Certification well ahead of the 20-day filing deadline — our 2026 permit''s Health Department review was initially marked incomplete for exactly this kind of missing documentation'),
  ('vf_nonfood_vendor', 'Countdown — Non-food vendor recruitment and compliance', 'Assign a team member to solicit merchandise, craft, and wellness/cannabis vendors and confirm each holds whatever licenses, insurance certificates, or BACP registration the application requires before its applicable deadline')
on conflict (section_key) do nothing;

-- ─────────────────────────────────────────────────────────────────────────
-- Plates for Purpose — restaurant outreach (QR-code ask pages)
-- ─────────────────────────────────────────────────────────────────────────
-- Each restaurant in SelassieFest_CaribbeanRestarant_CRM.xlsx gets a unique
-- slug, a printed QR card (see /plates-for-purpose/cards/), and a
-- personalized ask page at /plates-for-purpose/ask/?r=<slug> that pulls its
-- own tailored ask from this table and links out to the completed Jerky
-- Jerk example (/plates-for-purpose/jerky-jerk/) as social proof. The base
-- table carries the full CRM record — owner name, internal notes, contact
-- status, partnership rating — and is intentionally NOT reachable by the
-- anon key; staff manage it via the Table Editor, same as any other CRM
-- data. plates_for_purpose_restaurants_public is the safe subset (name,
-- address, the ask itself) the ask/cards pages actually read.
create table if not exists plates_for_purpose_restaurants (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  business_name text not null,
  address text,
  phone text,
  email text,
  website text,
  owner_name text,
  instagram text,
  facebook text,
  donation_ask text,
  target_ask_value text,
  suggested_donation text,
  contact_status text not null default 'Not Contacted',
  partnership_potential text,
  notes text,
  created_at timestamptz not null default now()
);

alter table plates_for_purpose_restaurants enable row level security;
-- No policies granted to anon/authenticated -- this table has RLS enabled
-- with zero policies, so it is unreachable from the public anon key in
-- either direction. Only the public view below, and the Supabase dashboard
-- (which uses the service role, bypassing RLS), can read it.

create or replace view plates_for_purpose_restaurants_public as
select slug, business_name, address, donation_ask, target_ask_value, suggested_donation
from plates_for_purpose_restaurants;

grant select on plates_for_purpose_restaurants_public to anon;

create table if not exists plates_for_purpose_responses (
  id uuid primary key default gen_random_uuid(),
  restaurant_slug text not null,
  business_name text not null,
  decision text not null check (decision in ('yes', 'no', 'maybe')),
  offer_details text,
  respondent_name text,
  respondent_title text,
  contact_info text,
  message text,
  created_at timestamptz not null default now()
);

alter table plates_for_purpose_responses enable row level security;

-- Same write-only pattern as vendor_applications/sponsor_inquiries above:
-- anon can insert a decision but never read one back.
create policy "Allow anon insert" on plates_for_purpose_responses
  for insert to anon
  with check (true);

grant insert on plates_for_purpose_responses to anon;

-- Reuses the existing notify_submission_webhook() function (see the
-- notify-submission section's long-form comment above sponsor_inquiries for
-- why it isn't reproduced here) so a decision on any restaurant's ask page
-- emails Stephen immediately. Requires a matching
-- plates_for_purpose_responses entry in notify-submission's TABLE_CONFIG
-- (supabase/functions/notify-submission/index.ts).
create trigger plates_for_purpose_responses_after_insert
  after insert on plates_for_purpose_responses
  for each row execute function notify_submission_webhook();

-- Seed data imported from SelassieFest_CaribbeanRestarant_CRM.xlsx (32
-- rows, one per physical location, matching how outreach actually happens —
-- staff walk into each location individually). The two Jerky Jerk rows are
-- updated from the CRM's stale "Not Contacted" snapshot to reflect the real,
-- confirmed pilot outcome (three dinner-for-two gift certificates,
-- redeemable across three separate visits) documented on their completed
-- example page. on conflict (slug) do nothing keeps this re-runnable without
-- clobbering any status staff have since updated by hand.
insert into plates_for_purpose_restaurants (slug, business_name, address, phone, email, website, owner_name, instagram, facebook, donation_ask, target_ask_value, suggested_donation, contact_status, partnership_potential, notes)
values
  ('14-parish-restaurant-and-rhum-bar', '14 Parish Restaurant & Rhum Bar', '1644 E 53rd St, Chicago, IL 60615', '(312) 291-8379', 'info@14parish.com', 'https://www.14parish.com', null, null, null, 'Donation of 2 Dinner Certificates', '$100', 'Dinner for Two Certificates', 'Not Contacted', 'High', 'Upscale Caribbean restaurant; strong auction appeal'),
  ('caribbean-american-baking-co', 'Caribbean American Baking Co', '1539 W Howard St, Chicago, IL 60626', '(773) 761-0700', 'caribak@aol.com', null, 'Michael Humes', null, null, 'Bakery Gift Basket', '$50', 'Gift Basket or Bakery Certificate', 'Not Contacted', 'High', 'Community-focused bakery; likely approachable'),
  ('fh-jerkgod', 'FH JerkGOD', '111 E 51st St, Chicago, IL 60615', '(213) 537-5463', 'contact@fhjerk.com', null, null, null, null, 'Dinner for Two', '$50', 'Dinner for Two Certificate', 'Not Contacted', 'Medium', 'Modern Jamaican concept'),
  ('garifuna-flava', 'Garifuna Flava', '2518 W 63rd St, Chicago, IL 60629', '(773) 776-7440', 'info@garifunaflava.com', null, 'Rhodel & Yolanda Castillo', null, null, 'Family Meal Voucher', '$75', 'Family Meal Voucher', 'Not Contacted', 'High', 'Established cultural restaurant with community presence'),
  ('irie-jerk', 'Irie Jerk', '3404 N Clark St, Chicago, IL 60657', '(872) 802-4999', 'iriejerkbarandgrill@gmail.com', null, null, null, null, 'Jerk Chicken Dinner for Two', '$50', 'Dinner for Two', 'Not Contacted', 'Medium', 'Good fit for auction basket or dining package'),
  ('irie-jerk-hut-1', 'Irie Jerk Hut #1', '311 W 79th St, Chicago, IL 60620', '(773) 891-2460', 'info@iriejerkhut123.com', 'https://iriejerkhut123.com', null, '@iriejerkhut', 'iriejerkhut123', 'Jerk Catering Package or Dinner for Two', '$75', 'Catering Sample Package or Dining Certificate', 'Not Contacted', 'High', '4 Chicago-area locations; strong community brand; multi-location reach ideal for auction or catering tie-in'),
  ('irie-jerk-hut-2', 'Irie Jerk Hut #2', '2304 State St, Calumet City, IL 60409', '(708) 801-9518', 'info@iriejerkhut123.com', 'https://iriejerkhut123.com', null, '@iriejerkhut', 'iriejerkhut123', 'Jerk Dinner for Two', '$50', 'Dinner for Two Certificate', 'Not Contacted', 'High', 'Calumet City location; south suburbs reach; same ownership as #1 — consider single outreach to owner covering all locations'),
  ('irie-jerk-hut-3', 'Irie Jerk Hut #3', '3633 Sauk Trail, Richton Park, IL 60471', '(708) 248-5056', 'info@iriejerkhut123.com', 'https://iriejerkhut123.com', null, '@iriejerkhut', 'iriejerkhut123', 'Jerk Dinner for Two', '$50', 'Dinner for Two Certificate', 'Not Contacted', 'High', 'Richton Park location; south suburbs reach; same ownership — coordinate outreach with Huts #1 & #2'),
  ('irie-jerk-hut-4', 'Irie Jerk Hut #4', '18304 S Cicero Ave, Country Club Hills, IL 60478', '(708) 799-0761', 'info@iriejerkhut123.com', 'https://iriejerkhut123.com', null, '@iriejerkhut', 'iriejerkhut123', 'Jerk Dinner for Two', '$50', 'Dinner for Two Certificate', 'Not Contacted', 'High', 'Country Club Hills location; 4th and newest Irie Jerk Hut — same ownership, coordinate group ask for maximum donation value'),
  ('ja-grill-hyde-park', 'Ja'' Grill Hyde Park', '1510 E Harper Ct, Chicago, IL 60615', '(773) 752-5375', 'info@jagrill.com', 'https://jagrill.com', null, '@jagrillhydepark', null, 'Dinner for Two or Gift Card', '$100', 'Dinner for Two Certificate', 'Not Contacted', 'High', 'Upscale Jamaican spot in Hyde Park near U of C; catering email available; strong brand alignment with SelassieFest'),
  ('jamaica-jerk-king', 'Jamaica Jerk King', '206 E 35th St, Chicago, IL 60616', '(312) 754-0480', null, null, null, null, null, 'Dinner for Two Certificate', '$50', 'Dinner for Two Certificate', 'Not Contacted', 'Medium', 'Bronzeville location; longtime South Side staple; solid auction appeal; walk-in approach may work well'),
  ('jamgrill', 'JamGrill', '5241 W Chicago Ave, Chicago, IL 60644', '(872) 265-2565', null, null, null, null, null, 'Dinner for Two Certificate', '$50', 'Dinner for Two Certificate', 'Not Contacted', 'Medium', 'West Side Austin neighborhood; family-run spot known for owner/son hospitality; approachable for in-person ask'),
  ('jerk-48', 'Jerk 48', '548 E 67th St, Chicago, IL 60637', '(773) 420-3416', 'Jerk48inc@gmail.com', 'https://jerk48.com', null, null, null, 'Dinner for Two Certificate', '$75', 'Dinner Certificate (2 locations)', 'Not Contacted', 'High', 'Two active Chicago locations (67th St & 95th St); email on file; strong auction potential; consider asking for combined certificate covering both'),
  ('jerk-choice', 'Jerk Choice', '1934 E 95th St, Chicago, IL 60617', '(773) 437-5358', null, null, null, null, null, 'Dinner for Two Certificate', '$50', 'Dinner for Two Certificate', 'Not Contacted', 'Medium', 'South Chicago neighborhood; family-owned multi-location operation; described as community-focused'),
  ('jerk-villa-bar-and-grill', 'Jerk Villa Bar & Grill', '2216 S Michigan Ave, Chicago, IL 60616', '(312) 225-0932', 'jerkvilla@gmail.com', 'https://jerkvillabarandgrill.com', null, null, null, 'Dinner for Two or Gift Card', '$100', 'Dinner for Two Certificate', 'Not Contacted', 'High', 'Founding family Jamaican spot since 2002; 2 Chicago locations (Michigan Ave & 79th St); email on file; strong brand for auction; high-value ask justified'),
  ('jerk-yard', 'Jerk Yard', '1310 E 53rd St, Chicago, IL 60615', null, 'jerkyardchicago@gmail.com', 'https://jerkyardchicago.com', null, '@jerkyardchicago', null, 'Dinner for Two or Gift Certificate', '$75', 'Dining Certificate', 'Not Contacted', 'High', 'Hyde Park flagship; 3 locations total (Hyde Park, South Loop, Evanston); email on file; 9K+ IG followers; strong cultural brand alignment with SelassieFest'),
  ('jerk-jamaican-barbecue', 'Jerk. Jamaican Barbecue', '811 W Chicago Ave, Chicago, IL 60642', '(312) 763-2870', null, 'https://jerkbbq.com', 'Dion Solano & Brett Gough', null, null, 'Dinner for Two or Catering Credit', '$100', 'Dining Certificate', 'Not Contacted', 'High', 'West Town; co-founders Dion Solano & Brett Gough identified; food truck + restaurant + catering; featured on Chicago''s Best & Food Network; high-visibility partner'),
  ('jerky-jerk', 'Jerky Jerk', '2253 W Taylor St, Chicago, IL 60612', '(312) 600-5375', null, 'https://jerkyjerk.net', null, '@jerkyjerkchicago', 'JerkChicago', 'Dinner for Two or Gift Certificate', '$75', 'Three dinner-for-two gift certificates, redeemable across three separate visits (confirmed)', 'Donation Received', 'High', 'Tri-Taylor flagship; Food Network "Sandwich Kings" feature; 13K+ IG followers; from-scratch Caribbean; multi-location chain — coordinate outreach with Rolling Meadows row. PILOT PARTNER: completed Plates for Purpose case study -- see /plates-for-purpose/jerky-jerk/.'),
  ('jerky-jerk-rolling-meadows', 'Jerky Jerk (Rolling Meadows)', '3991 W Algonquin Rd, Rolling Meadows, IL 60008', '(847) 686-3174', null, 'https://jerkyjerk.net', null, '@jerkyjerkchicago', 'JerkChicago', 'Dinner for Two Certificate', '$50', 'Covered by the Taylor St flagship''s combined donation (confirmed)', 'Donation Received', 'High', 'Suburbs location; same ownership as Taylor St flagship — single outreach to owner can cover both; note 7300 N Western Ave (Rogers Park) listed as 3rd active location. Same ownership/outcome as the Jerky Jerk Taylor St pilot -- see /plates-for-purpose/jerky-jerk/.'),
  ('little-jamaica-jerk-cuisine-llc', 'Little Jamaica Jerk Cuisine, LLC', '6319 S King Dr, Chicago, IL 60637', '(773) 420-3278', null, null, null, null, null, 'Dinner for Two Certificate', '$50', 'Dinner for Two Certificate', 'Not Contacted', 'Medium', 'Woodlawn neighborhood; LLC-registered; near U of C; community-rooted with authentic Jamaican focus; good cultural alignment'),
  ('mr-bs-caribbean-grill', 'Mr. B''s Caribbean Grill', '4801 N Milwaukee Ave, Chicago, IL 60630', '(708) 967-2387', null, 'https://mrbscaribbean.com', 'Canute Barrett', '@mrbscaribbeangrill', null, 'Dinner for Two or Catering Package', '$75', 'Dining Certificate', 'Not Contacted', 'High', 'Jefferson Park; owner Canute Barrett (Jamaica native) identified via Block Club Chicago; new 2025 opening; sit-down dining with catering; strong story for SelassieFest'),
  ('one-stop-jamaica-jerk', 'One Stop Jamaica Jerk', '1849 E 79th St, Chicago, IL 60649', '(773) 264-2100', null, null, null, null, null, 'Dinner for Two Certificate', '$50', 'Dinner for Two Certificate', 'Not Contacted', 'Medium', 'South Shore neighborhood; LLC-registered; catering menu available online; solid community presence on 79th St corridor'),
  ('shattaz-jerk-bar-and-grill', 'SHATTAZ Jerk Bar & Grill', '3109 W Irving Park Rd, Chicago, IL 60618', '(773) 961-7136', 'Info@shattazjerkbargrill.com', 'https://shattazjerkbargrill.com', null, '@shattazjerkbarandgrill', 'ShattazJerkBarAndGrill', 'Dinner for Two or Gift Card', '$100', 'Dining Certificate', 'Not Contacted', 'High', 'Irving Park/North Side; newest upscale Jamaican concept in Chicago; VIP room + karaoke; email & full socials on file; strong crossover appeal for SelassieFest crowd'),
  ('the-perfect-jerk', 'The Perfect Jerk', '6954-56 W North Ave, Chicago, IL 60707', '(773) 417-7560', 'theperfectjerk@gmail.com', 'https://theperfectjerkchicken.com', 'William Dodds', '@theperfectjerk', null, 'Dinner for Two or Catering Credit', '$75', 'Dining Certificate', 'Not Contacted', 'High', 'Elmwood Park/Austin neighborhood; founder William Dodds identified; email on file; opened 2023; active catering program; warm community-first approach makes outreach easy'),
  ('tropic-island-jerk-chicken', 'Tropic Island Jerk Chicken', '553 E 79th St, Chicago, IL 60619', '(773) 224-7766', null, 'https://tropicislandjerkchicken.com', null, null, null, 'Dinner for Two Certificate', '$50', 'Dinner for Two Certificate', 'Not Contacted', 'High', 'Chatham flagship; long-standing South Side institution; 2 locations; Nextdoor Neighborhood Favorite; single owner outreach can cover both'),
  ('tropic-island-jerk-chicken-calumet-city', 'Tropic Island Jerk Chicken (Calumet City)', '570 Torrence Ave, Calumet City, IL 60409', '(708) 730-0033', null, 'https://tropicislandjerkchicken.com', null, null, null, 'Dinner for Two Certificate', '$50', 'Dinner for Two Certificate', 'Not Contacted', 'High', 'Second location of Tropic Island Jerk Chicken; listed as "Tropical Jerk" in source — same ownership as 79th St; coordinate outreach together'),
  ('uncle-joes-jerk-chicken', 'Uncle Joe''s Jerk Chicken', '1461 E Hyde Park Blvd, Chicago, IL 60615', '(773) 241-5550', null, 'https://unclejoesjerk.com', null, null, null, 'Dinner for Two Certificate', '$75', 'Dining Certificate', 'Not Contacted', 'High', 'Hyde Park institution; featured by Time Out Chicago & The Infatuation; #1 Yelp jerk ranking; long community tenure; strong auction appeal — in-person ask recommended'),
  ('west-indies-bakery', 'West Indies Bakery', '841 E 79th St, Chicago, IL 60619', null, null, null, null, null, 'westindiesbackery79', 'Bakery Gift Basket or Festival Bread Package', '$50', 'Baked Goods Gift Basket', 'Not Contacted', 'High', 'Chatham; known for hard dough Jamaican bread & West Indian pastries; limited online footprint — in-person visit recommended; strong festival catering history; distinct auction offering'),
  ('wi-jammin', 'Wi Jammin', '316 E 95th St, Chicago, IL 60619', '(773) 701-6091', null, null, null, null, null, 'Dinner for Two Certificate', '$50', 'Dining Certificate', 'Not Contacted', 'Medium', 'Roseland/Burnside; family-owned LLC; community-focused mission stated on Yelp; authentic jerk catfish & shrimp standouts; approachable for in-person or phone outreach'),
  ('jerk-factory', 'Jerk Factory', '225 E 47th St, Chicago, IL 60653', '(773) 855-9528', null, null, null, null, 'jerkfactory47th', 'Dinner for Two Certificate', '$50', 'Dinner for Two Certificate', 'Not Contacted', 'Medium', 'Kenwood/Bronzeville; 2 locations (47th St + 87th St); Facebook active; phone outreach recommended; outdoor seating available'),
  ('saint-bess', 'Saint Bess', '5729 N Northwest Hwy, Chicago, IL 60646', '(773) 792-1553', null, 'https://stbessjerk.com', 'Dwight Muirhead', null, null, 'Dinner for Two or Catering Package', '$75', 'Dining Certificate', 'Not Contacted', 'High', 'Norwood Park (Chicago) location; owner Dwight Muirhead identified via BBB; also has Burbank IL location (708-634-2057); featured on ABC7 & NBC Chicago; corporation est. 2020; catering available'),
  ('reggae-boys', 'Reggae Boys', '412 E 87th St, Chicago, IL 60619', null, null, null, null, null, null, 'Dinner for Two Certificate', '$50', 'Dinner for Two Certificate', 'Not Contacted', 'Medium', 'Chatham/87th St corridor; active on DoorDash & GrubHub with catering menu; no phone or email found online — in-person visit recommended to establish contact')
on conflict (slug) do nothing;

-- ─────────────────────────────────────────────────────────────────────────
-- Plates for Purpose — restaurant logos + live "confirmed partners" count
-- ─────────────────────────────────────────────────────────────────────────
-- logo_path: object path (not a full URL) within the public
-- plates-for-purpose-logos Storage bucket below. A restaurant's own public
-- brand logo isn't sensitive -- same reasoning as business_name/address --
-- so it's exposed on the public view alongside them. Sourcing these is a
-- manual staff task (pull from the restaurant's own website/Instagram/
-- Facebook, already on file in this table, and upload via the Table
-- Editor/Storage UI); there's no reliable automated way to fetch a
-- restaurant's logo, so this column is simply null until staff fill it in
-- per restaurant.
alter table plates_for_purpose_restaurants add column if not exists logo_path text;

create or replace view plates_for_purpose_restaurants_public as
select slug, business_name, address, donation_ask, target_ask_value, suggested_donation, logo_path
from plates_for_purpose_restaurants;

grant select on plates_for_purpose_restaurants_public to anon;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'plates-for-purpose-logos', 'plates-for-purpose-logos', true, 5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do nothing;

create policy "Allow public read of plates-for-purpose-logos" on storage.objects
  for select to anon
  using (bucket_id = 'plates-for-purpose-logos');

-- Multi-location owners (Jerky Jerk, Irie Jerk Hut, Tropic Island Jerk
-- Chicken) have more than one CRM row for the same business. Counting every
-- row toward the public "N restaurants have said yes" tally below would
-- double- or quadruple-count a single owner. This flag marks exactly one
-- row per ownership group as the one that counts; the rest are duplicate
-- locations of an already-counted business. Set false for the known
-- duplicate-location rows at seed time; true (the default) for everything
-- else, including future single-location restaurants added later.
alter table plates_for_purpose_restaurants add column if not exists count_toward_public_tally boolean not null default true;

update plates_for_purpose_restaurants set count_toward_public_tally = false
where slug in ('jerky-jerk-rolling-meadows', 'irie-jerk-hut-2', 'irie-jerk-hut-3', 'irie-jerk-hut-4', 'tropic-island-jerk-chicken-calumet-city');

-- Aggregate-only count of restaurants with a confirmed donation
-- (contact_status = 'Donation Received'), for a small social-proof line on
-- the ask page ("N restaurants have already said yes"). Deliberately a
-- COUNT only, not a list -- plates_for_purpose_restaurants itself stays
-- unreachable by anon, so this is the one narrow, safe aggregate carved out
-- of it. Grows automatically as staff mark more restaurants confirmed; no
-- code change needed when the count changes.
create or replace view plates_for_purpose_confirmed_count as
select count(*)::int as confirmed_count
from plates_for_purpose_restaurants
where contact_status = 'Donation Received' and count_toward_public_tally;

grant select on plates_for_purpose_confirmed_count to anon;

-- ─────────────────────────────────────────────────────────────────────────
-- Plates for Purpose — decision-frame offer picker + confirmation email
-- ─────────────────────────────────────────────────────────────────────────
-- Restaurant-specific "what can you offer" preset choices shown on the ask
-- deck's decision frame once someone taps "Yes." Defaults to a generic
-- dinner-count set; a restaurant with a fundamentally different product
-- (the bakery) gets its own tailored set built from its real menu. A
-- "Something else" free-text option is always available in the UI
-- regardless of what's here, so this never needs to be exhaustive.
alter table plates_for_purpose_restaurants add column if not exists offer_choices jsonb;
alter table plates_for_purpose_restaurants add column if not exists offer_note text;

update plates_for_purpose_restaurants
set offer_choices = '["Dinner for Two", "2 Dinners for Two", "3 Dinners for Two"]'::jsonb,
    offer_note = 'Auction winners can either bring their own drinks, or you can include a drink with the dinner — whichever works best for you.'
where offer_choices is null;

update plates_for_purpose_restaurants
set offer_choices = '["Flavor Sampler — 2 of each patty flavor (Beef, Beef & Cheese, Jerk Chicken, Curry Chicken, Mixed Vegetable, Spinach)", "Coco Bread & Patty 4-Pack — 4 coco breads, 4 patties (any flavor mix)", "Cocktail Patty Party Pack — one dozen cocktail-size patties (any flavor mix)", "Baker''s Choice Dozen — one dozen regular patties (any flavor mix)"]'::jsonb,
    offer_note = null
where slug = 'caribbean-american-baking-co';

create or replace view plates_for_purpose_restaurants_public as
select slug, business_name, address, donation_ask, target_ask_value, suggested_donation, logo_path, offer_choices, offer_note
from plates_for_purpose_restaurants;

grant select on plates_for_purpose_restaurants_public to anon;

-- Email is required to send the auction-item confirmation auto-reply on a
-- "yes" decision (see notify-submission's formatPlatesForPurposeConfirmation
-- and its conditional `to` in TABLE_CONFIG, gated on decision = 'yes').
-- contact_info remains as an optional secondary phone/other-contact field.
alter table plates_for_purpose_responses add column if not exists email text;

-- Internal test entry so Ras Tafari Inc org members can walk through the
-- full Plates for Purpose ask/decision flow end to end before real
-- restaurant outreach starts. Not a real restaurant -- excluded from the
-- public confirmed-partners tally (count_toward_public_tally = false) so
-- internal test submissions never inflate it. Anyone can submit real test
-- decisions against this slug at any time; multiple people submitting
-- against the same slug is fine, each is just its own response row.
insert into plates_for_purpose_restaurants (
  slug, business_name, donation_ask, target_ask_value, suggested_donation,
  offer_choices, offer_note, contact_status, notes, count_toward_public_tally
)
values (
  'ras-tafari-foods',
  'Ras Tafari Foods',
  'Dinner for Two Certificate',
  '$50',
  'Dinner for Two Certificate',
  '["Dinner for Two", "2 Dinners for Two", "3 Dinners for Two"]'::jsonb,
  'Auction winners can either bring their own drinks, or you can include a drink with the dinner — whichever works best for you.',
  'Internal Test',
  'INTERNAL TEST ENTRY -- not a real restaurant. Used by Ras Tafari Inc organization members to test the Plates for Purpose ask/decision flow end to end. Safe to submit real test decisions against this slug at any time.',
  false
)
on conflict (slug) do update set
  business_name = excluded.business_name,
  donation_ask = excluded.donation_ask,
  target_ask_value = excluded.target_ask_value,
  suggested_donation = excluded.suggested_donation,
  offer_choices = excluded.offer_choices,
  offer_note = excluded.offer_note,
  contact_status = excluded.contact_status,
  notes = excluded.notes,
  count_toward_public_tally = excluded.count_toward_public_tally;

-- ─────────────────────────────────────────────────────────────────────────
-- Plates for Purpose — personalized partner badges
-- ─────────────────────────────────────────────────────────────────────────
-- badge_path: a "Proud Plates for Purpose Partner" social-media-ready badge
-- image, generated by compositing that restaurant's own logo onto a shared
-- template (see supabase/generate-partner-badges.py, run manually whenever
-- new logos are added). Attached automatically to the "yes" confirmation
-- email (notify-submission's plates_for_purpose_responses config) so a
-- restaurant has something ready to post the moment they confirm.
alter table plates_for_purpose_restaurants add column if not exists badge_path text;

create or replace view plates_for_purpose_restaurants_public as
select slug, business_name, address, donation_ask, target_ask_value, suggested_donation, logo_path, offer_choices, offer_note, badge_path
from plates_for_purpose_restaurants;

grant select on plates_for_purpose_restaurants_public to anon;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'plates-for-purpose-badges', 'plates-for-purpose-badges', true, 5242880,
  array['image/jpeg', 'image/png']
)
on conflict (id) do nothing;

create policy "Allow public read of plates-for-purpose-badges" on storage.objects
  for select to anon
  using (bucket_id = 'plates-for-purpose-badges');

-- (The 2nd Chance Housing lease e-signature bridge that lived here was
-- removed 10/7/2026; 2nd Chance runs its own system in the lease repo.
-- See lease-sign-removal.sql.)

-- ─────────────────────────────────────────────────────────────────────────
-- 63rd Street Bongo Beach Park Advisory Council (bbpac/)
-- ─────────────────────────────────────────────────────────────────────────
-- A Ras Tafari Inc. community initiative, separate from the SelassieFest
-- festival itself but sharing this same Supabase project. Six simple
-- write-only tables. Five of the six (all but bbpac_membership_signups)
-- use the unconditional anon-insert pattern from camp_registrations/
-- game_submissions above -- no email-verification gate, low-stakes forms.
-- bbpac_membership_signups is the exception: it's gated on a verified
-- email, same as volunteer_signups/sponsor_inquiries -- see "Membership
-- signup email verification" further down, which is also where its real
-- INSERT policy lives (NOT in the unconditional block below). Each of the
-- six has notify_submission_webhook() attached as an AFTER INSERT trigger
-- below, same as every other form table in this file.

create table if not exists bbpac_meeting_notify (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  created_at timestamptz not null default now()
);

create table if not exists bbpac_volunteer_signups (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  phone text,
  interest_area text,
  availability text,
  created_at timestamptz not null default now()
);

create table if not exists bbpac_membership_signups (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  membership_level text,
  message text,
  created_at timestamptz not null default now()
);

-- One signup per email, ever -- without this, the verified-email gate below
-- only proves someone owns the address at signup time, not that they only
-- get to use that proof once. Since bbpac_membership_email_is_verified()
-- stays true for the whole 10-minute code TTL, anyone who verifies can, in
-- that window, call the anon insert directly (bypassing membership.html's
-- one-shot UI) as many times as they want -- each row fires a staff email
-- via notify_submission_webhook AND a "Welcome!" email back to that
-- address. Case-insensitive to match bbpac_membership_email_is_verified's
-- own lower(email) comparison. A repeat signup now fails with a unique
-- violation (23505), which the client treats as a friendly "you're already
-- a member" rather than an error -- same pattern as newsletter_subscribers.
create unique index if not exists bbpac_membership_signups_email_uidx
  on bbpac_membership_signups (lower(email));

create table if not exists bbpac_sponsor_inquiries (
  id uuid primary key default gen_random_uuid(),
  business_name text not null,
  contact_name text,
  email text not null,
  message text,
  created_at timestamptz not null default now()
);

create table if not exists bbpac_vendor_applications (
  id uuid primary key default gen_random_uuid(),
  business_name text not null,
  contact_name text,
  email text not null,
  product_description text,
  preferred_event text,
  created_at timestamptz not null default now()
);

create table if not exists bbpac_contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  topic text,
  message text not null,
  created_at timestamptz not null default now()
);

create table if not exists bbpac_photo_submissions (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  description text,
  era text,
  created_at timestamptz not null default now()
);

alter table bbpac_meeting_notify enable row level security;
alter table bbpac_volunteer_signups enable row level security;
alter table bbpac_membership_signups enable row level security;
alter table bbpac_sponsor_inquiries enable row level security;
alter table bbpac_vendor_applications enable row level security;
alter table bbpac_contact_messages enable row level security;
alter table bbpac_photo_submissions enable row level security;

create policy "Allow anon insert" on bbpac_meeting_notify for insert to anon with check (true);
create policy "Allow anon insert" on bbpac_volunteer_signups for insert to anon with check (true);
-- bbpac_membership_signups is NOT in this unconditional-true group -- see
-- "Membership signup email verification" below, same reasoning as
-- volunteer_signups/sponsor_inquiries above: a bare `with check (true)`
-- lets anyone with the published anon key insert spam rows, no human or
-- real email required.
create policy "Allow anon insert" on bbpac_sponsor_inquiries for insert to anon with check (true);
create policy "Allow anon insert" on bbpac_vendor_applications for insert to anon with check (true);
create policy "Allow anon insert" on bbpac_contact_messages for insert to anon with check (true);
create policy "Allow anon insert" on bbpac_photo_submissions for insert to anon with check (true);

grant insert on bbpac_meeting_notify to anon;
grant insert on bbpac_volunteer_signups to anon;
grant insert on bbpac_membership_signups to anon;
grant insert on bbpac_sponsor_inquiries to anon;
grant insert on bbpac_vendor_applications to anon;
grant insert on bbpac_contact_messages to anon;
grant insert on bbpac_photo_submissions to anon;

-- Reuses the existing notify_submission_webhook() function (see the
-- notify-submission section above) rather than redefining it, so no secret
-- needs to be committed here. Matching entries live in notify-submission's
-- TABLE_CONFIG (supabase/functions/notify-submission/index.ts).
create trigger bbpac_meeting_notify_after_insert
  after insert on bbpac_meeting_notify
  for each row execute function notify_submission_webhook();
create trigger bbpac_volunteer_signups_after_insert
  after insert on bbpac_volunteer_signups
  for each row execute function notify_submission_webhook();
create trigger bbpac_membership_signups_after_insert
  after insert on bbpac_membership_signups
  for each row execute function notify_submission_webhook();
create trigger bbpac_sponsor_inquiries_after_insert
  after insert on bbpac_sponsor_inquiries
  for each row execute function notify_submission_webhook();
create trigger bbpac_vendor_applications_after_insert
  after insert on bbpac_vendor_applications
  for each row execute function notify_submission_webhook();
create trigger bbpac_contact_messages_after_insert
  after insert on bbpac_contact_messages
  for each row execute function notify_submission_webhook();
create trigger bbpac_photo_submissions_after_insert
  after insert on bbpac_photo_submissions
  for each row execute function notify_submission_webhook();

-- ─────────────────────────────────────────────────────────────────────────
-- Membership signup email verification
-- ─────────────────────────────────────────────────────────────────────────
-- A short-lived one-time code emailed to the address before the real
-- bbpac_membership_signups insert is allowed through -- same
-- volunteer_verifications/sponsor_verifications mechanics as above, just
-- proving the submitter owns the email (not checking it against any list,
-- since at this point they aren't a member yet). request-bbpac-membership-
-- verification / verify-bbpac-membership-code (service role) are the only
-- things that ever touch this table -- deliberately zero RLS policies, so
-- anon has no path to read or forge a verified row.
create table if not exists bbpac_membership_verifications (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  code_hash text not null,
  verified boolean not null default false,
  attempts int not null default 0,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null
);

alter table bbpac_membership_verifications enable row level security;

create or replace function bbpac_membership_email_is_verified(check_email text)
returns boolean
language sql
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.bbpac_membership_verifications
    where lower(email) = lower(check_email)
    and verified = true
    and expires_at > now()
  );
$$;

-- Replaces the original unconditional `with check (true)` policy (bbpac_
-- membership_signups was initially grouped with the other low-stakes bbpac
-- forms -- see the comment where that policy used to live) now that bots
-- submitting the public membership form is an actual problem worth gating.
drop policy if exists "Allow anon insert" on bbpac_membership_signups;
create policy "public can submit a verified membership signup" on bbpac_membership_signups
  for insert to anon
  with check (bbpac_membership_email_is_verified(email));

-- ─────────────────────────────────────────────────────────────────────────
-- Member directory access (bbpac/get-involved/members.html)
-- ─────────────────────────────────────────────────────────────────────────
-- The "Friends of Bongo Beach" member list (names only, no emails) is shown
-- only after the viewer proves they're actually on it, via a 6-digit code
-- emailed to the address they type in -- same short-lived-code mechanics as
-- volunteer_verifications/sponsor_verifications above, but gating a READ
-- instead of a write. request-bbpac-directory-code / verify-bbpac-directory-
-- code (service role) are the only things that ever touch this table --
-- deliberately zero RLS policies, so anon has no path to read or forge a
-- verified row. On a successful code check, verify-bbpac-directory-code
-- itself queries bbpac_membership_signups (service role, bypassing its own
-- lack of an anon select policy) and returns just the full_name column --
-- there is no public view/RPC exposing member names, so the base table
-- stays fully write-only from anon's perspective.
create table if not exists bbpac_directory_verifications (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  code_hash text not null,
  verified boolean not null default false,
  attempts int not null default 0,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null
);

alter table bbpac_directory_verifications enable row level security;

-- ─────────────────────────────────────────────────────────────────────────
-- Bongo Beach Formation Records (bbpac_formation_*)
-- ─────────────────────────────────────────────────────────────────────────
-- The governance/institutional-memory layer for the Bongo Beach (63rd Street
-- Beach) formation effort's "Digital Operating System" -- distinct from the
-- write-only public-form tables above (bbpac_meeting_notify, bbpac_volunteer_
-- signups, etc.), which just collect submissions. These tables are the
-- actual determinations, boundaries, and adopted-document status records
-- that /bbpac/organization/ currently tracks by hand in static HTML (G0-01
-- through G0-10, NP-01 through NP-17). Every table here is fully public to
-- read (anon + authenticated) -- nothing here is PII -- and every change to
-- any of them is captured permanently in bbpac_formation_history via one
-- shared trigger, so "who changed what, when, from what to what" is always
-- answerable without a bespoke audit system per table. Writes are staff-only
-- (Table Editor, or a future authenticated admin tool) -- no anon/
-- authenticated insert/update policy -- same pattern as event_series/
-- event_occurrences above.

-- The underlying CPD jurisdiction/classification questions this formation
-- effort is asking, and (once answered) the outcome. One row per distinct
-- question being put to CPD -- NOT one row per letter. G0-01 (Track B's PAC-
-- jurisdiction ask) and NP-01/NP-16 (Track A's park-classification ask,
-- combined into a single row here since they're one underlying question
-- asked via two documents) are each their own row, cross-linked via
-- related_slug so the site's "don't blindside CPD" coordination notes have
-- a live backing record, not just a static-HTML reminder. G0-04 and NP-17
-- are the templates that record whatever ends up in this row's outcome
-- columns -- they don't get their own determination rows.
create table if not exists bbpac_formation_determinations (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  track text not null check (track in ('A', 'B')),
  title text not null,
  question_summary text not null,
  ask_document_ids text[] not null default '{}',
  outcome_document_id text,
  status text not null default 'drafted' check (status in ('drafted', 'sent', 'answered', 'superseded')),
  outcome text,
  cpd_department text,
  cpd_contact text,
  sent_at date,
  determined_at date,
  effective_date date,
  conditions text,
  related_slug text references bbpac_formation_determinations(slug),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- The proposed-boundary artifacts (G0-02's PAC advisory scope, NP-02's park
-- classification boundary). Two distinct purposes, deliberately kept as two
-- rows, but cross-linked via reconciled_with so they can't quietly diverge
-- without it being visible in the data itself.
create table if not exists bbpac_formation_boundary (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  label text not null,
  description text,
  document_id text,
  geojson jsonb,
  status text not null default 'draft' check (status in ('draft', 'cpd_review', 'confirmed')),
  reconciled_with text references bbpac_formation_boundary(slug),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Catalog of the individual drafted artifacts (letters, memos, bylaws
-- articles, checklists) -- mirrors the doc_id/title/classification/status/
-- owner/purpose shape already used in bbpac/organization/documents/data.js
-- and in Track A's path-to-formation.html doc-cards, so this table can
-- eventually become the live source those static pages render from instead
-- of the other way around.
create table if not exists bbpac_formation_documents (
  id uuid primary key default gen_random_uuid(),
  doc_id text not null unique,
  track text not null check (track in ('Gate0', 'A', 'B')),
  phase int,
  title text not null,
  classification text[] not null default '{}',
  status text not null default 'proposed' check (status in ('proposed', 'drafted', 'adopted', 'superseded', 'retired')),
  owner text,
  purpose text,
  full_text text,
  source_page_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Board resolutions/decisions -- empty until there's an actual elected board,
-- but the table exists now so the versioning pattern covers it from day one
-- rather than being bolted on after the first real vote.
create table if not exists bbpac_formation_resolutions (
  id uuid primary key default gen_random_uuid(),
  resolution_number text not null unique,
  title text not null,
  body text not null,
  status text not null default 'draft' check (status in ('draft', 'proposed', 'approved', 'rejected', 'withdrawn')),
  meeting_date date,
  vote_summary text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table bbpac_formation_determinations enable row level security;
alter table bbpac_formation_boundary enable row level security;
alter table bbpac_formation_documents enable row level security;
alter table bbpac_formation_resolutions enable row level security;

-- Fully public read -- no anon/authenticated insert/update policy on any of
-- these, so writes only happen from the Table Editor or a future
-- authenticated admin tool. Matches event_series/event_occurrences above.
create policy "Allow anon read" on bbpac_formation_determinations for select to anon using (true);
create policy "Allow anon read" on bbpac_formation_boundary for select to anon using (true);
create policy "Allow anon read" on bbpac_formation_documents for select to anon using (true);
create policy "Allow anon read" on bbpac_formation_resolutions for select to anon using (true);

create policy "authenticated read" on bbpac_formation_determinations for select to authenticated using (true);
create policy "authenticated read" on bbpac_formation_boundary for select to authenticated using (true);
create policy "authenticated read" on bbpac_formation_documents for select to authenticated using (true);
create policy "authenticated read" on bbpac_formation_resolutions for select to authenticated using (true);

grant select on bbpac_formation_determinations, bbpac_formation_boundary, bbpac_formation_documents, bbpac_formation_resolutions to anon, authenticated;

-- ─────────────────────────────────────────────────────────────────────────
-- Generic, dynamic version history
-- ─────────────────────────────────────────────────────────────────────────
-- One shared table + one shared trigger function, attached to every
-- bbpac_formation_* table above. Every INSERT and real UPDATE snapshots the
-- full new row state as a version, so "what did this record look like on
-- any given date" and "who/what changed, when" are always answerable from
-- one place -- adding version history to a future table is a one-line
-- `create trigger ... execute function bbpac_formation_record_version()`,
-- not a new bespoke history table.
create table if not exists bbpac_formation_history (
  id uuid primary key default gen_random_uuid(),
  table_name text not null,
  record_id uuid not null,
  version_number int not null,
  operation text not null check (operation in ('insert', 'update')),
  snapshot jsonb not null,
  changed_fields text[],
  changed_at timestamptz not null default now()
);

create index if not exists bbpac_formation_history_lookup_idx
  on bbpac_formation_history (table_name, record_id, version_number);

create index if not exists bbpac_formation_history_changed_at_idx
  on bbpac_formation_history (changed_at desc);

alter table bbpac_formation_history enable row level security;

-- Fully public -- this IS the transparency feature. No insert/update/delete
-- policy for anyone: the trigger function below is SECURITY DEFINER and
-- writes as the table owner, bypassing RLS. There is deliberately no path
-- for anon, authenticated, or a future admin tool to edit history directly --
-- it is only ever written as a side effect of a change to a tracked table.
create policy "Allow anon read" on bbpac_formation_history for select to anon using (true);
create policy "authenticated read" on bbpac_formation_history for select to authenticated using (true);
grant select on bbpac_formation_history to anon, authenticated;

create or replace function bbpac_formation_record_version()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_next_version int;
  v_changed_fields text[];
  v_old jsonb;
  v_new jsonb;
begin
  select coalesce(max(version_number), 0) + 1 into v_next_version
  from public.bbpac_formation_history
  where table_name = TG_TABLE_NAME and record_id = NEW.id;

  if TG_OP = 'UPDATE' then
    v_old := to_jsonb(OLD);
    v_new := to_jsonb(NEW);
    v_changed_fields := array(
      select n.key from jsonb_each(v_new) as n(key, value)
      where n.value is distinct from (v_old -> n.key)
      and n.key <> 'updated_at'
    );
    -- No real change (e.g. only updated_at moved) -- skip a no-op version.
    if v_changed_fields is null or array_length(v_changed_fields, 1) is null then
      return NEW;
    end if;
  end if;

  insert into public.bbpac_formation_history (table_name, record_id, version_number, operation, snapshot, changed_fields)
  values (TG_TABLE_NAME, NEW.id, v_next_version, lower(TG_OP), to_jsonb(NEW), v_changed_fields);

  return NEW;
end;
$$;

revoke execute on function bbpac_formation_record_version() from public, anon, authenticated;

drop trigger if exists bbpac_formation_determinations_versioned on bbpac_formation_determinations;
create trigger bbpac_formation_determinations_versioned
  after insert or update on bbpac_formation_determinations
  for each row execute function bbpac_formation_record_version();

drop trigger if exists bbpac_formation_boundary_versioned on bbpac_formation_boundary;
create trigger bbpac_formation_boundary_versioned
  after insert or update on bbpac_formation_boundary
  for each row execute function bbpac_formation_record_version();

drop trigger if exists bbpac_formation_documents_versioned on bbpac_formation_documents;
create trigger bbpac_formation_documents_versioned
  after insert or update on bbpac_formation_documents
  for each row execute function bbpac_formation_record_version();

drop trigger if exists bbpac_formation_resolutions_versioned on bbpac_formation_resolutions;
create trigger bbpac_formation_resolutions_versioned
  after insert or update on bbpac_formation_resolutions
  for each row execute function bbpac_formation_record_version();

-- updated_at maintenance, plain plpgsql (no legacy column-name ambiguity
-- here, unlike the stripe schema's jsonb_populate_record variant above).
create or replace function bbpac_formation_set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists bbpac_formation_determinations_touch on bbpac_formation_determinations;
create trigger bbpac_formation_determinations_touch
  before update on bbpac_formation_determinations
  for each row execute function bbpac_formation_set_updated_at();

drop trigger if exists bbpac_formation_boundary_touch on bbpac_formation_boundary;
create trigger bbpac_formation_boundary_touch
  before update on bbpac_formation_boundary
  for each row execute function bbpac_formation_set_updated_at();

drop trigger if exists bbpac_formation_documents_touch on bbpac_formation_documents;
create trigger bbpac_formation_documents_touch
  before update on bbpac_formation_documents
  for each row execute function bbpac_formation_set_updated_at();

drop trigger if exists bbpac_formation_resolutions_touch on bbpac_formation_resolutions;
create trigger bbpac_formation_resolutions_touch
  before update on bbpac_formation_resolutions
  for each row execute function bbpac_formation_set_updated_at();

-- Realtime for the Version Log page (bbpac/organization/version-log.html):
-- new ledger entries and determination-status changes push to the page
-- live, no refresh -- matching the ticket_event_drafts/proposal_2027_
-- sections pattern above. Wrapped in existence checks so this stays safely
-- re-runnable.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'bbpac_formation_history'
  ) then
    alter publication supabase_realtime add table bbpac_formation_history;
  end if;

  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'bbpac_formation_determinations'
  ) then
    alter publication supabase_realtime add table bbpac_formation_determinations;
  end if;
end $$;

-- ─────────────────────────────────────────────────────────────────────────
-- Bongo Beach Master Due-Diligence Matrix (bbpac_formation_matrix_items)
-- ─────────────────────────────────────────────────────────────────────────
-- The full cross-department due-diligence register for splitting Bongo
-- Beach (63rd Street Beach) off as its own distinct CPD park: every place
-- a decision, record change, system change, approval, transfer,
-- notification, or new policy could be required. Sixth member of the
-- bbpac_formation_* family (see bbpac_formation_determinations/boundary/
-- documents/resolutions/history above) -- same fully-public-read, staff-
-- write-only, versioned-by-the-shared-trigger pattern.
--
-- item_no is a clean sequential integer assigned at data-entry time, NOT
-- a transcription of the original source numbering -- the source document
-- numbers sections I-XXV as 1-633, leaves section XXVI (Policy Library)
-- entirely unnumbered, then restarts section XXVII (Tiny Things) at 650,
-- which does not chain cleanly. source_ref preserves the original
-- section-letter/number label (e.g. "I.1", "XXVI.policy-07", "XXVII.650")
-- for traceability back to the source matrix without inheriting its
-- numbering gaps.
create table if not exists bbpac_formation_matrix_items (
  id uuid primary key default gen_random_uuid(),
  item_no int not null unique,
  source_ref text,
  section_no int not null,
  section_title text not null,
  domain text not null,
  item_label text not null,
  investigation text not null,
  classification text not null check (classification in ('VERIFY', 'CHANGE', 'CREATE', 'TRANSFER', 'COORDINATE', 'NO_CHANGE')),
  department text,
  system_name text,
  current_state text,
  jackson_park_reference text,
  proposed_state text,
  responsible_office text,
  approval_required boolean,
  dependency text,
  legal_policy_basis text,
  cost_estimate text,
  funding_source text,
  priority text check (priority in ('critical', 'high', 'medium', 'low')),
  target_date date,
  progress_status text not null default 'not_started' check (progress_status in ('not_started', 'in_progress', 'complete', 'reviewed_no_change')),
  evidence text,
  verification text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- The Transition/Phase Matrix (source section XXVIII) is shaped
-- differently -- phase/action/deliverable, not area/investigation/action --
-- so it gets its own small companion table rather than being forced into
-- the item schema above.
create table if not exists bbpac_formation_transition_phases (
  id uuid primary key default gen_random_uuid(),
  phase_no int not null unique,
  action text not null,
  deliverable text not null,
  progress_status text not null default 'not_started' check (progress_status in ('not_started', 'in_progress', 'complete')),
  target_date date,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table bbpac_formation_matrix_items enable row level security;
alter table bbpac_formation_transition_phases enable row level security;

create policy "Allow anon read" on bbpac_formation_matrix_items for select to anon using (true);
create policy "authenticated read" on bbpac_formation_matrix_items for select to authenticated using (true);
create policy "Allow anon read" on bbpac_formation_transition_phases for select to anon using (true);
create policy "authenticated read" on bbpac_formation_transition_phases for select to authenticated using (true);

grant select on bbpac_formation_matrix_items, bbpac_formation_transition_phases to anon, authenticated;

-- Reuse the SAME generic versioning trigger created for the rest of the
-- bbpac_formation_* family -- this is the whole point of that pattern:
-- adding version history to a new table is a one-line create trigger.
drop trigger if exists bbpac_formation_matrix_items_versioned on bbpac_formation_matrix_items;
create trigger bbpac_formation_matrix_items_versioned
  after insert or update on bbpac_formation_matrix_items
  for each row execute function bbpac_formation_record_version();

drop trigger if exists bbpac_formation_transition_phases_versioned on bbpac_formation_transition_phases;
create trigger bbpac_formation_transition_phases_versioned
  after insert or update on bbpac_formation_transition_phases
  for each row execute function bbpac_formation_record_version();

drop trigger if exists bbpac_formation_matrix_items_touch on bbpac_formation_matrix_items;
create trigger bbpac_formation_matrix_items_touch
  before update on bbpac_formation_matrix_items
  for each row execute function bbpac_formation_set_updated_at();

drop trigger if exists bbpac_formation_transition_phases_touch on bbpac_formation_transition_phases;
create trigger bbpac_formation_transition_phases_touch
  before update on bbpac_formation_transition_phases
  for each row execute function bbpac_formation_set_updated_at();

create index if not exists bbpac_formation_matrix_items_section_idx on bbpac_formation_matrix_items (section_no);
create index if not exists bbpac_formation_matrix_items_domain_idx on bbpac_formation_matrix_items (domain);
create index if not exists bbpac_formation_matrix_items_classification_idx on bbpac_formation_matrix_items (classification);
create index if not exists bbpac_formation_matrix_items_progress_idx on bbpac_formation_matrix_items (progress_status);

-- Relationship graph for the Master Due-Diligence Matrix: which other items
-- a given item depends on / relates to. Added after the matrix's first
-- population made clear that a flat "744 isolated checklist rows" table
-- was missing the actual point of a matrix -- encoding interconnectivity
-- between items, not just tracking them individually. Populated so far
-- only for the Five Governing Questions (item_no 745-749), which are the
-- synthesis frame the other 744 items answer into; per-item dependencies
-- for the rest of the matrix are filled in as real research happens.
alter table bbpac_formation_matrix_items
  add column if not exists depends_on_item_nos int[] not null default '{}';

-- Retroactive documentation catch-up: these two columns were applied
-- directly to the live project during the matrix's stakeholder-routing
-- pass and never made it back into this file (schema drift). Adding them
-- here now, guarded by if not exists, is a no-op on the live project but
-- keeps this file an accurate reference going forward.
alter table bbpac_formation_matrix_items
  add column if not exists our_proposed_resolution text,
  add column if not exists precedent_basis text;

-- ─────────────────────────────────────────────────────────────────────────
-- The Stakeholder/Jurisdiction Matrix (the actual matrix)
-- ─────────────────────────────────────────────────────────────────────────
-- Everything built so far (bbpac_formation_matrix_items) is a rich list of
-- THINGS. It cannot answer "which agency has jurisdiction over this, and
-- have we actually asked them" -- there is no relationship structure. This
-- is that structure: a real rows x columns matrix -- rows are due-diligence
-- items, columns are stakeholders/agencies, cells are the relationship
-- (jurisdiction type, confidence, and consultation status). Its entire
-- purpose is to make it structurally impossible to silently skip a
-- department -- every item either names who has jurisdiction and the
-- state of contact with them, or explicitly flags "unit not yet
-- identified," never silence.

create table if not exists bbpac_formation_stakeholders (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  org_type text not null check (org_type in ('cpd_internal', 'city', 'county', 'state', 'federal', 'community', 'other')),
  jurisdiction_summary text not null,
  contact_name text,
  contact_title text,
  contact_phone text,
  contact_email text,
  source_url text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- The matrix itself: item_no x stakeholder_id, with the relationship type,
-- our honest confidence in that assignment, and the real consultation
-- status. `confidence = 'unknown_needs_identification'` is a deliberate,
-- first-class state -- it is how an item gets linked to "someone at CPD"
-- without fabricating a specific department name we haven't actually
-- confirmed. That is the honest alternative to leaving the relationship
-- blank.
create table if not exists bbpac_formation_item_stakeholders (
  id uuid primary key default gen_random_uuid(),
  item_no int not null references bbpac_formation_matrix_items(item_no) on delete cascade,
  stakeholder_id uuid not null references bbpac_formation_stakeholders(id) on delete cascade,
  relationship_type text not null check (relationship_type in ('has_jurisdiction', 'must_approve', 'should_be_notified', 'may_have_interest')),
  confidence text not null default 'inferred' check (confidence in ('confirmed', 'inferred', 'unknown_needs_identification')),
  consultation_status text not null default 'not_yet_contacted' check (consultation_status in ('not_yet_contacted', 'contacted_awaiting_response', 'responded')),
  contacted_at date,
  response_summary text,
  evidence text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (item_no, stakeholder_id)
);

alter table bbpac_formation_stakeholders enable row level security;
alter table bbpac_formation_item_stakeholders enable row level security;

create policy "Allow anon read" on bbpac_formation_stakeholders for select to anon using (true);
create policy "authenticated read" on bbpac_formation_stakeholders for select to authenticated using (true);
create policy "Allow anon read" on bbpac_formation_item_stakeholders for select to anon using (true);
create policy "authenticated read" on bbpac_formation_item_stakeholders for select to authenticated using (true);

grant select on bbpac_formation_stakeholders, bbpac_formation_item_stakeholders to anon, authenticated;

drop trigger if exists bbpac_formation_stakeholders_versioned on bbpac_formation_stakeholders;
create trigger bbpac_formation_stakeholders_versioned
  after insert or update on bbpac_formation_stakeholders
  for each row execute function bbpac_formation_record_version();

drop trigger if exists bbpac_formation_item_stakeholders_versioned on bbpac_formation_item_stakeholders;
create trigger bbpac_formation_item_stakeholders_versioned
  after insert or update on bbpac_formation_item_stakeholders
  for each row execute function bbpac_formation_record_version();

drop trigger if exists bbpac_formation_stakeholders_touch on bbpac_formation_stakeholders;
create trigger bbpac_formation_stakeholders_touch
  before update on bbpac_formation_stakeholders
  for each row execute function bbpac_formation_set_updated_at();

drop trigger if exists bbpac_formation_item_stakeholders_touch on bbpac_formation_item_stakeholders;
create trigger bbpac_formation_item_stakeholders_touch
  before update on bbpac_formation_item_stakeholders
  for each row execute function bbpac_formation_set_updated_at();

create index if not exists bbpac_formation_item_stakeholders_item_idx on bbpac_formation_item_stakeholders (item_no);
create index if not exists bbpac_formation_item_stakeholders_stakeholder_idx on bbpac_formation_item_stakeholders (stakeholder_id);
create index if not exists bbpac_formation_item_stakeholders_confidence_idx on bbpac_formation_item_stakeholders (confidence);

-- ─────────────────────────────────────────────────────────────────────────
-- Section Ownership & Authenticated Write Access
-- ─────────────────────────────────────────────────────────────────────────
-- Real per-person logins, scoped to the section(s) each volunteer owns.
-- This finally gives section owners a genuine in-app write path (not just
-- the Table Editor) -- but scoped by RLS so Stanley can only edit items in
-- the section(s) he actually owns, not the whole matrix.

create table if not exists bbpac_formation_members (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique references auth.users(id) on delete set null,
  name text not null,
  email text not null unique,
  role text not null default 'member' check (role in ('member', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists bbpac_formation_section_owners (
  id uuid primary key default gen_random_uuid(),
  section_no int not null,
  member_id uuid not null references bbpac_formation_members(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (section_no, member_id)
);

alter table bbpac_formation_members enable row level security;
alter table bbpac_formation_section_owners enable row level security;

-- Members' emails are not public -- expose only name/role through a public
-- view, matching the game_submissions_public pattern used elsewhere in
-- this project. Section ownership itself (who controls what) is public on
-- purpose -- that visibility is the whole point of the feature.
create or replace view bbpac_formation_members_public as
select id, name, role from bbpac_formation_members;

grant select on bbpac_formation_members_public to anon, authenticated;

-- Lets the My Section login form tell "email not registered yet" from
-- "registered, check your inbox" BEFORE sending a magic link, without
-- exposing which emails exist via a direct select (email is not in the
-- public view above). Returns only a boolean -- no row data leaks.
create or replace function public.bbpac_formation_email_has_member(p_email text)
returns boolean
language sql
security definer
set search_path = ''
stable
as $$
  select exists(
    select 1 from public.bbpac_formation_members
    where lower(email) = lower(p_email)
  );
$$;

grant execute on function public.bbpac_formation_email_has_member(text) to anon, authenticated;

create policy "Allow anon read" on bbpac_formation_section_owners for select to anon using (true);
create policy "authenticated read" on bbpac_formation_section_owners for select to authenticated using (true);
grant select on bbpac_formation_section_owners to anon, authenticated;

-- A member can read their own full row (to see their own email/role after
-- logging in); nobody else can select from the base table directly.
create policy "members can read their own row" on bbpac_formation_members
  for select to authenticated
  using (auth_user_id = auth.uid());

drop trigger if exists bbpac_formation_members_versioned on bbpac_formation_members;
create trigger bbpac_formation_members_versioned
  after insert or update on bbpac_formation_members
  for each row execute function bbpac_formation_record_version();

drop trigger if exists bbpac_formation_section_owners_versioned on bbpac_formation_section_owners;
create trigger bbpac_formation_section_owners_versioned
  after insert or update on bbpac_formation_section_owners
  for each row execute function bbpac_formation_record_version();

drop trigger if exists bbpac_formation_members_touch on bbpac_formation_members;
create trigger bbpac_formation_members_touch
  before update on bbpac_formation_members
  for each row execute function bbpac_formation_set_updated_at();

-- Links a real Supabase Auth signup to a pre-created member row by email,
-- the standard Supabase "profile row already exists, just attach the auth
-- identity once they actually sign in" pattern. This is what makes "build
-- the structure now, invite people later" work: create the member row with
-- their real email today, and the day they actually complete a magic-link
-- login, this trigger connects the two automatically.
create or replace function bbpac_formation_link_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.bbpac_formation_members
    set auth_user_id = new.id
    where lower(email) = lower(new.email) and auth_user_id is null;
  return new;
end;
$$;

drop trigger if exists bbpac_formation_link_new_auth_user_trigger on auth.users;
create trigger bbpac_formation_link_new_auth_user_trigger
  after insert on auth.users
  for each row execute function bbpac_formation_link_new_auth_user();

-- The trigger above only fires on INSERT into auth.users -- it links a
-- pre-created member row the moment someone's auth.users row is FIRST ever
-- created. But this site has several other independent OTP/verification
-- flows (volunteer/sponsor/contract verification, etc.) -- if someone used
-- ANY of those with the same email before ever touching BBPAC, their
-- auth.users row already exists, so the trigger never fires for their BBPAC
-- login and auth_user_id stays null forever: an actually-approved volunteer
-- would see "No section-owner profile found" on their first real login,
-- a dead end for someone who did everything right. My Section calls this on
-- login as a fallback when the by-auth_user_id lookup comes up empty, to
-- self-heal the link at login time instead of only at auth.users-insert time.
create or replace function public.bbpac_formation_link_my_auth_user()
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
begin
  update public.bbpac_formation_members
    set auth_user_id = auth.uid()
    where lower(email) = lower(coalesce(auth.email(), ''))
      and auth_user_id is null
    returning id into v_id;
  return v_id;
end;
$$;

-- Safe for any logged-in user to call: it can only ever link the caller's
-- OWN verified email/auth pair (auth.uid()/auth.email() come from their own
-- JWT, not client input), and only when no link exists yet -- it can never
-- take over or move an already-linked account.
grant execute on function public.bbpac_formation_link_my_auth_user() to authenticated;
revoke execute on function public.bbpac_formation_link_my_auth_user() from public, anon;

-- Section-scoped write access. A logged-in member can update
-- bbpac_formation_matrix_items rows and bbpac_formation_item_stakeholders
-- rows ONLY for section(s) they actually own -- read access stays fully
-- public and unchanged.
create or replace function bbpac_formation_is_section_owner(p_section_no int)
returns boolean
language sql
security definer
set search_path = ''
stable
as $$
  select exists (
    select 1 from public.bbpac_formation_section_owners so
    join public.bbpac_formation_members m on m.id = so.member_id
    where so.section_no = p_section_no and m.auth_user_id = auth.uid()
  );
$$;

create or replace function bbpac_formation_is_section_owner_of_item(p_item_no int)
returns boolean
language sql
security definer
set search_path = ''
stable
as $$
  select exists (
    select 1 from public.bbpac_formation_matrix_items mi
    where mi.item_no = p_item_no and public.bbpac_formation_is_section_owner(mi.section_no)
  );
$$;

revoke execute on function bbpac_formation_is_section_owner(int) from public, anon;
revoke execute on function bbpac_formation_is_section_owner_of_item(int) from public, anon;

create policy "section owners can update their own items" on bbpac_formation_matrix_items
  for update to authenticated
  using (bbpac_formation_is_section_owner(section_no))
  with check (bbpac_formation_is_section_owner(section_no));

create policy "section owners can update stakeholder relationships for their items" on bbpac_formation_item_stakeholders
  for update to authenticated
  using (bbpac_formation_is_section_owner_of_item(item_no))
  with check (bbpac_formation_is_section_owner_of_item(item_no));

grant update on bbpac_formation_matrix_items to authenticated;
grant update on bbpac_formation_item_stakeholders to authenticated;

-- Audit trail for "Stanley is waiting on you" emails sent from My Section.
-- Fully public read (matches this whole system's transparency stance) --
-- there is nothing private about who is waiting on whom for a public due-
-- diligence effort. Only the notify-blocked-owner Edge Function (service
-- role) can insert -- no anon/authenticated write policy.
create table if not exists bbpac_formation_notifications (
  id uuid primary key default gen_random_uuid(),
  from_member_id uuid not null references bbpac_formation_members(id),
  to_member_id uuid not null references bbpac_formation_members(id),
  item_no int not null references bbpac_formation_matrix_items(item_no),
  blocking_item_no int not null references bbpac_formation_matrix_items(item_no),
  reason_type text not null check (reason_type in ('internal_dependency')),
  sent_at timestamptz not null default now()
);

alter table bbpac_formation_notifications enable row level security;

create policy "Allow anon read" on bbpac_formation_notifications for select to anon using (true);
create policy "authenticated read" on bbpac_formation_notifications for select to authenticated using (true);
grant select on bbpac_formation_notifications to anon, authenticated;

create index if not exists bbpac_formation_notifications_lookup_idx
  on bbpac_formation_notifications (item_no, blocking_item_no, sent_at desc);

-- Self-service section-signup requests. Distinct from every read-only
-- bbpac_formation_* table above -- this one is write-only for anon, exactly
-- like every other public-facing form on this site (bbpac_volunteer_signups,
-- bbpac_contact_messages, etc.). It does NOT grant section ownership by
-- itself.
--
-- Two paths turn a pending row into real access, both converging on the same
-- status/granted_sections columns (and so both fire the same "you're
-- approved" email via the notify-section-request-decision trigger below):
-- staff can still approve/decline by hand through the approve-section-signup
-- Edge Function and the Review Queue's "Section Access Requests" panel
-- (kept as the fallback path -- a stale/failed magic link, or any request
-- that needs an actual human look); but the default path as of 2026-08-25 is
-- self-service and instant: join-a-section.html sends a magic link
-- immediately on submit, and bbpac_formation_claim_sections_via_verified_
-- email() (see below) grants access the moment that link is clicked --
-- verified email ownership is the gate now, not staff review. The
-- ADHD-onboarding audit that prompted this (ye olde staff-approval wait was
-- the exact obstacle: "the approval email requires an app-switch... no
-- waiting to jump in, just make sure the email is real") is why this
-- changed -- section access stays a real, audited write permission (every
-- grant is still a row in this table, still visible to approvers, still
-- versioned), it just isn't a bottleneck anymore.
create table if not exists bbpac_formation_section_signup_requests (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  requested_sections int[] not null,
  message text,
  status text not null default 'pending' check (status in ('pending', 'approved', 'declined')),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  check (array_length(requested_sections, 1) > 0)
);

alter table bbpac_formation_section_signup_requests enable row level security;

-- Write-only for anon, same as every other public form table -- no select
-- policy, so a submitter (or anyone else with the public key) can never
-- read back other people's names/emails/section requests.
create policy "Allow anon insert" on bbpac_formation_section_signup_requests
  for insert to anon
  with check (true);

grant insert on bbpac_formation_section_signup_requests to anon;

-- Review trail for the approve-section-signup Edge Function, mirroring
-- reviewed_by/review_note on bbpac_formation_matrix_items.
alter table bbpac_formation_section_signup_requests
  add column if not exists reviewed_by uuid references bbpac_formation_members(id),
  add column if not exists review_note text;

-- Only opted-in approvers can read pending requests (they contain an
-- applicant's name/email) -- NOT every authenticated member, unlike
-- bbpac_formation_section_owners' public read above. Lets the Review
-- Queue's "Section Access Requests" panel query this table directly from
-- the client instead of needing a service-role round trip just to list
-- what's pending.
create policy "approvers can read signup requests" on bbpac_formation_section_signup_requests
  for select to authenticated
  using (
    exists (
      select 1 from bbpac_formation_members m
      where m.auth_user_id = auth.uid() and m.is_approver = true
    )
  );

-- Reuses the existing notify_submission_webhook() function (see the
-- Email notifications section above) -- emails staff via the
-- notify-submission Edge Function, which now has a
-- formatBbpacSectionSignupRequest formatter for this table.
drop trigger if exists bbpac_formation_section_signup_requests_after_insert on bbpac_formation_section_signup_requests;
create trigger bbpac_formation_section_signup_requests_after_insert
  after insert on bbpac_formation_section_signup_requests
  for each row execute function notify_submission_webhook();

-- Section head vs. worker. Both can still edit items in their section --
-- the existing bbpac_formation_is_section_owner() RLS check already allows
-- any listed owner regardless of role, and that's correct: workers need to
-- actually do the work. What role adds is delegation: a head can bring on
-- workers for their own section directly, via the manage-section-worker
-- Edge Function below, without a Table Editor round-trip through staff for
-- every single addition. Promoting/removing a HEAD stays staff-only.
alter table bbpac_formation_section_owners
  add column if not exists role text not null default 'worker' check (role in ('head', 'worker'));

-- Backfill: the 3 rows that exist today were each the sole/original
-- assignment for their section -- correctly heads, not workers.
update bbpac_formation_section_owners set role = 'head';

create or replace function bbpac_formation_is_section_head(p_section_no int)
returns boolean
language sql
security definer
set search_path = ''
stable
as $$
  select exists (
    select 1 from public.bbpac_formation_section_owners so
    join public.bbpac_formation_members m on m.id = so.member_id
    where so.section_no = p_section_no and so.role = 'head' and m.auth_user_id = auth.uid()
  );
$$;

revoke execute on function bbpac_formation_is_section_head(int) from public, anon;

-- ─────────────────────────────────────────────────────────────────────────
-- Review/approval workflow for Matrix items
-- ─────────────────────────────────────────────────────────────────────────
-- A worker/head's "done" isn't done until a team leader approves it --
-- Save is a draft; Submit for Review moves review_status to
-- pending_review; only the review-item-submission Edge Function (running
-- as service_role) may ever move review_status to approved/rejected, or
-- progress_status to complete/reviewed_no_change. Approvers are an
-- opt-in, section-agnostic pool (bbpac_formation_members.is_approver) --
-- any current section head can opt in to approve ANY section's
-- submissions, not just their own, so one person's absence never
-- bottlenecks the whole matrix. Self-review is blocked in the Edge
-- Function, not here.
alter table bbpac_formation_matrix_items
  add column if not exists review_status text not null default 'not_submitted'
    check (review_status in ('not_submitted', 'pending_review', 'approved', 'rejected')),
  add column if not exists proposed_status text
    check (proposed_status in ('complete', 'reviewed_no_change')),
  add column if not exists submitted_by uuid references bbpac_formation_members(id),
  add column if not exists submitted_at timestamptz,
  add column if not exists reviewed_by uuid references bbpac_formation_members(id),
  add column if not exists reviewed_at timestamptz,
  add column if not exists review_note text;

create index if not exists bbpac_formation_matrix_items_review_status_idx
  on bbpac_formation_matrix_items (review_status);

alter table bbpac_formation_members
  add column if not exists is_approver boolean not null default false;

-- The same is_approver pool above also gates the approve-section-signup
-- Edge Function (Join a Section requests) -- one opt-in flag covers both
-- "approve an item update" and "approve a new section owner."

-- Enforces the approval gate at the database level, not just in the UI:
-- a client can freely move an item into pending_review (and must submit
-- as themselves), but only a service_role-authenticated request (i.e.
-- review-item-submission) may ever set review_status to approved/
-- rejected, or progress_status to complete/reviewed_no_change. Verified
-- live: a simulated authenticated (non-service) request attempting
-- review_status = 'approved' directly raises this exception.
create or replace function bbpac_formation_guard_item_review_transition()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if NEW.review_status is distinct from OLD.review_status
     and NEW.review_status in ('approved', 'rejected')
     and auth.role() <> 'service_role' then
    raise exception 'review_status can only move to approved/rejected through a real review.';
  end if;

  if NEW.progress_status is distinct from OLD.progress_status
     and NEW.progress_status in ('complete', 'reviewed_no_change')
     and auth.role() <> 'service_role' then
    raise exception 'progress_status can only reach complete/reviewed_no_change through an approved review.';
  end if;

  if NEW.review_status = 'pending_review' and OLD.review_status is distinct from NEW.review_status then
    if NEW.submitted_by is null or not exists (
      select 1 from public.bbpac_formation_members m
      where m.id = NEW.submitted_by and m.auth_user_id = auth.uid()
    ) then
      raise exception 'submitted_by must be your own member record.';
    end if;
  end if;

  return NEW;
end;
$$;

drop trigger if exists bbpac_formation_matrix_items_guard_review on bbpac_formation_matrix_items;
create trigger bbpac_formation_matrix_items_guard_review
  before update on bbpac_formation_matrix_items
  for each row execute function bbpac_formation_guard_item_review_transition();

-- One-time backfill: self-resolved items (our_proposed_resolution
-- written from precedent) previously left proposed_state blank, forcing
-- a volunteer to retype what the team already knew. Only touches rows
-- that were actually still blank -- never stomps a volunteer's own edit.
update bbpac_formation_matrix_items
set proposed_state = our_proposed_resolution
where proposed_state is null and our_proposed_resolution is not null;

-- ─────────────────────────────────────────────────────────────────────────
-- Section 28: Track A's New Park (Gate 0 Recognition Dossier) items,
-- folded into the Matrix
-- ─────────────────────────────────────────────────────────────────────────
-- Track A's 17-item recognition dossier (NP-01..NP-17, narrated on
-- bbpac/organization/new-park/path-to-formation.html) previously existed
-- only as static HTML -- no volunteer could claim an item, no action-item
-- checklist, no blocking-dependency detection, and no structured
-- stakeholder tracking, unlike every Track B section which gets all of
-- that for free through My Section / Join a Section / matrix.html (all
-- three are generic and section_no-driven, so this insert alone is the
-- entire fix -- no app code changed). item_no 750-766, immediately after
-- the existing 1-749 range. source_ref preserves the original NP-xx ID.
-- NP-15 stays a pointer (its own our_proposed_resolution says so
-- explicitly) rather than a duplicate of the Bylaws already tracked at
-- Item #3; NP-14 finally gets the Matrix item its own card used to say
-- was missing. bbpac_formation_documents' separate NP-* rows (track='A')
-- are untouched -- they feed the Version Log and doc-ref linkification,
-- not volunteer workflow, and this insert doesn't replace them.
insert into bbpac_formation_matrix_items
  (item_no, source_ref, section_no, section_title, domain, item_label, investigation, classification, current_state, proposed_state, dependency, depends_on_item_nos, our_proposed_resolution, progress_status)
values
  (750, 'NP-01', 28, 'New Park Recognition Dossier (Track A)', 'New Park Formation',
   'Formal Petition for Recognition',
   'The principal document Track A''s dossier builds toward: a formal petition addressed to CPD''s Legislative & Community Affairs department, the General Superintendent, and the appropriate administrative leadership, asking CPD to recognize 63rd Street Beach as a distinct park/PAC jurisdiction. Everything else in the New Park dossier is either evidence attached to this petition or preparation for what happens once it is answered.',
   'CREATE',
   'Not yet drafted.',
   'A formal petition to CPD, coordinated with Track B''s G0-01 so CPD does not receive two separate, unlinked asks about the same beach from the same committee.',
   'Coordinate with Track B before drafting: G0-01 (Written CPD PAC Eligibility/Jurisdiction Determination, /bbpac/organization/documents/phase-00-gate.html#doc-G0-01) is a separate letter from the same organizing effort, asking CPD a related PAC-jurisdiction question through the Park Supervisor/Area Manager. Confirm whether G0-01 has already been sent, is being sent alongside NP-01, or is intentionally held, and reference that status in NP-01.',
   '{}', null, 'not_started'),

  (751, 'NP-02', 28, 'New Park Recognition Dossier (Track A)', 'New Park Formation',
   'Jurisdiction & Boundary Map',
   'Defines exactly what BBPAC proposes to represent as a distinct unit: the swimming beach, Beach House, courtyards, promenade, dunes/natural area, parking/access areas, adjacent beach-related green space, distance-swim area, non-motorized boat launch, and related public facilities.',
   'CREATE',
   'Full GIS/boundary source list and correction log compiled. Two flagged items need resolving first: the Jackson Park acreage figure, and a conflicting OSM ID for the Beach Dunes.',
   'A drawn jurisdiction/boundary map, requested against the CPD_Parks GIS layer, reconciled with Track B''s G0-02 (PAC Boundary & Asset Scope Map) so both are derived from one shared base map instead of two independently drawn maps that could quietly diverge.',
   'Reconcile with Track B''s G0-02 (/bbpac/organization/documents/phase-00-gate.html#doc-G0-02) — draw one shared base map for the beach complex and derive both the PAC-scope version and the park-boundary version from it.',
   '{}', null, 'in_progress'),

  (752, 'NP-03', 28, 'New Park Recognition Dossier (Track A)', 'New Park Formation',
   'Distinct Identity & Operational Independence Brief',
   'Even JPAC''s own website acknowledges that 63rd Street Beach and Beachhouse is managed separately as a Special Event Venue — a fact central to the case that the site already functions administratively apart from the rest of Jackson Park.',
   'VERIFY',
   'The Special Event Venue claim is known from JPAC''s site, but not yet backed by a citable, current JPAC source page.',
   'A brief citing a confirmed, current JPAC source page for the Special Event Venue designation.',
   null, '{}', null, 'in_progress'),

  (753, 'NP-04', 28, 'New Park Recognition Dossier (Track A)', 'New Park Formation',
   'Historical and Cultural Significance Report',
   'The Beach House dates to 1919; CPD describes the site as the product of South Side residents demanding more beaches. This report documents that history plus Bongo Beach''s own drumming tradition, community history, and contemporary cultural identity.',
   'CREATE',
   'Olmsted''s original 1895 bathing-beach vision, the 1899 canal completion, and the 1914-17 extension leading to the 1919 pavilion are documented on the History page (§1b) with four illustrative, clearly-disclaimed AI-generated images. The drumming-tradition history is not yet compiled directly from community sources — only from published press coverage so far.',
   'A full report combining the Olmsted-era history with a drumming-tradition history compiled directly from community sources.',
   null, '{}', null, 'in_progress'),

  (754, 'NP-05', 28, 'New Park Recognition Dossier (Track A)', 'New Park Formation',
   'Beach-Specific Stewardship Report',
   'CPD identifies approximately 12 acres of native dune and shoreline habitat around the swimming beach, used by more than 200 bird species with threatened/endangered species sightings — a specialized stewardship responsibility considerably different from managing ordinary interior portions of Jackson Park.',
   'CREATE',
   'Headline acreage and species-count figures are known; full species/stewardship documentation beyond that is not yet compiled.',
   'A full stewardship report documenting species and habitat detail beyond the headline figures.',
   null, '{}', null, 'in_progress'),

  (755, 'NP-06', 28, 'New Park Recognition Dossier (Track A)', 'New Park Formation',
   'Conditions and Neglect Dossier',
   'Where the community''s lived experience becomes evidence: dated photographs, unresolved maintenance problems, sanitation, Beach House conditions, lighting, restrooms, accessibility, safety, programming deficiencies, vendor problems, capital deficiencies, complaints, work orders, and prior promises. Every condition needs to be proven, not merely asserted.',
   'CREATE',
   'Not yet started.',
   'A dated, photo-documented conditions dossier, logged as issues are observed rather than reconstructed after the fact.',
   null, '{}', null, 'not_started'),

  (756, 'NP-07', 28, 'New Park Recognition Dossier (Track A)', 'New Park Formation',
   'Representation Gap Analysis',
   'A document-by-document review of all 38 publicly posted JPAC meeting minutes (November 2022 - July 2026) against the scale and needs of 63rd Street Beach specifically.',
   'VERIFY',
   'All 38 publicly posted JPAC meeting minutes (Nov 2022 - Jul 2026) reviewed document-by-document.',
   'Completed 2026-08-08. JPAC does engage substantively with the beach — a September 2025 resolution on the drum circle''s parking dispute, a written reply from CPD''s General Superintendent, and annual Earth Day cleanups — but that engagement clusters entirely in a 16-month window; the prior 22 months of minutes reviewed contain no substantive mention of the beach. The honest verdict is structural underrepresentation, not neglect. See the full Representation Gap Analysis: /bbpac-strategy/representation-gap-analysis.html',
   null, '{}',
   'Completed 2026-08-08. JPAC does engage substantively with the beach — a September 2025 resolution on the drum circle''s parking dispute, a written reply from CPD''s General Superintendent, and annual Earth Day cleanups — but that engagement clusters entirely in a 16-month window; the prior 22 months of minutes reviewed contain no substantive mention of the beach. The honest verdict is structural underrepresentation, not neglect. See the full Representation Gap Analysis: /bbpac-strategy/representation-gap-analysis.html',
   'complete'),

  (757, 'NP-08', 28, 'New Park Recognition Dossier (Track A)', 'New Park Formation',
   'South Shore Cultural Center Comparative Case Study',
   'Shows CPD what a dedicated lakefront-site PAC can accomplish: cultural programming, fundraising, preservation advocacy, volunteer committees, buildings-and-grounds advocacy, and community participation.',
   'VERIFY',
   'Captured.',
   'Captured in the History page (§5) and the staff site''s South Shore partner deck — used as a comparator for what a dedicated lakefront-site PAC can accomplish, not as a classification precedent (see History §5 for that distinction).',
   null, '{}',
   'Captured in the History page (§5) and the staff site''s South Shore partner deck — used as a comparator for what a dedicated lakefront-site PAC can accomplish, not as a classification precedent (see History §5 for that distinction).',
   'complete'),

  (758, 'NP-09', 28, 'New Park Recognition Dossier (Track A)', 'New Park Formation',
   'Comparable CPD Classification Precedents',
   'South Park''s division into Jackson Park, Washington Park, and the Midway Plaisance; Maggie Daley Park within Grant Park; Seneca Park #1242; the Rutherford Sayre consolidation; Lane Beach Park #1265; and the voided Chase Avenue Beach #1250.',
   'VERIFY',
   'Captured.',
   'Built out fully on the History page, each precedent labeled with a verification status (confirmed/partial/pending); underlying paper-trail research is in the staff site''s Precedent Library.',
   null, '{}',
   'Built out fully on the History page, each precedent labeled with a verification status (confirmed/partial/pending); underlying paper-trail research is in the staff site''s Precedent Library.',
   'complete'),

  (759, 'NP-10', 28, 'New Park Recognition Dossier (Track A)', 'New Park Formation',
   'Community Support Petition',
   'Not an internet petition with vague signatures — needs names, ZIP codes/community connection, relationship to the beach, and explicit, verifiable support for independent recognition.',
   'CREATE',
   'Not yet started.',
   'A verifiable, name-and-ZIP-level community support petition.',
   null, '{}', null, 'not_started'),

  (760, 'NP-11', 28, 'New Park Recognition Dossier (Track A)', 'New Park Formation',
   'Organizational Endorsements',
   'Block clubs, cultural organizations, environmental groups, historical organizations, youth organizations, beach users, swimmers, nearby institutions, businesses, and other legitimate stakeholders.',
   'CREATE',
   'Not yet started.',
   'A set of organizational endorsement letters from legitimate community stakeholders.',
   null, '{}', null, 'not_started'),

  (761, 'NP-12', 28, 'New Park Recognition Dossier (Track A)', 'New Park Formation',
   'Elected/Public Official Support Letters',
   'Political support matters, but the request should be framed as an administrative-governance and community-representation issue rather than a partisan one.',
   'COORDINATE',
   'Contingent on the 5th Ward Alderman''s office being briefed and agreeing to champion the effort — briefing has not yet happened.',
   'Support letters from elected/public officials, obtained after the Alderman''s office is briefed.',
   null, '{}', null, 'not_started'),

  (762, 'NP-13', 28, 'New Park Recognition Dossier (Track A)', 'New Park Formation',
   'Founders & Community Leadership Roster',
   'Demonstrates that this is already an organized, credible, broad-based effort rather than one person''s request.',
   'CREATE',
   'Not yet started.',
   'A roster of founders and community leadership.',
   null, '{}', null, 'not_started'),

  (763, 'NP-14', 28, 'New Park Recognition Dossier (Track A)', 'New Park Formation',
   'Proposed Mission and Scope (One Page)',
   'A one-page, plain-language statement of what a 63rd Street Beach advisory body would actually stand for: stewardship, safety, historic preservation, cultural programming, accessibility, environmental protection, accountability, and representation — drafted so it can travel with the recognition case itself.',
   'CREATE',
   'Draft complete, but three separate, unreconciled phrasings of the same mission/scope idea exist: this one-pager, Bylaws Article 2 / "Name, Purpose & Mission" (Matrix Item #3, doc 2-04), and Track B''s Founding Project Charter (G0-06). NP-14''s eight themes overlap substantially but not exactly with Article 2''s stewardship/programming/safety-culture/accessibility framing, and none of the three has been checked against the other two or adopted by the Founding Committee.',
   'A single mission/scope formulation reconciled across this one-pager, Bylaws Article 2 (Item #3), and G0-06''s Founding Project Charter — with NP-14''s extra themes (historic preservation, environmental protection, accountability) folded into Article 2''s language rather than left as a second, competing purpose statement — adopted by the Founding Committee and used identically across every CPD-facing letter and public-facing material.',
   'Reconcile with Bylaws Article 2 / Matrix Item #3 (Bylaws) and Track B''s Founding Project Charter (G0-06, /bbpac/organization/documents/phase-00-gate.html#doc-G0-06) before adoption.',
   '{3}', null, 'in_progress'),

  (764, 'NP-15', 28, 'New Park Recognition Dossier (Track A)', 'New Park Formation',
   'Draft Bylaws (Reference Pointer)',
   'Reviewers evaluating a park-classification request reasonably ask whether the community behind it has already organized real internal governance. This entry exists to answer that honestly, without duplicating Track B''s own Bylaws.',
   'COORDINATE',
   'A full 30-article draft (Track B doc 2-02) exists, modeled on CPD''s PAC Bylaw Template plus the published bylaws of JPAC, Horner Park Advisory Council, and Welles Park Advisory Council — not yet adopted by the membership or confirmed by CPD. See Matrix Item #3 for the live current/proposed record.',
   'Pointer only — no independent Track A drafting. The full 30-article draft Bylaws (Track B doc 2-02) live under Track B; see Matrix Item #3 (Bylaws) and Track B Phase 2 for the actual content and current/proposed state. Keep this pointer current if Track B''s Bylaws status or Matrix Item #3 changes; never restate Bylaws content here from memory.',
   'Mirrors Track B''s Phase 2 exactly — do not draft a separate version here. See /bbpac/organization/documents/phase-02-governance-bylaws.html or Matrix Item #3 for the live record.',
   '{3}',
   'Pointer only — no independent Track A drafting. The full 30-article draft Bylaws (Track B doc 2-02) live under Track B; see Matrix Item #3 (Bylaws) and Track B Phase 2 for the actual content and current/proposed state. Keep this pointer current if Track B''s Bylaws status or Matrix Item #3 changes; never restate Bylaws content here from memory.',
   'complete'),

  (765, 'NP-16', 28, 'New Park Recognition Dossier (Track A)', 'New Park Formation',
   'Formal Request for Written CPD Determination',
   'The single most consequential ask in the New Park dossier: get CPD to answer, in writing, six specific questions rather than leave the classification question ambiguous forever — (1) is 63rd Street Beach eligible for independent PAC representation, (2) if not, is inclusion in Jackson Park No. 19 the sole reason, (3) what officer/body can designate a distinct park/administrative unit, (4) what procedure is required, (5) who can approve a facility-specific PAC, and (6) if current policy prohibits it, what process amends that policy.',
   'CREATE',
   'Six questions drafted; not yet sent.',
   'A formal transmittal to CPD, sent alongside NP-01 and coordinated with Track B''s G0-01, converting an amorphous bureaucratic barrier into a specific decision that can be addressed, appealed politically, or presented to the Board.',
   'Substantial overlap with Track B''s G0-01 (/bbpac/organization/documents/phase-00-gate.html#doc-G0-01) — either fold NP-16''s six questions into a single joint transmittal alongside NP-01 and G0-01, or make sure each letter explicitly names and attaches the other before it goes out.',
   '{}', null, 'in_progress'),

  (766, 'NP-17', 28, 'New Park Recognition Dossier (Track A)', 'New Park Formation',
   'CPD Park-Classification Determination Record',
   'Once CPD responds to NP-01/NP-16, this record captures the determination permanently and in writing: date, CPD department/contact, outcome selected, new park number/administrative unit ID if any, approved boundary, conditions attached, effective date, relationship to G0-04''s outcome, and next required step.',
   'CREATE',
   'Template ready. Cannot be completed until CPD responds to NP-01 and NP-16.',
   'A completed determination record, cross-filed with G0-04 (CPD-Approved Representation Structure Memorandum) in the Corporate Records Book/Minute Book (Phase 5) and the PAC Binder (Phase 6), so both tracks'' outcomes are read side by side.',
   'Mirrors Track B''s G0-04 (/bbpac/organization/documents/phase-00-gate.html#doc-G0-04) — record here whether this determination resolves, supersedes, or runs independently of G0-01''s PAC-jurisdiction answer.',
   '{750,765}', null, 'in_progress')

on conflict (item_no) do nothing;

-- Stakeholder links for the Section 28 items, reusing the existing
-- registry (several rows already named these NP items by number in their
-- jurisdiction_summary before this fold even happened).
insert into bbpac_formation_item_stakeholders (item_no, stakeholder_id, relationship_type, confidence)
select v.item_no, s.id, v.relationship_type, 'inferred'
from (values
  (750, 'cpd-lca', 'must_approve'),
  (750, 'cpd-general-superintendent', 'must_approve'),
  (751, 'cpd-planning-development', 'has_jurisdiction'),
  (752, 'bongo-beach-founding-committee', 'has_jurisdiction'),
  (753, 'bongo-beach-founding-committee', 'has_jurisdiction'),
  (754, 'cpd-natural-areas', 'has_jurisdiction'),
  (755, 'bongo-beach-founding-committee', 'has_jurisdiction'),
  (759, 'bongo-beach-founding-committee', 'has_jurisdiction'),
  (760, 'bongo-beach-founding-committee', 'has_jurisdiction'),
  (761, 'ald-5th-ward', 'must_approve'),
  (762, 'bongo-beach-founding-committee', 'has_jurisdiction'),
  (765, 'cpd-lca', 'must_approve'),
  (765, 'cpd-general-superintendent', 'must_approve')
) as v(item_no, slug, relationship_type)
join bbpac_formation_stakeholders s on s.slug = v.slug
on conflict (item_no, stakeholder_id) do nothing;

-- ─────────────────────────────────────────────────────────────────────────
-- Per-item action checklist
-- ─────────────────────────────────────────────────────────────────────────
-- Current state / Proposed state are the known record -- what's true,
-- what we're aiming for -- not a volunteer's fill-in-the-blank task. The
-- actual work is this checklist: concrete, checkable steps that close the
-- gap between the two. "Complete" means every action item here is done.
create table if not exists bbpac_formation_item_actions (
  id uuid primary key default gen_random_uuid(),
  item_no int not null references bbpac_formation_matrix_items(item_no) on delete cascade,
  seq int not null default 0,
  description text not null,
  status text not null default 'todo' check (status in ('todo', 'doing', 'done')),
  done_by uuid references bbpac_formation_members(id),
  done_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table bbpac_formation_item_actions enable row level security;

-- Free-text record of what actually happened when an action item was
-- worked (e.g. "left voicemail 8/11" or "spoke with Maria, she said...")
-- -- done_by/done_at alone only says who checked the box and when, not
-- what was learned. SUPERSEDED by bbpac_formation_item_action_logs below:
-- a single column that gets overwritten on every save can't hold a running
-- history across the hundreds of contact attempts a single action item can
-- accumulate over years. Column kept (not dropped) only so the two legacy
-- notes that existed before the log table aren't orphaned; the app no
-- longer reads or writes it.
alter table bbpac_formation_item_actions
  add column if not exists note text;

create policy "Allow anon read" on bbpac_formation_item_actions for select to anon using (true);
create policy "authenticated read" on bbpac_formation_item_actions for select to authenticated using (true);

-- Same scoping as item_stakeholders: only owners of the section that item
-- belongs to may add/check off/edit its action items.
create policy "section owners can manage action items for their items" on bbpac_formation_item_actions
  for all to authenticated
  using (bbpac_formation_is_section_owner_of_item(item_no))
  with check (bbpac_formation_is_section_owner_of_item(item_no));

grant select on bbpac_formation_item_actions to anon, authenticated;
grant insert, update, delete on bbpac_formation_item_actions to authenticated;

drop trigger if exists bbpac_formation_item_actions_versioned on bbpac_formation_item_actions;
create trigger bbpac_formation_item_actions_versioned
  after insert or update on bbpac_formation_item_actions
  for each row execute function bbpac_formation_record_version();

drop trigger if exists bbpac_formation_item_actions_touch on bbpac_formation_item_actions;
create trigger bbpac_formation_item_actions_touch
  before update on bbpac_formation_item_actions
  for each row execute function bbpac_formation_set_updated_at();

create index if not exists bbpac_formation_item_actions_item_idx on bbpac_formation_item_actions (item_no);

-- Turns each action item's single overwritable note (above) into a real,
-- append-only running log: one row per entry, timestamped, attributed to
-- whoever wrote it, kept forever. A single action item on a long-running
-- civic process (calls, FOIA follow-ups, escalations) can accumulate
-- dozens to hundreds of entries over years -- shown in My Section and the
-- Review Queue's action-item trail as a scrollable/searchable history,
-- not a single blob that loses everything on the next save.
create table if not exists bbpac_formation_item_action_logs (
  id uuid primary key default gen_random_uuid(),
  action_id uuid not null references bbpac_formation_item_actions(id) on delete cascade,
  member_id uuid references bbpac_formation_members(id),
  body text not null,
  created_at timestamptz not null default now()
);

alter table bbpac_formation_item_action_logs enable row level security;

-- Same public-transparency stance as every other bbpac_formation_* table --
-- the log itself is not sensitive, and matrix.html/review-queue.html read
-- action-item history the same way anon visitors can.
create policy "Allow anon read" on bbpac_formation_item_action_logs for select to anon using (true);
create policy "authenticated read" on bbpac_formation_item_action_logs for select to authenticated using (true);
grant select on bbpac_formation_item_action_logs to anon, authenticated;

-- Only an owner of the section that this action's item belongs to may add
-- an entry -- same scoping as bbpac_formation_item_actions itself, just
-- resolved through the action row to its item_no.
create or replace function bbpac_formation_is_section_owner_of_action(p_action_id uuid)
returns boolean
language sql
security definer
set search_path = ''
stable
as $$
  select exists (
    select 1 from public.bbpac_formation_item_actions a
    where a.id = p_action_id and public.bbpac_formation_is_section_owner_of_item(a.item_no)
  );
$$;

revoke execute on function bbpac_formation_is_section_owner_of_action(uuid) from public, anon;

-- Deliberately INSERT-only -- no update/delete policy. This is a log, not
-- a note: a mistaken entry gets corrected by adding a new entry that says
-- so, not by editing history, so nobody reading this three years later has
-- to wonder whether an entry was quietly altered after the fact.
create policy "section owners can add log entries for their items" on bbpac_formation_item_action_logs
  for insert to authenticated
  with check (bbpac_formation_is_section_owner_of_action(action_id));

grant insert on bbpac_formation_item_action_logs to authenticated;

create index if not exists bbpac_formation_item_action_logs_action_idx
  on bbpac_formation_item_action_logs (action_id, created_at desc);

-- Full-text search over the log body -- once a single action item has
-- accumulated 50-100+ entries, someone needs to be able to find "the time
-- we discussed the FOIA fee waiver" without reading the whole history top
-- to bottom.
create index if not exists bbpac_formation_item_action_logs_body_search_idx
  on bbpac_formation_item_action_logs using gin (to_tsvector('english', body));

-- Backfill: the only two notes that existed under the old single-note
-- model, preserved as the first log entry for their action rather than
-- lost. Author is unknown for these two (the old note-save path never
-- recorded who wrote it -- exactly the gap this table closes going
-- forward). Guarded so re-running schema.sql never double-inserts.
insert into bbpac_formation_item_action_logs (action_id, member_id, body, created_at)
select a.id, null, a.note, a.updated_at
from bbpac_formation_item_actions a
where a.note is not null and a.note != ''
  and not exists (
    select 1 from bbpac_formation_item_action_logs l where l.action_id = a.id
  );

-- Seed exactly one starting action item per matrix item, classified the
-- same way the guidance box already is (self-resolved / external /
-- fieldwork / unknown) -- so nobody ever opens an item to an empty
-- checklist. Idempotent: skips any item that already has an action.
insert into bbpac_formation_item_actions (item_no, seq, description)
select
  mi.item_no,
  1,
  case
    when mi.our_proposed_resolution is not null then
      'Review the proposed answer above, confirm it still holds, then submit for review.'
    when ext.names is not null then
      'Contact ' || ext.names || ' and find out how this actually works today, then update Current state and Proposed state above.'
    when field.item_no is not null then
      'Go check this yourself (walk the site, look at a public record), then update Current state and Proposed state above.'
    else
      'Identify who at CPD or the city would know about this.'
  end
from bbpac_formation_matrix_items mi
left join (
  select ios.item_no, string_agg(distinct s.name, ', ') as names
  from bbpac_formation_item_stakeholders ios
  join bbpac_formation_stakeholders s on s.id = ios.stakeholder_id
  where ios.relationship_type in ('has_jurisdiction', 'must_approve') and s.name <> 'Bongo Beach Founding Committee'
  group by ios.item_no
) ext on ext.item_no = mi.item_no
left join (
  select distinct ios.item_no
  from bbpac_formation_item_stakeholders ios
  join bbpac_formation_stakeholders s on s.id = ios.stakeholder_id
  where ios.relationship_type in ('has_jurisdiction', 'must_approve') and s.name = 'Bongo Beach Founding Committee'
) field on field.item_no = mi.item_no
where not exists (select 1 from bbpac_formation_item_actions a where a.item_no = mi.item_no);

-- Current state / Proposed state must never read as an empty invitation to
-- guess -- an honest, database-backed statement instead, for items that
-- are not already self-resolved (those already carry our_proposed_resolution
-- and its backfilled proposed_state from the prior pass). Only fills what
-- was actually null; never overwrites real content.
update bbpac_formation_matrix_items
set current_state = 'Not yet determined — this is your 1st action item - see below.'
where current_state is null and our_proposed_resolution is null;

update bbpac_formation_matrix_items
set proposed_state = 'Not yet drafted — the target outcome for this item will be defined by the planning team.'
where proposed_state is null and our_proposed_resolution is null;

-- Section signup request decision emails: an AFTER UPDATE trigger on
-- bbpac_formation_section_signup_requests (fires when status moves from
-- 'pending' to 'approved' or 'declined') calls the deployed
-- notify-section-request-decision Edge Function via pg_net, emailing the
-- requester either way -- closing the gap where approving/declining a
-- request via the Table Editor previously changed a column with nobody
-- outside staff ever knowing it happened. The trigger function
-- (bbpac_formation_notify_section_request_decision) is intentionally NOT
-- reproduced here: it embeds a shared webhook secret (checked by the Edge
-- Function to reject unauthenticated calls to its public URL) that must
-- never be committed to git. It was applied directly against the database
-- instead. If it ever needs to be recreated: a plpgsql function, security
-- definer, that does `if OLD.status = 'pending' and NEW.status in
-- ('approved','declined') then perform net.http_post(url :=
-- '<function-url>', headers := jsonb_build_object('Content-Type',
-- 'application/json', 'x-webhook-secret', '<secret>'), body :=
-- jsonb_build_object('record', row_to_json(NEW))); end if;`, attached as an
-- AFTER UPDATE trigger on bbpac_formation_section_signup_requests. The
-- secret is also stored as the Edge Function's SECTION_DECISION_WEBHOOK_SECRET
-- environment secret (`supabase secrets set`).

-- ─────────────────────────────────────────────────────────────────────────
-- Section signup gaps: partial-approval accuracy + duplicate-request guard
-- ─────────────────────────────────────────────────────────────────────────
-- requested_sections is (and stays) the original ask. granted_sections is
-- what an approver actually checked in the Review Queue (see
-- approve-section-signup) -- can be a real subset when an approver
-- unchecks a section. notify-section-request-decision reads
-- granted_sections for 'approved' rows so the confirmation email never
-- tells an applicant they got a section that wasn't actually granted.
alter table bbpac_formation_section_signup_requests
  add column if not exists granted_sections int[];

-- Refuses (or trims) a signup request that duplicates something already
-- true: a section the same email already owns, or a section the same
-- email already has a *pending* request for. Trims rather than
-- blanket-rejects on partial overlap -- requesting sections 6 and 9 when
-- you already own 6 still submits a real request for 9 alone. Runs as
-- the table owner (security definer), not the anon submitter, so it can
-- read bbpac_formation_members / bbpac_formation_section_owners even
-- though anon has no select grant on either -- same "guard trigger with
-- elevated read" pattern as bbpac_formation_guard_item_review_transition
-- above.
create or replace function bbpac_formation_guard_section_signup_duplicate()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_owned int[];
  v_pending int[];
  v_remaining int[];
begin
  select coalesce(array_agg(so.section_no), '{}') into v_owned
  from public.bbpac_formation_section_owners so
  join public.bbpac_formation_members m on m.id = so.member_id
  where lower(m.email) = lower(NEW.email) and so.section_no = any(NEW.requested_sections);

  select coalesce(array_agg(distinct s), '{}') into v_pending
  from public.bbpac_formation_section_signup_requests r, unnest(r.requested_sections) s
  where lower(r.email) = lower(NEW.email) and r.status = 'pending' and s = any(NEW.requested_sections);

  select coalesce(array_agg(s), '{}') into v_remaining
  from unnest(NEW.requested_sections) s
  where s <> all(v_owned) and s <> all(v_pending);

  if array_length(v_remaining, 1) is null then
    raise exception 'You already own or have a pending request for every section you selected.';
  end if;

  NEW.requested_sections := v_remaining;
  return NEW;
end;
$$;

drop trigger if exists bbpac_formation_section_signup_requests_guard_duplicate on bbpac_formation_section_signup_requests;
create trigger bbpac_formation_section_signup_requests_guard_duplicate
  before insert on bbpac_formation_section_signup_requests
  for each row execute function bbpac_formation_guard_section_signup_duplicate();

-- ─────────────────────────────────────────────────────────────────────────
-- Instant self-serve section join, gated on verified email only
-- ─────────────────────────────────────────────────────────────────────────
-- Replaces the staff-approval wait with the same magic-link email everyone
-- already gets for My Section login -- join-a-section.html sends it
-- immediately on submit (see the file's own comments), and this is what the
-- client calls right after that link comes back with a live session. auth.
-- email()/auth.uid() come from the caller's own verified JWT, never client
-- input, so this can only ever act on the caller's own pending request --
-- same trust model as bbpac_formation_link_my_auth_user() above, extended to
-- also CREATE the member row (that function only links an already-existing
-- one), since a first-time volunteer won't have one yet. Setting status =
-- 'approved' + granted_sections here fires the existing
-- notify-section-request-decision trigger for free -- no separate email
-- code needed, the requester still gets the same "you're approved" email,
-- just no longer gated on someone reading it before the access exists.
create or replace function public.bbpac_formation_claim_sections_via_verified_email()
returns table (section_no int, section_title text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_email text := lower(coalesce(auth.email(), ''));
  v_request record;
  v_member_id uuid;
begin
  if v_email = '' then
    raise exception 'No verified email on this session.';
  end if;

  select * into v_request
  from public.bbpac_formation_section_signup_requests
  where lower(email) = v_email and status = 'pending'
  order by created_at desc
  limit 1;

  if v_request is null then
    raise exception 'No pending section request found for this email. It may already have been claimed, or you may need to submit a new request.';
  end if;

  select id into v_member_id from public.bbpac_formation_members where lower(email) = v_email;
  if v_member_id is null then
    insert into public.bbpac_formation_members (name, email, auth_user_id)
    values (v_request.full_name, v_request.email, auth.uid())
    returning id into v_member_id;
  else
    update public.bbpac_formation_members
      set auth_user_id = coalesce(auth_user_id, auth.uid())
      where id = v_member_id;
  end if;

  insert into public.bbpac_formation_section_owners (section_no, member_id, role)
  select s, v_member_id, 'worker'
  from unnest(v_request.requested_sections) as s
  on conflict (section_no, member_id) do nothing;

  update public.bbpac_formation_section_signup_requests
    set status = 'approved',
        granted_sections = v_request.requested_sections,
        reviewed_at = now(),
        review_note = 'Auto-approved -- email ownership verified via magic link, no staff review'
    where id = v_request.id;

  return query
    select distinct mi.section_no, mi.section_title
    from public.bbpac_formation_matrix_items mi
    where mi.section_no = any(v_request.requested_sections)
    order by mi.section_no;
end;
$$;

grant execute on function public.bbpac_formation_claim_sections_via_verified_email() to authenticated;
revoke execute on function public.bbpac_formation_claim_sections_via_verified_email() from public, anon;

-- ─────────────────────────────────────────────────────────────────────────
-- Stale open-loop item digest ("come back to this")
-- ─────────────────────────────────────────────────────────────────────────
-- Same ADHD-onboarding audit, second finding: a lot of real work here is an
-- open loop with no session-length ending ("call CPD, wait for a callback")
-- and nothing ever forces it back into view except the volunteer's own
-- memory. This isn't a hand-off between two people -- the person who'd know
-- it's time to follow up is the same one who made the call -- so the fix is
-- a scheduled reminder to your own future self, computed here and sent by
-- the notify-stale-items Edge Function (supabase/functions/) on a weekly
-- pg_cron schedule, same net.http_post-with-shared-secret pattern as
-- sync-notion-dancehall/sync-notion-oscars above.
--
-- "Stale" = progress_status = 'in_progress' (started, not finished) and not
-- already mid-review (those are already moving), where nothing has touched
-- it in >= p_stale_days across ANY of the three places real activity
-- actually lands -- matrix_items.updated_at alone would miss "I checked off
-- a step" (touches item_actions.done_at only) or "I logged a call" (touches
-- item_action_logs.created_at only), neither of which touches the item row.
--
-- Exposes other members' emails, so this is service_role-only -- no
-- authenticated/anon grant, unlike almost everything else in this file.
create or replace function public.bbpac_formation_stale_items_for_digest(p_stale_days int default 7)
returns table (
  member_id uuid, member_name text, member_email text,
  item_no int, item_label text, section_no int, section_title text, days_stale int
)
language sql
security definer
set search_path = ''
stable
as $$
  with last_touch as (
    select mi.item_no,
      greatest(
        mi.updated_at,
        coalesce((select max(a.done_at) from public.bbpac_formation_item_actions a where a.item_no = mi.item_no), mi.updated_at),
        coalesce((select max(l.created_at) from public.bbpac_formation_item_action_logs l join public.bbpac_formation_item_actions a2 on a2.id = l.action_id where a2.item_no = mi.item_no), mi.updated_at)
      ) as touched_at
    from public.bbpac_formation_matrix_items mi
    where mi.progress_status = 'in_progress'
      and mi.review_status not in ('pending_review', 'approved')
  )
  select so.member_id, m.name, m.email, mi.item_no, mi.item_label, mi.section_no, mi.section_title,
    extract(day from now() - lt.touched_at)::int as days_stale
  from last_touch lt
  join public.bbpac_formation_matrix_items mi on mi.item_no = lt.item_no
  join public.bbpac_formation_section_owners so on so.section_no = mi.section_no
  join public.bbpac_formation_members m on m.id = so.member_id
  where lt.touched_at < now() - (p_stale_days || ' days')::interval
  order by so.member_id, days_stale desc;
$$;

revoke all on function public.bbpac_formation_stale_items_for_digest(int) from public, anon, authenticated;
grant execute on function public.bbpac_formation_stale_items_for_digest(int) to service_role;

-- The pg_cron schedule that drives the digest weekly (Monday ~10am Chicago)
-- is applied directly against the live project, same as the sync-notion-*
-- jobs above -- it embeds the notify-stale-items Edge Function's URL and its
-- STALE_ITEM_NUDGE_SECRET, neither of which belongs in git. If it ever needs
-- to be recreated: `select cron.schedule('bbpac-nudge-stale-items',
-- '0 15 * * 1', $$ select net.http_post(url := '<notify-stale-items URL>',
-- headers := jsonb_build_object('Content-Type', 'application/json',
-- 'x-webhook-secret', '<STALE_ITEM_NUDGE_SECRET>'), body := '{}'::jsonb)
-- $$);`.

-- ─────────────────────────────────────────────────────────────────────────
-- C. L. Rainford Welding & Fabrication (clrwf/)
-- ─────────────────────────────────────────────────────────────────────────
-- A separate, unrelated business (an Illinois corp, active since 2015) given
-- a site at selassiefest.com/clrwf, same pattern as bbpac/ and
-- JamaicaVillageGH -- shares this Supabase project, kept off the festival
-- nav. Public marketing pages exist to bring work in the door; the real
-- product is the shop-floor Kanban at /clrwf/shop (staff-only) and the
-- plain-language status view at /clrwf/portal (client-only).
--
-- Core design, from the Cradle-to-Grave spec: two lanes, one hard gate.
-- Support Lane (office/materials/maintenance/QC) does everything that has
-- to happen before a torch gets lit; Skilled Lane (welders) only fabricates.
-- A job cannot enter the Skilled Lane (cutting/welding_assembly/finishing)
-- until every required material is staged AND every piece of equipment the
-- job needs is confirmed operational -- enforced below as a real trigger on
-- clrwf_jobs, not just a UI convention, exactly as the spec asks for.

create table if not exists clrwf_clients (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique references auth.users(id) on delete set null,
  name text not null,
  email text not null,
  phone text,
  address text,
  created_at timestamptz not null default now()
);

-- Clients are found-or-created by email (see clrwf_quote_request_to_job
-- below) -- this has to be unique for "find" to mean anything.
create unique index if not exists clrwf_clients_email_uidx on clrwf_clients (lower(email));

create table if not exists clrwf_staff (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique references auth.users(id) on delete set null,
  name text not null,
  email text not null unique,
  role text not null check (role in ('admin', 'office', 'materials', 'maintenance', 'welder', 'qc')),
  -- Only meaningful for welders (see the WIP-limit trigger below), but
  -- harmless to default on every role rather than making it nullable.
  wip_limit int not null default 2,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table clrwf_clients enable row level security;
alter table clrwf_staff enable row level security;

-- A client or staff member can read their own row (to see their own
-- profile after logging in); nobody selects another person's row directly
-- through these base tables.
create policy "clients can read their own row" on clrwf_clients
  for select to authenticated
  using (auth_user_id = auth.uid());

create policy "staff can read their own row" on clrwf_staff
  for select to authenticated
  using (auth_user_id = auth.uid());

create or replace function clrwf_set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists clrwf_staff_touch on clrwf_staff;
create trigger clrwf_staff_touch
  before update on clrwf_staff
  for each row execute function clrwf_set_updated_at();

-- Staff-check helpers, same shape as bbpac_formation_is_section_owner:
-- security definer, read-only, callable only by authenticated users, so RLS
-- policies elsewhere can reference them without every table needing its own
-- copy of the "is this caller an active staff member / admin" logic.
create or replace function clrwf_is_staff()
returns boolean
language sql
security definer
set search_path = ''
stable
as $$
  select exists (
    select 1 from public.clrwf_staff
    where auth_user_id = auth.uid() and active = true
  );
$$;

create or replace function clrwf_is_admin()
returns boolean
language sql
security definer
set search_path = ''
stable
as $$
  select exists (
    select 1 from public.clrwf_staff
    where auth_user_id = auth.uid() and active = true and role = 'admin'
  );
$$;

create or replace function clrwf_current_staff_id()
returns uuid
language sql
security definer
set search_path = ''
stable
as $$
  select id from public.clrwf_staff where auth_user_id = auth.uid() and active = true;
$$;

revoke execute on function clrwf_is_staff() from public, anon;
revoke execute on function clrwf_is_admin() from public, anon;
revoke execute on function clrwf_current_staff_id() from public, anon;
grant execute on function clrwf_is_staff() to authenticated;
grant execute on function clrwf_is_admin() to authenticated;
grant execute on function clrwf_current_staff_id() to authenticated;

-- Staff need this to see whose job is whose on the Shop board (client name
-- embedded via clrwf_jobs' client_id FK) and to actually contact clients --
-- without it, PostgREST's embedded select silently returns nothing for the
-- join, since embedding still respects the joined table's own RLS.
create policy "staff can read all clients" on clrwf_clients
  for select to authenticated
  using (public.clrwf_is_staff());

-- Links a real Supabase Auth signup to a pre-created staff or client row by
-- email -- same "build the structure now, invite people later" pattern as
-- bbpac_formation_link_new_auth_user. Handles both tables in one trigger
-- since both can be pre-created by admin before the person ever logs in.
create or replace function clrwf_link_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.clrwf_staff
    set auth_user_id = new.id
    where lower(email) = lower(new.email) and auth_user_id is null;
  update public.clrwf_clients
    set auth_user_id = new.id
    where lower(email) = lower(new.email) and auth_user_id is null;
  return new;
end;
$$;

drop trigger if exists clrwf_link_new_auth_user_trigger on auth.users;
create trigger clrwf_link_new_auth_user_trigger
  after insert on auth.users
  for each row execute function clrwf_link_new_auth_user();

-- On-demand fallback for the same reason bbpac_formation_link_my_auth_user
-- exists: this site has other independent auth flows sharing the same
-- Supabase Auth users table, so someone's auth.users row may already exist
-- from an unrelated form before they ever log into /clrwf/portal or /shop --
-- the INSERT trigger above only fires once, at that unrelated row's
-- creation. Call this at login time as a self-heal when the by-auth_user_id
-- lookup comes up empty.
create or replace function public.clrwf_link_my_auth_user()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.clrwf_staff
    set auth_user_id = auth.uid()
    where lower(email) = lower(coalesce(auth.email(), '')) and auth_user_id is null;
  update public.clrwf_clients
    set auth_user_id = auth.uid()
    where lower(email) = lower(coalesce(auth.email(), '')) and auth_user_id is null;
end;
$$;

grant execute on function public.clrwf_link_my_auth_user() to authenticated;
revoke execute on function public.clrwf_link_my_auth_user() from public, anon;

-- Self-service quote requests from /clrwf/quote. Write-only for anon, same
-- as every public form table in this file -- an applicant can never read
-- back other applicants' names/emails/photos. pit_configuration holds the
-- structured "Build Your Pit" component selections once that configurator
-- ships on /clrwf/custom/jerk-pits; null for standard jobs or a plain
-- free-text custom request.
create table if not exists clrwf_quote_requests (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  phone text,
  category text not null check (category in ('residential', 'commercial', 'custom-jerk-pit', 'custom-other')),
  description text,
  pit_configuration jsonb,
  budget_range text,
  timeline text,
  photo_paths text[],
  created_at timestamptz not null default now()
);

alter table clrwf_quote_requests enable row level security;

create policy "Allow anon insert" on clrwf_quote_requests for insert to anon with check (true);
grant insert on clrwf_quote_requests to anon;

-- Staff need to see the request that generated a job (photos, budget,
-- timeline, raw description) -- the job row itself only carries what
-- clrwf_quote_request_to_job() below copies over.
create policy "staff can read quote requests" on clrwf_quote_requests
  for select to authenticated
  using (public.clrwf_is_staff());

-- Reuses the existing notify_submission_webhook() function (see the Email
-- notifications section above) -- emails staff via the notify-submission
-- Edge Function once it has a formatter for this table, same as every
-- other public form here.
drop trigger if exists clrwf_quote_requests_after_insert on clrwf_quote_requests;
create trigger clrwf_quote_requests_after_insert
  after insert on clrwf_quote_requests
  for each row execute function notify_submission_webhook();

create table if not exists clrwf_jobs (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references clrwf_clients(id),
  quote_request_id uuid references clrwf_quote_requests(id),
  job_type text not null check (job_type in ('standard', 'custom')),
  category text not null check (category in ('residential', 'commercial', 'custom-jerk-pit', 'custom-other')),
  -- 13 resting stages. The spec's stage 7 ("READY TO FABRICATE gate") is
  -- not a place a job sits -- it's the enforcement point between
  -- equipment_readiness_check and cutting, implemented as a trigger below,
  -- not a stage value.
  stage text not null default 'intake' check (stage in (
    'intake', 'quoted', 'design_signoff', 'materials_sourcing', 'materials_staged',
    'equipment_readiness_check', 'cutting', 'welding_assembly', 'finishing',
    'quality_check', 'ready_for_pickup', 'delivered_invoiced', 'archived'
  )),
  priority text not null default 'standard' check (priority in ('rush', 'standard')),
  materials text,
  pit_configuration jsonb,
  photo_paths text[],
  assigned_to uuid references clrwf_staff(id),
  due_date date,
  -- Feeds /clrwf/gallery and the landing page's rotating feature slot once
  -- a job is Delivered and staff mark it public -- see the Site Spec.
  public_gallery boolean not null default false,
  -- Explicit sign-off, not an inferred default: a job with zero materials-
  -- checklist rows or zero equipment requirements must NOT read as
  -- "nothing to check, therefore ready" (that vacuous-truth reading would
  -- let a job nobody bothered to check skip the gate entirely -- exactly
  -- the failure mode the gate exists to prevent). Set only by
  -- clrwf_confirm_materials_ready()/clrwf_confirm_equipment_ready() below,
  -- which re-verify the checklist/equipment tables themselves before
  -- allowing the confirmation, matching the spec's "not 'probably fine,'
  -- confirmed" language.
  materials_confirmed_by uuid references clrwf_staff(id),
  materials_confirmed_at timestamptz,
  equipment_confirmed_by uuid references clrwf_staff(id),
  equipment_confirmed_at timestamptz,
  -- Informational only, set by clrwf_enforce_gate_and_wip() the first time
  -- it allows Skilled-Lane entry -- NOT the enforcement mechanism itself.
  gate_cleared_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Which equipment a given job actually needs -- what
-- clrwf_job_gate_ready() below checks "all required equipment operational"
-- against. Without this join table "required equipment" has no definition.
create table if not exists clrwf_job_equipment_requirements (
  job_id uuid not null references clrwf_jobs(id) on delete cascade,
  equipment_id uuid not null,
  primary key (job_id, equipment_id)
);

create table if not exists clrwf_job_stage_history (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references clrwf_jobs(id) on delete cascade,
  stage text not null,
  entered_at timestamptz not null default now(),
  exited_at timestamptz
);

create table if not exists clrwf_materials_checklist (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references clrwf_jobs(id) on delete cascade,
  item text not null,
  status text not null default 'needed' check (status in ('needed', 'ordered', 'in_stock', 'staged')),
  staged_by uuid references clrwf_staff(id),
  staged_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists clrwf_equipment (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  status text not null default 'operational' check (status in ('operational', 'scheduled_maintenance', 'down')),
  last_maintenance date,
  next_maintenance_due date,
  hours_since_service numeric not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table clrwf_job_equipment_requirements
  add constraint clrwf_job_equipment_requirements_equipment_fkey
  foreign key (equipment_id) references clrwf_equipment(id) on delete cascade;

create table if not exists clrwf_equipment_maintenance_log (
  id uuid primary key default gen_random_uuid(),
  equipment_id uuid not null references clrwf_equipment(id) on delete cascade,
  performed_by uuid references clrwf_staff(id),
  performed_at timestamptz not null default now(),
  notes text,
  next_due date
);

alter table clrwf_jobs enable row level security;
alter table clrwf_job_equipment_requirements enable row level security;
alter table clrwf_job_stage_history enable row level security;
alter table clrwf_materials_checklist enable row level security;
alter table clrwf_equipment enable row level security;
alter table clrwf_equipment_maintenance_log enable row level security;

-- The whole point of one shared board (per the Kanban spec: "standard and
-- custom work compete for the same welders and floor space") is that every
-- role sees the full floor, not just their own lane -- so read access is
-- any active staff member, full stop. Write access on clrwf_jobs is any
-- active staff member too; the two triggers below (gate + WIP) are what
-- actually enforce the hard rules, not row-level fencing by role, since the
-- spec doesn't ask for per-role column ownership beyond those two gates.
create policy "staff can read all jobs" on clrwf_jobs for select to authenticated using (public.clrwf_is_staff());
create policy "staff can update jobs" on clrwf_jobs for update to authenticated using (public.clrwf_is_staff());
create policy "staff can insert jobs" on clrwf_jobs for insert to authenticated with check (public.clrwf_is_staff());

create policy "staff can read job equipment requirements" on clrwf_job_equipment_requirements for select to authenticated using (public.clrwf_is_staff());
create policy "staff can manage job equipment requirements" on clrwf_job_equipment_requirements for all to authenticated using (public.clrwf_is_staff()) with check (public.clrwf_is_staff());

create policy "staff can read job stage history" on clrwf_job_stage_history for select to authenticated using (public.clrwf_is_staff());

create policy "staff can read materials checklist" on clrwf_materials_checklist for select to authenticated using (public.clrwf_is_staff());
create policy "staff can manage materials checklist" on clrwf_materials_checklist for all to authenticated using (public.clrwf_is_staff()) with check (public.clrwf_is_staff());

create policy "staff can read equipment" on clrwf_equipment for select to authenticated using (public.clrwf_is_staff());
create policy "staff can manage equipment" on clrwf_equipment for all to authenticated using (public.clrwf_is_staff()) with check (public.clrwf_is_staff());

create policy "staff can read equipment maintenance log" on clrwf_equipment_maintenance_log for select to authenticated using (public.clrwf_is_staff());
create policy "staff can insert equipment maintenance log" on clrwf_equipment_maintenance_log for insert to authenticated with check (public.clrwf_is_staff());

create index if not exists clrwf_jobs_stage_idx on clrwf_jobs (stage);
create index if not exists clrwf_jobs_assigned_to_idx on clrwf_jobs (assigned_to);
create index if not exists clrwf_job_stage_history_job_idx on clrwf_job_stage_history (job_id, entered_at desc);
create index if not exists clrwf_materials_checklist_job_idx on clrwf_materials_checklist (job_id);

drop trigger if exists clrwf_jobs_touch on clrwf_jobs;
create trigger clrwf_jobs_touch
  before update on clrwf_jobs
  for each row execute function clrwf_set_updated_at();

drop trigger if exists clrwf_equipment_touch on clrwf_equipment;
create trigger clrwf_equipment_touch
  before update on clrwf_equipment
  for each row execute function clrwf_set_updated_at();

-- Finds or creates the client by email, then drops the new job straight
-- into Intake -- this is what makes "/quote submission -> row auto-created
-- in Intake" (Site Spec) true without a staff approval step in between; a
-- quote request isn't a privileged grant like bbpac's section signups are,
-- it's just an inbound lead.
create or replace function clrwf_quote_request_to_job()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_client_id uuid;
begin
  insert into public.clrwf_clients (name, email)
    values (new.full_name, new.email)
    on conflict (lower(email)) do nothing;

  select id into v_client_id from public.clrwf_clients where lower(email) = lower(new.email);

  insert into public.clrwf_jobs (
    client_id, quote_request_id, job_type, category, stage,
    materials, pit_configuration, photo_paths
  ) values (
    v_client_id, new.id,
    case when new.category like 'custom%' then 'custom' else 'standard' end,
    new.category, 'intake',
    new.description, new.pit_configuration, new.photo_paths
  );

  return new;
end;
$$;

drop trigger if exists clrwf_quote_requests_to_job on clrwf_quote_requests;
create trigger clrwf_quote_requests_to_job
  after insert on clrwf_quote_requests
  for each row execute function clrwf_quote_request_to_job();

-- Keeps clrwf_job_stage_history accurate with zero client-side bookkeeping:
-- closes out the previous open row (if any) and opens a new one every time
-- a job is created or its stage actually changes. This is what lets a
-- later dashboard answer "where is time-to-completion actually being lost"
-- (Kanban spec, section 6) instead of guessing.
create or replace function clrwf_track_job_stage_history()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if TG_OP = 'UPDATE' and new.stage is distinct from old.stage then
    update public.clrwf_job_stage_history
      set exited_at = now()
      where job_id = new.id and exited_at is null;
  end if;

  if TG_OP = 'INSERT' or new.stage is distinct from old.stage then
    insert into public.clrwf_job_stage_history (job_id, stage) values (new.id, new.stage);
  end if;

  return new;
end;
$$;

drop trigger if exists clrwf_jobs_track_stage_history on clrwf_jobs;
create trigger clrwf_jobs_track_stage_history
  after insert or update of stage on clrwf_jobs
  for each row execute function clrwf_track_job_stage_history();

-- Whether both halves of the gate have been explicitly confirmed -- the
-- actual definition of "the gate." Deliberately NOT inferred from checklist/
-- equipment emptiness (a job with zero checklist rows is not "nothing to
-- stage, therefore ready" -- it's "nobody has checked yet"). The two
-- confirm functions below are the only way these flags get set, and each
-- re-verifies the real checklist/equipment state before allowing it.
create or replace function clrwf_job_gate_ready(p_job_id uuid)
returns boolean
language sql
security definer
set search_path = ''
stable
as $$
  select materials_confirmed_at is not null and equipment_confirmed_at is not null
  from public.clrwf_jobs where id = p_job_id;
$$;

revoke execute on function clrwf_job_gate_ready(uuid) from public, anon;
grant execute on function clrwf_job_gate_ready(uuid) to authenticated;

-- Materials/Prep staff call this once every checklist item for the job is
-- genuinely staged -- re-checked here, not just trusted, so a stale UI
-- can't confirm a job that quietly regressed. Raises rather than silently
-- no-ops if called too early, since a confirm button that fails silently
-- would be worse than no button at all.
create or replace function clrwf_confirm_materials_ready(p_job_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.clrwf_is_staff() then
    raise exception 'Only staff can confirm materials readiness.';
  end if;
  if exists (select 1 from public.clrwf_materials_checklist where job_id = p_job_id and status <> 'staged') then
    raise exception 'Job % still has materials that are not staged.', p_job_id;
  end if;
  update public.clrwf_jobs
    set materials_confirmed_by = public.clrwf_current_staff_id(), materials_confirmed_at = now()
    where id = p_job_id;
end;
$$;

-- Maintenance staff call this once every piece of equipment the job needs
-- is confirmed operational -- same re-check-don't-trust reasoning as above.
create or replace function clrwf_confirm_equipment_ready(p_job_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.clrwf_is_staff() then
    raise exception 'Only staff can confirm equipment readiness.';
  end if;
  if exists (
    select 1 from public.clrwf_job_equipment_requirements jer
    join public.clrwf_equipment e on e.id = jer.equipment_id
    where jer.job_id = p_job_id and e.status <> 'operational'
  ) then
    raise exception 'Job % still has required equipment that is not operational.', p_job_id;
  end if;
  update public.clrwf_jobs
    set equipment_confirmed_by = public.clrwf_current_staff_id(), equipment_confirmed_at = now()
    where id = p_job_id;
end;
$$;

revoke execute on function clrwf_confirm_materials_ready(uuid) from public, anon;
revoke execute on function clrwf_confirm_equipment_ready(uuid) from public, anon;
grant execute on function clrwf_confirm_materials_ready(uuid) to authenticated;
grant execute on function clrwf_confirm_equipment_ready(uuid) to authenticated;

-- Un-confirming: if the checklist or equipment status changes after
-- confirmation (e.g. a staged item gets bumped back to "ordered", or a
-- machine goes down), the stale confirmation must not silently survive --
-- otherwise the gate could still read "ready" against a checklist/equipment
-- state that's no longer true.
create or replace function clrwf_unconfirm_materials_on_checklist_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.clrwf_jobs
    set materials_confirmed_by = null, materials_confirmed_at = null
    where id = coalesce(new.job_id, old.job_id) and materials_confirmed_at is not null;
  return coalesce(new, old);
end;
$$;

drop trigger if exists clrwf_materials_checklist_unconfirm on clrwf_materials_checklist;
create trigger clrwf_materials_checklist_unconfirm
  after insert or update or delete on clrwf_materials_checklist
  for each row execute function clrwf_unconfirm_materials_on_checklist_change();

create or replace function clrwf_unconfirm_equipment_on_status_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.status <> 'operational' then
    update public.clrwf_jobs j
      set equipment_confirmed_by = null, equipment_confirmed_at = null
      where equipment_confirmed_at is not null
        and exists (
          select 1 from public.clrwf_job_equipment_requirements jer
          where jer.job_id = j.id and jer.equipment_id = new.id
        );
  end if;
  return new;
end;
$$;

drop trigger if exists clrwf_equipment_unconfirm on clrwf_equipment;
create trigger clrwf_equipment_unconfirm
  after update of status on clrwf_equipment
  for each row execute function clrwf_unconfirm_equipment_on_status_change();

-- The hard gate (Kanban spec section 1/3: "not a suggestion, it's a hard
-- stage the board enforces") plus the WIP limit (section 7). Both are
-- enforced here, at the database layer, exactly like
-- bbpac_formation_guard_item_review_transition -- a client bug or a direct
-- Table Editor drag can't bypass either rule.
create or replace function clrwf_enforce_gate_and_wip()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_skilled_stages text[] := array['cutting', 'welding_assembly', 'finishing'];
  v_in_progress_count int;
begin
  -- Gate: only checked on the one transition that matters -- entering the
  -- Skilled Lane from outside it. Bouncing backward (QC fail -> Finishing/
  -- Welding) or moving laterally within the Skilled Lane never re-checks
  -- the gate, since the job already cleared it once.
  if new.stage = any(v_skilled_stages) and not (old.stage = any(v_skilled_stages)) then
    if not public.clrwf_job_gate_ready(new.id) then
      raise exception 'Job % cannot enter the Skilled Lane: materials are not fully staged or required equipment is not operational.', new.id;
    end if;
    if new.gate_cleared_at is null then
      new.gate_cleared_at = now();
    end if;
  end if;

  -- WIP limit: only checked when a job is being placed into the Skilled
  -- Lane with an assignee -- protects a welder from self-inflicted
  -- context-switching across too many half-finished jobs at once.
  if new.stage = any(v_skilled_stages) and new.assigned_to is not null
     and not (old.stage = any(v_skilled_stages) and old.assigned_to = new.assigned_to) then
    select count(*) into v_in_progress_count
    from public.clrwf_jobs
    where assigned_to = new.assigned_to and stage = any(v_skilled_stages) and id <> new.id;

    if v_in_progress_count >= (select wip_limit from public.clrwf_staff where id = new.assigned_to) then
      raise exception 'Staff member % is already at their work-in-progress limit.', new.assigned_to;
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists clrwf_jobs_guard_gate_and_wip on clrwf_jobs;
create trigger clrwf_jobs_guard_gate_and_wip
  before update of stage on clrwf_jobs
  for each row execute function clrwf_enforce_gate_and_wip();

-- Client-facing, plain-language status view for /clrwf/portal. Filters to
-- the caller's own jobs via auth.uid() (safe regardless of view ownership,
-- since auth.uid() reads the querying role's own JWT) and exposes only
-- what a client should see -- no assigned welder, no internal materials
-- notes, no pricing. The five plain-language milestones map from these 13
-- internal stages entirely in the /portal frontend (Site Spec), not here.
create or replace view clrwf_jobs_portal as
select j.id, j.category, j.stage, j.priority, j.due_date, j.created_at, j.public_gallery
from clrwf_jobs j
join clrwf_clients c on c.id = j.client_id
where c.auth_user_id = auth.uid();

grant select on clrwf_jobs_portal to authenticated;

-- Public gallery feed for /clrwf/gallery and the landing page's rotating
-- feature slot -- pre-filtered to delivered + explicitly-public jobs only,
-- same "narrow, already-filtered, definer-mode view" pattern as
-- game_submissions_public. Do not add security_invoker to this view; that
-- would break the filtering by re-applying clrwf_jobs' staff-only RLS to
-- anon callers.
create or replace view clrwf_gallery_public as
select id, category, photo_paths, created_at
from clrwf_jobs
where stage = 'delivered_invoiced' and public_gallery = true;

grant select on clrwf_gallery_public to anon, authenticated;

-- ─────────────────────────────────────────────────────────────────────────
-- CLRWF Storage buckets
-- ─────────────────────────────────────────────────────────────────────────
-- Two buckets, not one, because job photos can include the inside of a
-- client's home (security bars, railings) -- genuinely private -- while
-- gallery photos are meant to be shown off. Keeping them separate means
-- flipping a job to public_gallery can never accidentally expose a
-- different client's private intake photos just because the whole bucket
-- got made public.
insert into storage.buckets (id, name, public)
values ('clrwf-job-photos', 'clrwf-job-photos', false)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('clrwf-gallery-photos', 'clrwf-gallery-photos', true)
on conflict (id) do nothing;

-- Quote-form uploads: anon can attach photos when submitting a quote, but
-- can never list or read back anyone's uploads (no anon select policy) --
-- same reasoning as game_submissions' storage split.
create policy "Allow anon insert to clrwf-job-photos" on storage.objects
  for insert to anon
  with check (bucket_id = 'clrwf-job-photos');

create policy "Staff can read clrwf-job-photos" on storage.objects
  for select to authenticated
  using (bucket_id = 'clrwf-job-photos' and public.clrwf_is_staff());

-- Gallery bucket only ever receives what staff explicitly choose to
-- publish (curated in the /shop UI, copied across from clrwf-job-photos) --
-- anon never writes to it, only reads.
create policy "Staff can insert clrwf-gallery-photos" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'clrwf-gallery-photos' and public.clrwf_is_staff());

create policy "Public can read clrwf-gallery-photos" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'clrwf-gallery-photos');

-- Commercial maintenance agreement inquiries -- deliberately a separate
-- table from clrwf_quote_requests (Site Spec: "distinct from one-off
-- quotes, since recurring commercial revenue is the growth lever"), so
-- these leads are trackable/reportable on their own rather than mixed into
-- the general intake funnel. Write-only for anon, same convention as every
-- other public form here; not wired into clrwf_jobs since a maintenance
-- agreement is a contract to negotiate, not a fabrication job to schedule.
create table if not exists clrwf_maintenance_agreement_requests (
  id uuid primary key default gen_random_uuid(),
  business_name text not null,
  contact_name text,
  email text not null,
  phone text,
  property_description text,
  service_needs text,
  message text,
  created_at timestamptz not null default now()
);

alter table clrwf_maintenance_agreement_requests enable row level security;

create policy "Allow anon insert" on clrwf_maintenance_agreement_requests for insert to anon with check (true);
grant insert on clrwf_maintenance_agreement_requests to anon;

create policy "staff can read maintenance agreement requests" on clrwf_maintenance_agreement_requests
  for select to authenticated
  using (public.clrwf_is_staff());

drop trigger if exists clrwf_maintenance_agreement_requests_after_insert on clrwf_maintenance_agreement_requests;
create trigger clrwf_maintenance_agreement_requests_after_insert
  after insert on clrwf_maintenance_agreement_requests
  for each row execute function notify_submission_webhook();

-- General contact messages from /clrwf/contact.html -- deliberately
-- separate from clrwf_quote_requests, same reasoning as bbpac_contact_messages:
-- a general "reach us" message isn't a job lead and shouldn't feed the
-- Kanban intake trigger.
create table if not exists clrwf_contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  message text not null,
  created_at timestamptz not null default now()
);

alter table clrwf_contact_messages enable row level security;

create policy "Allow anon insert" on clrwf_contact_messages for insert to anon with check (true);
grant insert on clrwf_contact_messages to anon;

create policy "staff can read contact messages" on clrwf_contact_messages
  for select to authenticated
  using (public.clrwf_is_staff());

drop trigger if exists clrwf_contact_messages_after_insert on clrwf_contact_messages;
create trigger clrwf_contact_messages_after_insert
  after insert on clrwf_contact_messages
  for each row execute function notify_submission_webhook();

-- Lets /clrwf/portal.html tell "no job on file for that email" from
-- "we have you, check your inbox" BEFORE sending a magic link -- same
-- reasoning and shape as bbpac_formation_email_has_member. A clrwf_clients
-- row is created automatically the moment someone submits their first
-- quote request (see clrwf_quote_request_to_job), so any past requester
-- can log into the portal with no separate signup step.
create or replace function public.clrwf_email_has_client(p_email text)
returns boolean
language sql
security definer
set search_path = ''
stable
as $$
  select exists(
    select 1 from public.clrwf_clients
    where lower(email) = lower(p_email)
  );
$$;

grant execute on function public.clrwf_email_has_client(text) to anon, authenticated;

-- ─────────────────────────────────────────────────────────────────────────
-- CLRWF Capabilities catalog (searchable "do you do X?" reference data)
-- ─────────────────────────────────────────────────────────────────────────
-- Pure public reference content -- no RLS-worthy sensitivity, so unlike
-- every other clrwf_* table above this one is a plain anon-readable table,
-- not a write-only form or a staff-gated one. keywords holds realistic
-- customer problem-phrasing ("rusted fire escape", "cattle gate") rather
-- than repeating the item name, so a natural-language search actually
-- finds the right capability instead of requiring the customer to already
-- know the shop's own category vocabulary.
create table if not exists clrwf_capabilities (
  id uuid primary key default gen_random_uuid(),
  category text not null,
  category_order int not null,
  item_order int not null,
  name text not null,
  slug text not null,
  description text not null,
  prototype_note text,
  keywords text[] not null default '{}',
  created_at timestamptz not null default now(),
  unique (slug)
);

-- Not a GENERATED column: array_to_string() is classified STABLE (not
-- IMMUTABLE) on this Postgres build, which a generated column's expression
-- must be. Maintained by a trigger instead -- the standard workaround, and
-- arguably the more common pattern for tsvector maintenance regardless.
alter table clrwf_capabilities add column if not exists search_vector tsvector;

create or replace function clrwf_capabilities_update_search_vector()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.search_vector :=
    setweight(to_tsvector('english'::regconfig, coalesce(new.name, '')), 'A') ||
    setweight(to_tsvector('english'::regconfig, array_to_string(coalesce(new.keywords, '{}'), ' ')), 'A') ||
    setweight(to_tsvector('english'::regconfig, coalesce(new.description, '')), 'B') ||
    setweight(to_tsvector('english'::regconfig, coalesce(new.category, '')), 'C');
  return new;
end;
$$;

drop trigger if exists clrwf_capabilities_search_vector_trigger on clrwf_capabilities;
create trigger clrwf_capabilities_search_vector_trigger
  before insert or update on clrwf_capabilities
  for each row execute function clrwf_capabilities_update_search_vector();

create index if not exists clrwf_capabilities_search_idx on clrwf_capabilities using gin(search_vector);
create index if not exists clrwf_capabilities_category_idx on clrwf_capabilities (category_order, item_order);

alter table clrwf_capabilities enable row level security;

create policy "Allow public read" on clrwf_capabilities for select to anon, authenticated using (true);
grant select on clrwf_capabilities to anon, authenticated;

-- Staff-only write access -- this is curated catalog content, not a public
-- form; edits happen via the Table Editor or a future admin tool, not from
-- the public site.
create policy "staff can manage capabilities" on clrwf_capabilities
  for all to authenticated
  using (public.clrwf_is_staff())
  with check (public.clrwf_is_staff());

-- Ranked full-text search when q is given; falls back to the catalog's own
-- category/item order for a plain browse-everything call (q null/blank) --
-- one function serves both the search box and the default "browse all"
-- view on /clrwf/capabilities.html, rather than needing two code paths.
--
-- Tiered, not flat OR: a customer sentence ("my porch handle broke") often
-- has only one word that happens to appear anywhere in the catalog at all
-- (e.g. "handle" inside an unrelated row's description) -- a flat OR search
-- (the original design here) surfaces that single incidental word-match as
-- the #1 "Best Match" with total confidence, which is actively misleading,
-- not just unhelpful (caught via real testing: "my porch handle broke" ->
-- top hit "Livestock gates, panels, chutes, headgates", matched only on the
-- stemmed word "handling" inside its description). Fix: try AND first (every
-- significant word matching the SAME row -- a genuinely strong signal) and
-- only fall back to the OR-relaxed search when AND finds nothing, matching
-- how real search engines relax progressively rather than jumping straight
-- to "any single word, anywhere" and calling it a confident answer.
-- match_tier tells the caller which happened: 1 = strong (AND) match,
-- 2 = weak (OR fallback) match, 0 = no query / browse-all. The UI uses this
-- to withhold the "Best Match" star and keep the "Ask Us Directly" CTA
-- visible whenever every result came from the weak tier.
create or replace function clrwf_search_capabilities(q text default null)
returns table (
  id uuid, category text, category_order int, item_order int, name text, slug text,
  description text, prototype_note text, keywords text[], created_at timestamptz,
  search_vector tsvector, match_tier int
)
language sql
stable
security definer
set search_path = ''
as $$
  with parsed as (
    select
      plainto_tsquery('english'::regconfig, q) as and_query,
      nullif(replace(plainto_tsquery('english'::regconfig, q)::text, ' & ', ' | '), '') as or_query_text
  ),
  blank as (
    select (q is null or btrim(q) = '' or parsed.and_query::text = '') as is_blank
    from parsed
  ),
  and_hits as (
    select c.*, 1 as match_tier, ts_rank(c.search_vector, parsed.and_query) as rnk
    from public.clrwf_capabilities c, parsed, blank
    where not blank.is_blank
      and c.search_vector @@ parsed.and_query
  ),
  or_hits as (
    select c.*, 2 as match_tier, ts_rank(c.search_vector, to_tsquery('english'::regconfig, parsed.or_query_text)) as rnk
    from public.clrwf_capabilities c, parsed, blank
    where not blank.is_blank
      and parsed.or_query_text is not null
      and c.search_vector @@ to_tsquery('english'::regconfig, parsed.or_query_text)
      and not exists (select 1 from and_hits)
  ),
  browse_all as (
    select c.*, 0 as match_tier, 0::real as rnk
    from public.clrwf_capabilities c, blank
    where blank.is_blank
  )
  select id, category, category_order, item_order, name, slug, description, prototype_note, keywords, created_at, search_vector, match_tier
  from (
    select * from and_hits
    union all
    select * from or_hits
    union all
    select * from browse_all
  ) combined
  order by match_tier, rnk desc, category_order, item_order;
$$;

grant execute on function clrwf_search_capabilities(text) to anon, authenticated;

-- ── 1. Structural & Architectural ──
insert into clrwf_capabilities (category, category_order, item_order, name, slug, description, prototype_note, keywords) values
('Structural & Architectural', 1, 1, 'Structural steel framing (beams, columns, mezzanines)', 'structural-steel-framing',
 'Load-bearing steel frameworks for additions, mezzanine levels inside warehouses/lofts, or reinforcing an existing building. Typically I-beams, W-beams, or HSS columns, welded or bolted per AWS D1.1 structural code.',
 'A steel mezzanine platform with columns and cross-bracing inside a warehouse.',
 '{mezzanine,warehouse addition,steel beams,i-beam,building addition,loft mezzanine,column bracing,AWS D1.1,load bearing steel}'),
('Structural & Architectural', 1, 2, 'Fire escape fabrication & repair', 'fire-escape-repair',
 'Exterior emergency egress stairs bolted or welded to masonry buildings — ladders, landings, and stair runs in steel angle and plate. Chicago has a large stock of older 2-4 flat buildings with fire escapes subject to city inspection ordinances, so repair/recertification work is steady.',
 'A classic zig-zag exterior fire escape on a brick two-flat, painted black.',
 '{fire escape repair,rusted fire escape,egress stairs,emergency stairs,fire escape inspection,city ordinance,two-flat fire escape,exterior stairs,fire escape recertification}'),
('Structural & Architectural', 1, 3, 'Stairs, spiral stairs, railings, handrails', 'stairs-railings-handrails',
 'Interior or exterior stairs, from straight-run industrial stairs to curved spiral units, plus code-compliant handrails (34-38" height, baluster spacing under 4").',
 'A steel spiral staircase with pipe railing and open metal treads.',
 '{spiral staircase,interior stairs,handrail,baluster,stair railing,metal stairs,industrial stairs,code compliant railing}'),
('Structural & Architectural', 1, 4, 'Balconies, catwalks, platforms', 'balconies-catwalks-platforms',
 'Elevated walking/standing surfaces — apartment balconies, industrial catwalks connecting equipment, inspection platforms. Chicago''s balcony ordinance has pushed a lot of replacement/reinforcement work.',
 'A cantilevered steel-framed apartment balcony with a simple picket railing.',
 '{apartment balcony,balcony repair,balcony ordinance,catwalk,inspection platform,elevated platform,balcony replacement,balcony reinforcement}'),
('Structural & Architectural', 1, 5, 'Custom gates (driveway, pedestrian, security)', 'custom-gates',
 'Swing or slide gates for driveways, alley entries, or pedestrian walk-throughs, in plain steel, ornamental iron, or aluminum.',
 'A black double-swing driveway gate with simple vertical pickets and a center latch.',
 '{driveway gate,swing gate,slide gate,security gate,alley gate,pedestrian gate,iron gate,gate repair}'),
('Structural & Architectural', 1, 6, 'Wrought-iron fencing', 'wrought-iron-fencing',
 'Ornamental fence panels and posts, often matching Chicago''s classic greystone/two-flat aesthetic — pickets, finials, scrollwork.',
 'A low black iron picket fence in front of a Chicago greystone, with decorative finial tops.',
 '{iron fence,greystone fence,picket fence,ornamental fence,fence repair,decorative fencing,scrollwork fence}'),
('Structural & Architectural', 1, 7, 'Awnings, canopies, carports', 'awnings-canopies-carports',
 'Freestanding or wall-mounted steel-framed shade structures, from a simple entry canopy to a full carport.',
 'A flat steel-framed carport with a single support row, open sides.',
 '{carport,entry canopy,steel awning,car shelter,shade structure}'),
('Structural & Architectural', 1, 8, 'Architectural facades / decorative panels', 'architectural-facades-panels',
 'Custom metal cladding or screen panels for building exteriors — often laser or plasma-cut patterns for a modern look.',
 'A perforated/cut steel screen panel mounted as a building facade accent.',
 '{facade panel,metal cladding,screen panel,perforated panel,building accent,laser cut facade}'),
('Structural & Architectural', 1, 9, 'Structural repair (sistering beams, reinforcing)', 'structural-repair-sistering',
 'Reinforcing an existing weakened or damaged structural member by welding a new piece alongside it ("sistering"), or adding bracing/plates to restore load capacity.',
 'A steel I-beam with a welded reinforcing plate/sister beam alongside it in a basement or warehouse ceiling.',
 '{sistering beam,sagging beam,cracked beam,basement beam repair,reinforce joist,structural crack,weak beam}'),
('Structural & Architectural', 1, 10, 'Rooftop deck & pergola structural supports', 'rooftop-deck-pergola-supports',
 'Steel sub-framing that supports rooftop decks, pergolas, or green roof structures — critical in Chicago''s dense multi-unit buildings where rooftop amenity space is common.',
 'A steel support frame under a wood-decked rooftop patio, with a pergola frame above.',
 '{rooftop deck,roof deck support,pergola frame,green roof structure,rooftop patio,rooftop amenity space}');

-- ── 2. Agricultural & Ranch ──
insert into clrwf_capabilities (category, category_order, item_order, name, slug, description, prototype_note, keywords) values
('Agricultural & Ranch', 2, 1, 'Livestock gates, panels, chutes, headgates', 'livestock-gates-chutes',
 'Heavy-duty tube-steel gates and panels for moving/containing cattle or other livestock, including squeeze chutes and headgates for handling.',
 'A galvanized tube-steel cattle gate, 12-16 ft, with a slide latch.',
 '{cattle gate,squeeze chute,headgate,livestock panel,farm gate,tube gate}'),
('Agricultural & Ranch', 2, 2, 'Hay feeders, bale spears, feed bunks', 'hay-feeders-bale-spears',
 'Feeding equipment — round bale feeders (ring style), bale spears that mount to tractor/skid-steer, and long feed bunks/troughs.',
 'A round tube-steel hay feeder ring for round bales.',
 '{round bale feeder,bale spear,feed bunk,hay ring,cattle feeder}'),
('Agricultural & Ranch', 2, 3, 'Equipment attachments (grapples, forks, buckets)', 'ag-equipment-attachments',
 'Custom or repaired attachments for tractors, skid steers, and loaders — grapple buckets, pallet forks, brush grapples.',
 'A skid-steer grapple bucket attachment.',
 '{skid steer grapple,pallet forks,bucket attachment,loader attachment,brush grapple,tractor attachment}'),
('Agricultural & Ranch', 2, 4, 'Corral and pen systems', 'corral-pen-systems',
 'Modular pen/corral panel systems for sorting and holding livestock.',
 'A modular pipe corral panel, freestanding, connected in a ring.',
 '{corral panel,livestock pen,sorting pen,pipe corral}'),
('Agricultural & Ranch', 2, 5, 'Equipment repair (implements, hitches, PTO shafts)', 'farm-implement-repair',
 'General repair welding on farm implements — broken hitches, cracked frames, worn PTO shaft guards.',
 'A cracked disc-harrow frame being repaired with a welded patch/gusset.',
 '{broken hitch,cracked frame,PTO shaft,implement repair,disc harrow repair,farm equipment welding}'),
('Agricultural & Ranch', 2, 6, 'Custom trailers (livestock, flatbed, utility)', 'ag-livestock-trailers',
 'The ag-specific application of custom trailer builds — stock trailers with slatted sides, etc. (see Trailers & Towing for the general trailer build process).',
 'A gooseneck livestock trailer with slatted steel sides.',
 '{stock trailer,gooseneck trailer,livestock hauler,slatted trailer}');

-- ── 3. Trailers & Towing ──
insert into clrwf_capabilities (category, category_order, item_order, name, slug, description, prototype_note, keywords) values
('Trailers & Towing', 3, 1, 'Utility trailers', 'utility-trailers',
 'Small open trailers for hauling equipment, lawn gear, or general cargo — steel frame, wood or steel deck, single or tandem axle.',
 'A 5x8 single-axle open utility trailer with mesh sides.',
 '{small trailer,lawn equipment trailer,cargo trailer,mesh trailer,open trailer}'),
('Trailers & Towing', 3, 2, 'Flatbed / equipment trailers', 'flatbed-equipment-trailers',
 'Larger flat-deck trailers rated for hauling heavy equipment (skid steers, tractors, vehicles), typically tandem or triple axle.',
 'A 20 ft tandem-axle flatbed equipment trailer with ramps.',
 '{equipment hauler,skid steer trailer,tandem axle trailer,flat deck trailer}'),
('Trailers & Towing', 3, 3, 'Enclosed cargo trailers', 'enclosed-cargo-trailers',
 'Fully enclosed box trailers for hauling tools, goods, or serving as mobile workshops.',
 'A 6x12 enclosed V-nose cargo trailer, single axle.',
 '{cargo trailer,mobile workshop,v-nose trailer,box trailer}'),
('Trailers & Towing', 3, 4, 'Car haulers', 'car-haulers',
 'Trailers specifically built/reinforced for hauling one or more vehicles, often with tie-down rails and a beavertail ramp.',
 'A tandem-axle car hauler with a beavertail and stake pockets.',
 '{vehicle trailer,beavertail trailer,car trailer,tow trailer}'),
('Trailers & Towing', 3, 5, 'Custom hitches, receivers, tow bars', 'custom-hitches-receivers',
 'Fabricated or repaired hitch components — receiver hitches for trucks, custom tow bars, pintle hitch mounts.',
 'A rear receiver hitch welded to a truck frame.',
 '{receiver hitch,tow bar,pintle hitch,truck hitch install}'),
('Trailers & Towing', 3, 6, 'Trailer repair & axle replacement', 'trailer-repair-axle',
 'General trailer maintenance welding — frame cracks, axle swaps, deck replacement.',
 'A trailer frame with a cracked cross-member being repaired.',
 '{trailer axle,cracked trailer frame,trailer deck replacement,trailer maintenance,trailer axle swap}'),
('Trailers & Towing', 3, 7, 'Ramps and loading equipment', 'ramps-loading-equipment',
 'Loading ramps for trailers or docks, fixed or fold-up, plate or expanded-metal deck.',
 'A fold-up steel loading ramp pair for a flatbed trailer.',
 '{loading ramp,dock ramp,fold up ramp,trailer ramp}');

-- ── 4. Automotive & Performance ──
insert into clrwf_capabilities (category, category_order, item_order, name, slug, description, prototype_note, keywords) values
('Automotive & Performance', 4, 1, 'Roll cages', 'roll-cages',
 'Tube-steel safety cages welded into a vehicle''s interior for racing or off-road use, built to sanctioning body spec (NHRA, SCCA, etc. where applicable).',
 'A DOM tube roll cage inside a stripped race car interior.',
 '{race car cage,safety cage,tube cage,NHRA cage,SCCA cage,roll cage install}'),
('Automotive & Performance', 4, 2, 'Custom exhaust systems / headers', 'custom-exhaust-headers',
 'Fabricated exhaust piping and headers, mandrel-bent tube welded to fit specific engine/chassis combos.',
 'A stainless mandrel-bent exhaust system under a car.',
 '{header fabrication,exhaust piping,mandrel bend,custom exhaust}'),
('Automotive & Performance', 4, 3, 'Chassis fabrication & modification', 'chassis-fabrication',
 'Building or modifying a vehicle''s chassis/frame — stretching, narrowing, reinforcing, or full custom builds.',
 'A tube-frame chassis for a custom or race vehicle, bare metal.',
 '{custom chassis,frame stretch,frame narrow,race car frame}'),
('Automotive & Performance', 4, 4, 'Suspension components (control arms, brackets)', 'suspension-components',
 'Fabricated suspension parts — control arms, subframe connectors, mounting brackets.',
 'A tubular steel control arm with rod-end joints.',
 '{control arm,subframe connector,suspension bracket,tubular control arm}'),
('Automotive & Performance', 4, 5, 'Frame repair / rust repair', 'frame-rust-repair',
 'Cutting out rusted or damaged frame/body sections and welding in new steel.',
 'A truck frame section with a rusted-out area cut and patched with new steel plate.',
 '{rusted frame,truck frame repair,rust hole,frame patch,rusted out truck}'),
('Automotive & Performance', 4, 6, 'Custom bumpers, brush guards, skid plates', 'custom-bumpers-brush-guards',
 'Heavy-duty steel bumpers and underbody protection for trucks/off-road vehicles.',
 'A tube-steel front bumper with integrated brush guard on a pickup truck.',
 '{truck bumper,brush guard,skid plate,off-road bumper}'),
('Automotive & Performance', 4, 7, 'Off-road racing components', 'off-road-racing-components',
 'Specialized fabrication for off-road race trucks/buggies — trophy truck arms, chassis reinforcement, skid systems.',
 'A tube-chassis off-road race truck under construction.',
 '{trophy truck,off-road buggy,race truck arms,chassis reinforcement}');

-- ── 5. Industrial & Manufacturing Support ──
insert into clrwf_capabilities (category, category_order, item_order, name, slug, description, prototype_note, keywords) values
('Industrial & Manufacturing Support', 5, 1, 'Custom jigs & fixtures', 'custom-jigs-fixtures',
 'Precision welding/assembly fixtures that hold parts in place for a repeatable manufacturing process.',
 'A steel welding jig/fixture table holding a part in position with toggle clamps.',
 '{welding fixture,assembly jig,production fixture,toggle clamp table}'),
('Industrial & Manufacturing Support', 5, 2, 'Machine guards & safety enclosures', 'machine-guards-enclosures',
 'OSHA-compliant guarding around moving machinery — wire mesh panels, framed enclosures, interlocked doors.',
 'A wire-mesh panel machine guard enclosure around an industrial machine.',
 '{OSHA guard,machine enclosure,wire mesh guard,safety fencing,machine safety}'),
('Industrial & Manufacturing Support', 5, 3, 'Conveyor frames & supports', 'conveyor-frames-supports',
 'Structural steel framing that supports conveyor belts/rollers in a production or warehouse line.',
 'A steel conveyor support frame with roller mounts.',
 '{conveyor frame,roller support,conveyor line}'),
('Industrial & Manufacturing Support', 5, 4, 'Equipment stands, racks, carts', 'equipment-stands-racks-carts',
 'Custom stands for holding equipment at working height, storage racks, or mobile shop carts.',
 'A steel equipment stand/cart with casters and a tool tray.',
 '{shop cart,tool stand,storage rack,mobile cart,equipment stand}'),
('Industrial & Manufacturing Support', 5, 5, 'Tanks, hoppers, chutes (non-pressure)', 'tanks-hoppers-chutes',
 'Non-pressure-rated containers for holding or directing bulk material — hoppers, chutes, mixing tanks.',
 'A sheet-steel hopper with a conical bottom and outlet chute.',
 '{hopper,mixing tank,bulk material chute,sheet metal tank}'),
('Industrial & Manufacturing Support', 5, 6, 'Custom brackets & mounts', 'custom-brackets-mounts',
 'General-purpose fabricated brackets for mounting equipment, piping, or machinery.',
 'An L-shaped steel mounting bracket bolted to a wall.',
 '{mounting bracket,equipment mount,pipe bracket,wall bracket}'),
('Industrial & Manufacturing Support', 5, 7, 'Production line repair/retrofit', 'production-line-repair',
 'On-site welding repair or modification of existing production line equipment to extend life or add capability.',
 'A technician welding a repair on an in-place conveyor/production line component.',
 '{line repair,retrofit,on-site welding,production downtime}');

-- ── 6. Oilfield / Energy / Mining ──
insert into clrwf_capabilities (category, category_order, item_order, name, slug, description, prototype_note, keywords) values
('Oilfield / Energy / Mining', 6, 1, 'Wellhead structures & supports', 'wellhead-structures-supports',
 'Structural steel supports and platforms around wellhead equipment.',
 'A steel support platform around a wellhead assembly.',
 '{wellhead platform,wellhead support}'),
('Oilfield / Energy / Mining', 6, 2, 'Pipe racks & skids', 'pipe-racks-skids',
 'Elevated steel racks that carry piping runs across a facility, or skid-mounted equipment bases.',
 'An elevated steel pipe rack carrying multiple parallel pipe runs.',
 '{pipe rack,equipment skid base,skid mounted}'),
('Oilfield / Energy / Mining', 6, 3, 'Equipment skids', 'equipment-skids',
 'Steel base frames that equipment (pumps, generators, compressors) is mounted to for portability.',
 'A steel skid base with a pump/generator mounted on top.',
 '{pump skid,generator skid,compressor skid}'),
('Oilfield / Energy / Mining', 6, 4, 'Tank batteries (structural work)', 'tank-batteries-structural',
 'Structural steel work supporting tank battery installations (walkways, stairs, containment structure) — not the pressure tanks themselves unless separately certified.',
 'A steel stair/walkway structure connecting a row of storage tanks.',
 '{tank battery walkway,tank stairs,containment structure}'),
('Oilfield / Energy / Mining', 6, 5, 'Mining equipment repair & fabrication', 'mining-equipment-repair',
 'Heavy repair welding on mining equipment — buckets, frames, wear plates.',
 'A large excavator bucket with wear-plate reinforcement welds.',
 '{excavator bucket repair,wear plate,mining fabrication}'),
('Oilfield / Energy / Mining', 6, 6, 'Heavy equipment attachments', 'heavy-equipment-attachments',
 'Custom attachments for excavators, loaders, and other heavy equipment.',
 'A custom excavator thumb attachment.',
 '{excavator thumb,loader attachment,heavy equipment custom}');

-- ── 6a. Municipal, Transit & Rail (Chicago-specific) ──
insert into clrwf_capabilities (category, category_order, item_order, name, slug, description, prototype_note, keywords) values
('Municipal, Transit & Rail', 7, 1, 'CTA/Metra-adjacent contract fabrication', 'transit-contract-fabrication',
 'Fabrication work performed as a subcontractor on transit projects — platform components, fencing, structural brackets — typically won through bid processes with prime contractors.',
 'A steel platform edge railing section matching CTA station standards.',
 '{CTA fabrication,Metra contract,transit platform,subcontractor fabrication}'),
('Municipal, Transit & Rail', 7, 2, 'Streetscape furniture', 'streetscape-furniture',
 'City/ward beautification hardware — bike racks, planters, bollards — often procured through municipal or aldermanic contracts.',
 'A steel loop-style bike rack, the type common on Chicago sidewalks.',
 '{bike rack,planter,bollard,aldermanic contract,city beautification}'),
('Municipal, Transit & Rail', 7, 3, 'Loop/downtown scaffolding and shoring components', 'scaffolding-shoring-components',
 'Structural components supporting temporary scaffolding or shoring systems for downtown construction/maintenance.',
 'A steel shoring frame section used in a sidewalk/building scaffold system.',
 '{shoring frame,scaffold component,downtown construction}'),
('Municipal, Transit & Rail', 7, 4, 'Snow/ice fleet attachments', 'snow-ice-fleet-attachments',
 'Plow mounts, salt spreader frames, and other winter fleet attachments for city or private fleet vehicles.',
 'A steel plow mount frame on the front of a city truck.',
 '{plow mount,salt spreader frame,winter fleet}'),
('Municipal, Transit & Rail', 7, 5, 'Public works equipment repair', 'public-works-equipment-repair',
 'General repair welding for public works department equipment — plows, mowers, loaders.',
 'A public works truck with a repaired plow frame.',
 '{plow repair,mower repair,city fleet repair}');

-- ── 7. Marine & Dock ──
insert into clrwf_capabilities (category, category_order, item_order, name, slug, description, prototype_note, keywords) values
('Marine & Dock', 8, 1, 'Boat trailers', 'boat-trailers',
 'Trailers built specifically to cradle and launch boats, with bunks or rollers, often galvanized for water exposure.',
 'A tandem-axle galvanized boat trailer with roller supports.',
 '{galvanized trailer,boat launch trailer,roller trailer}'),
('Marine & Dock', 8, 2, 'Dock frameworks, ladders, cleats', 'dock-frameworks-ladders-cleats',
 'Structural steel or aluminum framing for docks, plus ladders and cleats for tie-off.',
 'An aluminum dock frame section with an integrated ladder.',
 '{dock frame,dock ladder,cleat,aluminum dock}'),
('Marine & Dock', 8, 3, 'Boat lifts (structural components)', 'boat-lift-structural',
 'Structural steel framing for boat lift systems (the lift mechanism itself is often a purchased component; the frame/mounting is fabricated).',
 'A steel boat lift frame at a dock, boat suspended above water.',
 '{boat lift frame,dock lift mount}'),
('Marine & Dock', 8, 4, 'Marine railings & hardware', 'marine-railings-hardware',
 'Corrosion-resistant railings and hardware for boats or dockside structures, often stainless or aluminum.',
 'A stainless tube railing along a boat deck edge.',
 '{stainless railing,boat deck railing,dock railing}'),
('Marine & Dock', 8, 5, 'Prop guards, brackets', 'prop-guards-brackets',
 'Protective guards around boat propellers, or mounting brackets for marine equipment.',
 'A steel prop guard cage around an outboard motor.',
 '{propeller guard,outboard motor guard,marine bracket}');

-- ── 8. Furniture & Home ──
insert into clrwf_capabilities (category, category_order, item_order, name, slug, description, prototype_note, keywords) values
('Furniture & Home', 9, 1, 'Custom tables (dining, coffee, console)', 'custom-tables',
 'Steel-base or steel/wood-combo tables — a very popular category for showing off clean weld work and design sense.',
 'A steel-framed dining table with a live-edge wood top.',
 '{steel base table,dining table,coffee table,live edge table,console table}'),
('Furniture & Home', 9, 2, 'Bed frames', 'bed-frames',
 'Custom steel bed frames, from minimalist platform frames to industrial four-poster styles.',
 'A black steel platform bed frame with a simple headboard.',
 '{steel bed frame,platform bed,industrial bed}'),
('Furniture & Home', 9, 3, 'Shelving units', 'shelving-units',
 'Freestanding or wall-mounted steel shelving, often paired with wood shelves for a modern industrial look.',
 'A steel-framed shelving unit with wood plank shelves.',
 '{steel shelving,industrial shelf,wall shelving}'),
('Furniture & Home', 9, 4, 'Fire pits & fireplace screens', 'fire-pits-fireplace-screens',
 'Steel fire pits (bowl or box style) for patios, plus decorative fireplace screens for indoor fireplaces.',
 'A round steel bowl fire pit with a laser-cut decorative band.',
 '{patio fire pit,fire bowl,fireplace screen,laser cut fire pit}'),
('Furniture & Home', 9, 5, 'Wine racks', 'wine-racks',
 'Custom steel wine storage racks/frames, freestanding or built-in.',
 'A steel modular wine rack holding bottles at an angle.',
 '{wine storage,steel wine rack,built-in wine rack}'),
('Furniture & Home', 9, 6, 'Bar stools & seating frames', 'bar-stools-seating-frames',
 'Steel-framed stools and chairs, often paired with wood or upholstered seats.',
 'A steel-legged bar stool with a wood seat.',
 '{steel bar stool,chair frame,seating frame}'),
('Furniture & Home', 9, 7, 'Kitchen islands / commercial kitchen equipment frames', 'kitchen-islands-commercial-equipment',
 'Custom kitchen island frames (residential) or stainless equipment stands/tables (commercial kitchens).',
 'A stainless steel commercial kitchen prep table on wheels.',
 '{kitchen island frame,stainless prep table,commercial kitchen stand}');

-- ── 9. Outdoor Living & Recreation ──
insert into clrwf_capabilities (category, category_order, item_order, name, slug, description, prototype_note, keywords) values
('Outdoor Living & Recreation', 10, 1, 'Pergolas & patio structures', 'pergolas-patio-structures',
 'Freestanding steel-framed pergolas or patio cover structures.',
 'A black steel pergola frame over a backyard patio.',
 '{backyard pergola,patio cover,steel pergola}'),
('Outdoor Living & Recreation', 10, 2, 'BBQ grills & smokers (custom)', 'custom-bbq-grills-smokers',
 'Custom-built grills and offset smokers, often made from steel pipe or plate.',
 'An offset steel smoker with a firebox and rolling cart.',
 '{offset smoker,custom grill,bbq pit,smoker cart,jerk pan,jerk drum}'),
('Outdoor Living & Recreation', 10, 3, 'Playground equipment', 'playground-equipment',
 'Steel-framed playground structures — climbing frames, swing sets, slides support structures.',
 'A steel-framed swing set with a climbing structure attached.',
 '{swing set,climbing frame,slide structure}'),
('Outdoor Living & Recreation', 10, 4, 'Outdoor exercise/gym equipment', 'outdoor-exercise-gym-equipment',
 'Steel fitness equipment for outdoor gyms or parks — pull-up bars, parallel bars, functional training rigs.',
 'A steel outdoor pull-up/dip station.',
 '{pull-up bar,outdoor gym,fitness rig,parallel bars}'),
('Outdoor Living & Recreation', 10, 5, 'Sculptures & yard art', 'sculptures-yard-art',
 'Decorative metal sculptures or yard art, often custom-commissioned pieces.',
 'An abstract steel sculpture on a garden plinth.',
 '{yard sculpture,garden art,metal sculpture commission}'),
('Outdoor Living & Recreation', 10, 6, 'Planters & garden structures', 'planters-garden-structures',
 'Steel planter boxes, trellises, and other garden structures.',
 'A raised steel planter box, corten or painted steel.',
 '{steel planter,corten planter,trellis,garden structure}'),
('Outdoor Living & Recreation', 10, 7, 'Swing sets, custom jungle gyms', 'swing-sets-jungle-gyms',
 'Larger custom playground/jungle gym structures beyond basic playground equipment.',
 'A multi-level steel jungle gym with slide and climbing net.',
 '{jungle gym,custom playset,climbing net structure}');

-- ── 10. Security & Storage ──
insert into clrwf_capabilities (category, category_order, item_order, name, slug, description, prototype_note, keywords) values
('Security & Storage', 11, 1, 'Security bars & window guards', 'security-bars-window-guards',
 'Steel bars or grilles mounted over windows/doors for security, often on ground-floor commercial or residential units.',
 'A welded steel window security grille, vertical bar style.',
 '{window bars,security grille,window guard,burglar bars}'),
('Security & Storage', 11, 2, 'Storage racks (warehouse/garage)', 'storage-racks-warehouse-garage',
 'Heavy-duty pallet racking or garage storage racks.',
 'A steel pallet rack system in a warehouse.',
 '{pallet rack,garage storage rack,warehouse racking}'),
('Security & Storage', 11, 3, 'Lockers & cages', 'lockers-cages',
 'Steel storage lockers or security cages for tools/equipment/personal items.',
 'A row of steel mesh storage cages/lockers in a warehouse.',
 '{storage cage,tool locker,mesh locker,security cage}'),
('Security & Storage', 11, 4, 'Safe rooms / vault doors (structural)', 'safe-rooms-vault-doors',
 'Structural steel work for safe rooms or vault enclosures — framing and door structure (not necessarily the locking mechanism, which may be a purchased component).',
 'A heavy steel vault-style door on a reinforced frame.',
 '{vault door,safe room framing,panic room}'),
('Security & Storage', 11, 5, 'Bike racks', 'bike-racks',
 'Standalone bike racks for commercial or residential use.',
 'A steel loop or grid-style bike rack.',
 '{bike rack,bicycle parking}'),
('Security & Storage', 11, 6, 'Dumpster enclosures', 'dumpster-enclosures',
 'Steel-framed enclosures that screen dumpsters from view, often with gates.',
 'A steel-framed dumpster enclosure with slatted gates.',
 '{dumpster screen,trash enclosure,dumpster gate}');

-- ── 11. Signage & Display ──
insert into clrwf_capabilities (category, category_order, item_order, name, slug, description, prototype_note, keywords) values
('Signage & Display', 12, 1, 'Custom metal signs', 'custom-metal-signs',
 'Cut, engraved, or raised-letter metal signage for businesses or residences.',
 'A plasma-cut steel business sign with raised standoff lettering.',
 '{business sign,plasma cut sign,raised letter sign}'),
('Signage & Display', 12, 2, 'Sign frames & mounting structures', 'sign-frames-mounting-structures',
 'Structural frames that hold signage — pole signs, wall-mount frames, monument sign structures.',
 'A steel pole-mounted sign frame.',
 '{pole sign,monument sign,sign structure}'),
('Signage & Display', 12, 3, 'Retail display fixtures', 'retail-display-fixtures',
 'Custom steel display racks/fixtures for retail stores.',
 'A steel garment/display rack for a retail shop.',
 '{display rack,garment rack,store fixture}'),
('Signage & Display', 12, 4, 'Trade show/booth frames', 'trade-show-booth-frames',
 'Portable or semi-permanent steel/aluminum frames for trade show booths.',
 'A modular aluminum trade show booth frame.',
 '{booth frame,trade show display,portable frame}');

-- ── 12. Art & Custom Fabrication ──
insert into clrwf_capabilities (category, category_order, item_order, name, slug, description, prototype_note, keywords) values
('Art & Custom Fabrication', 13, 1, 'Metal sculptures', 'metal-sculptures',
 'Larger-scale artistic metalwork, often one-off commissions for public or private display.',
 'A large abstract steel sculpture, public plaza scale.',
 '{public art,sculpture commission,large scale metalwork}'),
('Art & Custom Fabrication', 13, 2, 'Custom emblems & logos', 'custom-emblems-logos',
 'Cut or fabricated metal versions of a company logo or personal emblem, often used as signage or wall art.',
 'A laser/plasma-cut steel company logo mounted on a wall.',
 '{metal logo,company emblem,wall logo}'),
('Art & Custom Fabrication', 13, 3, 'Memorial/monument work', 'memorial-monument-work',
 'Metal components of memorials or monuments — plaques, structural elements, decorative accents.',
 'A bronze or steel memorial plaque mounted on a stone base.',
 '{memorial plaque,monument metalwork,commemorative piece}'),
('Art & Custom Fabrication', 13, 4, 'Decorative wall art', 'decorative-wall-art',
 'Cut-metal wall art pieces for homes or businesses.',
 'A laser-cut steel wall art panel, nature or geometric pattern.',
 '{metal wall art,laser cut art,geometric panel}'),
('Art & Custom Fabrication', 13, 5, 'Custom furniture-art hybrids', 'furniture-art-hybrids',
 'Pieces that blur the line between furniture and sculpture — an artistic table base, a sculptural bench.',
 'A sculptural steel bench that doubles as an art piece.',
 '{sculptural bench,artistic table,art furniture}'),
('Art & Custom Fabrication', 13, 6, 'One-off client commissions', 'one-off-commissions',
 'Catch-all for bespoke projects that don''t fit a standard category — this is really a "contact us" category more than a product.',
 'N/A — represented by a portfolio gallery rather than a single image.',
 '{custom commission,bespoke project,not sure what I need,something custom,one of a kind}');

-- ── 13. Repair & Restoration ──
insert into clrwf_capabilities (category, category_order, item_order, name, slug, description, prototype_note, keywords) values
('Repair & Restoration', 14, 1, 'Antique/vintage equipment restoration', 'antique-vintage-restoration',
 'Restoring old machinery, vehicles, or ironwork to original or working condition.',
 'A restored vintage tractor or piece of antique farm equipment.',
 '{vintage tractor restoration,antique ironwork,restore old machinery}'),
('Repair & Restoration', 14, 2, 'Farm equipment repair', 'farm-equipment-repair-restoration',
 'General welding repair on farm machinery (overlaps with the Agricultural & Ranch section, listed here as a repair-specific service).',
 'A welder repairing a cracked plow or cultivator frame.',
 '{plow repair,cultivator repair,farm machinery welding}'),
('Repair & Restoration', 14, 3, 'Fabrication of obsolete/discontinued parts', 'obsolete-parts-fabrication',
 'Custom-making a replacement part that''s no longer manufactured or available.',
 'A hand-fabricated replica of an obsolete machine part next to the original.',
 '{discontinued part,replacement part,part no longer made,reverse engineer part}'),
('Repair & Restoration', 14, 4, 'Emergency/mobile welding repair', 'emergency-mobile-welding',
 'On-site emergency welding response via mobile welding rig, for breakdowns that can''t wait for shop transport.',
 'A mobile welding truck rig set up on-site at a job.',
 '{mobile welder,on-site welding,emergency repair,welding truck,same day welding}'),
('Repair & Restoration', 14, 5, 'Fleet vehicle repair', 'fleet-vehicle-repair',
 'Ongoing repair contracts for company or municipal vehicle fleets — racks, bumpers, structural repair.',
 'A fleet service van with a repaired rear bumper/step.',
 '{fleet repair contract,company van repair,municipal fleet}');

-- ── 14. Pipe, Tube & Handrail Systems ──
insert into clrwf_capabilities (category, category_order, item_order, name, slug, description, prototype_note, keywords) values
('Pipe, Tube & Handrail Systems', 15, 1, 'Handrail systems (ADA compliant)', 'ada-handrail-systems',
 'Railings built to ADA/code specifications for ramps, stairs, and accessible routes.',
 'A steel ADA-compliant handrail along a ramp.',
 '{ADA handrail,ramp railing,code compliant railing,accessibility railing}'),
('Pipe, Tube & Handrail Systems', 15, 2, 'Pipe bollards', 'pipe-bollards',
 'Steel pipe posts set in concrete to protect structures/pedestrians from vehicle impact.',
 'A row of yellow steel pipe bollards in front of a storefront.',
 '{bollard,storefront protection,vehicle barrier post}'),
('Pipe, Tube & Handrail Systems', 15, 3, 'Custom tube bending projects', 'custom-tube-bending',
 'General tube-bending fabrication work — anything requiring curved tube/pipe shapes.',
 'A bent-tube frame or handrail curve.',
 '{tube bending,pipe bending,curved handrail}'),
('Pipe, Tube & Handrail Systems', 15, 4, 'HVAC ductwork supports', 'hvac-ductwork-supports',
 'Steel hangers and supports for ductwork runs.',
 'A steel strut support cradling a rectangular duct run.',
 '{duct hanger,duct support,strut support}'),
('Pipe, Tube & Handrail Systems', 15, 5, 'Plumbing/process piping supports (non-pressure)', 'piping-supports-non-pressure',
 'Support structures for non-pressure piping runs (pressure piping would fall under a certified process).',
 'A pipe support rack under a run of process piping.',
 '{pipe support rack,process piping support}');

-- ── 15. Specialty / Niche ──
insert into clrwf_capabilities (category, category_order, item_order, name, slug, description, prototype_note, keywords) values
('Specialty / Niche', 16, 1, 'CNC plasma-cut decorative panels', 'cnc-plasma-cut-panels',
 'Precision plasma-cut steel panels for decorative or functional use, driven by CAD files.',
 'A CNC plasma-cut decorative panel with an intricate pattern.',
 '{plasma cut panel,CNC cut steel,decorative panel}'),
('Specialty / Niche', 16, 2, 'Laser-cut precision parts', 'laser-cut-precision-parts',
 'High-precision laser-cut steel or aluminum parts (if the shop has laser capability).',
 'A laser-cut sheet metal part with tight tolerances.',
 '{laser cut part,precision sheet metal,tight tolerance part}'),
('Specialty / Niche', 16, 3, 'Powder-coat-ready fabrication', 'powder-coat-ready-fabrication',
 'Fabrication finished to a standard ready for powder coating (paired with a local coating partner).',
 'A bare-metal fabricated part, cleaned and prepped, ready for the powder coat booth.',
 '{powder coat prep,painted finish fabrication}'),
('Specialty / Niche', 16, 4, 'Stainless/food-grade fabrication', 'stainless-food-grade-fabrication',
 'Fabrication meeting food-service sanitary standards — commercial kitchen equipment, food truck builds.',
 'A stainless steel food truck service window/counter.',
 '{food truck fabrication,sanitary stainless,commercial kitchen build}'),
('Specialty / Niche', 16, 5, 'Aluminum-specific fabrication', 'aluminum-fabrication',
 'Fabrication work specifically in aluminum — boats, trailers, trim pieces, lightweight structures.',
 'An aluminum boat hull or trailer component.',
 '{aluminum welding,aluminum boat,aluminum trailer,lightweight fabrication}'),
('Specialty / Niche', 16, 6, 'Pressure vessel / ASME code work', 'pressure-vessel-asme',
 'Certified fabrication of pressure vessels or piping under ASME code — tanks, pressure piping systems.',
 'An ASME-stamped steel pressure vessel/tank.',
 '{ASME tank,pressure vessel,certified pressure piping}');

-- ─────────────────────────────────────────────────────────────────────────
-- CLRWF voice notes (speech-to-text description fields)
-- ─────────────────────────────────────────────────────────────────────────
-- Customers describe the problem by talking instead of typing (Site
-- request: "anti-typing as much as possible"). The browser transcribes
-- live into the description/message textarea AND records the actual
-- audio -- both are kept, not just the transcript, so staff can listen
-- to the raw recording while driving instead of reading. voice_note_paths
-- holds Storage paths in the private clrwf-voice-notes bucket; each path's
-- extension reflects whatever MediaRecorder produced (webm/mp4/etc), same
-- "extension travels with the path" convention as photo_paths.
alter table clrwf_quote_requests add column if not exists voice_note_paths text[];
alter table clrwf_contact_messages add column if not exists voice_note_paths text[];
alter table clrwf_maintenance_agreement_requests add column if not exists voice_note_paths text[];

insert into storage.buckets (id, name, public)
values ('clrwf-voice-notes', 'clrwf-voice-notes', false)
on conflict (id) do nothing;

-- Same split as clrwf-job-photos: anon can upload their own recording but
-- never list or read anyone else's back (no anon select policy) -- only
-- staff, and the notify-submission Edge Function (service role), can
-- actually listen to what was recorded.
create policy "Allow anon insert to clrwf-voice-notes" on storage.objects
  for insert to anon
  with check (bucket_id = 'clrwf-voice-notes');

create policy "Staff can read clrwf-voice-notes" on storage.objects
  for select to authenticated
  using (bucket_id = 'clrwf-voice-notes' and public.clrwf_is_staff());

-- ===================================================================
-- CONTRACTS CRM (Job Acquisition Playbook) -- staff-only internal tool,
-- no anon access at all. Two tables: opportunities (the pipeline the
-- playbook's "Contracts CRM ownership" responsibility refers to -- source,
-- deadline, status, outcome, follow-up date) and certifications (the
-- annual/multi-year renewal cadence called out throughout the playbook --
-- SAM.gov, City MBE/WBE/DBE, Illinois BEP, NMSDC, etc).
-- ===================================================================

create table if not exists clrwf_contract_opportunities (
  id uuid primary key default gen_random_uuid(),
  channel text not null check (channel in ('federal', 'state', 'city', 'corporate', 'industrial')),
  title text not null,
  agency_or_buyer text,
  source text,
  description text,
  estimated_value numeric,
  deadline date,
  status text not null default 'identified' check (status in ('identified', 'qualifying', 'bid_submitted', 'awarded', 'lost', 'declined', 'no_bid')),
  outcome_notes text,
  submitted_at timestamptz,
  decided_at timestamptz,
  created_by uuid references clrwf_staff(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists clrwf_certifications (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  channel text not null check (channel in ('federal', 'state', 'city', 'corporate', 'industrial')),
  status text not null default 'not_started' check (status in ('not_started', 'in_progress', 'active', 'expiring_soon', 'expired')),
  issued_at date,
  expires_at date,
  notes text,
  updated_by uuid references clrwf_staff(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table clrwf_contract_opportunities enable row level security;
alter table clrwf_certifications enable row level security;

create policy "staff can read opportunities" on clrwf_contract_opportunities for select to authenticated using (public.clrwf_is_staff());
create policy "staff can manage opportunities" on clrwf_contract_opportunities for all to authenticated using (public.clrwf_is_staff()) with check (public.clrwf_is_staff());

create policy "staff can read certifications" on clrwf_certifications for select to authenticated using (public.clrwf_is_staff());
create policy "staff can manage certifications" on clrwf_certifications for all to authenticated using (public.clrwf_is_staff()) with check (public.clrwf_is_staff());

create index if not exists clrwf_contract_opportunities_channel_idx on clrwf_contract_opportunities (channel);
create index if not exists clrwf_contract_opportunities_status_idx on clrwf_contract_opportunities (status);
create index if not exists clrwf_contract_opportunities_deadline_idx on clrwf_contract_opportunities (deadline);
create index if not exists clrwf_certifications_channel_idx on clrwf_certifications (channel);

drop trigger if exists clrwf_contract_opportunities_touch on clrwf_contract_opportunities;
create trigger clrwf_contract_opportunities_touch
  before update on clrwf_contract_opportunities
  for each row execute function clrwf_set_updated_at();

drop trigger if exists clrwf_certifications_touch on clrwf_certifications;
create trigger clrwf_certifications_touch
  before update on clrwf_certifications
  for each row execute function clrwf_set_updated_at();

-- Seed the certifications the playbook names explicitly. MBE/WBE/DBE is
-- seeded 'active' because the playbook states this is already held; every
-- other row is seeded 'not_started' since actual status isn't something
-- to assume -- the owner action items on the Playbook page ask the owner
-- to confirm real status directly, matching the "no one's assigned/started
-- until confirmed" convention used elsewhere on this site.
insert into clrwf_certifications (name, channel, status, notes)
values
  ('City of Chicago MBE/WBE/DBE Certification', 'city', 'active', 'Already held per the Job Acquisition Playbook -- confirm area-of-specialty listing (welding/metal fabrication) is accurate in the DPS directory.'),
  ('SAM.gov Registration', 'federal', 'not_started', 'Mandatory and free -- required before any federal award or payment. Renews every 365 days.'),
  ('Illinois BEP (Fast-Track Reciprocal)', 'state', 'not_started', 'Fast-track "Be Enrolled" reciprocal application via CEI, referencing the existing City certification -- ~7 business days once filed.'),
  ('NMSDC MBE Certification', 'corporate', 'not_started', 'Separate paid certification via Chicago Minority Supplier Development Council ($270-$1,700/yr, scaled by revenue). Owner has not yet decided whether to pursue this.')
on conflict (name) do nothing;

-- ===================================================================
-- CAREERS: public job posting + application intake (currently just the
-- Government & Corporate Contracts Specialist role from the playbook).
-- Write-only from anon (never select), same pattern as clrwf_quote_requests
-- etc -- only staff can read applications back, via the Contracts CRM tab.
-- ===================================================================

create table if not exists clrwf_job_applications (
  id uuid primary key default gen_random_uuid(),
  position text not null default 'Government & Corporate Contracts Specialist',
  full_name text not null,
  email text not null,
  phone text,
  cover_letter text,
  resume_path text,
  voice_note_paths text[],
  status text not null default 'new' check (status in ('new', 'reviewing', 'interviewing', 'hired', 'rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table clrwf_job_applications enable row level security;

create policy "anon can submit job application" on clrwf_job_applications for insert to anon with check (true);
create policy "staff can read job applications" on clrwf_job_applications for select to authenticated using (public.clrwf_is_staff());
create policy "staff can update job applications" on clrwf_job_applications for update to authenticated using (public.clrwf_is_staff()) with check (public.clrwf_is_staff());

create index if not exists clrwf_job_applications_status_idx on clrwf_job_applications (status);

drop trigger if exists clrwf_job_applications_touch on clrwf_job_applications;
create trigger clrwf_job_applications_touch
  before update on clrwf_job_applications
  for each row execute function clrwf_set_updated_at();

drop trigger if exists clrwf_job_applications_notify on clrwf_job_applications;
create trigger clrwf_job_applications_notify
  after insert on clrwf_job_applications
  for each row execute function notify_submission_webhook();

insert into storage.buckets (id, name, public)
values ('clrwf-resumes', 'clrwf-resumes', false)
on conflict (id) do nothing;

create policy "Allow anon insert to clrwf-resumes" on storage.objects
  for insert to anon
  with check (bucket_id = 'clrwf-resumes');

create policy "Staff can read clrwf-resumes" on storage.objects
  for select to authenticated
  using (bucket_id = 'clrwf-resumes' and public.clrwf_is_staff());

-- ─────────────────────────────────────────────────────────────────────────
-- Section signup: self-reported expertise/connections
-- ─────────────────────────────────────────────────────────────────────────
-- join-a-section.html lets an applicant pick up to 3 tags describing their
-- own background OR a connection they can call on (a tag doesn't distinguish
-- "I am one" from "I know one" -- both are equally useful, and splitting the
-- picker into two axes would just add UI clutter for no real gain). Stored
-- as the tag keys (e.g. 'legal', 'gis_mapping') defined client-side in
-- join-a-section.html's EXPERTISE_TAGS list, not a foreign-keyed lookup
-- table -- the list is small and edited alongside the page, not from data.
alter table bbpac_formation_section_signup_requests
  add column if not exists expertise_tags text[];

-- The free-text "something else, in your own words" field. Client-side
-- keyword matching in join-a-section.html also folds any tags it recognizes
-- out of this text into expertise_tags above, but the original sentence is
-- kept here too -- a keyword match can miss real nuance ("used to do this
-- professionally but not anymore") that only a human reviewer, not a
-- keyword list, should be the one to weigh.
alter table bbpac_formation_section_signup_requests
  add column if not exists expertise_other text;

-- ─────────────────────────────────────────────────────────────────────────
-- Grant application prep ("the grants instrument")
-- ─────────────────────────────────────────────────────────────────────────
-- Ras Tafari Inc. applies to many Chicago grant programs every year, each
-- with its own portal (DCASE's CyberGrants, others elsewhere). Re-typing
-- the same organizational facts into every one from scratch invites drift
-- and missed deadlines, so grants_org_profile holds those facts ONCE, as
-- key/value fields live-edited the same way as proposal_2027_sections
-- above. grants_programs / grants_questions define each program's actual
-- application structure (one row per question, in portal order);
-- grants_answers holds the drafted answer for a given program+question,
-- pre-filled from grants_org_profile where a question maps straight to an
-- org fact (legal name, EIN, address...) and hand-drafted where it's a
-- narrative prompt the portal itself doesn't have a stable field name for.
create table if not exists grants_org_profile (
  field_key text primary key,
  label text not null,
  value text not null default '',
  last_edited_by text,
  updated_at timestamptz not null default now()
);

-- status tracks where a program sits in OUR pipeline (not the funder's
-- decision) -- 'closed_this_cycle' is distinct from 'declined'/'awarded'
-- so a program can be re-opened cleanly next year without losing history.
create table if not exists grants_programs (
  slug text primary key,
  name text not null,
  funder text not null,
  portal text,
  portal_url text,
  cycle_note text,
  next_deadline date,
  funding_min numeric,
  funding_max numeric,
  eligibility_summary text,
  source_url text,
  status text not null default 'researching'
    check (status in ('researching', 'planning', 'drafting', 'ready', 'submitted', 'awarded', 'declined', 'closed_this_cycle')),
  created_at timestamptz not null default now()
);

-- field_type 'org_profile' marks a question that's really just restating an
-- org fact (so the instrument can autofill grants_answers.answer_text from
-- grants_org_profile and skip prompting a human for it); every other type
-- is something a person still has to draft, even if a first pass gets
-- seeded from org_profile_field as a starting point.
create table if not exists grants_questions (
  program_slug text not null references grants_programs(slug) on delete cascade,
  question_key text not null,
  order_index integer not null,
  section_label text,
  prompt text not null,
  help_text text,
  field_type text not null default 'long_text'
    check (field_type in ('short_text', 'long_text', 'number', 'currency', 'date', 'select', 'file', 'org_profile')),
  char_limit integer,
  required boolean not null default true,
  org_profile_field text references grants_org_profile(field_key),
  primary key (program_slug, question_key)
);

create table if not exists grants_answers (
  program_slug text not null,
  question_key text not null,
  answer_text text not null default '',
  status text not null default 'empty' check (status in ('empty', 'draft', 'final')),
  last_edited_by text,
  updated_at timestamptz not null default now(),
  primary key (program_slug, question_key),
  foreign key (program_slug, question_key) references grants_questions(program_slug, question_key) on delete cascade
);

alter table grants_org_profile enable row level security;
alter table grants_programs enable row level security;
alter table grants_questions enable row level security;
alter table grants_answers enable row level security;

-- Same trust model as proposal_2027_sections: this is an internal drafting
-- tool with no login system on the static site to gate behind, so
-- anon+authenticated both get full read/write.
create policy "public full access" on grants_org_profile for all to anon, authenticated using (true) with check (true);
create policy "public full access" on grants_programs for all to anon, authenticated using (true) with check (true);
create policy "public full access" on grants_questions for all to anon, authenticated using (true) with check (true);
create policy "public full access" on grants_answers for all to anon, authenticated using (true) with check (true);

grant select, insert, update, delete on grants_org_profile to anon, authenticated;
grant select, insert, update, delete on grants_programs to anon, authenticated;
grant select, insert, update, delete on grants_questions to anon, authenticated;
grant select, insert, update, delete on grants_answers to anon, authenticated;

-- Live multi-editor sync, same as proposal_2027_sections/run_of_show_chapters.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'grants_org_profile'
  ) then
    alter publication supabase_realtime add table grants_org_profile;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'grants_answers'
  ) then
    alter publication supabase_realtime add table grants_answers;
  end if;
end $$;

-- Seed with the org facts already public on the site (permit brief,
-- 2027 proposal) so a fresh install matches what's already known.
-- on conflict do nothing keeps this re-runnable without clobbering edits.
insert into grants_org_profile (field_key, label, value)
values
  ('legal_name', 'Legal name', 'RAS TAFARI INC.'),
  ('ein', 'EIN', '42-3036705'),
  ('il_file_number', 'Illinois file number', '7559-872-6'),
  ('address', 'Address', '765 E 154th St, South Holland, IL 60473'),
  ('incorporated_date', 'Incorporated', 'June 8, 2026, under the Illinois General Not For Profit Corporation Act'),
  ('federal_status', '501(c)(3) status', '501(c)(3), effective June 9, 2026 · Public charity under 509(a)(2) · Contributions deductible'),
  ('registered_agent', 'Registered agent', 'Stephen Henry'),
  ('officers', 'Officers', 'Stephen Henry, President · Paul Kelly, VP/Treasurer · Albert Harris, Corporate Secretary'),
  ('main_contact_name', 'Main contact', 'Stephen Henry'),
  ('main_contact_phone', 'Main contact phone', '(872) 255-9333'),
  ('main_contact_email', 'Main contact email', 'selassiefest@gmail.com'),
  ('website', 'Public website', 'selassiefest.com'),
  ('mission_statement', 'Mission statement', ''),
  ('flagship_program', 'Flagship program', 'SelassieFest — an annual roots reggae & Rastafari cultural festival in Chicago'),
  ('2026_attendance', '2026 attendance', '150-273 (permit filing vs. peak day-of count)'),
  ('2026_total_cost', '2026 total production cost', '$11,325'),
  ('2027_target_attendance', '2027 target attendance', '500 (Event Level 2)')
on conflict (field_key) do nothing;

-- ─────────────────────────────────────────────────────────────────────────
-- Deadline reminders (2-week / 1-week email nudges to selassiefest@gmail.com)
-- ─────────────────────────────────────────────────────────────────────────
-- A calendar of real, dated deadlines across every Ras Tafari Inc program
-- (SelassieFest permitting/compliance, DCASE grants, TRC Events park
-- activations) with automatic email reminders, since nothing else in this
-- codebase currently forces a filing deadline back into view before it's
-- too late -- same "come back to this" motivation as
-- bbpac_formation_stale_items_for_digest above, applied to hard dates
-- instead of stale work items.
--
-- confirmed = false marks a date that's an estimate (e.g. inferred from a
-- prior year's cycle, not yet confirmed for the current one) -- the digest
-- email flags these distinctly rather than presenting them with the same
-- confidence as a verified date.
create table if not exists deadlines (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  due_date date not null,
  category text not null
    check (category in ('meeting', 'filing_deadline', 'compliance_deadline', 'permit_window', 'event', 'estimated_window')),
  source_url text,
  confirmed boolean not null default true,
  created_at timestamptz not null default now(),
  unique (title, due_date)
);

alter table deadlines enable row level security;

-- Same trust model as proposal_2027_sections/grants_org_profile: an
-- internal working calendar, not a public form, with no login system on
-- the static site to gate behind.
create policy "public full access" on deadlines for all to anon, authenticated using (true) with check (true);
grant select, insert, update, delete on deadlines to anon, authenticated;

-- Live multi-editor sync for the deadlines.html management page, same as
-- proposal_2027_sections/grants_answers above.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'deadlines'
  ) then
    alter publication supabase_realtime add table deadlines;
  end if;
end $$;

-- Returns every deadline exactly 14 or 7 days from today -- run daily, this
-- naturally fires each reminder exactly once per deadline (at 14 days out,
-- then again at 7) with no separate "already sent" tracking needed, so long
-- as the cron job actually runs every day. Uses the database's current_date
-- (UTC on Supabase) rather than a Chicago-local date -- acceptable
-- day-level imprecision for a reminder that's about a date, not a time,
-- same simplicity tradeoff as bbpac_formation_stale_items_for_digest's use
-- of now() above.
create or replace function public.deadlines_due_for_reminder()
returns table (
  id uuid, title text, description text, due_date date, category text,
  source_url text, confirmed boolean, lead_days int
)
language sql
security definer
set search_path = ''
stable
as $$
  select d.id, d.title, d.description, d.due_date, d.category, d.source_url, d.confirmed,
    (d.due_date - current_date)::int as lead_days
  from public.deadlines d
  where (d.due_date - current_date) in (14, 7)
  order by d.due_date;
$$;

revoke all on function public.deadlines_due_for_reminder() from public, anon, authenticated;
grant execute on function public.deadlines_due_for_reminder() to service_role;

-- The pg_cron schedule that drives this daily (applied directly against the
-- live project, same as bbpac-nudge-stale-items above -- it embeds the
-- send-deadline-reminders Edge Function's URL and its
-- DEADLINE_REMINDER_SECRET, neither of which belongs in git). If it ever
-- needs to be recreated: `select cron.schedule('send-deadline-reminders',
-- '0 13 * * *', $$ select net.http_post(url := '<send-deadline-reminders
-- URL>', headers := jsonb_build_object('Content-Type', 'application/json',
-- 'x-webhook-secret', '<DEADLINE_REMINDER_SECRET>'), body := '{}'::jsonb)
-- $$);` -- runs daily at 13:00 UTC (~7-8am Chicago, depending on DST).

-- Seed with every real, dated deadline known as of this writing. Sourced
-- from the SelassieFest 2027 permit brief/proposal and the Jay RebL
-- International Reggae Day proposal (see source_url on each row) --
-- DCASE's 2027 CityArts/NAP guidelines and NOITP's exact next-cycle dates
-- are NOT yet published, so no invented dates for those are seeded here;
-- add them once real dates exist. on conflict do nothing keeps this
-- re-runnable without duplicating rows.
insert into deadlines (title, description, due_date, category, source_url, confirmed)
values
  (
    'Ward 5 meeting with Ald. Yancy',
    'Meeting to present the SelassieFest 2027 permit brief.',
    '2026-09-14', 'meeting',
    'https://selassiefest.com/organization/selassiefest-2027-permit-brief.html', true
  ),
  (
    'DCASE Special Event Permit — earliest submission date opens',
    '180 days before the July 24, 2027 event date — the first day the Special Event Permit application can be submitted, per DCASE''s Special Event Permit Tutorial.',
    '2027-01-25', 'permit_window',
    'https://selassiefest.com/organization/selassiefest-2027-proposal.html', true
  ),
  (
    'Liquor license filing deadline',
    'At least 20 calendar days before the July 24, 2027 event, per DCASE''s Special Event Permit Tutorial.',
    '2027-07-04', 'filing_deadline',
    'https://selassiefest.com/organization/selassiefest-2027-permit-brief.html', true
  ),
  (
    'Illinois not-for-profit annual report due',
    'Required to keep Ras Tafari Inc in good standing — the liquor license depends on that standing. Plan is to file in April 2027, well ahead of this hard deadline.',
    '2027-06-01', 'filing_deadline',
    'https://selassiefest.com/organization/selassiefest-2027-permit-brief.html', true
  ),
  (
    'Certificate of good standing expires',
    'The June 2026 certificate stops authenticating on this date — pull a fresh certificate before this for the liquor license application, which needs one dated close to submission.',
    '2027-06-15', 'compliance_deadline',
    'https://selassiefest.com/organization/selassiefest-2027-permit-brief.html', true
  ),
  (
    'SelassieFest 2027 — event day',
    'Jackson Park, Hayes Drive section, Chicago. 500 attendance (Event Level 2).',
    '2027-07-24', 'event',
    'https://selassiefest.com/organization/selassiefest-2027-permit-brief.html', true
  ),
  (
    'Night Out in the Parks — call for proposals opens (estimated)',
    'Based on the prior cycle''s pattern (early November); not independently confirmed for this cycle — verify against Chicago Park District''s current posting before relying on this date.',
    '2026-11-01', 'estimated_window',
    'https://trcevent.com/jay-rebl/reggae-day-proposal', false
  ),
  (
    'Night Out in the Parks — call for proposals closes (estimated)',
    'Based on the prior cycle''s pattern (early December); not independently confirmed for this cycle — verify against Chicago Park District''s current posting before relying on this date.',
    '2026-12-01', 'estimated_window',
    'https://trcevent.com/jay-rebl/reggae-day-proposal', false
  )
on conflict (title, due_date) do nothing;

-- Park Advisory Council meetings remaining in 2026, for the two councils
-- covering parks Ras Tafari Inc actually operates in or has proposed
-- activations for (Jackson Park hosts SelassieFest; South Shore Cultural
-- Center is a candidate Night Out in the Parks site). Washington Park
-- Advisory Council (WPAC) is deliberately NOT included here -- its old
-- domain no longer resolves, it has no active social page, and no 2026
-- schedule could be verified anywhere; inventing a "3rd Wednesday" pattern
-- that surfaced in searches but traced to no live source would be worse
-- than no reminder at all. Get a real WPAC contact from Chicago Park
-- District's Community Engagement Dept (312-742-2797,
-- lca@chicagoparkdistrict.com) before adding it here.
insert into deadlines (title, description, due_date, category, source_url, confirmed)
values
  (
    'JPAC meeting — Jackson Park Advisory Council',
    '7:00 PM, Jackson Park Field House.',
    '2026-09-14', 'meeting',
    'https://www.jacksonparkadvisorycouncil.org/2025/11/2026-jpac-meeting-calendar/', true
  ),
  (
    'JPAC meeting — Jackson Park Advisory Council',
    '7:00 PM, Jackson Park Field House.',
    '2026-10-05', 'meeting',
    'https://www.jacksonparkadvisorycouncil.org/2025/11/2026-jpac-meeting-calendar/', true
  ),
  (
    'JPAC meeting — Jackson Park Advisory Council',
    '7:00 PM, Jackson Park Field House.',
    '2026-11-02', 'meeting',
    'https://www.jacksonparkadvisorycouncil.org/2025/11/2026-jpac-meeting-calendar/', true
  ),
  (
    'JPAC meeting — Jackson Park Advisory Council',
    '7:00 PM, Jackson Park Field House.',
    '2026-12-07', 'meeting',
    'https://www.jacksonparkadvisorycouncil.org/2025/11/2026-jpac-meeting-calendar/', true
  ),
  (
    'SSCCPAC meeting — South Shore Cultural Center Advisory Council',
    '10:30 AM – 12:00 PM, Lakeview Room, 3rd floor, South Shore Cultural Center.',
    '2026-09-12', 'meeting',
    'https://www.southshoreculturalcenteradvisorycouncil.org/events.html', true
  ),
  (
    'SSCCPAC meeting — South Shore Cultural Center Advisory Council',
    '10:30 AM – 12:00 PM, Lakeview Room, 3rd floor, South Shore Cultural Center.',
    '2026-10-10', 'meeting',
    'https://www.southshoreculturalcenteradvisorycouncil.org/events.html', true
  ),
  (
    'SSCCPAC annual meeting & officer elections',
    '10:30 AM – 12:00 PM, Lakeview Room, 3rd floor, South Shore Cultural Center. Annual meeting with officer elections, not a regular monthly session.',
    '2026-11-14', 'meeting',
    'https://www.southshoreculturalcenteradvisorycouncil.org/events.html', true
  ),
  (
    'SSCCPAC meeting — South Shore Cultural Center Advisory Council',
    '10:30 AM – 12:00 PM, Lakeview Room, 3rd floor, South Shore Cultural Center.',
    '2026-12-12', 'meeting',
    'https://www.southshoreculturalcenteradvisorycouncil.org/events.html', true
  )
on conflict (title, due_date) do nothing;

-- ─────────────────────────────────────────────────────────────────────────
-- Municipal opportunity "War Room" (Chicago Park District + DCASE)
-- ─────────────────────────────────────────────────────────────────────────
-- Tracks every CPD/DCASE grant, permit, partnership, and talent-booking
-- pathway Ras Tafari Inc is pursuing for the 2027-2028 park/cultural
-- seasons, in one place instead of scattered across chat research. Seeded
-- from a large research document a user pasted in (originally produced by
-- a different AI tool) -- NOT independently verified here row-by-row.
-- `verified` distinguishes claims this session actually re-confirmed
-- against an official chicagoparkdistrict.com/chicago.gov source from
-- ones still carried over from that pasted research unverified. Treat
-- verified = false as "needs confirmation before relying on it,"
-- same discipline as `deadlines.confirmed` above -- don't flip it to true
-- without a real source check.
create table if not exists war_room_opportunities (
  id uuid primary key default gen_random_uuid(),
  agency text not null check (agency in ('CPD', 'DCASE')),
  category text not null
    check (category in ('grant', 'permit', 'partnership', 'talent', 'venue', 'concession', 'procurement', 'sponsorship', 'community', 'residency', 'screening')),
  name text not null,
  summary text,
  priority text not null default 'tier3' check (priority in ('tier1', 'tier2', 'tier3', 'tier4')),
  status text not null default 'not_started'
    check (status in ('not_started', 'researching', 'preparing', 'submitted', 'awarded', 'declined', 'monitoring', 'ineligible')),
  eligibility_status text not null default 'unresolved' check (eligibility_status in ('eligible', 'ineligible', 'unresolved', 'not_applicable')),
  eligibility_notes text,
  next_deadline date,
  deadline_note text,
  verified boolean not null default false,
  requirements text,
  required_documents text,
  contact_info text,
  source_url text,
  related_page_url text,
  notes text,
  order_index integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists war_room_contacts (
  id uuid primary key default gen_random_uuid(),
  agency text not null check (agency in ('CPD', 'DCASE')),
  department text,
  person_name text,
  purpose text not null,
  date_contacted date,
  response text,
  next_action text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists war_room_action_items (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  tier text not null default 'tier3' check (tier in ('tier1', 'tier2', 'tier3', 'tier4')),
  due_context text,
  done boolean not null default false,
  order_index integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table war_room_opportunities enable row level security;
alter table war_room_contacts enable row level security;
alter table war_room_action_items enable row level security;

-- Same trust model as deadlines/grants_org_profile: an internal working
-- tool, not a public form, with no login system on the static site to
-- gate behind.
create policy "public full access" on war_room_opportunities for all to anon, authenticated using (true) with check (true);
create policy "public full access" on war_room_contacts for all to anon, authenticated using (true) with check (true);
create policy "public full access" on war_room_action_items for all to anon, authenticated using (true) with check (true);

grant select, insert, update, delete on war_room_opportunities to anon, authenticated;
grant select, insert, update, delete on war_room_contacts to anon, authenticated;
grant select, insert, update, delete on war_room_action_items to anon, authenticated;

do $$
begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'war_room_opportunities') then
    alter publication supabase_realtime add table war_room_opportunities;
  end if;
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'war_room_contacts') then
    alter publication supabase_realtime add table war_room_contacts;
  end if;
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'war_room_action_items') then
    alter publication supabase_realtime add table war_room_action_items;
  end if;
end $$;

-- Seed: every opportunity from the pasted research, unverified by default.
-- Rows this session actually confirmed against an official source get
-- verified = true and eligibility_notes/requirements updated accordingly
-- (see the DCASE CityArts/NAP rows, already independently verified
-- earlier and cross-referenced here rather than re-seeded).
insert into war_room_opportunities (agency, category, name, summary, priority, status, eligibility_status, eligibility_notes, verified, requirements, source_url, related_page_url, order_index)
values
  (
    'CPD', 'grant', 'Night Out in the Parks (NOITP)',
    'Grant-supported free park performance: financial support (not guaranteed to every applicant), permit-fee waiver, marketing (up to 1,000 printed pieces), an assigned NOITP Liaison, limited negotiated production support.',
    'tier1', 'researching', 'unresolved',
    'VERIFIED verbatim on chicagoparkdistrict.com/night-out-parks-proposals: "You must be a Chicago-based organization or individual artist. Residency within the city of Chicago is required and must be verified at multiple points throughout the process, including upon application, contracting, and payment." Ras Tafari Inc (South Holland) fails this as lead applicant. Individual-artist pathway may work IF the artist has a real Chicago address -- Jay RebL''s bio says Evanston/Skokie, which is also not Chicago. This must be resolved before submitting anything. 2027 application confirmed opening November 2026 (no deadline published yet).',
    true,
    'Chicago-based main applicant (org or individual); main applicant must be 21+; program must be free to the public; $1M general liability naming CPD as additional insured is stated as "strongly recommended" (not phrased as an absolute hard requirement on this page); ability to transport equipment/staff; flexible scheduling/location.',
    'https://www.chicagoparkdistrict.com/night-out-parks-proposals',
    null, 10
  ),
  (
    'CPD', 'partnership', 'ARCS (Resident category)',
    'Ongoing year-round programming partnership on CPD property -- not for a one-time event.',
    'tier1', 'researching', 'unresolved',
    'VERIFIED: name, 4 categories (Resident/Contractor/Service Provider/Athletic), 60-90 day lead time, and process steps all confirmed on chicagoparkdistrict.com/arcs. The "one-time events are not eligible" claim is only IMPLIED on that page via the Resident category''s "regular, ongoing programming" language, not stated verbatim there -- may be in the separate ARCS Partnership Proposal PDF, not yet checked. Org-level application; not residency-gated the same explicit way NOITP is, but this specific point (whether South Holland HQ is a problem for ARCS) is still unresolved.',
    true,
    'Meet with Park Supervisor first; submit Partnership Proposal + supporting docs + Certificate of Insurance naming CPD as additional insured; framed as recurring programming, not a single event.',
    'https://www.chicagoparkdistrict.com/arcs',
    null, 20
  ),
  (
    'CPD', 'permit', 'Special Event Permit (SelassieFest)',
    'The legal permit pathway to produce SelassieFest itself in a CPD park.',
    'tier1', 'researching', 'not_applicable',
    'Not residency-gated the way NOITP/DCASE individual-artist grants are -- Ras Tafari Inc already has permit experience via the 2027 permit brief (see organization/selassiefest-2027-permit-brief.html). VERIFIED: Event Level 1-6 attendance bands confirmed exactly on chicagoparkdistrict.com/permits-rentals-101 (<=200 / 201-500 / 501-1,000 / 1,001-3,000 / 3,001-10,000 / >10,000). Level 6''s $20,805 security deposit is confirmed as CURRENTLY published, but CPD''s own site frames these as 2025/2026 figures -- not guaranteed 2027/2028 rates.',
    true,
    'Attendance-based Event Level (1-6) sets fee/insurance/security-deposit tier; $1M general liability minimum; site plan required for all events.',
    'https://www.chicagoparkdistrict.com/permits-rentals-101',
    'https://selassiefest.com/organization/selassiefest-2027-permit-brief.html', 30
  ),
  (
    'CPD', 'venue', 'Special Event Venues (e.g. South Shore Cultural Center)',
    'Indoor/outdoor CPD venues for concerts, screenings, workshops, donor events -- separate application from the outdoor Special Event Permit.',
    'tier2', 'not_started', 'unresolved', null, false,
    'Reservation down payment; balance typically due well before the event; insurance ($1M GL, $2M if alcohol served per the pasted research -- unverified).',
    'https://www.chicagoparkdistrict.com/special-event-venues',
    null, 40
  ),
  (
    'CPD', 'screening', 'Chicago Onscreen',
    'Free park screening of a Chicago-focused film + honorarium (claimed up to $500).',
    'tier2', 'not_started', 'not_applicable', null, false,
    'Original work, produced within preceding 3 years, significant Chicago connection; submissions historically Oct-Dec annually.',
    'https://www.chicagoparkdistrict.com/chicago-onscreen-submissions',
    null, 50
  ),
  (
    'CPD', 'concession', 'Concessions Program',
    'Food/retail/entertainment concession or pop-up opportunity on CPD property.',
    'tier2', 'not_started', 'not_applicable', null, false,
    'Requires a concession permit/written authorization -- CPD/BACP actively enforce this; no informal vendor sales.',
    'https://www.chicagoparkdistrict.com/concessions-program',
    null, 60
  ),
  (
    'CPD', 'procurement', 'Purchasing / Vendor Registration',
    'Register as a CPD supplier to bid on goods/services contracts.',
    'tier3', 'not_started', 'not_applicable', null, false, null,
    'https://www.chicagoparkdistrict.com/purchasing',
    null, 70
  ),
  (
    'CPD', 'sponsorship', 'Sponsorship / Advertising / Promotions',
    'CPD New Business Development partnership pathway -- not a grant application, a partnership approach.',
    'tier3', 'not_started', 'not_applicable', null, false, null,
    'https://www.chicagoparkdistrict.com/advertising-sponsorship-promotions',
    null, 80
  ),
  (
    'CPD', 'community', 'Volunteer / Community Stewardship',
    'Organize park cleanups/service days -- builds the community-connectivity case NOITP evaluates.',
    'tier4', 'not_started', 'not_applicable', null, false,
    'Application + background check for long-term volunteers.',
    'https://www.chicagoparkdistrict.com/volunteer',
    null, 90
  ),
  (
    'CPD', 'community', 'Participatory Budgeting',
    'Community-led proposals/votes on park improvements -- not a normal organizational grant.',
    'tier4', 'not_started', 'not_applicable', null, false, null,
    'https://www.chicagoparkdistrict.com/participatory-budgeting',
    null, 100
  ),
  (
    'DCASE', 'talent', 'Performing Arts Programming Submissions (formerly "Chicago Band Roster")',
    'Rolling, apply-online submission for musicians/performing artists DCASE can book for programming; reviewed monthly, no fixed deadline.',
    'tier1', 'researching', 'unresolved',
    'CORRECTED after verification: "Chicago Band Roster" (200+ musicians, 400 hired in 2023) is a real historical program, but is NOT the current live application -- the current entry point is DCASE''s "Performing Arts, Music, Dance, and Theater Programming Submissions" (chicago.gov ''DCASE Opportunities'' page), a rolling online submission reviewed monthly; DCASE contacts applicants directly if a partnership arises. Likely still requires Chicago residency per artist -- verify per DJ before assuming eligibility.',
    true,
    'Apply online via the DCASE Opportunities page; no fixed deadline, reviewed monthly.',
    'https://www.chicago.gov/city/en/depts/dca/supp_info/dcase_opportunities.html.html',
    null, 110
  ),
  (
    'DCASE', 'talent', 'Chicago Made Music Showcase',
    'Competition/showcase for Chicago-based solo/band artists -- career-development consultations, performance opportunities, or a $10,000 grand prize.',
    'tier1', 'researching', 'unresolved',
    'VERIFIED verbatim on chicago.gov: "Chicago Made Music Showcase Finale -- Saturday, October 24, 2026, Chicago Cultural Center... for a chance to win career development consultations, performance opportunities or a $10,000 grand prize." "Both solo artists and bands are invited to audition FREE of charge." The claimed "14 finalists from 140 auditions" figure could NOT be found on the current official page -- do not cite it without a separate source. Chicago residency required per artist -- verify per DJ.',
    true, 'Free audition, open to Chicago-based solo artists and bands.',
    'https://www.chicago.gov/city/en/depts/dca/supp_info/chicago_made_music.html',
    null, 120
  ),
  (
    'DCASE', 'grant', 'Individual Artists Program (IAP)',
    'Per-artist grant (up to $6,000) for a specific artistic project -- not a Ras Tafari Inc grant, an individual-artist one.',
    'tier2', 'not_started', 'unresolved',
    'VERIFIED exactly on chicago.gov and a July 16, 2026 news release: up to $6,000; 2026 deadline was Jan 15, 2026 at noon CT (closed); $1.3M awarded to 250 of 1,239 applicants. Residency proof is STRICTER than the pasted research implied -- verbatim: "must provide a current valid Illinois Driver''s License, State ID or Chicago CityKey with applicant name and Chicago street address. No other proof of Chicago residency will be accepted. No P.O. Boxes." Applicant must also be 18+. 2027 cycle: chicago.gov states applications "will open later this year [2026]" -- no specific date yet.',
    true,
    'Chicago residency proven ONLY via IL driver''s license/state ID/CityKey with a Chicago street address (no P.O. boxes); applicant 18+.',
    'https://www.chicago.gov/city/en/depts/dca/supp_info/iap.html',
    null, 130
  ),
  (
    'DCASE', 'grant', 'CityArts Program (General Operating + Project)',
    'Chicago arts/culture nonprofit funding -- already has a full drafting instrument built.',
    'tier2', 'preparing', 'unresolved',
    'Requires the org itself to be Chicago-based/incorporated -- Ras Tafari Inc (South Holland) is a likely-fail here, already flagged prominently on the grants instrument page.',
    true,
    'See the DCASE grants instrument for the full, independently-verified 2026 guidelines and eligibility criteria.',
    'https://www.chicago.gov/content/dam/city/depts/dca/Grants/cityarts/cityartsguidelines26.pdf',
    'https://selassiefest.com/organization/grants/dcase-cityarts-nap.html', 140
  ),
  (
    'DCASE', 'grant', 'Neighborhood Access Program (NAP)',
    'Place-based community arts grant -- already has a full drafting instrument + Jay RebL Idea Submission draft built.',
    'tier2', 'preparing', 'unresolved',
    'Lead applicant must reside in the SAME neighborhood as the project. Ras Tafari Inc and Jay RebL both currently fail this as lead -- NAP explicitly allows applying as a partner under an eligible neighborhood-resident lead instead.',
    true,
    'See the DCASE grants instrument and the Jay RebL NAP Idea Submission page for the full, independently-verified 2026 guidelines.',
    'https://www.chicago.gov/content/dam/city/depts/dca/Grants/nap/napguidelines26.pdf',
    'https://selassiefest.com/organization/grants/dcase-cityarts-nap.html', 150
  ),
  (
    'DCASE', 'grant', 'Chicago Presents',
    'Historically funded free cultural programming in neighborhoods -- claimed currently under revision with no 2026 open call.',
    'tier3', 'monitoring', 'unresolved', null, false, null,
    'https://www.chicago.gov/city/en/depts/dca/supp_info/chicago_presents.html',
    null, 160
  ),
  (
    'DCASE', 'residency', 'Millennium Park Residency Program',
    'Claimed space/time/funding residency for artists/orgs -- claimed up to $150,000 in an inaugural cycle. No open 2027 call identified.',
    'tier3', 'monitoring', 'unresolved', null, false, null,
    'https://www.chicago.gov/city/en/depts/dca.html',
    null, 170
  ),
  (
    'DCASE', 'community', 'Chicago Cultural Center programming / Open House',
    'Artist professional-development activities (artist statement workshops, pitch workshops, networking) -- not a funding pathway itself.',
    'tier4', 'not_started', 'not_applicable', null, false, null,
    'https://www.chicago.gov/city/en/depts/dca.html',
    null, 180
  )
on conflict do nothing;


-- ─────────────────────────────────────────────────────────────────────────
-- Yawd bowl-order-system (bowl-order-system.html) -- live kitchen queue
-- ─────────────────────────────────────────────────────────────────────────
-- A real order (row in this table) is created ONLY by
-- handle_stripe_bowl_order_payment_succeeded, a trigger on
-- stripe.payment_intents that fires when status transitions to
-- 'succeeded' and metadata->>'order_type' = 'bowl_order' (see the SQL
-- block documented below -- like handle_stripe_payment_succeeded and
-- notify_submission_webhook elsewhere in this file, it is intentionally
-- NOT reproduced as executable SQL here, and needs no embedded secret of
-- its own since it never calls net.http_post; apply it directly against
-- the database via the Supabase SQL editor).
--
-- anon is deliberately NOT granted insert: an order only exists once
-- Stripe has actually confirmed payment, so there is no path for a
-- tampered client request to create a free "paid" order. anon IS granted
-- select + update (but only on the columns a kitchen/server display needs
-- to change) so the Kitchen Line / Server Pickup tabs in
-- bowl-order-system.html can run entirely off the public anon key with no
-- separate staff login -- acceptable for a single-event internal tool, but
-- worth hardening with real staff auth before this becomes a everyday
-- operation rather than a 48-hour build.
create table if not exists bowl_orders (
  id uuid primary key default gen_random_uuid(),
  stripe_payment_intent_id text not null unique,
  ticket_number bigint generated always as identity,
  customer_name text not null default 'Walk-in',
  format text not null default 'Bowl' check (format in ('Bowl', 'Taco')),
  -- Array of {label, value} build steps in kitchen-assembly order, e.g.
  -- [{"label":"Rice","value":"Coconut Rice & Peas"}, ...] -- see
  -- buildSteps() in bowl-order-system.html for the exact shape.
  build jsonb not null,
  status text not null default 'kitchen' check (status in ('kitchen', 'server', 'done')),
  created_at timestamptz not null default now(),
  ready_at timestamptz,
  delivered_at timestamptz
);

alter table bowl_orders enable row level security;

create policy "Allow anon read" on bowl_orders
  for select to anon
  using (true);

create policy "Allow anon status updates" on bowl_orders
  for update to anon
  using (true)
  with check (true);

grant usage on schema public to anon;
grant select on bowl_orders to anon;
-- Column-level grant: anon can move a ticket through the kitchen/server
-- flow, but can never rewrite what was actually paid for or which Stripe
-- payment it's tied to.
grant update (status, build, ready_at, delivered_at) on bowl_orders to anon;

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'bowl_orders'
  ) then
    alter publication supabase_realtime add table bowl_orders;
  end if;
end $$;

-- Apply this directly in the Supabase SQL editor (not run by this file --
-- see the comment above the table for why). Mirrors
-- handle_stripe_payment_succeeded's pattern: fires on stripe.payment_intents
-- transitioning to 'succeeded', reads the Checkout Session metadata set by
-- create-checkout-session's `mode: 'bowl_order'` branch, and inserts the
-- real order. on conflict do nothing makes it safe if Stripe Sync Engine
-- ever re-fires the same succeeded event twice.
--
-- create or replace function handle_stripe_bowl_order_payment_succeeded()
-- returns trigger
-- language plpgsql
-- security definer
-- as $$
-- begin
--   if new.status <> 'succeeded' then
--     return new;
--   end if;
--   if new.metadata->>'order_type' <> 'bowl_order' then
--     return new;
--   end if;
--
--   insert into bowl_orders (stripe_payment_intent_id, customer_name, format, build)
--   values (
--     new.id,
--     coalesce(new.metadata->>'customer_name', 'Walk-in'),
--     coalesce(new.metadata->>'format', 'Bowl'),
--     (new.metadata->>'build_json')::jsonb
--   )
--   on conflict (stripe_payment_intent_id) do nothing;
--
--   return new;
-- end;
-- $$;
--
-- drop trigger if exists bowl_order_payment_succeeded on stripe.payment_intents;
-- create trigger bowl_order_payment_succeeded
--   after insert or update on stripe.payment_intents
--   for each row execute function handle_stripe_bowl_order_payment_succeeded();

-- ─────────────────────────────────────────────────────────────────────────
-- BIOS102 (/BIOS102/) -- a UWP biology lab manual site, unrelated to the
-- festival, hosted here only because this Supabase project was already
-- configured. Login is a real (if lightweight) magic-link flow: a student
-- requests a link, gets it by email, and clicking it is what actually
-- proves they control that address -- unlike a bare "type your email"
-- check, this can't be spoofed by a classmate who merely knows your email.
-- bios102_students is never readable by anon directly (this repo and site
-- are public; unlike every "*_public view" pattern used elsewhere, there is
-- no safe way to expose a roster view without handing out every student's
-- name and email to anyone who loads the page). The roster rows themselves
-- are seeded out of band via the SQL editor, not from a migration in this
-- repo, and never committed here.
-- ─────────────────────────────────────────────────────────────────────────
create table if not exists bios102_students (
  email text primary key,
  display_name text not null,
  major text,
  created_at timestamptz not null default now()
);

alter table bios102_students enable row level security;
-- Deliberately zero policies -- not even anon select. This table is
-- readable only via the SQL editor/service role and through the
-- security-definer functions below, matching get_lease_signing_request's
-- "return only what a valid caller needs, never the whole table" pattern.

create or replace function bios102_is_enrolled(p_email text)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from bios102_students where lower(email) = lower(trim(p_email))
  );
$$;

grant execute on function bios102_is_enrolled(text) to anon;

-- Each row is both the emailed magic-link token (while status = 'pending')
-- and, once clicked, the ongoing session token the browser holds onto in
-- localStorage (status = 'active') -- same "the unguessable link IS the
-- credential" pattern as lease_signing_requests, just reused past the
-- first click so a student doesn't get logged out every time they revisit.
-- anon can only ever INSERT here (to request a link); the enrollment check
-- happens in the RLS policy itself via bios102_is_enrolled so a non-roster
-- email can't even create a row (and can't trigger a send). Reading,
-- activating, and resolving a token to an identity all happen only through
-- the security-definer functions below -- there is no anon select/update
-- policy at all.
create table if not exists bios102_login_links (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  status text not null default 'pending' check (status in ('pending', 'active')),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '30 minutes')
);

alter table bios102_login_links enable row level security;

-- anon AND authenticated: see bios102-fix-authenticated-role.sql
create policy "enrolled student can request a bios102 login link" on bios102_login_links
  for insert to anon, authenticated
  with check (bios102_is_enrolled(email));

create index if not exists bios102_login_links_email_idx on bios102_login_links (lower(email));

-- Sends the actual email -- see notify-submission/index.ts's
-- formatBios102LoginLink + TABLE_CONFIG entry for bios102_login_links.
drop trigger if exists bios102_login_links_notify on bios102_login_links;
create trigger bios102_login_links_notify
  after insert on bios102_login_links
  for each row execute function notify_submission_webhook();

-- Verifies a clicked link (or a still-active one revisited later) and
-- returns the session token to keep using (the same p_token) plus the
-- student's identity. A 'pending' row must be clicked within its
-- expires_at window to activate; once 'active' it keeps working
-- indefinitely (matches "click the link to enter the site" being normal,
-- repeatable behavior across devices/sessions, not a one-shot). Returns no
-- rows for an unknown, never-activated-and-expired token -- the client
-- treats that as "request a new link".
create or replace function bios102_verify_login_link(p_token uuid)
returns table (session_token uuid, email text, display_name text)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_email text;
begin
  select s.email into v_email
  from bios102_login_links l
  join bios102_students s on lower(s.email) = lower(l.email)
  where l.id = p_token
    and (l.status = 'active' or (l.status = 'pending' and l.expires_at > now()));

  if v_email is null then
    return;
  end if;

  update bios102_login_links set status = 'active' where id = p_token and status <> 'active';

  return query
    select p_token, s.email, s.display_name
    from bios102_students s
    where lower(s.email) = lower(v_email);
end;
$$;

grant execute on function bios102_verify_login_link(uuid) to anon;

-- Each student's self-built characteristics comparison table for one
-- exercise of the manual (columns/rows are student-arranged, not fixed --
-- see BIOS102/js/app.js). No anon policies at all on this table -- every
-- read/write is mediated by the two session-scoped functions below, which
-- resolve p_session against bios102_login_links themselves rather than
-- trusting an email the client hands over, so one student's browser can't
-- read or overwrite another's table just by guessing their email.
create table if not exists bios102_student_tables (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  exercise_number int not null,
  table_name text not null default 'My Comparison Table',
  columns jsonb not null default '[]'::jsonb,
  rows jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (email, exercise_number, table_name)
);

alter table bios102_student_tables enable row level security;

create index if not exists bios102_student_tables_email_idx on bios102_student_tables (lower(email));

create or replace function bios102_set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists bios102_student_tables_touch on bios102_student_tables;
create trigger bios102_student_tables_touch
  before update on bios102_student_tables
  for each row execute function bios102_set_updated_at();

create or replace function bios102_load_tables(p_session uuid)
returns table (id uuid, exercise_number int, table_name text, columns jsonb, rows jsonb, updated_at timestamptz)
language sql
security definer
set search_path = public
stable
as $$
  select st.id, st.exercise_number, st.table_name, st.columns, st.rows, st.updated_at
  from bios102_student_tables st
  join bios102_login_links l on l.status = 'active' and l.id = p_session
  where lower(st.email) = lower(l.email)
  order by st.exercise_number;
$$;

grant execute on function bios102_load_tables(uuid) to anon;

-- returns setof bios102_student_tables, NOT `returns table (id uuid,
-- exercise_number int, ...)` -- the latter implicitly declares a plpgsql
-- variable per output column using those exact bare names, which collides
-- with the real column names referenced below (particularly the `on
-- conflict (email, exercise_number, table_name)` target list, which parses
-- as expressions and is therefore subject to plpgsql's ambiguous-name
-- check same as any WHERE/SELECT expression). That collision made every
-- single call fail with 'column reference "exercise_number" is ambiguous'
-- -- returning the whole row instead sidesteps it entirely, since no
-- output-column variables get declared at all. Callers only ever await
-- this and never read the returned row, so the extra columns (email,
-- created_at) it now also returns are harmless.
drop function if exists bios102_save_table(uuid, int, text, jsonb, jsonb);

create or replace function bios102_save_table(
  p_session uuid,
  p_exercise_number int,
  p_table_name text,
  p_columns jsonb,
  p_rows jsonb
)
returns setof bios102_student_tables
language plpgsql
security definer
set search_path = public
as $$
declare
  v_email text;
begin
  select s.email into v_email
  from bios102_login_links l
  join bios102_students s on lower(s.email) = lower(l.email)
  where l.id = p_session and l.status = 'active';

  if v_email is null then
    raise exception 'invalid or expired BIOS102 session';
  end if;

  return query
    insert into bios102_student_tables (email, exercise_number, table_name, columns, rows)
    values (v_email, p_exercise_number, p_table_name, p_columns, p_rows)
    on conflict (email, exercise_number, table_name) do update
      set columns = excluded.columns, rows = excluded.rows
    returning *;
end;
$$;

grant execute on function bios102_save_table(uuid, int, text, jsonb, jsonb) to anon;

-- Photos students attach to a row in their own comparison table (their
-- drawing of the specimen, or a phone photo of it) -- the path/URL lives
-- in that row's own JSON (bios102_student_tables.rows[].photoPath), not a
-- separate column, so no table change was needed for this. Public bucket,
-- same pattern as game-submissions above: these are lab sketches and
-- microscope photos, not sensitive, and are only ever shown back to the
-- student who uploaded them (via the URL stored in their own row).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'bios102-organism-photos', 'bios102-organism-photos', true, 10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'image/heic']
)
on conflict (id) do nothing;

create policy "Allow insert to bios102-organism-photos" on storage.objects
  for insert to anon, authenticated
  with check (bucket_id = 'bios102-organism-photos');

create policy "Allow public read of bios102-organism-photos" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'bios102-organism-photos');

-- ─────────────────────────────────────────────────────────────────────────
-- Yawd Dry Goods early-access list (/yawd-dry-goods/) -- see
-- supabase/yawd-waitlist.sql. Write-only; emails Stephen via
-- formatYawdWaitlist in notify-submission.
-- ─────────────────────────────────────────────────────────────────────────
create table if not exists public.yawd_waitlist (
  id             uuid primary key default gen_random_uuid(),
  created_at     timestamptz not null default now(),
  full_name      text not null check (char_length(full_name) between 1 and 200),
  email          text not null check (char_length(email) between 3 and 320),
  phone          text check (char_length(phone) <= 40),
  zip            text check (char_length(zip) <= 12),
  -- household = shopping for home; restaurant = kitchen/caterer/food truck
  -- account; maker = a Jamaican producer who wants to be stocked
  customer_type  text not null default 'household'
                 check (customer_type in ('household', 'restaurant', 'maker', 'other')),
  business_name  text check (char_length(business_name) <= 200),
  interests      text[] not null default '{}',
  message        text check (char_length(message) <= 2000),
  source         text check (char_length(source) <= 100)
);

alter table public.yawd_waitlist enable row level security;

drop policy if exists "anon can join the yawd list" on public.yawd_waitlist;
create policy "anon can join the yawd list" on public.yawd_waitlist
  for insert to anon, authenticated
  with check (true);

grant insert on public.yawd_waitlist to anon, authenticated;

drop trigger if exists yawd_waitlist_notify on public.yawd_waitlist;
create trigger yawd_waitlist_notify
  after insert on public.yawd_waitlist
  for each row execute function notify_submission_webhook();

-- ─────────────────────────────────────────────────────────────────────────
-- Yawd supplier outreach tracker -- see supabase/yawd-tracker.sql (applied
-- 2026-10-02). Access list and supplier rows are seeded out of band.
-- ─────────────────────────────────────────────────────────────────────────
create table if not exists public.yawd_tracker_users (
  email         text primary key,
  display_name  text,
  created_at    timestamptz not null default now()
);
alter table public.yawd_tracker_users enable row level security;

create or replace function public.yawd_tracker_is_allowed(p_email text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from yawd_tracker_users where lower(email) = lower(trim(p_email))
  );
$$;
grant execute on function public.yawd_tracker_is_allowed(text) to anon, authenticated;

create table if not exists public.yawd_tracker_login_links (
  id          uuid primary key default gen_random_uuid(),
  email       text not null,
  status      text not null default 'pending' check (status in ('pending', 'active')),
  created_at  timestamptz not null default now(),
  expires_at  timestamptz not null default (now() + interval '30 minutes')
);
alter table public.yawd_tracker_login_links enable row level security;

-- A non-listed email can't even create a row, so it can't trigger a send.
drop policy if exists "listed user can request a yawd tracker link" on public.yawd_tracker_login_links;
create policy "listed user can request a yawd tracker link" on public.yawd_tracker_login_links
  for insert to anon, authenticated
  with check (public.yawd_tracker_is_allowed(email));
grant insert on public.yawd_tracker_login_links to anon, authenticated;

create index if not exists yawd_tracker_login_links_email_idx on public.yawd_tracker_login_links (lower(email));

-- Sends the link -- see formatYawdTrackerLoginLink in notify-submission.
drop trigger if exists yawd_tracker_login_links_notify on public.yawd_tracker_login_links;
create trigger yawd_tracker_login_links_notify
  after insert on public.yawd_tracker_login_links
  for each row execute function notify_submission_webhook();

-- Resolves a session token to a still-listed user's email, or null.
-- Removing someone from yawd_tracker_users revokes every session they hold.
create or replace function public.yawd_tracker_session_email(p_session uuid)
returns text
language sql
stable
security definer
set search_path = public
as $$
  select u.email
  from yawd_tracker_login_links l
  join yawd_tracker_users u on lower(u.email) = lower(l.email)
  where l.id = p_session and l.status = 'active';
$$;
revoke execute on function public.yawd_tracker_session_email(uuid) from public, anon, authenticated;

-- Activates a clicked link (within 30 minutes) or re-validates an active
-- session. No rows = request a new link.
create or replace function public.yawd_tracker_verify(p_token uuid)
returns table (session_token uuid, email text, display_name text)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_email text;
begin
  select u.email into v_email
  from yawd_tracker_login_links l
  join yawd_tracker_users u on lower(u.email) = lower(l.email)
  where l.id = p_token
    and (l.status = 'active' or (l.status = 'pending' and l.expires_at > now()));

  if v_email is null then
    return;
  end if;

  update yawd_tracker_login_links set status = 'active' where id = p_token and status <> 'active';

  return query
    select p_token, u.email, u.display_name from yawd_tracker_users u where lower(u.email) = lower(v_email);
end;
$$;
grant execute on function public.yawd_tracker_verify(uuid) to anon, authenticated;

-- Supplier records and page metadata. collection = 'suppliers' | 'meta'.
create table if not exists public.yawd_tracker_docs (
  collection  text not null check (collection in ('suppliers', 'meta')),
  id          text not null check (char_length(id) between 1 and 80),
  data        jsonb not null,
  updated_at  timestamptz not null default now(),
  updated_by  text,
  primary key (collection, id)
);
alter table public.yawd_tracker_docs enable row level security;

create or replace function public.yawd_tracker_load(p_session uuid)
returns table (collection text, id text, data jsonb, updated_at timestamptz, updated_by text)
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if yawd_tracker_session_email(p_session) is null then
    raise exception 'not signed in' using errcode = '28000';
  end if;
  return query select d.collection, d.id, d.data, d.updated_at, d.updated_by from yawd_tracker_docs d;
end;
$$;
grant execute on function public.yawd_tracker_load(uuid) to anon, authenticated;

create or replace function public.yawd_tracker_save(p_session uuid, p_id text, p_data jsonb)
returns timestamptz
language plpgsql
security definer
set search_path = public
as $$
declare
  v_email text := yawd_tracker_session_email(p_session);
  v_now timestamptz := now();
begin
  if v_email is null then
    raise exception 'not signed in' using errcode = '28000';
  end if;
  if jsonb_typeof(p_data) <> 'object' or coalesce(p_data->>'company', '') = '' then
    raise exception 'a supplier needs a company name' using errcode = '22023';
  end if;
  insert into yawd_tracker_docs (collection, id, data, updated_at, updated_by)
  values ('suppliers', p_id, p_data, v_now, v_email)
  on conflict (collection, id) do update
    set data = excluded.data, updated_at = v_now, updated_by = v_email;
  return v_now;
end;
$$;
grant execute on function public.yawd_tracker_save(uuid, text, jsonb) to anon, authenticated;

create or replace function public.yawd_tracker_delete(p_session uuid, p_id text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if yawd_tracker_session_email(p_session) is null then
    raise exception 'not signed in' using errcode = '28000';
  end if;
  delete from yawd_tracker_docs where collection = 'suppliers' and id = p_id;
end;
$$;
grant execute on function public.yawd_tracker_delete(uuid, text) to anon, authenticated;


-- ============================================================================
-- Documentary appearance releases ("Anatomy of a Shoreline"), applied 10/8/2026.
-- Full notes in supabase/night-out-releases.sql. No anon access; rows arrive
-- through the public-submit edge function.
-- ============================================================================
create table if not exists public.night_out_appearance_releases (
  id                    uuid primary key default gen_random_uuid(),
  created_at            timestamptz not null default now(),

  -- 'adult'  = the person appearing signs for themselves
  -- 'minor'  = a parent or legal guardian signs for a child
  release_type          text not null check (release_type in ('adult', 'minor')),

  -- the person appearing on camera (for 'minor', the child)
  subject_name          text not null,

  -- the person actually signing (for 'adult', same as subject_name)
  signer_name           text not null,
  signer_relationship   text,                 -- 'minor' only: parent, legal guardian
  signer_email          text not null,
  signer_phone          text,

  filmed_location       text,
  filmed_date           date,

  production_title      text not null default 'Anatomy of a Shoreline',
  release_version       text not null,        -- e.g. 'v1-2026-09'

  -- electronic signature audit trail
  electronic_consent    boolean not null default false,
  signature_typed_name  text not null,
  signed_at             timestamptz not null default now(),
  user_agent            text,
  source_page           text,

  -- set by staff if a signer later asks to be removed from the film
  withdrawn_at          timestamptz,
  notes                 text,

  constraint night_out_release_consent check (electronic_consent = true),
  constraint night_out_release_names check (
    length(btrim(signer_name)) > 1 and length(btrim(subject_name)) > 1 and length(btrim(signature_typed_name)) > 1),
  constraint night_out_release_email check (position('@' in signer_email) > 1),
  constraint night_out_release_guardian check (
    release_type = 'adult' or length(btrim(coalesce(signer_relationship, ''))) > 1)
);

comment on table public.night_out_appearance_releases is
  'Appearance releases for the documentary "Anatomy of a Shoreline". No anon access; rows arrive through the public-submit edge function.';

create index if not exists night_out_appearance_releases_created_at_idx
  on public.night_out_appearance_releases (created_at desc);

create index if not exists night_out_appearance_releases_subject_idx
  on public.night_out_appearance_releases (lower(subject_name));

-- ---------------------------------------------------------------------------
-- Row Level Security on, with no policies: anon and authenticated can neither
-- read nor write. These rows carry names, emails and phone numbers of members
-- of the public.
-- ---------------------------------------------------------------------------
alter table public.night_out_appearance_releases enable row level security;
revoke all on public.night_out_appearance_releases from anon, authenticated;

-- ---------------------------------------------------------------------------
-- Staff notification + signer's copy, via the shared webhook trigger function.
-- notify_submission_webhook() embeds a secret and is intentionally not
-- committed to this repo; it already exists on the live project.
-- ---------------------------------------------------------------------------
drop trigger if exists night_out_appearance_releases_notify
  on public.night_out_appearance_releases;

create trigger night_out_appearance_releases_notify
  after insert on public.night_out_appearance_releases
  for each row execute function public.notify_submission_webhook();


-- ===========================================================================
-- Ras Tafari Inc. members' Chicago Park District background checks
-- (/rti/background-check/). Each member fills in the Park District's Long Term
-- Adult Volunteer Application in the browser, and the rti-background-check
-- edge function emails the PDF to volunteers@chicagoparkdistrict.com.
--
-- The application itself (date of birth, SSN last 4 / license number,
-- emergency contacts) is never stored. This table only records WHO sent one
-- and when, so Ras Tafari Inc. can see which members are done.
-- ===========================================================================
create table if not exists public.rti_bgcheck_submissions (
  id               uuid primary key default gen_random_uuid(),
  created_at       timestamptz not null default now(),
  full_name        text not null,
  email            text not null,
  phone            text,
  rti_role         text,
  park             text,
  stewardship_role text,
  test_mode        boolean not null default false,
  resend_id        text
);

comment on table public.rti_bgcheck_submissions is
  'One row per CPD volunteer application sent from /rti/background-check/. Names and contact info only; the application PDF is never stored. Written by the rti-background-check edge function (service role).';

create index if not exists rti_bgcheck_submissions_created_at_idx
  on public.rti_bgcheck_submissions (created_at desc);

-- Row Level Security on, with no policies: anon and authenticated can neither
-- read nor write. Only the edge function (service role) inserts.
alter table public.rti_bgcheck_submissions enable row level security;
revoke all on public.rti_bgcheck_submissions from anon, authenticated;


-- ===========================================================================
-- Members-only access to /rti/background-check/.
--
--   rti_members            the roster. Only these emails can get a code.
--                          Rows are added out of band (never committed):
--                          insert into public.rti_members (email) values ('x@y.com');
--   rti_bgcheck_codes      one pending 6-digit code per email (hashed, 10 min)
--   rti_bgcheck_sessions   a pass issued after a correct code (hashed token,
--                          4 hours, limited sends). rti-background-check
--                          requires one, and sends only to its email.
--
-- All three: RLS on, no policies. Only the edge functions (service role) touch them.
-- ===========================================================================
create table if not exists public.rti_members (
  email      text primary key check (email = lower(btrim(email))),
  full_name  text,
  active     boolean not null default true,
  note       text,
  added_at   timestamptz not null default now()
);

comment on table public.rti_members is
  'Ras Tafari Inc. members and associates allowed to use /rti/background-check/. Set active = false to remove someone.';

create table if not exists public.rti_bgcheck_codes (
  email       text primary key,
  code_hash   text not null,
  attempts    int not null default 0,
  created_at  timestamptz not null default now(),
  expires_at  timestamptz not null
);

create table if not exists public.rti_bgcheck_sessions (
  token_hash  text primary key,
  email       text not null,
  sends       int not null default 0,
  created_at  timestamptz not null default now(),
  expires_at  timestamptz not null
);

create index if not exists rti_bgcheck_sessions_email_idx on public.rti_bgcheck_sessions (email, created_at desc);

alter table public.rti_members enable row level security;
alter table public.rti_bgcheck_codes enable row level security;
alter table public.rti_bgcheck_sessions enable row level security;
revoke all on public.rti_members from anon, authenticated;
revoke all on public.rti_bgcheck_codes from anon, authenticated;
revoke all on public.rti_bgcheck_sessions from anon, authenticated;

-- ---------------------------------------------------------------------------
-- Saved progress: one draft per member email, so a member can stop and pick
-- up on any device after signing in again. The answers are AES-GCM encrypted
-- by the edge functions (secret RTI_DRAFT_KEY) before they reach this table,
-- so the table only ever holds ciphertext. After a live send the SSN / license
-- digits are removed from the draft; drafts untouched for 180 days are deleted.
-- ---------------------------------------------------------------------------
create table if not exists public.rti_bgcheck_drafts (
  email       text primary key,
  iv          text not null,
  ciphertext  text not null,
  sent_at     timestamptz,
  updated_at  timestamptz not null default now()
);

alter table public.rti_bgcheck_drafts enable row level security;
revoke all on public.rti_bgcheck_drafts from anon, authenticated;

-- ===========================================================================
-- 2ND CH INC. grant deadlines (the Illinois assumed name of 2nd Chance
-- Housing Inc.). Paul keeps this list current from the members-only AI Lab
-- page (/rti/ai-lab/) after he confirms each date on the funder's own site.
--
--   rti-grant-deadlines Edge Function
--     list / save / delete   needs a pass from rti-bgcheck-access (rti_members)
--     weekly                 Sunday email to Paul (cc Stephen)
--     reminder               daily; emails only when something is 7, 1 or 0 days out
--
-- RLS on, no policies: only the Edge Function (service role) touches it.
-- Apply with: supabase db query --linked -f supabase/ch-grant-deadlines.sql
-- Safe to re-run.
--
-- The cron jobs embed the function URL and CH_GRANT_DIGEST_SECRET, so they are
-- applied directly against the live project and not kept here:
--   select cron.schedule('ch-grant-deadlines-weekly', '0 13 * * 0', $$ select net.http_post(
--     url := 'https://<ref>.supabase.co/functions/v1/rti-grant-deadlines',
--     headers := jsonb_build_object('Content-Type','application/json','x-webhook-secret','<CH_GRANT_DIGEST_SECRET>'),
--     body := '{"action":"weekly"}'::jsonb) $$);
--   select cron.schedule('ch-grant-deadlines-reminder', '0 14 * * *', ... body := '{"action":"reminder"}' ...);
-- 13:00 UTC = 7am Chicago (8am during daylight time).
-- ===========================================================================
create table if not exists public.ch_grant_deadlines (
  id             uuid primary key default gen_random_uuid(),
  funder         text not null,
  program        text,
  url            text,
  opens_date     date,
  deadline_date  date,
  verified       boolean not null default false,  -- date confirmed on the funder's own site
  status         text not null default 'to_research'
                 check (status in ('to_research','preparing','submitted','awarded','declined','skip')),
  notes          text,
  sort           int not null default 100,
  updated_by     text,
  updated_at     timestamptz not null default now(),
  created_at     timestamptz not null default now()
);

alter table public.ch_grant_deadlines enable row level security;
revoke all on public.ch_grant_deadlines from anon, authenticated;

-- The five funders the AI Lab lesson researches. No dates: Paul adds them once confirmed.
insert into public.ch_grant_deadlines (funder, program, sort, notes)
select * from (values
  ('ICJIA', 'R3 (Restore, Reinvest, and Renew) grants', 1, 'Funded by cannabis tax revenue. Find when the next R3 funding notice opens.'),
  ('IDHS', 'Reentry / supportive housing and rapid re-housing (incl. Emergency Solutions Grants)', 2, null),
  ('IHDA', 'Long-Term Operating Support (LTOS) / Home Illinois', 3, null),
  ('IDOC', 'Division of Reentry: transitional and residential reentry bed contracts', 4, null),
  ('HUD Continuum of Care (Chicago)', 'CoC program funding through the Chicago CoC', 5, null)
) as v(funder, program, sort, notes)
where not exists (select 1 from public.ch_grant_deadlines);

-- ---------------------------------------------------------------------------
-- Sign-in link tables: visitors may supply ONLY the email (applied live
-- 2026-12-28). id is the session token, so a visitor must never be able to
-- choose id, status or expires_at. Keep this block after the create tables.
-- ---------------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array['bbpac_tracker_login_links','bios102_login_links','djlab_coach_login_links',
                           'fs_partner_login_links','lr_login_links','yawd_tracker_login_links'] loop
    if to_regclass('public.' || t) is not null then
      execute format('revoke insert on public.%I from public, anon, authenticated', t);
      execute format('grant insert (email) on public.%I to anon, authenticated', t);
    end if;
  end loop;
end $$;
