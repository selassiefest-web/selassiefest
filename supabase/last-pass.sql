-- The Last Pass (/last-pass/): private, unpriced interest offers. Schema and function only; no data.
-- Who can read: nobody over the public API. RLS on, no policies. Only the service role / dashboard reads it.
create table if not exists public.last_pass_offers (
  email text not null,
  product int not null check (product between 1 and 100),
  edition int not null check (edition between 0 and 2),
  amount numeric(12,2) not null check (amount > 0 and amount < 10000000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (email, product, edition)
);
alter table public.last_pass_offers enable row level security;
revoke all on public.last_pass_offers from anon, authenticated;

create or replace function public.submit_last_pass_offer(p_product int, p_edition int, p_amount numeric, p_email text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_product is null or p_product < 1 or p_product > 100 or p_edition is null or p_edition not in (0,1,2)
     or p_amount is null or p_amount <= 0 or p_amount >= 10000000
     or p_email is null or length(p_email) > 254 or p_email !~ '^[^\s@]+@[^\s@]+\.[^\s@]+$' then
    raise exception 'invalid offer';
  end if;
  insert into public.last_pass_offers(email, product, edition, amount)
  values (lower(p_email), p_product, p_edition, round(p_amount, 2))
  on conflict (email, product, edition) do update set amount = excluded.amount, updated_at = now();
end $$;
revoke all on function public.submit_last_pass_offer(int,int,numeric,text) from public;
grant execute on function public.submit_last_pass_offer(int,int,numeric,text) to anon;

create or replace view public.last_pass_interest as
  select product, case edition when 0 then 'Stanley 1980' when 1 then 'Rainbow 2027' else 'Paired' end as edition,
         count(*) as offers, round(avg(amount),2) as average, max(amount) as highest
  from public.last_pass_offers group by product, edition order by offers desc;
revoke all on public.last_pass_interest from anon, authenticated;
