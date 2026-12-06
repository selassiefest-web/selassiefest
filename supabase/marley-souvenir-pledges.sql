-- Marley souvenir pass pledges (SelassieFest 2027, Bob Marley: Live Forever).
-- Visitors pledge what they would pay for a printed souvenir pass and pick it up
-- at the festival on Sat Jul 24, 2027. Nothing is charged online.
-- Page: /main-stage/marley/  (form posts through the public-submit Edge Function).
-- Write-only for the public: RLS on, no anon policies. Staff read it with the service role.
-- NOT YET APPLIED. Apply with: supabase db query --linked -f supabase/marley-souvenir-pledges.sql
-- Then add the table to the allowlist in supabase/functions/public-submit/index.ts (already added in the repo) and redeploy that function.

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
-- no policies: anon cannot select, insert or update. public-submit inserts with the service role.

create index if not exists marley_souvenir_pledges_created_idx on marley_souvenir_pledges (created_at);

-- Verify
select count(*) as pledges, coalesce(sum(pledge_amount),0) as pledged_total from marley_souvenir_pledges;
