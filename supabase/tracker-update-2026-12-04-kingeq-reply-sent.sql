-- Dec 4, 2026: reply to King Earthquake inquiry sent via rti-outreach (id 01a23fd9-f77b-7c06-9980-6696b384ffc7). Re-runnable.
begin;
update fs_partners set stage='reached_out', ball_with='them', last_contact_at=now(),
  next_step='Waiting for Jennifer Latchman-Atkins to send the fee range, rider and EPK (asked Dec 4). Check Fri Dec 11; if nothing, one short nudge. No commitment either way.',
  next_step_due='2026-12-11',
  notes=concat_ws(chr(10), nullif(notes,''), '[2026-12-04] Stephen approved and we SENT the reply from stephen@selassiefest.com (cc stephen@) via rti-outreach, resend id 01a23fd9-f77b-7c06-9980-6696b384ffc7: thanks; SelassieFest 2027 is Saturday July 24, 2027; free community festival; asked fee range (travel, lodging, agent fee), rider, EPK/footage; nothing confirmed. [src:kingeq-reply-sent-20261204]'),
  updated_at=now()
where notes like '%[src:kingearthquake-inquiry-20261130]%' and strpos(notes,'[src:kingeq-reply-sent-20261204]')=0;
insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select p.id,'email','Fri Dec 4, 2026: Stephen SENT reply from stephen@selassiefest.com (cc stephen@) to Jennifer Latchman-Atkins (jennyla@goodgoblinproductions.com): date Saturday July 24, 2027, asked fee range, rider, EPK; nothing confirmed. Resend id 01a23fd9-f77b-7c06-9980-6696b384ffc7. [src:kingeq-reply-sent-20261204]','reached_out','stephen@selassiefest.com','Stephen Henry',now()
from fs_partners p where p.notes like '%[src:kingearthquake-inquiry-20261130]%' and not exists (select 1 from fs_partner_activity a where a.partner_id=p.id and strpos(a.summary,'[src:kingeq-reply-sent-20261204]')>0);
commit;
select (select count(*) from fs_partner_activity where strpos(summary,'[src:kingeq-reply-sent-20261204]')>0) act, (select ball_with from fs_partners where notes like '%[src:kingeq-reply-sent-20261204]%') ball;
