-- Dec 4, 2026: Gmail (selassiefest@gmail.com) "Signed by all directors: Night Out in the Parks 2027 application for Rainbow Wednesdays (Nov. 1, 2026)", Wed Nov 18 2026 10:43 pm CT (Nov 19 04:43 UTC): all 5 directors signed, last signature Stephen Henry. Re-runnable.
begin;
update fs_grant_deadlines set
  notes = concat_ws(chr(10), nullif(notes,''), '[2026-12-04] Board consent CONFIRMED FULLY SIGNED: signing-system email to Albert Harris, Nov 18 2026 10:43 pm CT: all 5 directors signed "Night Out in the Parks 2027 application for Rainbow Wednesdays (Nov. 1, 2026)", last signature Stephen Henry. The Dec 2/Dec 8 check on rti-board-2026-11-01 is closed. Still to confirm: Submittable 55665702 shows Review Stage. [src:noitp-consent-signed-20261118]'),
  next_step = 'Waiting for the Night Out panel (separate from Partnership #8134). Board consent is fully signed (all 5 directors, Nov 18). By Tue Dec 8 (call closes 11:59 pm, no late submissions): confirm Submittable 55665702 shows Review Stage. CPD notifies by early March 2027; schedule due mid-March 2027; spring 2027 orientation mandatory (date TBD).',
  updated_at = now()
where id::text like '38b44632%' and strpos(coalesce(notes,''),'[src:noitp-consent-signed-20261118]') = 0;
update rti_calendar_events set notes = notes || ' Board consent already confirmed fully signed (all 5 directors, Nov 18): only the Submittable Review Stage check remains.' where key = 'noitp-window-closes-2026-12-08' and notes not like '%already confirmed fully signed%';
commit;
select (select count(*) from fs_grant_deadlines where strpos(notes,'[src:noitp-consent-signed-20261118]')>0) row_ok, (select count(*) from rti_calendar_events where key='noitp-window-closes-2026-12-08' and notes like '%already confirmed fully signed%') cal_ok;
