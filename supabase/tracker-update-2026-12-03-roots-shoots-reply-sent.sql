-- 2026-12-03 7:06 pm CT: ticket-count reply sent to Alex Biswas. Replay-safe via [src:rs-reply-20261203].
begin;
update fs_grant_deadlines set
  next_step = 'WAIT for Alex Biswas to send the registration link for the Dec 12 Youth Showcase (Griffin MSI; guests 12-1 pm; complimentary admission). Reply SENT Dec 3, 2026 7:06 pm CT: 2 tickets (Stephen Henry, Albert Harris). If no link by Thu Dec 10, one short nudge. Then redeem the $250 Tremendous card if not done; $250 report due Dec 30.',
  next_step_due = '2026-12-10',
  notes = concat_ws(chr(10), nullif(notes,''), '2026-12-03 7:06 pm CT: Stephen SENT reply to Alex Biswas (ABiswas@janegoodall.org): 2 tickets for Dec 12 Youth Showcase, Stephen Henry and Albert Harris. Showcase is on Outlook calendar and reminder calendar (key roots-shoots-showcase-2026-12-12). [src:rs-reply-20261203]'),
  updated_at = now()
where id = '38c4ff8b-f15a-4c28-9182-8093fb370263' and strpos(coalesce(notes,''),'[src:rs-reply-20261203]')=0;
commit;
select next_step_due::text from fs_grant_deadlines where id='38c4ff8b-f15a-4c28-9182-8093fb370263';
