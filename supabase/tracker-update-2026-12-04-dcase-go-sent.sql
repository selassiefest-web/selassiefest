-- DCASE (Julie Partynski) GO update SENT Dec 4, 2026 7:10 PM CT from Outlook (verified in Sent Items). Replay-safe.
begin;
update fs_grant_deadlines set
 notes=concat_ws(chr(10),nullif(notes,''),'[2026-12-04 7:10 PM CT] Stephen SENT from Outlook (verified in Sent Items) to Julie.Partynski@cityofchicago.org, cc stephen@, subject "Re: Which 2027 DCASE grant fits a free youth DJ program in South Shore? (Ras Tafari Inc.)". Content: thanks for Nov 2 note and training offer; newsletter signed up; place at Dec 9 Consult DCASE; Park District approved Dec 3. Asked guidance: which 2027 program fits, the training dates and attendees, best questions for the Dec 9 Cultural Grants table, whether Performing Arts and Music programming or partnerships could feature Rainbow Wednesdays. 12-month incorporation question NOT re-asked in writing. [src:dcase-go-sent-20261204]'),
 updated_at=now()
where id='bb5d4340-0ec1-4da1-9b19-3ad9734ec5ed' and strpos(coalesce(notes,''),'[src:dcase-go-sent-20261204]')=0;
commit;
