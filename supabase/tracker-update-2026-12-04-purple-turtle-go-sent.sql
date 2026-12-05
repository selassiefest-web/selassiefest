-- Purple Turtle GO update SENT Dec 4, 2026 (Resend id 01a2438d-9ebf-73a5-8801-b8cebcf77605). Replay-safe.
begin;
insert into fs_partner_activity (partner_id, kind, summary, by_email, by_name, created_at)
select id,'email','Fri Dec 4, 2026: Stephen SENT from stephen@selassiefest.com to toniaevans2002@icloud.com (Tonia Evans, assistant to Tamera Fair), cc stephen@ (new thread; her Oct 26 message is not on file), subject "We got the GO: free DJ classes at Rainbow Beach start January 12." Content: thanks for the Oct 26 yes; CPD approved in writing Dec 3; "kids deck" hyperlinked to https://selassiefest.com/full-spectrum/tamera/kids.html. Asks only: their vision for Modi & Grapie Live at a Rainbow Wednesday family night and what we would need in place; a 15-minute video call with Tonia and Tamera; anything else. No date, no Park District role promised. Resend id 01a2438d-9ebf-73a5-8801-b8cebcf77605. [src:purple-turtle-go-sent-20261204]','stephen@selassiefest.com','Stephen Henry', now()
from fs_partners where left(id::text,8)='edbc5d31'
 and not exists (select 1 from fs_partner_activity a where a.partner_id=fs_partners.id and a.summary like '%[src:purple-turtle-go-sent-20261204]%');
update fs_partners set ball_with='them', last_contact_at=now(),
 next_step='WAIT for Tonia Evans / Tamera Fair to share their vision for Modi & Grapie Live and pick video-call times; then complete the full proposal. GO email sent Fri Dec 4, 2026. If no reply by Fri Dec 18, one short nudge. Any outside role in the park goes ahead only if the Park District approves (Ivry, Oct 26); promise no date.',
 next_step_due='2026-12-18', updated_at=now()
where left(id::text,8)='edbc5d31' and next_step_due='2026-12-04';
commit;
