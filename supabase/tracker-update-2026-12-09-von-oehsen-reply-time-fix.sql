-- Dec 9, 2026: correct the Von Oehsen reply entry using Outlook Sent Items (verified: sent Wed 12/9/2026 5:21 AM CST, to Stender.VonOehsen@cityofchicago.org, threaded to his Dec 8 4:27 pm message).
begin;
update fs_partner_activity set
  created_at='2026-12-09 05:21:00-06',
  summary=replace(summary,'Wed Dec 9, 2026 (morning CST): Stephen sent','Wed Dec 9, 2026 5:21 am CST: Stephen sent')
  || ' Verified in Outlook Sent Items.'
where summary like '%[src:sent-2026-12-09-vonoehsen-time-reply]%' and summary not like '%Verified in Outlook Sent Items.%';
update fs_partners set last_contact_at='2026-12-09 05:21:00-06'
where id='d9a63e42-7fb5-4c80-a134-5ebf2a9c3d73' and last_contact_at > '2026-12-09 05:21:00-06';
commit;
select a.created_at, left(a.summary,80) s, p.last_contact_at from fs_partner_activity a join fs_partners p on p.id=a.partner_id where a.summary like '%[src:sent-2026-12-09-vonoehsen-time-reply]%';
