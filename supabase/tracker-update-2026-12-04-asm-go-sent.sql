-- After School Matters GO update SENT Dec 4, 2026 from Outlook by Stephen (time not recorded; Message-ID not captured). Replay-safe.
begin;
insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select id,'email','Fri Dec 4, 2026 (time not recorded): Stephen SENT from Outlook (stephen@selassiefest.com) to rfp@afterschoolmatters.org (Khaliyah Cannon, RFP Team), cc stephen@, subject "Re: Ras Tafari Inc. Rolling Interest Form (CBO): status check" (new message, not threaded to her Nov 19 Message-ID <CH3PR17MB71488E09FD10A7B9711DE612D2792@CH3PR17MB7148.namprd17.prod.outlook.com>). Content: thanks for Nov 19 note; Park District approved in writing Dec 3; DJ Lab opens Jan 12, 14 Rainbow Wednesdays. Asked for ASM''s vision, ideas: Spring 2027 interview if the idea fits funding; Summer 2027 round (late Jun to early Aug); a multiweek teen learning plan ending in a set; ASM teens as paid crew for Rainbow Wednesdays (to be confirmed with ASM). deck hyperlinked. Nothing owed by ASM; no money or contract asked. [src:asm-go-sent-20261204]','in_conversation','stephen@selassiefest.com','Stephen Henry', now()
from fs_partners where id='ffa174aa-db33-4f38-b21c-af00273717f2'
 and not exists (select 1 from fs_partner_activity a where a.partner_id=fs_partners.id and a.summary like '%[src:asm-go-sent-20261204]%');
update fs_partners set ball_with='them', last_contact_at=now(),
 next_step='WAIT for After School Matters Programs to contact us for a Spring 2027 interview (they review Rolling Interest Forms through end of December, per Khaliyah Cannon Nov 19). GO email sent Dec 4, 2026. If silent, status email Mon Jan 4, 2027. Summer 2027 form window is Jan-Apr: file the first day it opens. Confirm with ASM before promising any paid teen crew.',
 next_step_due='2027-01-04', updated_at=now()
where id='ffa174aa-db33-4f38-b21c-af00273717f2';
update fs_grant_deadlines set
 notes=concat_ws(chr(10),nullif(notes,''),'[2026-12-04] GO update emailed to rfp@afterschoolmatters.org by Stephen from Outlook (see partner row ffa174aa). Next unchanged: status email Mon Jan 4, 2027 if silent. [src:asm-go-sent-20261204]'),
 updated_at=now()
where id='d52c3cbd-d864-4e9e-a09d-718e08c07460' and strpos(coalesce(notes,''),'[src:asm-go-sent-20261204]')=0;
commit;
