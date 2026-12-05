-- Dec 4 GO sends to Roland and Seabury, and Rainbow Cone out-of-office. Re-runnable (keyed on src tags).
begin;
insert into fs_partner_activity (partner_id,kind,summary,by_name,by_email,created_at)
select 'f34194d7-0ce8-4a67-81e8-722eda18b9cf','email',
'Fri Dec 4, 2026 7:22 PM CT: Stephen SENT from stephen@selassiefest.com (cc stephen@) to Jared Selter (Jared.Selter@roland.com), reply on the Roland thread. Jared is back from his Nov 17-27 out-of-office. Content: CPD approved us in writing Dec 3; DJ Lab opens Tue Jan 12, 2027, 4 to 6 pm; asks for his vision (beat-making stations from any portion of our 12 student stations, a guest session or materials from the education team, a video call to review the deck); deck link carried under the word deck. [src:msgid-CO6P220MB03386C5F1F59A66021748822D7492] Message-ID <CO6P220MB03386C5F1F59A66021748822D7492@CO6P220MB0338.NAMP220.PROD.OUTLOOK.COM>',
'Stephen Henry','stephen@selassiefest.com','2026-12-05 01:22:03+00'
where not exists (select 1 from fs_partner_activity where summary like '%[src:msgid-CO6P220MB03386C5F1F59A66021748822D7492]%');
update fs_partners set last_contact_at='2026-12-05 01:22:03+00',
 next_step='WAIT for Jared Selter''s reply to the Dec 4 GO update. If silent, one short nudge Mon Dec 14, 2026; draft only, send only after Stephen says send.',
 next_step_due='2026-12-14' where id='f34194d7-0ce8-4a67-81e8-722eda18b9cf';

insert into fs_partner_activity (partner_id,kind,summary,by_name,by_email,created_at)
select '81f33fb4-1a9b-4d71-b1d0-114c388c7286','email',
'Fri Dec 4, 2026 6:54 PM CT: Stephen SENT from stephen@selassiefest.com to Yaza (yaza@seaburyfoundation.org), cc grants@seaburyfoundation.org and stephen@, reply on "New applicant question: Spring 2027 Community Grant LOI". CPD approved us in writing Dec 3; offers a video call, the Park District approval, and forwarding the IRS 8822-B confirmation when it arrives. No dollar figure. [src:msgid-CO6P220MB033814EC31AB4AD6A22B4A0BD7492] Message-ID <CO6P220MB033814EC31AB4AD6A22B4A0BD7492@CO6P220MB0338.NAMP220.PROD.OUTLOOK.COM>',
'Stephen Henry','stephen@selassiefest.com','2026-12-05 00:54:44+00'
where not exists (select 1 from fs_partner_activity where summary like '%[src:msgid-CO6P220MB033814EC31AB4AD6A22B4A0BD7492]%');
update fs_partners set last_contact_at='2026-12-05 00:54:44+00' where id='81f33fb4-1a9b-4d71-b1d0-114c388c7286';

insert into fs_partner_activity (partner_id,kind,summary,by_name,by_email,created_at)
select 'a3c81e52-7d94-4b6f-a051-2e9f6c4d8b01','email',
'Fri Dec 4, 2026 7:16 PM CT: automatic out-of-office from Staci Ybarra (Staci@RainbowCone.com) replying to our Dec 4 GO update: out of the office, returning Mon Dec 7, 2026 at 9 am. Alternate contacts: office 877-692-8662 and ORCcatering@buona.com. No substantive reply yet. [src:msgid-bc3b5b97d56944e0ba46028aa5ffcfaa] Message-ID <bc3b5b97d56944e0ba46028aa5ffcfaa@SA1PR01MB994412.prod.exchangelabs.com>',
'Staci Ybarra','Staci@RainbowCone.com','2026-12-05 01:16:38+00'
where not exists (select 1 from fs_partner_activity where summary like '%[src:msgid-bc3b5b97d56944e0ba46028aa5ffcfaa]%');
update fs_partners set
 next_step='WAIT for Staci''s reply to the Dec 4 GO update (she returns Mon Dec 7). If silent, one nudge Mon Dec 14, 2026; draft only, send only after Stephen says send.',
 next_step_due='2026-12-14',
 notes = coalesce(notes,'') || case when coalesce(notes,'') like '%ORCcatering@buona.com%' then '' else E'\nAlternate contacts (Staci out of office to Dec 7): office 877-692-8662; ORCcatering@buona.com.' end
where id='a3c81e52-7d94-4b6f-a051-2e9f6c4d8b01';
commit;
select name,last_contact_at,next_step_due from fs_partners where id in ('f34194d7-0ce8-4a67-81e8-722eda18b9cf','81f33fb4-1a9b-4d71-b1d0-114c388c7286','a3c81e52-7d94-4b6f-a051-2e9f6c4d8b01');
select count(*) as new_activity from fs_partner_activity where summary like '%[src:msgid-CO6P220MB03386C5F1F59A66021748822D7492]%' or summary like '%[src:msgid-CO6P220MB033814EC31AB4AD6A22B4A0BD7492]%' or summary like '%[src:msgid-bc3b5b97d56944e0ba46028aa5ffcfaa]%';
