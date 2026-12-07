-- Marley souvenir pass pledges and RSVPs (SelassieFest 2027, Bob Marley: Live Forever).
-- Pledge: visitors say what they would pay for a printed souvenir pass and pick it up at the festival
-- on Sat Jul 24, 2027. Nothing is charged online. RSVP: "I'll be there" for the 7:30 PM set (free).
-- Page: /main-stage/marley/ (forms post through the public-submit Edge Function, Turnstile-checked).
-- Write-only for the public: RLS on, no anon policies. Staff read with the service role.
--
-- Bot / abuse design (Dec 6, 2026):
--   * One row per email (unique index on lower(email)): no hoarding with the same address, one email per address.
--   * Double opt-in: a new row is 'pending' and only the person's own inbox holds the confirm link
--     (confirm_token never leaves the database except in that email). Pending rows do not count toward the 300
--     and expire after 48 hours; an expired pending row is cleared when the same address tries again.
--   * Staff are emailed only when a pledge or RSVP is confirmed.
-- Apply with: supabase db query --linked -f supabase/marley-souvenir-pledges.sql   (safe to re-run)

create table if not exists marley_souvenir_pledges (
  id uuid primary key default gen_random_uuid(),
  pledge_amount numeric(10,2) not null check (pledge_amount >= 1 and pledge_amount <= 10000),
  full_name text not null check (length(trim(full_name)) > 0),
  email text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  phone text,
  note text,
  source text,
  confirm_token uuid not null default gen_random_uuid(),
  confirmed_at timestamptz,
  -- staff side: which printed pass this pledge holds, and what happened at pickup
  pass_no int unique check (pass_no between 1 and 300),
  status text not null default 'pending',
  amount_paid numeric(10,2),
  paid_method text,
  picked_up_at timestamptz,
  created_at timestamptz not null default now()
);
alter table marley_souvenir_pledges add column if not exists confirm_token uuid not null default gen_random_uuid();
alter table marley_souvenir_pledges add column if not exists confirmed_at timestamptz;
alter table marley_souvenir_pledges alter column status set default 'pending';
alter table marley_souvenir_pledges drop constraint if exists marley_souvenir_pledges_status_check;
alter table marley_souvenir_pledges add constraint marley_souvenir_pledges_status_check
  check (status in ('pending','pledged','picked_up','no_show','released'));
alter table marley_souvenir_pledges enable row level security;
create index if not exists marley_souvenir_pledges_created_idx on marley_souvenir_pledges (created_at);
create unique index if not exists marley_souvenir_pledges_email_uniq on marley_souvenir_pledges (lower(email));
create unique index if not exists marley_souvenir_pledges_token_uniq on marley_souvenir_pledges (confirm_token);

create table if not exists marley_rsvps (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (length(trim(full_name)) > 0),
  email text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  party_size int not null default 1 check (party_size between 1 and 20),
  note text,
  source text,
  confirm_token uuid not null default gen_random_uuid(),
  confirmed_at timestamptz,
  status text not null default 'pending',
  created_at timestamptz not null default now()
);
alter table marley_rsvps add column if not exists confirm_token uuid not null default gen_random_uuid();
alter table marley_rsvps add column if not exists confirmed_at timestamptz;
alter table marley_rsvps add column if not exists status text not null default 'pending';
alter table marley_rsvps drop constraint if exists marley_rsvps_status_check;
alter table marley_rsvps add constraint marley_rsvps_status_check check (status in ('pending','confirmed','cancelled'));
alter table marley_rsvps enable row level security;
create index if not exists marley_rsvps_created_idx on marley_rsvps (created_at);
create unique index if not exists marley_rsvps_email_uniq on marley_rsvps (lower(email));
create unique index if not exists marley_rsvps_token_uniq on marley_rsvps (confirm_token);

-- An expired (48h) unconfirmed row must not lock an address out: clear it when the same address tries again.
create or replace function marley_clear_expired_pending() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_table_name = 'marley_souvenir_pledges' then
    delete from marley_souvenir_pledges where lower(email) = lower(new.email) and status = 'pending' and created_at < now() - interval '48 hours';
  else
    delete from marley_rsvps where lower(email) = lower(new.email) and status = 'pending' and created_at < now() - interval '48 hours';
  end if;
  return new;
end;
$$;
drop trigger if exists marley_pledges_clear_expired on marley_souvenir_pledges;
create trigger marley_pledges_clear_expired before insert on marley_souvenir_pledges
  for each row execute function marley_clear_expired_pending();
drop trigger if exists marley_rsvps_clear_expired on marley_rsvps;
create trigger marley_rsvps_clear_expired before insert on marley_rsvps
  for each row execute function marley_clear_expired_pending();

-- Public counter for the page: confirmed passes only. Counts only, no personal data.
create or replace function marley_pass_status()
returns table (reserved int, capacity int, rsvps int)
language sql stable security definer set search_path = public as $$
  select (select count(*)::int from marley_souvenir_pledges where status in ('pledged','picked_up','no_show')),
         300,
         (select coalesce(sum(party_size),0)::int from marley_rsvps where status = 'confirmed');
$$;
grant execute on function marley_pass_status() to anon, authenticated;

-- The link in the person's own inbox calls this with their token. state: confirmed | already | expired | invalid.
-- waitlist is true when the 300 confirmed passes were already taken before this one.
create or replace function marley_confirm(p_token uuid)
returns table (kind text, state text, full_name text, pledge_amount numeric, party_size int, waitlist boolean)
language plpgsql security definer set search_path = public as $$
declare p marley_souvenir_pledges; r marley_rsvps; n int;
begin
  select * into p from marley_souvenir_pledges where confirm_token = p_token;
  if found then
    if p.status = 'pending' and p.created_at < now() - interval '48 hours' then
      return query select 'pledge'::text, 'expired'::text, p.full_name, p.pledge_amount, null::int, false; return;
    elsif p.status = 'pending' then
      update marley_souvenir_pledges set status = 'pledged', confirmed_at = now() where id = p.id;
      select count(*) into n from marley_souvenir_pledges where status in ('pledged','picked_up','no_show');
      return query select 'pledge'::text, 'confirmed'::text, p.full_name, p.pledge_amount, null::int, (n > 300); return;
    else
      return query select 'pledge'::text, 'already'::text, p.full_name, p.pledge_amount, null::int, false; return;
    end if;
  end if;
  select * into r from marley_rsvps where confirm_token = p_token;
  if found then
    if r.status = 'pending' and r.created_at < now() - interval '48 hours' then
      return query select 'rsvp'::text, 'expired'::text, r.full_name, null::numeric, r.party_size, false; return;
    elsif r.status = 'pending' then
      update marley_rsvps set status = 'confirmed', confirmed_at = now() where id = r.id;
      return query select 'rsvp'::text, 'confirmed'::text, r.full_name, null::numeric, r.party_size, false; return;
    else
      return query select 'rsvp'::text, 'already'::text, r.full_name, null::numeric, r.party_size, false; return;
    end if;
  end if;
  return query select null::text, 'invalid'::text, null::text, null::numeric, null::int, false;
end;
$$;
grant execute on function marley_confirm(uuid) to anon, authenticated;

-- Emails go through notify-submission (formatters in supabase/functions/notify-submission/index.ts):
--   on insert  -> a "confirm your pledge / RSVP" link to the person only
--   on confirm -> a "you're confirmed" email with calendar links to the person, and a notice to staff.
drop trigger if exists marley_souvenir_pledges_notify on marley_souvenir_pledges;
create trigger marley_souvenir_pledges_notify after insert on marley_souvenir_pledges
  for each row execute function notify_submission_webhook();
drop trigger if exists marley_souvenir_pledges_confirmed on marley_souvenir_pledges;
create trigger marley_souvenir_pledges_confirmed after update of status on marley_souvenir_pledges
  for each row when (old.status = 'pending' and new.status = 'pledged') execute function notify_submission_webhook();
drop trigger if exists marley_rsvps_notify on marley_rsvps;
create trigger marley_rsvps_notify after insert on marley_rsvps
  for each row execute function notify_submission_webhook();
drop trigger if exists marley_rsvps_confirmed on marley_rsvps;
create trigger marley_rsvps_confirmed after update of status on marley_rsvps
  for each row when (old.status = 'pending' and new.status = 'confirmed') execute function notify_submission_webhook();

-- Lowest support level is $20 (Stephen, Dec 6, 2026). Every level gets the same pass.
alter table marley_souvenir_pledges drop constraint if exists marley_souvenir_pledges_pledge_amount_check;
alter table marley_souvenir_pledges add constraint marley_souvenir_pledges_pledge_amount_check
  check (pledge_amount >= 20 and pledge_amount <= 10000);

-- Resend my link (Dec 6, 2026). Sends the confirm email again, only to the address on the pending row, at most
-- 3 times and 10 minutes apart, only while the row is unconfirmed and under 48 hours old. Always answers the same
-- way, so nobody can use it to learn whether an address has a pledge or RSVP.
alter table marley_souvenir_pledges add column if not exists resend_count int not null default 0;
alter table marley_souvenir_pledges add column if not exists last_resent_at timestamptz;
alter table marley_rsvps add column if not exists resend_count int not null default 0;
alter table marley_rsvps add column if not exists last_resent_at timestamptz;

create or replace function marley_resend(p_email text) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if p_email is null or length(p_email) > 254 then return true; end if;
  update marley_souvenir_pledges set resend_count = resend_count + 1, last_resent_at = now()
   where lower(email) = lower(trim(p_email)) and status = 'pending' and created_at > now() - interval '48 hours'
     and resend_count < 3 and (last_resent_at is null or last_resent_at < now() - interval '10 minutes');
  update marley_rsvps set resend_count = resend_count + 1, last_resent_at = now()
   where lower(email) = lower(trim(p_email)) and status = 'pending' and created_at > now() - interval '48 hours'
     and resend_count < 3 and (last_resent_at is null or last_resent_at < now() - interval '10 minutes');
  return true;
end;
$$;
grant execute on function marley_resend(text) to anon, authenticated;

drop trigger if exists marley_souvenir_pledges_resend on marley_souvenir_pledges;
create trigger marley_souvenir_pledges_resend after update of resend_count on marley_souvenir_pledges
  for each row when (new.status = 'pending' and new.resend_count > old.resend_count) execute function notify_submission_webhook();
drop trigger if exists marley_rsvps_resend on marley_rsvps;
create trigger marley_rsvps_resend after update of resend_count on marley_rsvps
  for each row when (new.status = 'pending' and new.resend_count > old.resend_count) execute function notify_submission_webhook();

-- Shipping option (Dec 6, 2026): pickup at the festival or ship (the supporter pays shipping at cost).
alter table marley_souvenir_pledges add column if not exists fulfillment text not null default 'pickup';
alter table marley_souvenir_pledges drop constraint if exists marley_souvenir_pledges_fulfillment_check;
alter table marley_souvenir_pledges add constraint marley_souvenir_pledges_fulfillment_check check (fulfillment in ('pickup','ship'));
alter table marley_souvenir_pledges add column if not exists ship_address text;
alter table marley_souvenir_pledges add column if not exists shipped_at timestamptz;
alter table marley_souvenir_pledges add column if not exists ship_cost numeric(10,2);
alter table marley_souvenir_pledges add column if not exists staff_note text;

-- Staff pickup-day tracker (page: /main-stage/marley/staff/). A staff key is checked against a stored SHA-256
-- hash; the key itself is never committed. Create one with:
--   insert into marley_staff_keys(label, key_hash) values ('pickup day', encode(sha256(convert_to('<KEY>','utf8')),'hex'));
create table if not exists marley_staff_keys (
  id uuid primary key default gen_random_uuid(),
  label text not null,
  key_hash text not null unique,
  revoked boolean not null default false,
  created_at timestamptz not null default now()
);
alter table marley_staff_keys enable row level security;

create or replace function marley_staff_ok(p_key text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from marley_staff_keys
                  where not revoked and p_key is not null and length(p_key) >= 20
                    and key_hash = encode(sha256(convert_to(p_key,'utf8')),'hex'));
$$;
revoke all on function marley_staff_ok(text) from public, anon, authenticated;

create or replace function marley_staff_list(p_key text) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  if not marley_staff_ok(p_key) then raise exception 'not allowed' using errcode = '42501'; end if;
  return coalesce((select jsonb_agg(to_jsonb(t) order by t.confirmed_at nulls last, t.created_at) from (
    select id, full_name, email, phone, note, pledge_amount, status, pass_no, amount_paid, paid_method, picked_up_at,
           confirmed_at, created_at, fulfillment, ship_address, shipped_at, ship_cost, staff_note
      from marley_souvenir_pledges where status <> 'pending') t), '[]'::jsonb);
end;
$$;
grant execute on function marley_staff_list(text) to anon, authenticated;

-- p: {action: assign|pickup|shipped|noshow|release|reopen|note, pass_no?, amount?, method?, ship_cost?, note?}
create or replace function marley_staff_update(p_key text, p_id uuid, p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare r marley_souvenir_pledges; act text := p->>'action'; n int;
begin
  if not marley_staff_ok(p_key) then raise exception 'not allowed' using errcode = '42501'; end if;
  select * into r from marley_souvenir_pledges where id = p_id and status <> 'pending' for update;
  if not found then raise exception 'not found'; end if;
  if act = 'assign' then
    n := nullif(p->>'pass_no','')::int;
    if n is null then
      select min(g) into n from generate_series(1,300) g where g not in (select pass_no from marley_souvenir_pledges where pass_no is not null);
      if n is null then raise exception 'all 300 pass numbers are assigned'; end if;
    end if;
    update marley_souvenir_pledges set pass_no = n where id = p_id;
  elsif act = 'pickup' then
    update marley_souvenir_pledges set status = 'picked_up', picked_up_at = now(),
      amount_paid = coalesce(nullif(p->>'amount','')::numeric, r.pledge_amount),
      paid_method = nullif(p->>'method','') where id = p_id;
  elsif act = 'paid' then
    -- given ahead of time (PayPal, Zelle, Cash App ...): record it without changing the pickup status
    update marley_souvenir_pledges set amount_paid = nullif(p->>'amount','')::numeric, paid_method = nullif(p->>'method','') where id = p_id;
  elsif act = 'shipped' then
    update marley_souvenir_pledges set shipped_at = now(), status = 'picked_up',
      ship_cost = nullif(p->>'ship_cost','')::numeric,
      amount_paid = coalesce(nullif(p->>'amount','')::numeric, amount_paid),
      paid_method = coalesce(nullif(p->>'method',''), paid_method) where id = p_id;
  elsif act = 'noshow' then
    update marley_souvenir_pledges set status = 'no_show' where id = p_id;
  elsif act = 'release' then
    update marley_souvenir_pledges set status = 'released', pass_no = null where id = p_id;
  elsif act = 'reopen' then
    update marley_souvenir_pledges set status = 'pledged', picked_up_at = null, shipped_at = null, amount_paid = null, paid_method = null where id = p_id;
  elsif act = 'note' then
    update marley_souvenir_pledges set staff_note = nullif(p->>'note','') where id = p_id;
  else
    raise exception 'unknown action';
  end if;
  return (select to_jsonb(t) from (select id, status, pass_no, amount_paid, paid_method, picked_up_at, shipped_at, ship_cost, staff_note
          from marley_souvenir_pledges where id = p_id) t);
end;
$$;
grant execute on function marley_staff_update(text, uuid, jsonb) to anon, authenticated;

-- Verify
select (select count(*) from marley_souvenir_pledges) as pledges,
       (select count(*) from marley_rsvps) as rsvps,
       (select reserved from marley_pass_status()) as reserved,
       (select count(*) from pg_indexes where indexname in ('marley_souvenir_pledges_email_uniq','marley_rsvps_email_uniq')) as unique_email_indexes;
