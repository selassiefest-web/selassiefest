-- Dec 6, 2026: board review email on Prestige Sound International sent 8:21 PM CT (Outlook, Stephen recused).
-- One reply so far: "APPROVE" from selassiefest@gmail.com at 8:22 PM CT. Others pending. NOT yet a recorded board decision.
-- Safe to re-run (activity keyed on the [src] tag).
begin;
insert into fs_partner_activity (partner_id, kind, summary, by_email, by_name)
select p.id, 'email',
 'Dec 6, 2026 8:21 PM CT: Stephen emailed the four directors with no stake (Paul Kelly, Albert Harris, Craig Rainford, Marlon Reid; Stephen recused) asking them to decide (1) the COI disclosure line, (2) the Strengths Map next-steps menu (Prestige never first or alone; plus YOUmedia at Chicago Public Library, After School Matters, Open Decks, returning Tuesdays, Youth Showcase open call) and (3) the guardrails; reply by Sun Dec 20, 2026. First reply 8:22 PM CT: "APPROVE" from selassiefest@gmail.com (the address on Albert Harris''s signer record; shared mailbox, so confirm it was Albert). No replies yet from the other directors. Not yet a board decision: minutes, Appendix A (14 days) and the COI page line still to do. [src:prestige-board-email-2026-12-06]',
 'stephen@selassiefest.com', 'Stephen Henry'
from fs_partners p
where p.name like 'Prestige Sound International%'
  and not exists (select 1 from fs_partner_activity a where a.partner_id = p.id and a.summary like '%[src:prestige-board-email-2026-12-06]%');
update fs_partners set last_contact_at = now(),
 next_step = 'Board decision on Prestige disclosure + Strengths Map menu: email sent Dec 6; 1 APPROVE (selassiefest@gmail.com) so far, confirm it is Albert; wait for the other three directors; minutes with Stephen recused; then Appendix A within 14 days and the COI page line. Nothing public until approved.',
 next_step_due = date '2026-12-20'
where name like 'Prestige Sound International%';
select p.name, p.ball_with, p.next_step_due, (select count(*) from fs_partner_activity a where a.partner_id = p.id and a.summary like '%[src:prestige-board-email-2026-12-06]%') as logged from fs_partners p where p.name like 'Prestige Sound International%';
commit;
