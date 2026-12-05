-- Dec 4, 2026: "It Is Official!" card SENT to Shure (Stephen said send). Safe to re-run.
begin;
insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select 'bf4f3ad5-727f-467b-8f88-de2ad65d9c4d','email',
 'Fri Dec 4, 2026: Stephen SENT the "It Is Official!" card from stephen@selassiefest.com (cc stephen@) to Cheryl at daprozc@shure.com, subject "It Is Official! We are partnered with the Chicago Park District for Full-Spectrum at Rainbow Beach": CPD approved our 2027 programming at Rainbow Beach Park, we are moving forward, thanks for the microphones and headphones. rti-outreach id 01a2438d-4844-7bef-8445-8b0fdb4bdd60. No reply needed. [src:official-card-shure-20261204]',
 'confirmed','stephen@selassiefest.com','Claude', now()
where not exists (select 1 from fs_partner_activity where partner_id='bf4f3ad5-727f-467b-8f88-de2ad65d9c4d' and summary like '%src:official-card-shure-20261204%');
update fs_partners set last_contact_at = now() where id='bf4f3ad5-727f-467b-8f88-de2ad65d9c4d';
select count(*) n from fs_partner_activity where summary like '%src:official-card-shure-20261204%';
commit;
