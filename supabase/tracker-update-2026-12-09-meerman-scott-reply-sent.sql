-- Dec 9, 2026: reply sent to David Meerman Scott with the restored photo attached (Resend id 01a25a65-3db6-7b13-8a89-9edfba2d531c).
begin;
update fs_partners set
  ball_with='them',
  last_contact_at=now(),
  next_step='Photo credit with link to davidmeermanscott.com is on main-stage and marley pages (commit pending). Restored photo sent Dec 9. Patch address still to ask once printing on hemp canvas is settled. Any social post using the photo needs his clearance first.',
  next_step_due=current_date + 30
where name ilike 'David Meerman Scott%';

insert into fs_partner_activity(partner_id,kind,summary,stage_after,by_email,by_name,created_at)
select p.id,'email',$q$Dec 9, 2026: Stephen replied to David (david@freshspot.com, cc stephen@) in-thread to his Dec 7 message (Message-ID CAPhe1OSaWbBDqBF3fHZ9zc27U68aq_EOKSBuhsXPEurEco2kcQ@mail.gmail.com). Thanked him, confirmed credit plus link to his website and no social sharing of his emails, attached the restored photo (Stanley-Theatre-1980-restored.jpg, 9000 px, from the billboard layout TIF), said patch printing/mounting on hemp canvas is still being worked out, invited him to the July 24, 2027 show. Sent via rti-outreach, Resend id 01a25a65-3db6-7b13-8a89-9edfba2d531c. [src:sent-2026-12-09-meerman-scott-reply]$q$,'confirmed','stephen@selassiefest.com','Stephen (via rti-outreach)','2026-12-09 12:00:00-06'
from fs_partners p where p.name ilike 'David Meerman Scott%'
and not exists(select 1 from fs_partner_activity where summary like '%[src:sent-2026-12-09-meerman-scott-reply]%');
commit;
select p.name,p.ball_with,p.next_step_due,(select count(*) from fs_partner_activity a where a.partner_id=p.id) acts from fs_partners p where p.name ilike 'David Meerman Scott%';
