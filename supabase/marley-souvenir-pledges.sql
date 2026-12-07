-- Marley souvenir pass pledges and RSVPs (SelassieFest 2027, Bob Marley: Live Forever).
-- Pledge: visitors say what they would pay for a printed souvenir pass and pick it up at the festival
-- on Sat Jul 24, 2027. Nothing is charged online. RSVP: "I'll be there" for the sunset set (free).
-- Page: /main-stage/marley/ (forms post through the public-submit Edge Function, Turnstile-checked).
-- Write-only for the public: RLS on, no anon policies. Staff read with the service role.
-- Emails (staff copy + a confirmation to the person) go out through notify-submission.
-- Apply with: supabase db query --linked -f supabase/marley-souvenir-pledges.sql   (safe to re-run)

create table if not exists marley_souvenir_pledges (
  id uuid primary key default gen_random_uuid(),
  pledge_amount numeric(10,2) not null check (pledge_amount >= 1 and pledge_amount <= 10000),
  full_name text not null check (length(trim(full_name)) > 0),
  email text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  phone text,
  note text,
  source text,
  -- staff side: which printed pass this pledge holds, and what happened at pickup
  pass_no int unique check (pass_no between 1 and 300),
  status text not null default 'pledged' check (status in ('pledged','picked_up','no_show','released')),
  amount_paid numeric(10,2),
  paid_method text,
  picked_up_at timestamptz,
  created_at timestamptz not null default now()
);
alter table marley_souvenir_pledges enable row level security;
create index if not exists marley_souvenir_pledges_created_idx on marley_souvenir_pledges (created_at);

create table if not exists marley_rsvps (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (length(trim(full_name)) > 0),
  email text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  party_size int not null default 1 check (party_size between 1 and 20),
  note text,
  source text,
  created_at timestamptz not null default now()
);
alter table marley_rsvps enable row level security;
create index if not exists marley_rsvps_created_idx on marley_rsvps (created_at);

-- Public counter for the page: how many of the 300 passes are spoken for. Counts only, no personal data.
create or replace function marley_pass_status()
returns table (reserved int, capacity int, rsvps int)
language sql stable security definer set search_path = public as $$
  select (select count(*)::int from marley_souvenir_pledges where status <> 'released'),
         300,
         (select coalesce(sum(party_size),0)::int from marley_rsvps);
$$;
grant execute on function marley_pass_status() to anon, authenticated;

-- Email staff (and confirm to the person) on every new row. notify_submission_webhook() already exists
-- in the project; the formatters live in supabase/functions/notify-submission/index.ts.
drop trigger if exists marley_souvenir_pledges_notify on marley_souvenir_pledges;
create trigger marley_souvenir_pledges_notify after insert on marley_souvenir_pledges
  for each row execute function notify_submission_webhook();
drop trigger if exists marley_rsvps_notify on marley_rsvps;
create trigger marley_rsvps_notify after insert on marley_rsvps
  for each row execute function notify_submission_webhook();

-- Verify
select (select count(*) from marley_souvenir_pledges) as pledges,
       (select count(*) from marley_rsvps) as rsvps,
       (select reserved from marley_pass_status()) as reserved;
