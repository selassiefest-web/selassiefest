-- 2026-12-03 6:18 pm CT: reply to LIO notice sent by Stephen via Outlook. Replay-safe via [src:lio-reply-20261203].
begin;
update fs_partners set
  ball_with = 'them',
  next_step = 'WAIT for LIO / S. Wolf to answer our Dec 3 request to extend cancellation (Dec 16, 2026) to Jan 15, 2027. Balance $675.00 ($650 + $25 late fee), account 142617, policy LIO1100198319-00. Check Mon Dec 7; if no written extension by Fri Dec 11, call LIO 1-877-546-7155 / Trey Elder 773-754-0849. If refused, PAY by Dec 16 (ACH, no fee; card +3.5%) or the CPD certificate lapses. After CPD ARCS approval pay within 5 business days.',
  next_step_due = '2026-12-07',
  last_contact_at = '2026-12-04 00:18:00+00',
  notes = concat_ws(chr(10), nullif(notes,''), '2026-12-03 6:18 pm CT: Stephen SENT from stephen@selassiefest.com to service@lioinsurance.com, cc charlie@swolfways.com and trey@swolfways.com: intends to keep policy and pay $675.00, holding until Park District ARCS decision; asked extension of cancellation from Dec 16, 2026 to Jan 15, 2027 with written confirmation. Notice figures: payment due $650.00 + late fee $25.00 = $675.00; cancel if not received by 12/16/2026; account 142617. No LIO Payment Center account exists yet. [src:lio-reply-20261203]'),
  updated_at = now()
where id='c3f702e4-7d9c-4051-9e83-2f4bad6c9a33' and strpos(coalesce(notes,''),'[src:lio-reply-20261203]')=0;

insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select 'c3f702e4-7d9c-4051-9e83-2f4bad6c9a33','email',
 'Thu Dec 3, 2026 6:18 pm CT: Stephen SENT a Reply All from stephen@selassiefest.com to LIO Insurance (service@lioinsurance.com), cc Charlie Kosyla and Trey Elder (S. Wolf): will keep the policy and pay the $675.00 balance; holding payment until the Chicago Park District ARCS decision; asked LIO to extend the Dec 16, 2026 cancellation date to Jan 15, 2027 and confirm coverage in writing. Awaiting reply. [src:lio-reply-20261203]',
 'on_hold','stephen@selassiefest.com','Claude','2026-12-04 00:18:00+00'
where not exists (select 1 from fs_partner_activity where partner_id='c3f702e4-7d9c-4051-9e83-2f4bad6c9a33' and strpos(summary,'[src:lio-reply-20261203]')>0);
commit;
select ball_with, next_step_due::text from fs_partners where id='c3f702e4-7d9c-4051-9e83-2f4bad6c9a33';
