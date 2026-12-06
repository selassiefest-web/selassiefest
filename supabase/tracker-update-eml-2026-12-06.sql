-- Dec 6, 2026 BOB sweep: log support-ticket acknowledgments (Serato, Algoriddim) and Rae Chardonnay auto-reply. Safe to re-run.
begin;

insert into fs_partner_activity (partner_id, kind, summary, by_email, by_name)
select p.id, 'email',
 'Sat Dec 5, 2026 12:21 am UTC (Fri Dec 4, 6:21 pm CT): Serato Support auto-acknowledged our two Dec 4 messages: "We''ve received your inquiry" and sales enquiry ticket #1244727 (reply to our "It Is Official!" card). No substantive reply yet; Serato says volumes are high. Also Sun Dec 6, 3:01 am UTC: automated satisfaction survey on ticket #1244233 (no action). Nothing owed by us; next step unchanged (Stephen activates Serato DJ Pro by Fri Dec 18). [src:serato-acks-20261205]',
 'stephen@selassiefest.com', 'Claude (BOB sweep)'
from fs_partners p where p.name = 'Serato'
and not exists (select 1 from fs_partner_activity a where a.partner_id = p.id and a.summary like '%[src:serato-acks-20261205]%');

insert into fs_partner_activity (partner_id, kind, summary, by_email, by_name)
select p.id, 'email',
 'Fri Dec 4, 2026 6:22 pm CT (Sat Dec 5 00:22 UTC): Algoriddim Customer Care auto-acknowledged our "It Is Official!" card as ticket #265399. No substantive reply yet. Nothing owed by us; keep the 13 djay Pro vouchers private and redeem near Jan 12, 2027. [src:algoriddim-ack-20261205]',
 'stephen@selassiefest.com', 'Claude (BOB sweep)'
from fs_partners p where p.name like 'Algoriddim%'
and not exists (select 1 from fs_partner_activity a where a.partner_id = p.id and a.summary like '%[src:algoriddim-ack-20261205]%');

update fs_guest_djs
set notes = notes || E'\nDec 5, 2026 5:33 pm PT: auto-reply from contact@raechardonnay.com ("Inquiry received"): says she is away from email until 8/20 (looks like a stale template). No real answer yet; watch her personal page and try her Connect form (https://www.raechardonnay.com/connect) if silent by Dec 13. [src:rae-autoreply-20261205]'
where name = 'Rae Chardonnay' and notes not like '%[src:rae-autoreply-20261205]%';

select p.name, count(*) from fs_partner_activity a join fs_partners p on p.id=a.partner_id where a.summary like '%-20261205]%' and (a.summary like '%serato-acks%' or a.summary like '%algoriddim-ack%') group by p.name;
select name, right(notes,120) from fs_guest_djs where name='Rae Chardonnay';
commit;
