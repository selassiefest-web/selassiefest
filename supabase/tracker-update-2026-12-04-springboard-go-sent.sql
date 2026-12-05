-- Springboard GO update SENT Dec 4, 2026 6:57 PM CT from Outlook (verified in Sent Items). Also records verified send times for ASM (6:52 PM) and Seabury (6:54 PM). Replay-safe.
begin;
insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select id,'email','Fri Dec 4, 2026 6:57 PM CT (verified in Outlook Sent Items): Stephen SENT from stephen@selassiefest.com to sejal@springboardfoundation.org (Sejal Shah-Myers), cc stephen@, subject "Re: The Springboard Grant Cycle is OPEN--survey results and next steps" (carries her subject; not a true reply to her Nov 9 Message-ID <IA4PR11MB925279E58DDD2E8A83281375BF732@IA4PR11MB9252.namprd11.prod.outlook.com>). Content: thanks for the invitation to apply; looking forward to the Dec 11 1:00 pm guidelines call; Park District approved in writing Dec 3; DJ Lab opens Tue Jan 12, class every Tuesday 4-6 pm. Asked for her guidance: confirm the Tuesday 4-6 pm class fits the after-school and first-time-grantee guidelines on the call; documents and timeline for a new grantee; a video tour of the fieldhouse once classes begin. No dollar figure. Only the Tuesday DJ Lab pitched. [src:springboard-go-sent-20261204]','in_conversation','stephen@selassiefest.com','Stephen Henry', now()
from fs_partners where id='037b7ff5-4aab-4a89-b95d-a70e6fab66e1'
 and not exists (select 1 from fs_partner_activity a where a.partner_id=fs_partners.id and a.summary like '%[src:springboard-go-sent-20261204]%');
update fs_partners set ball_with='us', last_contact_at=now(), updated_at=now()
where id='037b7ff5-4aab-4a89-b95d-a70e6fab66e1';
update fs_grant_deadlines set
 notes=concat_ws(chr(10),nullif(notes,''),'[2026-12-04 6:57 PM CT] GO update emailed to Sejal Shah-Myers from Outlook (verified in Sent Items); see partner row 037b7ff5. Dec 11 call unchanged: confirm the Tuesday 4-6 pm class fits the weekday after-school rule; then draft the application (target submit by Jan 25, 2027; new-grantee due early Feb 2027). [src:springboard-go-sent-20261204]'),
 updated_at=now()
where id='df858e07-5613-4d46-8f2d-4bbb63507ff1' and strpos(coalesce(notes,''),'[src:springboard-go-sent-20261204]')=0;
update fs_grant_deadlines set notes=concat_ws(chr(10),nullif(notes,''),'[2026-12-04] Send time verified in Outlook Sent Items: 6:54 PM CT. [src:seabury-send-time-20261204]'), updated_at=now()
where id='f9b02a2f-aca4-4047-bb4f-8b2d627f691d' and strpos(coalesce(notes,''),'[src:seabury-send-time-20261204]')=0;
update fs_grant_deadlines set notes=concat_ws(chr(10),nullif(notes,''),'[2026-12-04] Send time verified in Outlook Sent Items: 6:52 PM CT. [src:asm-send-time-20261204]'), updated_at=now()
where id='d52c3cbd-d864-4e9e-a09d-718e08c07460' and strpos(coalesce(notes,''),'[src:asm-send-time-20261204]')=0;
commit;
