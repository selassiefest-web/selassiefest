-- Sign-in link tables: a visitor may send ONLY the email address. The id, status and expiry always come
-- from the database, so nobody can make a session without receiving the emailed link. (Dec 31, 2026)
begin;
do $$
declare t record; col text;
begin
  for t in select c.oid, c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
           where n.nspname = 'public' and c.relkind = 'r' and c.relname like '%login\_links' loop
    execute format('revoke select, insert, update, delete, truncate on public.%I from anon, authenticated, public', t.relname);
    for col in select attname from pg_attribute where attrelid = t.oid and attnum > 0 and not attisdropped loop
      execute format('revoke select (%I), insert (%I), update (%I) on public.%I from anon, authenticated, public', col, col, col, t.relname);
    end loop;
    execute format('grant insert (email) on public.%I to anon, authenticated', t.relname);
  end loop;
end $$;
commit;
select c.relname,
  (select string_agg(a.attname, ',' order by a.attnum) from pg_attribute a where a.attrelid = c.oid and a.attnum > 0 and not a.attisdropped
     and has_column_privilege('anon', c.oid, a.attnum, 'insert')) as visitor_may_send,
  has_table_privilege('anon', c.oid, 'select') as visitor_may_read
from pg_class c join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public' and c.relkind = 'r' and c.relname like '%login\_links' order by 1;
