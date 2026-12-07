-- PROPOSED, NOT APPLIED. Guarded, safe to re-run. Dec 7, 2026 incoming batch.
begin;
-- A1 Prestige board reply tag (activity a24db20e)
update fs_partner_activity set summary = summary || ' [src:msgid-CAKSj72h2=VTdEwR_aPS1PgrAnyKkCV8PVUpJ854EwkHxfTzZig@mail.gmail.com]'
where id='a24db20e-fc71-4f64-9bba-da8fa81d7723' and position(lower('CAKSj72h2=VTdEwR_aPS1PgrAnyKkCV8PVUpJ854EwkHxfTzZig') in lower(summary))=0;
-- A2 LIO second survey reminder appended to the Dec 4 survey entry (090d74ef)
insert into fs_partner_activity(partner_id,kind,summary,by_email,by_name,created_at)
select p.id,'email',$q$Sun Dec 6, 2026 1:04 pm CST (19:04:05 UTC): LIO Insurance (Seth Hall, noreply@lioinsurance.com via Mandrill) sent a second automated reminder of the Dec 4 recommend-to-a-friend survey ("just wanted to follow up on my previous message"). No question, decision, value or term; no action owed. [src:msgid-30261476.20261206190405.6b15b1a592ad50.75582484@mail187-131.suw11.mandrillapp.com]$q$,'stephen@selassiefest.com','Partner Records Steward (from mail)','2026-12-06 13:04:05-06'
from fs_partners p where p.id='c3f702e4-7d9c-4051-9e83-2f4bad6c9a33'
and not exists(select 1 from fs_partner_activity where position('6b15b1a592ad50' in coalesce(summary,''))>0);
-- B1 Serato human reply (partner 85a2975b)
insert into fs_partner_activity(partner_id,kind,summary,by_email,by_name,created_at)
select p.id,'email',$q$Dec 6, 2026 6:20 pm CST (00:20:24 UTC Dec 7): Brad D (Serato Sales, sales@serato.com) replied on ticket #1244727 to our Dec 4 "It Is Official!" card: "That's great news. Thanks for letting us know." Courtesy acknowledgment only; no new value, term or deadline. Nothing owed by us; next step unchanged (Stephen activates Serato DJ Pro on the 14 computers by Fri Dec 18, 2026; the XDJ-AN deck arrival date is unknown). [src:msgid-ZKD30XZME1K_6b15fbc89e036_665a53881a9b9b_sprut@zendesk.com]$q$,'stephen@selassiefest.com','Partner Records Steward (from mail)','2026-12-06 18:20:24-06'
from fs_partners p where p.id='85a2975b-ae91-4f6f-b7d7-7dd14181c167'
and not exists(select 1 from fs_partner_activity where position(lower('ZKD30XZME1K_6b15fbc89e036_665a53881a9b9b_sprut@zendesk.com') in lower(coalesce(summary,'')))>0);
update fs_partners set last_contact_at='2026-12-07 00:20:24+00'
where id='85a2975b-ae91-4f6f-b7d7-7dd14181c167' and last_contact_at < '2026-12-07 00:20:24+00';
-- B2 W.A. George misdirected mails (two events)
insert into fs_partner_activity(partner_id,kind,summary,by_email,by_name,created_at)
select p.id,'note',$q$Nov 3, 2026 1:51 pm CST (19:51:39 UTC): Mercedes George (W.A. George Insurance Agency) forwarded to stephen@selassiefest.com an alarm-monitoring insurance quote thread and application form (PDF) that belongs to a different W.A. George client. Not our quote; no action. Do not complete or file the attached form. [src:msgid-DS7PR03MB5464DF486C0CE4878443E2FD9D692@DS7PR03MB5464.namprd03.prod.outlook.com]$q$,'stephen@selassiefest.com','Partner Records Steward (from mail)','2026-11-03 13:51:39-06'
from fs_partners p where p.name=$q$W.A. George Insurance Agency (quote for Chicago Park District)$q$
and not exists(select 1 from fs_partner_activity where position(lower('DS7PR03MB5464DF486C0CE4878443E2FD9D692') in lower(coalesce(summary,'')))>0);
insert into fs_partner_activity(partner_id,kind,summary,by_email,by_name,created_at)
select p.id,'note',$q$Nov 3, 2026 1:55 pm CST (19:55:36 UTC): Mercedes George followed up: "Disregard application sent in error." Confirms the 1:51 pm mail was misdirected. Our own quote for the Chicago Park District is the separate Nov 3 12:20 pm CT thread. [src:msgid-DS7PR03MB54641CED11D72FE7E59029579D692@DS7PR03MB5464.namprd03.prod.outlook.com]$q$,'stephen@selassiefest.com','Partner Records Steward (from mail)','2026-11-03 13:55:36-06'
from fs_partners p where p.name=$q$W.A. George Insurance Agency (quote for Chicago Park District)$q$
and not exists(select 1 from fs_partner_activity where position(lower('DS7PR03MB54641CED11D72FE7E59029579D692') in lower(coalesce(summary,'')))>0);
commit;
select id, partner_id, kind, created_at, right(summary,120) tail from fs_partner_activity
where summary ilike '%CAKSj72h2=VTdEwR_aPS1PgrAnyKkCV8PVUpJ854EwkHxfTzZig%' or summary ilike '%6b15b1a592ad50%' or summary ilike '%ZKD30XZME1K_6b15fbc89e036%' or summary ilike '%DS7PR03MB5464DF486C0CE4878443E2FD9D692%' or summary ilike '%DS7PR03MB54641CED11D72FE7E59029579D692%' order by created_at;
