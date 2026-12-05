-- MPTF / John Floeter GO update SENT Dec 4, 2026 7:05 PM CT from Outlook (verified in Sent Items). Replay-safe.
begin;
update fs_grant_deadlines set
 notes=concat_ws(chr(10),nullif(notes,''),'[2026-12-04 7:05 PM CT] Stephen SENT from Outlook (verified in Sent Items) to jfloeter@cfm10208.org, cc stephen@, subject "Re: Music Performance Funds for free summer music at Rainbow Beach Park". Content: thanks for reserving funds for the July 21, 2027 Roots & Culture night until Jun 6; Park District approved Dec 3; asked his vision incl. around SelassieFest (Sat Jul 24, 2027) and whether SelassieFest or another Wednesday could be the second event; honorary-member idea (follows his lead); musician list + W-9 by about May 3, 2027. Linked the proposal page. Asked no dollar figure. [src:mptf-go-sent-20261204]'),
 next_step='WAIT for John Floeter (GO update sent Dec 4, 7:05 PM). Follow up once Mon Jan 11, 2027 if silent. Then: musician lineup + W-9 by about May 3, 2027 (our target); all application info to John by Jun 4-6, 2027 (his internal deadline Jun 6; reserved until then).',
 next_step_due='2027-01-11', updated_at=now()
where id='dc89e16f-2331-437b-b4dd-66a54ca834c5' and strpos(coalesce(notes,''),'[src:mptf-go-sent-20261204]')=0;
commit;
