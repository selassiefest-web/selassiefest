-- Frankie Knuckles Foundation GO update SENT Dec 4, 2026 7:13 PM CT from Outlook (verified in Sent Items). Replay-safe.
begin;
insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select id,'email','Fri Dec 4, 2026 7:13 PM CT (verified in Outlook Sent Items): Stephen SENT from stephen@selassiefest.com to fdunson@thefkfoundation.org, cc aking@rshc-law.com, carla.agostinelli@gmail.com, stephen@, subject "Re: A December Thursday morning to meet? (Rainbow DJ Lab and house music heritage)". Content: Park District approved Dec 3; DJ Lab opens Jan 12; asked their vision for a partnership: guest session on house music history, curriculum guidance, a house music Rainbow Wednesday, a short meeting Thu Dec 10 or 17. Said we will answer Frederick''s "which DJs" question in person. Deck linked. No money ask. [src:fkf-go-sent-20261204]','in_conversation','stephen@selassiefest.com','Stephen Henry', now()
from fs_partners where id='3771b865-51c0-4042-bdda-034316d9d7e3'
 and not exists (select 1 from fs_partner_activity a where a.partner_id=fs_partners.id and a.summary like '%[src:fkf-go-sent-20261204]%');
update fs_partners set ball_with='them', last_contact_at=now(), updated_at=now() where id='3771b865-51c0-4042-bdda-034316d9d7e3';
update fs_grant_deadlines set
 notes=concat_ws(chr(10),nullif(notes,''),'[2026-12-04 7:13 PM CT] GO update sent from Outlook (verified); see partner row 3771b865. Offered Thu Dec 10 or 17. [src:fkf-go-sent-20261204]'),
 next_step='WAIT for Dunson to pick Thu Dec 10 or 17 (GO update sent Dec 4, 7:13 PM). If silent by Mon Dec 14, one email nudge (draft only; Stephen says send). Answer his "which DJs" question in the meeting. No money ask.',
 next_step_due='2026-12-14', updated_at=now()
where id='06db1d00-db13-42da-81ba-bf16b308e00b' and strpos(coalesce(notes,''),'[src:fkf-go-sent-20261204]')=0;
commit;
