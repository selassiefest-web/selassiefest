-- CPD 4th District CAPS GO update SENT Dec 4, 2026 (Resend id 01a243a9-6b10-72de-9221-41d46ac2f9f0). Replay-safe.
begin;
insert into fs_partner_activity (partner_id, kind, summary, by_email, by_name, created_at)
select id,'email','Fri Dec 4, 2026: Stephen SENT from stephen@selassiefest.com to CAPS.004District@chicagopolice.org (UNVERIFIED as monitored), cc stephen@ (new thread; row formerly named Office of the Superintendent), subject "We got the GO: free DJ classes at Rainbow Beach start January 12." Content: Park District approved in writing Dec 3; Rainbow Beach Park is in the 4th District (City boundary data). Asked for their vision, with ideas: beat and community meetings; District Advisory Council agenda and flyer; Youth District Advisory Council invitation; a CAPS/youth-officer table on a Wednesday night; safety planning and a contact; introductions to schools and youth programs; opening night Jun 2, 2027. deck hyperlinked to https://selassiefest.com/full-spectrum/deck.html. No money, permit or presence promised or asked. Resend id 01a243a9-6b10-72de-9221-41d46ac2f9f0. [src:caps4-go-sent-20261204]','stephen@selassiefest.com','Stephen Henry', now()
from fs_partners where left(id::text,8)='21adc056'
 and not exists (select 1 from fs_partner_activity a where a.partner_id=fs_partners.id and a.summary like '%[src:caps4-go-sent-20261204]%');
update fs_partners set ball_with='them', last_contact_at=now(),
 next_step='WAIT for the 4th District CAPS office to share its vision for a partnership (beat and advisory council meetings, youth council, a Wednesday table, safety planning). GO email sent Fri Dec 4, 2026 to CAPS.004District@chicagopolice.org (UNVERIFIED). If no reply by Fri Dec 18, one short nudge; also try the district page https://www.chicagopolice.org/4th-district-south-chicago/ for another online route. Online only.',
 next_step_due='2026-12-18', updated_at=now()
where left(id::text,8)='21adc056';
commit;
