-- WHPK GO update SENT Dec 4, 2026 (Resend id 01a24395-6708-7d4b-8d03-ada0a707a3f3). First contact by email. Replay-safe.
begin;
insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select id,'email','Fri Dec 4, 2026: Stephen SENT from stephen@selassiefest.com to booking@whpk.org (Nic Restivo, Booking Director; address from WHPK listing, UNVERIFIED), cc stephen@ (new thread, first email contact; letter earlier per row notes), subject "We got the GO: free DJ classes at Rainbow Beach start January 12." Content: CPD approved in writing Dec 3. Asks only: their vision for a WHPK partnership; (1) guest slot for young DJs on air; (2) a PSA about the free classes (opening Jan 12; asked for a form or person for PSAs); (3) anything else. "deck" hyperlinked to https://selassiefest.com/full-spectrum/deck.html. No airdate, no commitment from WHPK. Resend id 01a24395-6708-7d4b-8d03-ada0a707a3f3. [src:whpk-go-sent-20261204]','reached_out','stephen@selassiefest.com','Stephen Henry', now()
from fs_partners where left(id::text,8)='7040e7f0'
 and not exists (select 1 from fs_partner_activity a where a.partner_id=fs_partners.id and a.summary like '%[src:whpk-go-sent-20261204]%');
update fs_partners set stage='reached_out', ball_with='them', last_contact_at=now(), email=coalesce(email,'booking@whpk.org'),
 next_step='WAIT for WHPK booking (Nic Restivo) to answer on a guest slot and a PSA. GO email sent Fri Dec 4, 2026 to booking@whpk.org (UNVERIFIED address). If no reply by Fri Dec 18, one short nudge through the web form https://whpk.org/contact. Do NOT use sm@whpk.org (FCC matters and emergencies only). Promise no airdate.',
 next_step_due='2026-12-18', updated_at=now()
where left(id::text,8)='7040e7f0' and stage='not_contacted';
commit;
