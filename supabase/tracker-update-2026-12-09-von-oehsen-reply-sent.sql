-- Dec 9, 2026: Stephen sent the reply to Stender Von Oehsen (Outlook, threaded to his Dec 8 4:27 pm message). Stephen confirmed "sent" in chat.
begin;
update fs_partners set ball_with='them', last_contact_at=greatest(coalesce(last_contact_at,'epoch'),now()),
  next_step=$q$Waiting on Stender Von Oehsen to confirm Thu Dec 10, 2026 at 2:30 pm CT (30 min by video) or name another time after 2 pm. When he confirms, send the video link and update the calendar event stender-call-2026-12-10 (placeholder 2:30 pm). Phone on file 954.614.1935. If silent by Thu Dec 10 noon, one short follow-up (Stephen says send).$q$,
  next_step_due='2026-12-10'
where id='d9a63e42-7fb5-4c80-a134-5ebf2a9c3d73'
and not exists(select 1 from fs_partner_activity where summary like '%[src:sent-2026-12-09-vonoehsen-time-reply]%');
insert into fs_partner_activity(partner_id,kind,summary,stage_after,by_email,by_name,created_at)
select 'd9a63e42-7fb5-4c80-a134-5ebf2a9c3d73','email',$q$Wed Dec 9, 2026 (morning CST): Stephen sent Stender Von Oehsen (Stender.VonOehsen@cityofchicago.org) a reply threaded to his Dec 8 4:27 pm message ("Re: Deputy Mayor Humphries suggested we connect: a free DJ class for South Side youth"). Thanked him, no apology needed, Thursday Dec 10 works; proposed 2:30 pm Central for 30 minutes by video, or another time after 2 pm; will send the video link on confirmation. Sent by Stephen from Outlook (confirmed by Stephen in chat). Ball with them. [src:sent-2026-12-09-vonoehsen-time-reply]$q$,
 'in_conversation','stephen@selassiefest.com','Stephen (Outlook, confirmed in chat)',now()
where exists(select 1 from fs_partners where id='d9a63e42-7fb5-4c80-a134-5ebf2a9c3d73')
and not exists(select 1 from fs_partner_activity where summary like '%[src:sent-2026-12-09-vonoehsen-time-reply]%');
commit;
select ball_with,next_step_due,last_contact_at from fs_partners where id='d9a63e42-7fb5-4c80-a134-5ebf2a9c3d73';
