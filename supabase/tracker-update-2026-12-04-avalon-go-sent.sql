-- Avalon Regal GO update SENT Dec 4, 2026 via rti-outreach (Resend id 01a24375-1df0-78c0-8680-3a9ebf8d3b58). Replay-safe.
begin;
insert into fs_partner_activity (partner_id, kind, summary, by_email, by_name, created_at)
select id,'email','Fri Dec 4, 2026: Stephen SENT from stephen@selassiefest.com (cc stephen@) to info@comcapinv.com and jgary@comcapinv.com, threaded to the Oct 26 reply (Message-ID <CA+ObeGAeAW0yrg0UGBfjuXRSWbL9sUn10okvf15cjcs-5uPgBg@mail.gmail.com>), subject "Re: Following up: free DJ classes for South Side kids at Rainbow Beach". Content: CPD approved in writing Dec 3 (DJ Lab opens Jan 12, 2027; 14 free Rainbow Wednesdays). Action required: tell us your vision for a partnership with the Regal ("when it is warm") and we will complete the full proposal soon after. No amount, date or Regal commitment stated. Resend id 01a24375-1df0-78c0-8680-3a9ebf8d3b58. [src:avalon-go-sent-20261204]','stephen@selassiefest.com','Stephen Henry', now()
from fs_partners where left(id::text,8)='6699127a'
 and not exists (select 1 from fs_partner_activity a where a.partner_id=fs_partners.id and a.summary like '%[src:avalon-go-sent-20261204]%');
update fs_partners set ball_with='them', last_contact_at=now(),
 next_step='WAIT for J (Jerald Gary, The ART Foundation) to describe his vision for a Regal partnership; we then complete the full proposal. GO email sent Fri Dec 4, 2026. If no reply by Fri Dec 18, send one short nudge. Credit The ART Foundation, never Community Capital Investment LLC (dissolved 10-11-2024). Regal Grand Hall reopens 2027, auditorium 2028; promise no date.',
 next_step_due='2026-12-18', updated_at=now()
where left(id::text,8)='6699127a' and next_step_due='2026-12-04';
commit;
select p.name,p.stage,p.ball_with,p.next_step_due,p.last_contact_at::date,(select count(*) from fs_partner_activity a where a.partner_id=p.id and a.summary like '%avalon-go-sent%') acts from fs_partners p where left(p.id::text,8)='6699127a';
