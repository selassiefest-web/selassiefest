-- 2026-12-05: LIO written rescission + out-of-office notices from BOB. Safe to re-run (keyed on src tags).
begin;
insert into fs_partner_activity (partner_id, kind, summary, by_email, by_name, created_at)
select 'c3f702e4-7d9c-4051-9e83-2f4bad6c9a33','email',
 'Fri Dec 4, 2026 10:30 pm CT (Sat Dec 5 04:30 UTC): LIO Insurance (noreply@lioinsurance.com) sent TWO automated notices to stephen@selassiefest.com, "Notice of Intent to Cancel has been Rescinded" ("Notice of Intent to Cancel for this policy has been rescinded"). This is the written confirmation we were waiting for: the Dec 16 cancellation of policy LIO1100198319-00 is RESCINDED after the $698.63 payment (ref RURB2F). Message-IDs 31538301.20261205043016.6b139358842727.38832668@mail136-11.atl41.mandrillapp.com and 31538301.20261205043044.6b1393748c5ff4.64532778@mail136-11.atl41.mandrillapp.com. Still open: named insured prints "Ras tafari" (Chante offered to change it to "Ras Tafari Inc."; we have not answered) and whether the Park District certificate needs reissuing. [src:lio-rescinded-20261205]',
 'stephen@selassiefest.com','Claude (BOB)', '2026-12-05 04:30:44+00'
where not exists (select 1 from fs_partner_activity where summary like '%src:lio-rescinded-20261205%');
update fs_partners set last_contact_at='2026-12-05 04:30:44+00', ball_with='us', next_step_due='2026-12-07',
 next_step='LIO RESCINDED the cancellation in writing (two automated notices Dec 5, 4:30 UTC); policy LIO1100198319-00 stays active. Remaining: (1) answer Chante Forde (ticket #148379) YES, change the named insured to "Ras Tafari Inc."; (2) after that, ask Trey Elder (S. Wolf) to reissue the certificate of insurance and re-send it to the Chicago Park District if the named insured changes. Stephen sends only after saying send. Owner: Stephen.'
 where id='c3f702e4-7d9c-4051-9e83-2f4bad6c9a33';
update fs_partners set notes = coalesce(notes,'') || E'\n2026-12-05 [src:ooo-20261205] Staci Ybarra auto-reply: out of office, back Mon Dec 7, 9 am (ORCcatering@buona.com meanwhile). Do not expect a reply before Dec 7.'
 where id='a3c81e52-7d94-4b6f-a051-2e9f6c4d8b01' and coalesce(notes,'') not like '%src:ooo-20261205%';
update fs_grant_deadlines set notes = coalesce(notes,'') || E'\n2026-12-05 [src:ooo-20261205] Julie Partynski (DCASE) auto-reply: out of office, back Mon Dec 7. Our Dec 4 question awaits her; Dec 9 Consult DCASE session still stands.'
 where id='bb5d4340-0ec1-4da1-9b19-3ad9734ec5ed' and coalesce(notes,'') not like '%src:ooo-20261205%';
commit;
select (select count(*) from fs_partner_activity where summary like '%src:lio-rescinded-20261205%') as act,
       (select next_step_due from fs_partners where id='c3f702e4-7d9c-4051-9e83-2f4bad6c9a33') as due;
