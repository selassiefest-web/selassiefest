-- Siragusa (I.M.P.A.C.T. Council) GO update SENT Dec 4, 2026 7:17 PM CT from Outlook (verified in Sent Items). Replay-safe.
begin;
insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select id,'email','Fri Dec 4, 2026 7:17 PM CT (verified in Outlook Sent Items): Stephen SENT from stephen@selassiefest.com to ImpactCouncil@siragusa.org, cc stephen@, subject "Re: Next I.M.P.A.C.T. round: please add Ras Tafari Inc. (South Shore youth music)". Content: thanks for adding us to next year''s mailing list (their Nov 2 reply); Park District approved Dec 3; DJ Lab opens Jan 12. Asked guidance: when the next round is expected and what to have in place, how a free year-round youth arts program fits the Arts Learning priority, a short video call. No dollar figure; not an application (2027 round closed Oct 26; no unsolicited LOIs). [src:siragusa-go-sent-20261204]','reached_out','stephen@selassiefest.com','Stephen Henry', now()
from fs_partners where id='91fc75dc-2373-4e37-a9cf-130ef88200a6'
 and not exists (select 1 from fs_partner_activity a where a.partner_id=fs_partners.id and a.summary like '%[src:siragusa-go-sent-20261204]%');
update fs_partners set ball_with='them', last_contact_at=now(), updated_at=now() where id='91fc75dc-2373-4e37-a9cf-130ef88200a6';
update fs_grant_deadlines set
 notes=concat_ws(chr(10),nullif(notes,''),'[2026-12-04 7:17 PM CT] GO update sent from Outlook (verified); see partner row 91fc75dc. Asked for guidance on next round; no application. [src:siragusa-go-sent-20261204]'),
 next_step='WAIT for the I.M.P.A.C.T. Council (GO update sent Dec 4, 7:17 PM). On the mailing list for the next round; check for the announcement Mon Jan 11, 2027. File the first day the next round opens if eligible.',
 next_step_due='2027-01-11', updated_at=now()
where id='709fde8f-9497-40c2-b105-077499626a2e' and strpos(coalesce(notes,''),'[src:siragusa-go-sent-20261204]')=0;
commit;
