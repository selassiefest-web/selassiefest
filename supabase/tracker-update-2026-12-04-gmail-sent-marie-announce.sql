-- Dec 4, 2026: two sends from selassiefest@gmail.com, read from its Sent folder. Re-runnable.
-- (1) Reply to the CPD approval (Partnerships App + Ivry Ector), Dec 4 12:23 am CT = 06:23 UTC.
-- (2) Internal "Game Changer!" announcement to three recipients (Kirk, Prestige Sound, Paul), Dec 3 8:35 pm CT = Dec 4 02:35 UTC.
begin;
insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select '381db08e-a28a-4466-b74b-261cd248a4a1','email',
 $q$Fri Dec 4, 2026 12:23 am CT: Stephen SENT from selassiefest@gmail.com a reply on the approval thread (subject "Re: FW: Partnership - Customer Review - Ras Tafari Inc. - 2026-11-24T16:26:49Z") to Partnerships.App@chicagoparkdistrict.com, cc Ivry Ector: thanked Marie Huels for approving Partnership #8134, asked that the agreement be sent to that address (Stephen Henry will read it against the approval and return it right away). No hours, schedule or other commitment. Marie owes the agreement for signature (no date given). [src:gmail-sent-marie-thanks-20261204]$q$,
 'committed','selassiefest@gmail.com','Stephen Henry','2026-12-04 06:23:00+00'
where not exists (select 1 from fs_partner_activity where partner_id='381db08e-a28a-4466-b74b-261cd248a4a1' and strpos(summary,'[src:gmail-sent-marie-thanks-20261204]')>0);
insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select '381db08e-a28a-4466-b74b-261cd248a4a1','email',
 $q$Thu Dec 3, 2026 8:35 pm CT: Stephen SENT from selassiefest@gmail.com an INTERNAL announcement "Game Changer!" ("A New Chapter for Ras Tafari Inc.: Official Partner of the Chicago Park District") to Kirk, prestigesoundintl and Paul. It states Partnership #8134 (Rainbow Beach Park, Jan 1 to Dec 31, 2027, fees waived, $0 cash, $10,296 approved in-kind) and the commitment of 468 free programming hours a year (9 hours a week), planned as Tuesday DJ Laboratory 4 to 6 pm and Wednesday community programming (Full Spectrum, Rainbow Wednesdays). Internal; not sent to CPD. [src:gmail-sent-game-changer-20261203]$q$,
 'committed','selassiefest@gmail.com','Stephen Henry','2026-12-04 02:35:00+00'
where not exists (select 1 from fs_partner_activity where partner_id='381db08e-a28a-4466-b74b-261cd248a4a1' and strpos(summary,'[src:gmail-sent-game-changer-20261203]')>0);
update fs_partners set last_contact_at = greatest(last_contact_at, '2026-12-04 06:23:00+00'), updated_at = now()
where id='381db08e-a28a-4466-b74b-261cd248a4a1';
commit;
select (select count(*) from fs_partner_activity where strpos(summary,'[src:gmail-sent-marie-thanks-20261204]')>0) marie, (select count(*) from fs_partner_activity where strpos(summary,'[src:gmail-sent-game-changer-20261203]')>0) announce;
