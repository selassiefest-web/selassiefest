-- Dec 4, 2026: Stephen said "send"; reply to Christina Loney (Jahmiel booking) sent via rti-outreach id 01a23fc5-514e-7669-9b28-d8a8565708e1. Re-runnable.
begin;
insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name)
select p.id,'email',
 $q$Fri Dec 4, 2026: Stephen SENT from stephen@selassiefest.com (rti-outreach id 01a23fc5-514e-7669-9b28-d8a8565708e1) to Christina Loney (lishalopr@gmail.com), cc stephen@: thanked her, stated SelassieFest 2027 is Saturday July 24, 2027 in Chicago, asked for (1) all-in festival fee range incl. travel, lodging, agent fee, and band vs track set, (2) technical and hospitality rider. Free community festival, nonprofit. No commitment, no offer. Sent as a new message (her Gmail Message-ID not captured). Christina owes the fee range and rider. [src:jahmiel-reply-sent-20261204]$q$,
 'reached_out','stephen@selassiefest.com','Stephen Henry'
from fs_partners p where p.notes like '%[src:jahmiel-inquiry-20261202]%'
 and not exists (select 1 from fs_partner_activity a where a.partner_id=p.id and strpos(a.summary,'[src:jahmiel-reply-sent-20261204]')>0);
update fs_partners set
  next_step = 'Reply SENT Dec 4. WAIT for Christina Loney to send the fee range and rider. Check Fri Dec 11; if silent, one short nudge. Any offer needs Stephen and the board; nothing is promised.',
  next_step_due = '2026-12-11',
  last_contact_at = now(),
  updated_at = now()
where notes like '%[src:jahmiel-inquiry-20261202]%' and next_step like 'Stephen decides if Jahmiel fits%';
commit;
select stage, ball_with, next_step_due, (select count(*) from fs_partner_activity where strpos(summary,'[src:jahmiel-reply-sent-20261204]')>0) logged from fs_partners where notes like '%[src:jahmiel-inquiry-20261202]%';
