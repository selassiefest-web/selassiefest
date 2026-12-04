-- 2026-12-04: Stephen SENT the "what we have secured so far" reply to Ivry Ector (threaded on her Nov 20 message). Replay-safe via [src:ivry-secured-sent-20261204].
begin;
update fs_partners set
  ball_with = 'them',
  next_step = 'WAIT for Ivry Ector to reply with weekday days and times (the sent email did not ask for them; if she is silent, one short follow-up on the same thread). WAIT for Marie Huels to send the Partnership #8134 agreement; Stephen reads it against the Dec 3 approval before signing. Internal check Thu Dec 10.',
  next_step_due = '2026-12-10',
  last_contact_at = '2026-12-04 07:15:00+00',
  notes = concat_ws(chr(10), nullif(notes,''), '2026-12-04 [src:ivry-secured-sent-20261204] Stephen SENT the secured-so-far reply to Ivry (cc stephen@): Rainbow & Records link, 10 secured items, 3 offered items (unnamed DJ equipment partner, Andy''s 50 mini cups, Temeszja Drummond buses/marketing/stage), closing "Nothing goes up in the park without your say-so." Stephen removed the days/times ask and the still-to-arrange line before sending.'),
  updated_at = now()
where id = '381db08e-a28a-4466-b74b-261cd248a4a1'
  and strpos(coalesce(notes,''), '[src:ivry-secured-sent-20261204]') = 0;

insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select '381db08e-a28a-4466-b74b-261cd248a4a1','email',
 'Fri Dec 4, 2026 about 1:15 am CT: Stephen SENT a reply from stephen@selassiefest.com to Ivry Ector (ivry.ector@chicagoparkdistrict.com, cc stephen@), threaded on her Nov 20 message. Subject "Re: Rainbow Wednesday: Rainbow & Records, and what we have secured so far". Content: Partnership #8134 approved Dec 3, Marie Huels drafting the agreement; Rainbow & Records link; secured: Albert Harris CPD volunteer clearance Nov 27, Roots & Shoots $250 Basecamp Project Grant (Visa gift card received Nov 24) and Dec 12 Griffin showcase registration, Shure mics and headphones, Algoriddim djay Pro licenses, Serato DJ Pro, letters of support (Mile Square, Avalon Regal), Nubian Marketplace flyers, Portillo''s Jan 19 night, Benevity registration (not a gift); offered: unnamed DJ equipment partner, Andy''s 50 mini cups, Temeszja Drummond (buses, marketing, stage). No days/times ask. Awaiting reply. [src:ivry-secured-sent-20261204]',
 null,'stephen@selassiefest.com','Claude','2026-12-04 07:15:00+00'
where not exists (select 1 from fs_partner_activity where partner_id='381db08e-a28a-4466-b74b-261cd248a4a1' and strpos(summary,'[src:ivry-secured-sent-20261204]')>0);
commit;
select ball_with, next_step_due::text, (notes like '%ivry-secured-sent-20261204%') marked,
 (select count(*) from fs_partner_activity where summary like '%[src:ivry-secured-sent-20261204]%') acts
from fs_partners where id='381db08e-a28a-4466-b74b-261cd248a4a1';
