-- Mile Square GO update SENT Dec 4, 2026 via rti-outreach (Resend id 01a2437f-63f9-7693-a2e0-0ced62bef1cd). Replay-safe.
begin;
insert into fs_partner_activity (partner_id, kind, summary, by_email, by_name, created_at)
select id,'email','Fri Dec 4, 2026: Stephen SENT from stephen@selassiefest.com to mosqueda@uic.edu, cc lsoto71@uic.edu, ihf2026@uic.edu, stephen@selassiefest.com (new thread; no Oct 26 Message-ID on file), subject "We got the GO: free DJ classes at Rainbow Beach start January 12." Content: thanks for the letter of support; CPD approved in writing Dec 3; we would love his vision for a partnership and will complete the full proposal soon after. Ideas offered as asks only: (1) free hearing checks for young DJs and families, introduction to UI Health audiology if right fit (the South Shore clinic page lists no audiology); (2) IF Mile Square has paramedics available, a medical presence 1-2 hours each Wednesday, Jun 2 to Sep 1, 2027; (3) his earlier offer to share flyers and posts. Plain clinic name only, no logo (UI Health brand rule). No commitment from Mile Square. Resend id 01a2437f-63f9-7693-a2e0-0ced62bef1cd. [src:mile-square-go-sent-20261204]','stephen@selassiefest.com','Stephen Henry', now()
from fs_partners where left(id::text,8)='a04aaeeb'
 and not exists (select 1 from fs_partner_activity a where a.partner_id=fs_partners.id and a.summary like '%[src:mile-square-go-sent-20261204]%');
update fs_partners set ball_with='them', last_contact_at=now(),
 next_step='WAIT for Juan Pablo Mosqueda to share his vision for a Mile Square partnership (hearing checks via UI Health audiology; paramedic presence 1-2 hrs each Wednesday if available); then complete the full proposal. GO email sent Fri Dec 4, 2026. If no reply by Fri Dec 18, one short nudge. Plain clinic name only; no logo, flyer or affiliation without UI Health Marketing & Strategic Communications approval.',
 next_step_due='2026-12-18', updated_at=now()
where left(id::text,8)='a04aaeeb' and next_step_due='2026-12-04';
commit;
