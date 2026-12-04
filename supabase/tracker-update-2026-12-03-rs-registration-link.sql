-- 2026-12-03 7:09 pm CT: Alex Biswas sent the registration link, 3 minutes after our 2-ticket reply. Replay-safe via [src:rs-link-20261203].
begin;
update fs_grant_deadlines set
  next_step = 'REGISTER: Alex Biswas sent the Youth Showcase registration link Dec 3, 7:09 pm CT (https://tickets.msichicago.org/events/01a22e41-4ca2-eec7-d1bb-d1c05e629883). Stephen registers 2 complimentary tickets (Stephen Henry, Albert Harris) by Fri Dec 4 and saves the confirmation. Showcase Sat Dec 12, Griffin MSI; guests 12-1 pm. Then redeem the $250 Tremendous card if not done; $250 report due Dec 30.',
  next_step_due = '2026-12-04',
  notes = concat_ws(chr(10), nullif(notes,''), '2026-12-03 7:09 pm CT: Alex Biswas to stephen@selassiefest.com: "Fantastic! We can''t wait to meet you." with the registration link for the Dec 12 showcase (tickets.msichicago.org event 01a22e41-4ca2-eec7-d1bb-d1c05e629883). Ticket count 2 had been sent 7:06 pm. [src:rs-link-20261203]'),
  updated_at = now()
where id='38c4ff8b-f15a-4c28-9182-8093fb370263' and strpos(coalesce(notes,''),'[src:rs-link-20261203]')=0;
commit;
select next_step_due::text from fs_grant_deadlines where id='38c4ff8b-f15a-4c28-9182-8093fb370263';
