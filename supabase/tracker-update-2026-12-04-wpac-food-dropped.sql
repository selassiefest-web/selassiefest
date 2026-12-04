-- Dec 4, 2026: Stephen: no response to the WPAC retirement-party food request. Re-runnable.
begin;
update fs_partners set
  notes = concat_ws(chr(10), nullif(notes,''), '[2026-12-04] Stephen decided: NO response to the Janie Collins retirement-party food request. Closed; do not reply or donate. [src:wpac-food-dropped-20261204]'),
  updated_at = now()
where id::text like 'e8aed0e7%' and strpos(coalesce(notes,''),'[src:wpac-food-dropped-20261204]') = 0;
commit;
select count(*) ok from fs_partners where strpos(notes,'[src:wpac-food-dropped-20261204]')>0;
