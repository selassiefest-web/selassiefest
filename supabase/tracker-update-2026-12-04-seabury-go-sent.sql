-- Seabury GO update SENT Dec 4, 2026 from Outlook by Stephen (time and Message-ID not captured). Replay-safe.
begin;
update fs_grant_deadlines set
 notes=concat_ws(chr(10),nullif(notes,''),'[2026-12-04] Stephen SENT from Outlook (stephen@selassiefest.com) to yaza@seaburyfoundation.org, cc grants@seaburyfoundation.org and stephen@ (time and Message-ID not captured; subject "Re: New applicant question: Spring 2027 Community Grant LOI (Ras Tafari Inc.)"). Content: thanks for her Nov 9 note; Park District approved in writing Dec 3; offered a short video call, the approval, the IRS address-change confirmation when it arrives, what the full proposal should include if invited. Not a resubmission (one LOI per year). No amount asked. [src:seabury-go-sent-20261204]'),
 next_step='WAIT for the Seabury invitation decision on or before Dec 11, 2026 (LOI in review per Yaza Sarieh, Nov 9). GO update sent Dec 4. Forward the IRS 8822-B confirmation to Yaza (cc grants@) the day it arrives (early to mid Dec). Full proposal due Feb 5, 2027 if invited; decisions May 14, 2027. One LOI per year: do not resubmit.',
 updated_at=now()
where id='f9b02a2f-aca4-4047-bb4f-8b2d627f691d' and strpos(coalesce(notes,''),'[src:seabury-go-sent-20261204]')=0;
commit;
