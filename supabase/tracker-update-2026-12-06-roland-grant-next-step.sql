-- Dec 6, 2026: align the Roland grant row with the Roland partner row (partner f34194d7 already says wait for Selter's reply to the Dec 4 GO update, nudge Dec 14).
-- Found by the VERIFIED_2 mail review (steward slice 2, items 49/50; reviewer item 12/13). Guarded: re-running changes nothing.
begin;
update fs_grant_deadlines
set next_step = 'WAIT for Jared Selter''s reply to the Dec 4 GO update. If silent, one short nudge Mon Dec 14, 2026; draft only, send only after Stephen says send.',
    next_step_due = '2026-12-14',
    updated_at = now()
where id = 'e797da22-4502-4169-ae2c-1bc1ba732244'
  and next_step_due = '2026-12-04';
commit;
select id, status, next_step_due, left(next_step, 90) as next_step
from fs_grant_deadlines where id = 'e797da22-4502-4169-ae2c-1bc1ba732244';
