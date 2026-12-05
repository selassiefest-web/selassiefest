-- South Shore Chamber CDC GO update SENT Dec 4, 2026 (Resend id in summary). Logged on this row and companion Chamber of Commerce row 27f43bee. Replay-safe.
begin;
insert into fs_partner_activity (partner_id, kind, summary, by_email, by_name, created_at)
select id,'email','Fri Dec 4, 2026: Stephen SENT from stephen@selassiefest.com to ttrice@southshorechamberinc.org (Tonya Trice), cc info@southshorechamberinc.org and stephen@ (new thread; follows the Oct 26 deck email to her, no reply on file), subject "We got the GO: free DJ classes at Rainbow Beach start January 12." Content: CPD approved in writing Dec 3; "deck" word hyperlinked to https://selassiefest.com/full-spectrum/chamber/. Asks only: (1) how to become a contributing member / how their work and the Quality-of-Life Plan can benefit what we are doing and what we would need in place; (2) share the DJ Lab and Rainbow Wednesdays; (3) anything else they see. No MacArthur or fiscal mention. No commitment from the Chamber. Resend id 01a24389-6e3c-7099-a800-7cfff810287a. [src:chamber-cdc-go-sent-20261204]','stephen@selassiefest.com','Stephen Henry', now()
from fs_partners where left(id::text,8) in ('d81947a0','27f43bee')
 and not exists (select 1 from fs_partner_activity a where a.partner_id=fs_partners.id and a.summary like '%[src:chamber-cdc-go-sent-20261204]%');
update fs_partners set ball_with='them', last_contact_at=now(), email=coalesce(email,'ttrice@southshorechamberinc.org'),
 next_step='WAIT for Tonya Trice to share her vision for a partnership (contributing membership, what we need in place; sharing the DJ Lab). Then complete the full proposal. GO email sent Fri Dec 4, 2026. If no reply by Fri Dec 18, one short nudge via info@southshorechamberinc.org. Her address is still UNVERIFIED (never bounced, never answered).',
 next_step_due='2026-12-18', updated_at=now()
where left(id::text,8)='d81947a0';
update fs_partners set last_contact_at=now(), notes=concat_ws(chr(10),nullif(notes,''),'[2026-12-04] GO update sent to Tonya Trice; see the CDC row d81947a0. [src:chamber-cdc-go-sent-20261204]'), updated_at=now()
where left(id::text,8)='27f43bee' and strpos(coalesce(notes,''),'[src:chamber-cdc-go-sent-20261204]')=0;
commit;
