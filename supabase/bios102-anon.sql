-- BIOS102 open access: anonymous accounts. Students do not sign in to use the course. A class code plus a one-time
-- email code gives a random account that is used only for graded quizzes and class data. No name, no major, no address:
-- only an HMAC of the address (the secret is in the edge function, not here).
-- These tables are separate from bios102_students, bios102_login_links and every signed-in table.
-- Additive and safe to re-run. Apply with: supabase db query --linked -f supabase/bios102-anon.sql
-- All tables: RLS on, no policies, no direct access. Everything goes through the security-definer functions below.
begin;

create table if not exists bios102_class_codes (
  code text primary key,
  term text not null,
  expires_at timestamptz not null,
  max_accounts int not null check (max_accounts between 1 and 500),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists bios102_anon_accounts (
  id uuid primary key default gen_random_uuid(),
  term text not null,
  email_hash text not null,
  code text not null,
  unique (term, email_hash)
);

-- one row per emailed code. A row with no email_hash records one wrong class code, for the per-address limit.
create table if not exists bios102_anon_challenges (
  id uuid primary key,
  email_hash text,
  ip_hash text not null,
  class_code text,
  term text,
  otp_hash text,
  attempts int not null default 0,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '10 minutes'),
  used_at timestamptz
);
create index if not exists bios102_anon_challenges_when on bios102_anon_challenges (created_at);

create table if not exists bios102_anon_sessions (
  token_hash text primary key,
  account_id uuid not null references bios102_anon_accounts (id) on delete cascade,
  expires_at timestamptz not null
);

-- which answer keys an unsigned visitor may open. No row = closed.
create table if not exists bios102_key_access (
  key_id text primary key,
  level text not null check (level in ('open', 'graded')),
  activity text
);

-- two kinds of row, never both at once: a rate-limit row (ip_hash, no account) and a graded-question row (account, no ip)
create table if not exists bios102_anon_key_log (
  key_id text not null,
  account_id uuid references bios102_anon_accounts (id) on delete cascade,
  ip_hash text,
  asked_at timestamptz not null default now()
);
create unique index if not exists bios102_anon_key_log_account on bios102_anon_key_log (account_id, key_id) where account_id is not null;
create index if not exists bios102_anon_key_log_ip on bios102_anon_key_log (ip_hash, asked_at) where ip_hash is not null;
create index if not exists bios102_anon_key_log_when on bios102_anon_key_log (asked_at);

create table if not exists bios102_receipt_issued (
  account_id uuid not null references bios102_anon_accounts (id) on delete cascade,
  activity text not null,
  term text not null,
  n int not null default 1 check (n between 1 and 2),
  primary key (account_id, activity, term)
);

create table if not exists bios102_receipts (
  id text primary key,
  activity text not null,
  term text not null,
  issued_on date not null
);

create table if not exists bios102_anon_class_data (
  term text not null,
  kind text not null check (kind in ('pilobolus', 'isopod')),
  group_number int not null check (group_number between 1 and 6),
  test int not null check (test between 0 and 2),
  data jsonb not null check (pg_column_size(data) <= 4000),
  updated_at timestamptz not null default now(),
  primary key (term, kind, group_number, test)
);

-- salt for the short-lived network-address hashes in the key log
create table if not exists bios102_anon_salt (
  one boolean primary key default true check (one),
  salt text not null default (gen_random_uuid()::text || gen_random_uuid()::text)
);
insert into bios102_anon_salt (one) values (true) on conflict (one) do nothing;

do $$
declare t text;
begin
  foreach t in array array['bios102_class_codes', 'bios102_anon_accounts', 'bios102_anon_challenges', 'bios102_anon_sessions', 'bios102_key_access',
    'bios102_anon_key_log', 'bios102_receipt_issued', 'bios102_receipts', 'bios102_anon_class_data', 'bios102_anon_salt'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from public, anon, authenticated', t);
  end loop;
end $$;

-- ---- internal helpers (no grants) ----

create or replace function bios102_anon_account(p_token text)
returns uuid language sql stable security definer set search_path = public as $$
  select account_id from bios102_anon_sessions
  where token_hash = encode(sha256(convert_to(coalesce(p_token, ''), 'utf8')), 'hex') and expires_at > now();
$$;

-- the term of the newest class code that has not been turned off (an expired code still names the term)
create or replace function bios102_current_term()
returns text language sql stable security definer set search_path = public as $$
  select term from bios102_class_codes where active order by created_at desc limit 1;
$$;

-- ---- sign-up (edge function only) ----

create or replace function bios102_anon_challenge_new(p_id uuid, p_email_hash text, p_ip_hash text, p_class_code text, p_otp_hash text)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare v_term text;
begin
  if p_id is null or coalesce(p_email_hash, '') = '' or coalesce(p_ip_hash, '') = '' or coalesce(p_otp_hash, '') = '' then
    raise exception 'missing value';
  end if;
  perform pg_advisory_xact_lock(hashtext('bios102_anon_challenge'));
  delete from bios102_anon_challenges where created_at < now() - interval '2 days';
  if (select count(*) from bios102_anon_challenges where email_hash is null and ip_hash = p_ip_hash and created_at > now() - interval '1 hour') >= 30 then
    return jsonb_build_object('ok', false, 'error', 'limit');
  end if;
  select term into v_term from bios102_class_codes where code = p_class_code and active and expires_at > now();
  if v_term is null then
    insert into bios102_anon_challenges (id, ip_hash) values (p_id, p_ip_hash);
    return jsonb_build_object('ok', false, 'error', 'bad_code');
  end if;
  if (select count(*) from bios102_anon_challenges where email_hash = p_email_hash and created_at > now() - interval '15 minutes') >= 3
     or (select count(*) from bios102_anon_challenges where email_hash = p_email_hash and created_at > now() - interval '1 day') >= 6
     or (select count(*) from bios102_anon_challenges where email_hash is not null and created_at > now() - interval '1 day') >= 200 then
    return jsonb_build_object('ok', false, 'error', 'limit');
  end if;
  insert into bios102_anon_challenges (id, email_hash, ip_hash, class_code, term, otp_hash)
  values (p_id, p_email_hash, p_ip_hash, p_class_code, v_term, p_otp_hash);
  return jsonb_build_object('ok', true);
end;
$$;

create or replace function bios102_anon_challenge_verify(p_id uuid, p_otp_hash text, p_token_hash text)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare
  c bios102_anon_challenges%rowtype;
  v_account uuid;
  v_max int;
  v_until timestamptz := now() + interval '180 days';
begin
  if coalesce(p_token_hash, '') !~ '^[0-9a-f]{64}$' then raise exception 'bad token'; end if;
  -- the attempt is counted before the code is compared
  update bios102_anon_challenges set attempts = attempts + 1
  where id = p_id and email_hash is not null and used_at is null and expires_at > now() and attempts < 5
  returning * into c;
  if not found then return jsonb_build_object('ok', false, 'error', 'expired'); end if;
  if c.otp_hash is distinct from p_otp_hash then
    return jsonb_build_object('ok', false, 'error', 'wrong', 'left', 5 - c.attempts);
  end if;
  perform pg_advisory_xact_lock(hashtext('bios102_anon_account'));
  select id into v_account from bios102_anon_accounts where term = c.term and email_hash = c.email_hash;
  if v_account is null then
    select max_accounts into v_max from bios102_class_codes where code = c.class_code and active and expires_at > now();
    if v_max is null then return jsonb_build_object('ok', false, 'error', 'expired'); end if;
    if (select count(*) from bios102_anon_accounts where code = c.class_code) >= v_max then
      return jsonb_build_object('ok', false, 'error', 'full');
    end if;
    insert into bios102_anon_accounts (term, email_hash, code) values (c.term, c.email_hash, c.class_code) returning id into v_account;
  end if;
  update bios102_anon_challenges set used_at = now() where id = p_id;
  delete from bios102_anon_sessions where expires_at < now();
  insert into bios102_anon_sessions (token_hash, account_id, expires_at) values (p_token_hash, v_account, v_until);
  return jsonb_build_object('ok', true, 'account', v_account, 'term', c.term, 'expires_at', v_until);
end;
$$;

-- ---- answer keys ----

create or replace function bios102_open_key(p_token text, p_id text, p_answer text)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare
  v_level text;
  v_row bios102_answer_keys%rowtype;
  v_account uuid;
  v_headers json;
  v_ip text;
begin
  select level into v_level from bios102_key_access where key_id = p_id;
  if v_level is null then raise exception 'this answer is not open'; end if;
  select * into v_row from bios102_answer_keys where id = p_id;
  if not found then raise exception 'no such question'; end if;
  if (select count(distinct w) from regexp_split_to_table(lower(left(coalesce(p_answer, ''), 2000)), '[^a-z0-9]+') w
      where length(w) >= 2) < v_row.min_words then raise exception 'write a real answer first'; end if;
  if v_level = 'graded' then
    v_account := bios102_anon_account(p_token);
    if v_account is null then
      if coalesce(p_token, '') = '' then raise exception 'a code is needed for graded answers'; end if;
      raise exception 'invalid or expired code session';
    end if;
    perform pg_advisory_xact_lock(hashtext(v_account::text));
    if (select count(*) from bios102_anon_key_log where account_id = v_account and asked_at > now() - interval '1 hour') >= 40
       and not exists (select 1 from bios102_anon_key_log where account_id = v_account and key_id = p_id and asked_at > now() - interval '1 hour') then
      raise exception 'too many answers opened in one hour';
    end if;
    insert into bios102_anon_key_log (key_id, account_id) values (p_id, v_account)
    on conflict (account_id, key_id) where account_id is not null do update set asked_at = now();
  else
    v_headers := nullif(current_setting('request.headers', true), '')::json;
    v_ip := coalesce(v_headers ->> 'cf-connecting-ip', trim(split_part(v_headers ->> 'x-forwarded-for', ',', 1)), 'none');
    v_ip := encode(sha256(convert_to((select salt from bios102_anon_salt) || v_ip, 'utf8')), 'hex');
    delete from bios102_anon_key_log where account_id is null and asked_at < now() - interval '1 day';
    if (select count(*) from bios102_anon_key_log where ip_hash = v_ip and asked_at > now() - interval '1 hour') >= 1500
       or (select count(*) from bios102_anon_key_log where ip_hash is not null and asked_at > now() - interval '1 day') >= 5000 then
      raise exception 'too many answers opened, try again later';
    end if;
    insert into bios102_anon_key_log (key_id, ip_hash) values (p_id, v_ip);
  end if;
  return v_row.key;
end;
$$;

-- ---- receipts ----

create or replace function bios102_receipt_issue(p_token text, p_activity text)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare
  v_account uuid := bios102_anon_account(p_token);
  v_term text;
  v_n int;
  v_id text := upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 12));
  v_day date := (now() at time zone 'America/Chicago')::date;
begin
  if v_account is null then raise exception 'invalid or expired code session'; end if;
  if not exists (select 1 from bios102_key_access where activity = p_activity and level = 'graded') then raise exception 'no such activity'; end if;
  if exists (select 1 from bios102_key_access a where a.activity = p_activity and a.level = 'graded'
             and not exists (select 1 from bios102_anon_key_log l where l.account_id = v_account and l.key_id = a.key_id)) then
    raise exception 'answer every question first';
  end if;
  select term into v_term from bios102_anon_accounts where id = v_account;
  insert into bios102_receipt_issued as i (account_id, activity, term) values (v_account, p_activity, v_term)
  on conflict (account_id, activity, term) do update set n = i.n + 1 where i.n < 2
  returning n into v_n;
  if v_n is null then raise exception 'both receipts for this activity are already made'; end if;
  insert into bios102_receipts (id, activity, term, issued_on) values (v_id, p_activity, v_term, v_day);
  return jsonb_build_object('receipt_id', v_id, 'activity', p_activity, 'term', v_term, 'issued_on', v_day, 'number', v_n);
end;
$$;

create or replace function bios102_receipt_verify(p_id text)
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(
    (select jsonb_build_object('valid', true, 'activity', activity, 'term', term, 'issued_on', issued_on)
     from bios102_receipts where id = upper(regexp_replace(coalesce(p_id, ''), '[^0-9A-Za-z]', '', 'g'))),
    jsonb_build_object('valid', false));
$$;

-- ---- class data (no names) ----

create or replace function bios102_class_load(p_token text, p_session uuid, p_kind text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  v_term text := bios102_current_term();
  v_account uuid := bios102_anon_account(p_token);
begin
  if not coalesce(bios102_session_is_instructor(p_session), false) then
    if v_account is null then raise exception 'invalid or expired code session'; end if;
    if not exists (select 1 from bios102_anon_accounts where id = v_account and term = v_term) then raise exception 'this code is from an earlier term'; end if;
  end if;
  return coalesce((select jsonb_agg(jsonb_build_object('group_number', group_number, 'test', test, 'data', data, 'updated_at', updated_at) order by test, group_number)
    from bios102_anon_class_data where term = v_term and kind = p_kind), '[]'::jsonb);
end;
$$;

create or replace function bios102_class_save(p_token text, p_session uuid, p_kind text, p_group_number int, p_test int, p_data jsonb)
returns void language plpgsql volatile security definer set search_path = public as $$
declare
  v_term text := bios102_current_term();
  v_account uuid := bios102_anon_account(p_token);
begin
  if not coalesce(bios102_session_is_instructor(p_session), false) then
    if v_account is null then raise exception 'invalid or expired code session'; end if;
    if not exists (select 1 from bios102_anon_accounts where id = v_account and term = v_term) then raise exception 'this code is from an earlier term'; end if;
  end if;
  if v_term is null then raise exception 'no current term'; end if;
  -- test: pilobolus 0 light, 1 dark; isopod 0 habitat, 1 pH, 2 light
  if p_kind is null or p_kind not in ('pilobolus', 'isopod') or p_group_number is null or p_group_number not between 1 and 6
     or p_test is null or p_test not between 0 and (case p_kind when 'pilobolus' then 1 else 2 end)
     or p_data is null or jsonb_typeof(p_data) not in ('object', 'array') or octet_length(p_data::text) > 4000 then
    raise exception 'bad class data';
  end if;
  insert into bios102_anon_class_data (term, kind, group_number, test, data) values (v_term, p_kind, p_group_number, p_test, p_data)
  on conflict (term, kind, group_number, test) do update set data = excluded.data, updated_at = now();
end;
$$;

-- ---- live slides for unsigned visitors ----

create or replace function bios102_live_public()
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object('slide', slide, 'active', active) from bios102_live_state where id = 1;
$$;

-- ---- lab instructor ----

create or replace function bios102_class_code_new(p_session uuid, p_term text, p_expires_at timestamptz, p_max_accounts int)
returns text language plpgsql volatile security definer set search_path = public as $$
declare
  v_letters constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  v_code text := '';
begin
  if not bios102_grades_is_owner(p_session) then raise exception 'Lab instructor only.'; end if;
  if coalesce(length(trim(p_term)), 0) not between 1 and 30 or p_expires_at is null or p_expires_at <= now() then raise exception 'bad term or expiry'; end if;
  for i in 1..8 loop
    v_code := v_code || substr(v_letters, 1 + get_byte(uuid_send(gen_random_uuid()), 0) % 32, 1);
  end loop;
  insert into bios102_class_codes (code, term, expires_at, max_accounts) values (v_code, trim(p_term), p_expires_at, p_max_accounts);
  return v_code;
end;
$$;

create or replace function bios102_class_code_list(p_session uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not bios102_grades_is_owner(p_session) then raise exception 'Lab instructor only.'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('code', c.code, 'term', c.term, 'expires_at', c.expires_at, 'max_accounts', c.max_accounts,
    'active', c.active, 'used', (select count(*) from bios102_anon_accounts a where a.code = c.code)) order by c.created_at desc)
    from bios102_class_codes c), '[]'::jsonb);
end;
$$;

create or replace function bios102_class_code_off(p_session uuid, p_code text)
returns void language plpgsql volatile security definer set search_path = public as $$
begin
  if not bios102_grades_is_owner(p_session) then raise exception 'Lab instructor only.'; end if;
  update bios102_class_codes set active = false where code = p_code;
end;
$$;

-- removes one term's anonymous accounts and everything tied to them. Receipts stay, so they can still be checked.
create or replace function bios102_anon_purge(p_session uuid, p_term text)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare v_accounts int; v_data int; v_codes int;
begin
  if not bios102_grades_is_owner(p_session) then raise exception 'Lab instructor only.'; end if;
  if coalesce(p_term, '') = '' then raise exception 'name the term'; end if;
  delete from bios102_anon_challenges where term = p_term;
  delete from bios102_anon_accounts where term = p_term;        -- sessions, key log and receipt counts go with them
  get diagnostics v_accounts = row_count;
  delete from bios102_anon_class_data where term = p_term;
  get diagnostics v_data = row_count;
  delete from bios102_class_codes where term = p_term;
  get diagnostics v_codes = row_count;
  return jsonb_build_object('accounts', v_accounts, 'class_data', v_data, 'class_codes', v_codes);
end;
$$;

-- ---- who may call what ----
revoke all on function
  bios102_anon_account(text), bios102_current_term(),
  bios102_anon_challenge_new(uuid, text, text, text, text), bios102_anon_challenge_verify(uuid, text, text),
  bios102_open_key(text, text, text), bios102_receipt_issue(text, text), bios102_receipt_verify(text),
  bios102_class_load(text, uuid, text), bios102_class_save(text, uuid, text, int, int, jsonb), bios102_live_public(),
  bios102_class_code_new(uuid, text, timestamptz, int), bios102_class_code_list(uuid), bios102_class_code_off(uuid, text), bios102_anon_purge(uuid, text)
  from public, anon, authenticated;
grant execute on function
  bios102_anon_challenge_new(uuid, text, text, text, text), bios102_anon_challenge_verify(uuid, text, text)
  to service_role;
grant execute on function
  bios102_open_key(text, text, text), bios102_receipt_issue(text, text), bios102_receipt_verify(text),
  bios102_class_load(text, uuid, text), bios102_class_save(text, uuid, text, int, int, jsonb), bios102_live_public(),
  bios102_class_code_new(uuid, text, timestamptz, int), bios102_class_code_list(uuid), bios102_class_code_off(uuid, text), bios102_anon_purge(uuid, text)
  to anon, authenticated;

select 'ok' as result;
commit;
