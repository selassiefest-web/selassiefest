-- Run 5 verification fixes: referral activity on Le Penseur and Lost Boyz; King Earthquake EPK read. Re-runnable.
begin;
insert into fs_partner_activity (partner_id, kind, summary, by_email, by_name, created_at)
select p.id, 'note', v.summary, 'Stender.VonOehsen@cityofchicago.org', 'Stender Von Oehsen (referral)', timestamptz '2026-12-09 22:03:01+00'
from (values
 ('6d9d71d1-2f9d-4f0f-b9dc-36c97dfee077'::uuid, 'Referral, Wed Dec 9, 2026: Stender Von Oehsen (City of Chicago) named Stefani Brown (sbrown@lepenseur.org) of Le Penseur Youth and Family Services as an MCMF-connected organization near Rainbow Beach. Source email Message-ID is logged on the Stender row. Introduction drafted in Outlook, unsent. [src:run5-v4-gaps]'),
 ('c5ea3074-9fb6-4d81-8273-401b8e6fad23'::uuid, 'Referral, Wed Dec 9, 2026: Stender Von Oehsen (City of Chicago) named Jo McAllister (jmcallister@lostboyzinc.org) of Lost Boyz Inc as an MCMF-connected organization near Rainbow Beach. Source email Message-ID is logged on the Stender row. Introduction drafted in Outlook, unsent. [src:run5-v4-gaps]')
) v(pid, summary)
join fs_partners p on p.id = v.pid
where not exists (select 1 from fs_partner_activity a where a.partner_id = p.id and a.summary like '%[src:run5-v4-gaps]%');

insert into fs_partner_activity (partner_id, kind, summary, by_email, by_name, created_at)
select '01eb66ed-d800-4f91-8601-82b73a5db884'::uuid, 'note', 'EPK read Dec 9, 2026 (1_King Earthquake EPK_2026.pdf, 9 pages, attached to Jennifer''s Dec 8 email): Good Goblin Productions is the exclusive U.S. representative; King Earthquake (Errol Arawak), Birmingham, England, roots and dub sound system, five decades; 2009 Unification of Dub Cup; Europe, Brazil, Mexico (Rototom Sunsplash, Reggae Geel, Dour, Dub Camp); autobiography published 2026. Audience figures are his own estimates. No fee in the pages read. [src:run5-v4-gaps-epk]', 'jennyla@goodgoblinproductions.com', 'Autopilot (attachment review)', timestamptz '2026-12-08 04:09:14+00'
where not exists (select 1 from fs_partner_activity a where a.summary like '%[src:run5-v4-gaps-epk]%');
update fs_partner_activity set summary = summary || ' [run5 correction] This email does have a Message-ID header, recorded in this entry; the earlier no-Message-ID wording is superseded.'
 where (id::text like '7a867935%' or id::text like '4ad8b6b7%') and summary not like '%[run5 correction]%';
commit;
select count(*) as new_notes from fs_partner_activity where summary like '%[src:run5-v4-gaps%';
