-- Autopilot Dec 8, 2026 run 2: log the five held exported emails (V3 gaps). Personal contact details deliberately left out. Re-runnable.
begin;
insert into fs_partners (name, category, stage, ball_with, notes, next_step, next_step_due, last_contact_at)
select 'Bongo Beach PAC inquiry (Steven L. Collier: conga/djembe players at 63rd)','Community / musician inquiry','in_conversation','us',
 'Two Bongo Beach PAC website contact messages (Sep 22 and Oct 5, 2026) from Steven L. Collier asking about conga/djembe players at 63rd. Albert Harris answered Sep 28 that he does not play and is trying to reach the players; the Oct 5 follow-up asks whether he has reached them. Collier personal contact and Albert cell deliberately not stored here (they are in the saved .eml).',
 'Wed Dec 9, 2026: Albert Harris sends Collier a short Greetings reply: who the 63rd Street players are and whether any can be introduced, or says plainly that SelassieFest has no drumming program contact yet. Draft in Claude outputs\drafts-2026-12-08\drafts-held-mail.md (D3); Stephen says send. Overdue since Oct 5.',
 date '2026-12-09', timestamp '2026-10-05 07:49-05'
where not exists (select 1 from fs_partners where name like 'Bongo Beach PAC inquiry%');
insert into fs_partner_activity (partner_id, kind, summary, by_email, by_name, created_at)
select p.id,'email','Bongo Beach PAC website form, Tue Sep 22, 2026 03:27 UTC (Sep 21 10:27 pm CT), from hello@selassiefest.com on behalf of Steven L. Collier, subject "New Bongo Beach PAC Contact Message - STEVEN L COLLIER", Message-ID <010001a0c727dbcc-b8dae2d8-8b29-48ec-945f-4a9cf5ca2243-000000@email.amazonses.com>: "Do you still actively play at 63rd? What do you play conga or Djembe?" Reply-To selassiefest@gmail.com.','stephen@selassiefest.com','Claude (autopilot)','2026-09-21 22:27-05'
from fs_partners p where p.name like 'Bongo Beach PAC inquiry%' and not exists (select 1 from fs_partner_activity a where a.partner_id=p.id and a.summary like '%010001a0c727dbcc%');
insert into fs_partner_activity (partner_id, kind, summary, by_email, by_name, created_at)
select p.id,'email','From Ras Tafari <selassiefest@gmail.com> to stephen@selassiefest.com, Mon Oct 5, 2026 07:49 CDT, subject "Re: New Bongo Beach PAC Contact Message - STEVEN L COLLIER", Message-ID <CAKSj72g1KoD8F-=Srte2UeecRjjS05Wn5swdFb=00Zm9AWm08g@mail.gmail.com>: Collier asks "Any luck in getting in touch with the players?", quoting Albert Harris Sep 28 reply (does not play, trying to reach the players). Albert owes the answer.','stephen@selassiefest.com','Claude (autopilot)','2026-10-05 07:49-05'
from fs_partners p where p.name like 'Bongo Beach PAC inquiry%' and not exists (select 1 from fs_partner_activity a where a.partner_id=p.id and a.summary like '%CAKSj72g1KoD8F%');

insert into fs_partners (name, category, stage, ball_with, notes, next_step, next_step_due, last_contact_at)
select 'GoFundMe Pro (platform security incident, donor data)','Finance / platform','not_contacted','us',
 'GoFundMe Pro security incident notice (Nov 17, 2026, Arnie Katz, CPTO). RTI records were involved: unauthorized party accessed donor and supporter data (names, postal and email addresses, phone numbers, dates of birth, registration-form answers); for some organizations also Salesforce-integration credentials. GoFundMe emails involved individuals from Nov 19, 2026; donations keep processing; Salesforce integration unavailable. Guidance: rotate Salesforce keys if used; review Salesforce Setup Audit Trail and Login History since Oct 14, 2026. A form exists to request the list of involved RTI donors.',
 'Thu Dec 10, 2026: Stephen or Albert signs in to the GoFundMe Pro dashboard (password theirs), confirms whether RTI uses the Salesforce integration (if yes rotate keys), and files GoFundMe''s donor-list request form for RTI; then log the answer here. Owner: Stephen.',
 date '2026-12-10', timestamp '2026-11-17 16:16-06'
where not exists (select 1 from fs_partners where name like 'GoFundMe Pro (platform%');
insert into fs_partner_activity (partner_id, kind, summary, by_email, by_name, created_at)
select p.id,'email','From GoFundMe Pro <npoupdates@gofundme.com>, Tue Nov 17, 2026 16:16 CST, subject "Update on the GoFundMe Pro security investigation", Message-ID <1715619428.105970.1794953761972@marketo-platform--email-sender-prod-batch-cluster-7888b9f5xcqjx>: records associated with RTI were involved in unauthorized access; donor and supporter personal data accessed; individuals notified from Nov 19, 2026; donations unaffected; Salesforce integration temporarily down; review Salesforce audit trail since Oct 14, 2026; request RTI donor list by form.','stephen@selassiefest.com','Claude (autopilot)','2026-11-17 16:16-06'
from fs_partners p where p.name like 'GoFundMe Pro (platform%' and not exists (select 1 from fs_partner_activity a where a.partner_id=p.id and a.summary like '%1715619428.105970%');

insert into fs_partners (name, category, stage, ball_with, notes, next_step, next_step_due, last_contact_at)
select 'Square (payment dispute under bank review)','Finance / platform','not_contacted','us',
 'Square Dispute Resolutions status email Dec 1, 2026: RAS TAFARI INC has 1 dispute under review by the cardholder''s bank, 0 needing a response, 0 challenges being prepared. Amount, date and customer are not in the email; the Disputes Dashboard shows the expected resolution date.',
 'Wed Dec 9, 2026: Stephen opens the Square Disputes Dashboard (login his), records the dispute amount, date and expected resolution date here, and adds a finance-exception note for the books. Owner: Stephen.',
 date '2026-12-09', timestamp '2026-12-01 15:04-06'
where not exists (select 1 from fs_partners where name like 'Square (payment dispute%');
insert into fs_partner_activity (partner_id, kind, summary, by_email, by_name, created_at)
select p.id,'email','From The Square Dispute Resolutions Team, Tue Dec 1, 2026 21:04 UTC, subject "Update on your dispute status", Message-ID <010101a2336c3de7-2aa616ac-b911-461c-95fa-f3cd5e98529d-000000@us-west-2.amazonses.com>: 1 dispute under bank review, 0 needing response, 0 challenges in preparation; no amount stated.','stephen@selassiefest.com','Claude (autopilot)','2026-12-01 15:04-06'
from fs_partners p where p.name like 'Square (payment dispute%' and not exists (select 1 from fs_partner_activity a where a.partner_id=p.id and a.summary like '%010101a2336c3de7%');

insert into fs_partner_activity (partner_id, kind, summary, by_email, by_name, created_at)
select 'bf4f3ad5-727f-467b-8f88-de2ad65d9c4d','note','Unsent Outlook draft (X-Unsent) saved in mail-store, subject "Re: [EXT] Re: Shure Donation Request CQ-1076 - Ras Tafari Inc.", to daprozc@shure.com, dated Nov 15, 2026 20:21 UTC, Message-ID <CO6P220MB03386C79BCDA4EF2B81A09D6D77D2@CO6P220MB0338.NAMP220.PROD.OUTLOOK.COM>. It never went out; the actual Shure sends are the Nov 18 entries above. Stays in incoming until Stephen says it is superseded.','stephen@selassiefest.com','Claude (autopilot)','2026-11-15 14:21-06'
where not exists (select 1 from fs_partner_activity where partner_id='bf4f3ad5-727f-467b-8f88-de2ad65d9c4d' and summary like '%CO6P220MB03386C79BCDA4EF2B81A09D6D77D2%');
commit;
select (select count(*) from fs_partner_activity where summary like '%010001a0c727dbcc%' or summary like '%CAKSj72g1KoD8F%' or summary like '%1715619428.105970%' or summary like '%010101a2336c3de7%' or summary like '%CO6P220MB03386C79BCDA4EF2B81A09D6D77D2%') acts5;
