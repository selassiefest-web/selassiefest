-- Dec 4, 2026: Stephen said "send"; note to LIO ticket #148379 sent via rti-outreach (id 01a23fb0-adae-7d2e-9d4a-ac411a091b5b). Re-runnable.
begin;
insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name)
select 'c3f702e4-7d9c-4051-9e83-2f4bad6c9a33','email',
 $q$Fri Dec 4, 2026: Stephen SENT from stephen@selassiefest.com (rti-outreach id 01a23fb0-adae-7d2e-9d4a-ac411a091b5b) to LIO Insurance (service@lioinsurance.com), cc Charlie Kosyla, Trey Elder and stephen@: disregard the extension request (paid RURB2F, $698.63, policy LIO1100198319-00, account 142617); asked LIO to confirm in writing that the policy is active and the Dec 16 cancellation is withdrawn, and whether the Park District certificate must be reissued because the policyholder prints "Ras tafari". Threaded to the ticket #148379 Request-received Message-ID <60RJZD43LLD_6b1206e3b23d7_6358e32077b5d0_sprut@zendesk.com>. LIO owes the written confirmation. [src:lio-note-sent-20261204]$q$,
 'committed','stephen@selassiefest.com','Stephen Henry'
where not exists (select 1 from fs_partner_activity where partner_id='c3f702e4-7d9c-4051-9e83-2f4bad6c9a33' and strpos(summary,'[src:lio-note-sent-20261204]')>0);
update fs_partners set
  next_step = 'Note SENT Dec 4 on ticket #148379. WAIT for LIO to confirm in writing the policy is active, the Dec 16 cancellation is withdrawn, and whether the Park District certificate must be reissued ("Ras tafari"). Check Mon Dec 7; if silent by Wed Dec 9, one reply on the ticket. Owner: Stephen.',
  next_step_due = '2026-12-07',
  last_contact_at = greatest(last_contact_at, now()),
  updated_at = now()
where id = 'c3f702e4-7d9c-4051-9e83-2f4bad6c9a33' and next_step like 'Fri Dec 4: Stephen sends the ticket #148379 note%';
commit;
select next_step_due, left(next_step,40) ns, (select count(*) from fs_partner_activity where strpos(summary,'[src:lio-note-sent-20261204]')>0) logged from fs_partners where id='c3f702e4-7d9c-4051-9e83-2f4bad6c9a33';
