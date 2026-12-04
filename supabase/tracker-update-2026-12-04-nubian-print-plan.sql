-- Dec 4, 2026: Stephen: no email to David; Stephen prints the 4 x 6 cards and delivers them. Print-ready card built. Re-runnable.
begin;
update fs_partners set
  next_step='Stephen prints the 4 x 6 counter cards (print-ready PDF at C:\Users\mkepr\Documents\GitHub\selassiefest\Claude outputs\flyers\nubian-card-4x6-PRINT.pdf) and delivers them to Nubian Marketplace (David Pruitt, 79th St.). No email (Stephen, Dec 4). Park District approved Dec 3 (Partnership #8134), so the draft banner is gone. After delivery, log it here.',
  next_step_due='2026-12-11',
  notes=concat_ws(chr(10), nullif(notes,''), '[2026-12-04] Stephen: no email; he prints and delivers the cards himself. Rebuilt the card print-ready: draft banner and stamp removed, stripes recolored red/gold/blue (Rainbow Division rule), footer now "In partnership with the Chicago Park District.", Rainbow Wednesdays line now "Summer 2027 - Wednesday evenings" (dates not yet in writing). [src:nubian-print-plan-20261204]'),
  updated_at=now()
where id::text like 'ac4fe002%' and strpos(coalesce(notes,''),'[src:nubian-print-plan-20261204]')=0;
commit;
select count(*) ok from fs_partners where strpos(notes,'[src:nubian-print-plan-20261204]')>0;
