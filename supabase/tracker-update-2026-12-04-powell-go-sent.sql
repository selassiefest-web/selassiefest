-- Powell Elementary GO update SENT Dec 4, 2026 (Resend id 01a24391-76f9-7086-a72a-00adad9b03cb). Replay-safe.
begin;
insert into fs_partner_activity (partner_id, kind, summary, by_email, by_name, created_at)
select id,'email','Fri Dec 4, 2026: Stephen SENT from stephen@selassiefest.com to sbbarlow@cps.edu (Principal Sheila Barlow), cc stephen@ (new thread; Oct 31 Message-ID not on file; earlier emails Oct 18, 26, 31, no reply), subject "We got the GO: free DJ classes at Rainbow Beach start January 12." Content: CPD approved in writing Dec 3. Asks only: her vision for a Powell partnership; (1) Illinois Arts Council Creative Learning Grant for Schools with RTI as arts partner, we draft brief and narrative; (2) Powell families in the free DJ Lab Tuesdays 4-6 pm from Jan 12; (3) anything else. No dollar figure, no student contact (CPS approvals apply). Resend id 01a24391-76f9-7086-a72a-00adad9b03cb. [src:powell-go-sent-20261204]','stephen@selassiefest.com','Stephen Henry', now()
from fs_partners where left(id::text,8)='26f1b7d3'
 and not exists (select 1 from fs_partner_activity a where a.partner_id=fs_partners.id and a.summary like '%[src:powell-go-sent-20261204]%');
update fs_partners set ball_with='them', last_contact_at=now(),
 next_step='WAIT for Principal Barlow to share her vision for a Powell partnership (IAC Creative Learning Grant for Schools with RTI as arts partner; Powell families in the DJ Lab). GO email sent Fri Dec 4, 2026; 4th email, none answered so far. If no reply by Fri Dec 18, one short nudge via the contact form https://powell.cps.edu/apps/contact/. Verify the IAC guidelines and deadline before promising any grant dates. All school-facing steps follow CPS approvals.',
 next_step_due='2026-12-18', updated_at=now()
where left(id::text,8)='26f1b7d3';
commit;
