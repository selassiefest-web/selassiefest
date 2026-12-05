-- Rainbow Cone (Staci Ybarra) GO update SENT Dec 4, 2026 7:15 PM CT from Outlook (verified in Sent Items). Replay-safe.
begin;
insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select id,'email','Fri Dec 4, 2026 7:15 PM CT (verified in Outlook Sent Items): Stephen SENT from stephen@selassiefest.com to Staci@RainbowCone.com, cc stephen@, subject "RE: Rainbow Cone + Rainbow Wednesdays at Rainbow Beach (free youth music)" (her Nov 2 questions were answered Nov 2). Content: Park District approved Dec 3; DJ Lab opens Jan 12; 14 Rainbow Wednesdays, goal 300 a night (corrects the Nov 2 "150"). Asked their vision: Rainbow Cone truck stop at a Wednesday, a store benefit night (20% back), donation or discount for the Tuesday class. Deck linked. No dollar figure. This is the check-in that ends the Nov 18 tabling. [src:rc-go-sent-20261204]','reached_out','stephen@selassiefest.com','Stephen Henry', now()
from fs_partners where id='a3c81e52-7d94-4b6f-a051-2e9f6c4d8b01'
 and not exists (select 1 from fs_partner_activity a where a.partner_id=fs_partners.id and a.summary like '%[src:rc-go-sent-20261204]%');
update fs_partners set ball_with='them', last_contact_at=now(), updated_at=now() where id='a3c81e52-7d94-4b6f-a051-2e9f6c4d8b01';
update fs_grant_deadlines set
 notes=concat_ws(chr(10),nullif(notes,''),'[2026-12-04 7:15 PM CT] GO update sent from Outlook (verified); see partner row a3c81e52. Tabling ended by this check-in. States 300 a night. [src:rc-go-sent-20261204]'),
 next_step='WAIT for Staci Ybarra / the Buona sales manager (GO update sent Dec 4, 7:15 PM). If silent by Fri Dec 18, one email nudge (draft only; Stephen says send). Three routes: truck stop, store benefit night (20% back), donation or discount. Say 300 a night, never 150.',
 next_step_due='2026-12-18', updated_at=now()
where id='05f9523f-7717-4e1d-87d9-19e64e7bb971' and strpos(coalesce(notes,''),'[src:rc-go-sent-20261204]')=0;
commit;
