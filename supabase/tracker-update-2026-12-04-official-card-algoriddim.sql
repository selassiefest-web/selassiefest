-- Dec 4, 2026: "It Is Official!" card SENT to Algoriddim (Stephen said send). Safe to re-run.
begin;
insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select '0891b777-3154-49cd-b714-450f7876f95f','email',
 'Fri Dec 4, 2026: Stephen SENT the "It Is Official!" card from stephen@selassiefest.com (cc stephen@) to Anaïs at support@algoriddim.com: CPD approved our 2027 programming at Rainbow Beach Park, we are moving forward; the 13 djay Pro vouchers are set to power the Rainbow DJ Lab, Tuesdays from Jan 12, 2027. rti-outreach id 01a24394-f655-7450-a642-57ae830cedb7. [src:official-card-algoriddim-20261204]',
 'committed','stephen@selassiefest.com','Claude', now()
where not exists (select 1 from fs_partner_activity where partner_id='0891b777-3154-49cd-b714-450f7876f95f' and summary like '%src:official-card-algoriddim-20261204%');
update fs_partners set last_contact_at = now() where id='0891b777-3154-49cd-b714-450f7876f95f';
select count(*) n from fs_partner_activity where summary like '%src:official-card-algoriddim-20261204%';
commit;
