-- AlphaTheta reply Dec 6, 2026 (Israel Rodriguez) + Rae Chardonnay auto-reply. Safe to re-run (keyed on Message-ID).
begin;
insert into fs_partner_activity (partner_id, kind, summary, created_at, by_email, by_name)
select 'a2e09e2e-5916-4e5a-b232-2369cfc8b57a', 'email',
 'Sun Dec 6, 2026 7:34 am CT: email from Israel Rodriguez (Education & Training Manager, AlphaTheta Music Americas) in reply to our Dec 3 note: hopes we had a good Thanksgiving; "Let me know when you are ready, and I will provide the code to you." No attachments. Arrangement stays private. We owe the next move: tell him CPD approved Dec 3 and we are ready for the code / order. Message-ID <TY7P286MB6882F4AB9873204626989610EC482@TY7P286MB6882.JPNP286.PROD.OUTLOOK.COM>',
 '2026-12-06 13:34:08+00', 'israel.rodriguez@alphatheta.com', 'Israel Rodriguez'
where not exists (select 1 from fs_partner_activity where summary like '%TY7P286MB6882F4AB9873204626989610EC482%');
update fs_partners set ball_with='us', last_contact_at='2026-12-06 13:34:08+00',
 next_step='Reply to Israel Rodriguez (thread to his Dec 6 Message-ID): CPD approved us Dec 3, we are ready, please send the code so we can place the 13-deck order. Draft in Outlook, send only after Stephen says send. Arrangement is private; never disclose it.',
 next_step_due='2026-12-07'
where id='a2e09e2e-5916-4e5a-b232-2369cfc8b57a';
insert into fs_partner_activity (partner_id, kind, summary, created_at, by_email, by_name)
select p.id, 'email',
 'Sat Dec 5, 2026 5:33 pm PT: automatic reply from Rae Chardonnay (contact@raechardonnay.com) to our one-Tuesday invitation: away from email until 8/20, will respond when back. Not a real answer; her auto-reply date looks stale. Message-ID <CAB1trW6+SumDwuLpYGcvk3J9JTrdfnZL4OXJWDHdjJM+tkpMaw@mail.gmail.com>',
 '2026-12-06 01:33:17+00', 'contact@raechardonnay.com', 'Rae Chardonnay'
from fs_partners p where p.name ilike '%rae chardonnay%'
 and not exists (select 1 from fs_partner_activity where summary like '%CAB1trW6+SumDwuLpYGcvk3J9JTrdfnZL4OXJWDHdjJM+tkpMaw%');
select p.name, p.ball_with, p.next_step_due, (select count(*) from fs_partner_activity a where a.partner_id=p.id and a.created_at>='2026-12-05') recent from fs_partners p where p.id='a2e09e2e-5916-4e5a-b232-2369cfc8b57a' or p.name ilike '%rae chardonnay%';
commit;
