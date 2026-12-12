begin;
create table public.rb27_records (
 id uuid primary key default gen_random_uuid(),
 kind text not null check(kind in ('adult','youth','partner','review','feedback')),
 payload jsonb not null, rev integer not null default 1,
 created_at timestamptz not null default now(), edited_by uuid
);
create unique index rb27_review on public.rb27_records ((payload->>'date')) where kind='review';
create unique index rb27_contact on public.rb27_records(kind,(payload->>'email')) where kind in ('adult','partner');
alter table public.rb27_records enable row level security;
revoke all on public.rb27_records from public,anon,authenticated;
grant select,insert,update on public.rb27_records to service_role;
create table public.rb27_limits(bucket text primary key, started timestamptz default now(), hits int default 1);
alter table public.rb27_limits enable row level security;
revoke all on public.rb27_limits from public,anon,authenticated;
create function public.rb27_allow(k text) returns boolean language plpgsql security definer set search_path='' as $$
declare n int;
begin
delete from public.rb27_limits where started < now()-interval '10 minutes';
insert into public.rb27_limits(bucket) values(k) on conflict(bucket) do update set hits=public.rb27_limits.hits+1 returning hits into n;
return n<=80;
end $$;
revoke all on function public.rb27_allow(text) from public,anon,authenticated;
grant execute on function public.rb27_allow(text) to service_role;
commit;
