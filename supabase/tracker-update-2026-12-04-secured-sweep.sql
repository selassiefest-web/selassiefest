-- 2026-12-04 secured-so-far sweep (partner-records-steward): fix stale next steps on the Ivry row and the Rainbow Legacy gate row.
-- Portillo's and Serato are handled in tracker-update-2026-12-04-secured-list-cleanup.sql (grants steward), not here.
-- NOT YET APPLIED; awaiting reviewer pass. Replay-safe via [src:secured-sweep-20261204] and expected-current-value guards.
begin;

update fs_partners set
  next_step = 'Fri Dec 4: send Ivry Ector the "what we have secured so far" update (draft 01) and ask for the weekly days and times that work for the park. The lawn-plan page was already sent Nov 18; Rainbow & Records is now the Roots & Shoots art plan. Marie Huels thank-you was SENT Dec 4, 12:23 am CT from selassiefest@gmail.com. Then WAIT for Marie''s agreement for signature (to selassiefest@gmail.com; no date stated); Stephen reads it against the Dec 3 approval before signing. Internal check Thu Dec 10: if no agreement, one short reply on Marie''s Dec 3 thread. Owner: Stephen.',
  next_step_due = '2026-12-04',
  notes = concat_ws(chr(10), nullif(notes,''), '2026-12-04 [src:secured-sweep-20261204] Sweep: Roots & Shoots membership still pending; no confirmation logged since Alex Biswas''s Nov 2 email (JGI back-end issue, told us not to worry about membership for now). As of the Dec 3 order only Albert Harris is ticketed for the Dec 12 showcase (order #4TP-H9L-ZT4J); Stephen''s ticket is still to confirm. Albert Harris is the only person CPD has cleared so far (Gina Regalado, Nov 27; no other clearance logged). Stephen said in chat Dec 4 that Rainbow & Records is what we are doing; the lawn-plan nine-ideas page is superseded.'),
  updated_at = now()
where id = '381db08e-a28a-4466-b74b-261cd248a4a1'
  and strpos(coalesce(notes,''), '[src:secured-sweep-20261204]') = 0
  and next_step like 'Fri Dec 4: send Ivry Ector the reply asking%';

update fs_partners set
  next_step = 'The Dec 3 approval (Partnership #8134) covers Rainbow Beach Park programming Jan 1 to Dec 31, 2027 only. The Aug 29, 2027 Rainbow Legacy event and the memorial access still need their own CPD permission. Draft the permission request after Ivry replies on days and times; ask about sound and Sunday-hours limits. No longer the gate for other rows (CPD GO Dec 3).',
  notes = concat_ws(chr(10), nullif(notes,''), '2026-12-04 [src:secured-sweep-20261204] Next step reworded: #8134 approval does not name the Aug 29, 2027 event or memorial access.'),
  updated_at = now()
where id = 'fc21556e-c021-4b8f-821e-53302166ff9f'
  and strpos(coalesce(notes,''), '[src:secured-sweep-20261204]') = 0
  and next_step like 'Draft and send the permission request%';

commit;

select id::text, left(next_step,80) ns, next_step_due::text, (notes like '%secured-sweep-20261204%') marked
from fs_partners where id in ('381db08e-a28a-4466-b74b-261cd248a4a1','fc21556e-c021-4b8f-821e-53302166ff9f');
