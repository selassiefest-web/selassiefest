-- Dec 9, 2026 (Wed): Stephen's 6 replies sent 4:21-4:23 AM CST (Outlook Sent Items) + 3 inbound Dec 8 items not yet logged.
-- Keyed by partner id and a unique [src:] tag; safe to re-run (updates are skipped once the tag exists).
begin;

-- 1 King Earthquake / Good Goblin: reply sent 4:21 AM CST
update fs_partners set ball_with='them', last_contact_at=greatest(coalesce(last_contact_at,'epoch'),'2026-12-09 04:21:00-06'::timestamptz),
  next_step=$q$Waiting on Jennifer Latchman-Atkins (Good Goblin) for King Earthquake's fee for a Sound System Yard session, per diem and ground-transport estimates, and whether the fee is flexible for a free community event. Nothing is confirmed on either side; no artist budget confirmed. SelassieFest is Sat July 24, 2027. If silent by Wed Dec 16, 2026, one short nudge (Stephen says send).$q$,
  next_step_due='2026-12-16'
where id='01eb66ed-d800-4f91-8601-82b73a5db884'
and not exists(select 1 from fs_partner_activity where summary like '%[src:sent-2026-12-09-0421CT-good-goblin-reply]%');
insert into fs_partner_activity(partner_id,kind,summary,stage_after,by_email,by_name,created_at)
select '01eb66ed-d800-4f91-8601-82b73a5db884','email',$q$Wed Dec 9, 2026 4:21 am CST: Stephen replied (cc stephen@selassiefest.com) to Jennifer Latchman-Atkins (jennyla@goodgoblinproductions.com), in reply to her Dec 7 10:08 pm message. Thanked her for the EPK, folder and travel figures; said SelassieFest 2027 is Sat July 24, 2027, a free community festival, with NO budget confirmed for any artist yet; asked King Earthquake's fee for a Sound System Yard session, per diem and ground-transport estimates, and whether the fee is flexible for a free community event. Said nothing is confirmed on either side. No amount stated by either party. Ball with them. [src:sent-2026-12-09-0421CT-good-goblin-reply]$q$,
 'in_conversation','stephen@selassiefest.com','Stephen (from Outlook Sent Items)','2026-12-09 04:21:00-06'
where exists(select 1 from fs_partners where id='01eb66ed-d800-4f91-8601-82b73a5db884')
and not exists(select 1 from fs_partner_activity where summary like '%[src:sent-2026-12-09-0421CT-good-goblin-reply]%');

-- 2 Office of Mayor Johnson / Travis Moore-Murray: video-call proposal sent 4:22 AM CST
update fs_partners set ball_with='them', last_contact_at=greatest(coalesce(last_contact_at,'epoch'),'2026-12-09 04:22:00-06'::timestamptz),
  next_step=$q$TODAY Wed Dec 9, 2026: awaiting Travis Moore-Murray (cc Addison Rao) to confirm 3:30 pm CT for a 30-minute video. The moment he confirms, send the video link and add the calendar event. Five-minute overview is ready. The sent mail went from the stephen@ mailbox, signed Albert Harris, NOT in the original selassiefest@gmail.com thread, and carried an unremoved bracketed placeholder note; if Travis answers in the gmail thread, reply there. Humphries letter of support still unanswered. Owner Albert/Stephen.$q$,
  next_step_due='2026-12-09'
where id='b0678615-8298-438c-9cbd-8cdf20c73110'
and not exists(select 1 from fs_partner_activity where summary like '%[src:sent-2026-12-09-0422CT-mayor-travis-call]%');
insert into fs_partner_activity(partner_id,kind,summary,stage_after,by_email,by_name,created_at)
select 'b0678615-8298-438c-9cbd-8cdf20c73110','email',$q$Wed Dec 9, 2026 4:22 am CST: from the stephen@selassiefest.com mailbox (cc stephen@), signed "Albert Harris", to Travis.Moore-Murray@cityofchicago.org and Addison.Rao@cityofchicago.org. Proposed 3:30 pm Central today (Wed Dec 9) for a 30-minute video; said the link will follow when he confirms; five-minute overview ready. Flag: a bracketed internal note went out at the foot of the body ("[Original thread is in selassiefest@gmail.com: send from there if replying in thread; Stephen confirms Albert's 3:30 pm.]"). Ball with them (Travis to confirm the time). [src:sent-2026-12-09-0422CT-mayor-travis-call]$q$,
 'in_conversation','stephen@selassiefest.com','Stephen (from Outlook Sent Items)','2026-12-09 04:22:00-06'
where exists(select 1 from fs_partners where id='b0678615-8298-438c-9cbd-8cdf20c73110')
and not exists(select 1 from fs_partner_activity where summary like '%[src:sent-2026-12-09-0422CT-mayor-travis-call]%');

-- 3 DCASE Cultural Grants / Laura Trejo Lozano: reply sent 4:22 AM CST
update fs_partners set ball_with='them', last_contact_at=greatest(coalesce(last_contact_at,'epoch'),'2026-12-09 04:22:00-06'::timestamptz),
  next_step=$q$Wed Dec 9, 2026 11:30 am CT: Consult DCASE session (no 1:1 time; top-level questions only). Our one open question, already emailed to Laura: does the 12-month incorporation rule apply to the Neighborhood Access Program (RTI incorporated June 2026)? Also check CityArts fit (general operating for arts-mission nonprofits, not project support) and when each 2027 program opens. Waiting on Laura's answer. Stephen said he will review Neighborhood Access Program eligibility before the visit and file the annual Performing Arts programming submission (by Fri Dec 11). The thank-you reply to Laura was the Dec 9 email; no separate one owed.$q$,
  next_step_due='2026-12-09'
where id='94216570-aae6-4135-890a-53d346f49813'
and not exists(select 1 from fs_partner_activity where summary like '%[src:sent-2026-12-09-0422CT-dcase-laura-reply]%');
insert into fs_partner_activity(partner_id,kind,summary,stage_after,by_email,by_name,created_at)
select '94216570-aae6-4135-890a-53d346f49813','email',$q$Wed Dec 9, 2026 4:22 am CST: Stephen replied to Laura Trejo Lozano (Laura.TrejoLozano@cityofchicago.org), cc Julie.Partynski@cityofchicago.org (and stephen@), answering her Dec 7 10:48 am note that LLCs are not eligible for DCASE grants. Said Ras Tafari Inc. is a Chicago 501(c)(3), not an LLC; will review Neighborhood Access Program eligibility before the Dec 9 visit and file the Performing Arts programming submission. ONE open question: does the 12-month incorporation rule apply to the Neighborhood Access Program (RTI incorporated June 2026)? Ball with them. Consult DCASE session still Wed Dec 9, 11:30 am CT. [src:sent-2026-12-09-0422CT-dcase-laura-reply]$q$,
 'in_conversation','stephen@selassiefest.com','Stephen (from Outlook Sent Items)','2026-12-09 04:22:00-06'
where exists(select 1 from fs_partners where id='94216570-aae6-4135-890a-53d346f49813')
and not exists(select 1 from fs_partner_activity where summary like '%[src:sent-2026-12-09-0422CT-dcase-laura-reply]%');

-- 4 Mile Square Health Center / UI Health: reply sent 4:23 AM CST WITH an unfilled slot placeholder
update fs_partners set ball_with='us', last_contact_at=greatest(coalesce(last_contact_at,'epoch'),'2026-12-09 04:23:00-06'::timestamptz),
  next_step=$q$CORRECTIVE FOLLOW-UP OWED TODAY: the Dec 9 reply to JP Mosqueda went out with the unfilled placeholder "[STEPHEN: add 2 to 3 slots, Thu Dec 10 or Fri Dec 11 suggested; Wed Dec 9 is busy]", so NO meeting times were offered. Send a short follow-up (Greetings; cc Soto and Fowler-Wrather) with 2 to 3 video slots Thu Dec 10 or Fri Dec 11 (Central), and a brief apology for the stray note. Waiting on UI Health clinical information (he offered to share it) and the Audiology offsite hearing-check answer. Paramedics: UI Health has none; find another source. No logo or affiliation without UI Health Marketing approval.$q$,
  next_step_due='2026-12-09'
where id='a04aaeeb-406c-4fb2-bc7a-43ad2c69e9d7'
and not exists(select 1 from fs_partner_activity where summary like '%[src:sent-2026-12-09-0423CT-mosqueda-reply]%');
insert into fs_partner_activity(partner_id,kind,summary,stage_after,by_email,by_name,created_at)
select 'a04aaeeb-406c-4fb2-bc7a-43ad2c69e9d7','email',$q$Wed Dec 9, 2026 4:23 am CST: Stephen replied to JP Mosqueda (mosqueda@uic.edu), cc lsoto71@uic.edu and ihf2026@uic.edu, answering his Dec 7 message. Said glad to meet this week by video; thanked him for the paramedic answer (UI Health has none; we will find another source); asked him to send UI Health clinical information. DEFECT: the sent body still contains the unfilled placeholder "[STEPHEN: add 2 to 3 slots, Thu Dec 10 or Fri Dec 11 suggested; Wed Dec 9 is busy]", so NO meeting times were actually offered. Corrective follow-up with 2 to 3 slots (Thu Dec 10 / Fri Dec 11, Central) owed by us today. [src:sent-2026-12-09-0423CT-mosqueda-reply]$q$,
 'committed','stephen@selassiefest.com','Stephen (from Outlook Sent Items)','2026-12-09 04:23:00-06'
where exists(select 1 from fs_partners where id='a04aaeeb-406c-4fb2-bc7a-43ad2c69e9d7')
and not exists(select 1 from fs_partner_activity where summary like '%[src:sent-2026-12-09-0423CT-mosqueda-reply]%');

-- 5 The Original Rainbow Cone: reply sent 4:23 AM CST
update fs_partners set ball_with='us', last_contact_at=greatest(coalesce(last_contact_at,'epoch'),'2026-12-09 04:23:00-06'::timestamptz),
  next_step=$q$Stephen completes the Benefit Night online form (pick one store and one date). Re-offered to Staci, awaiting her view: (a) a Rainbow Cone truck stop at one of the 14 free Rainbow Wednesdays at Rainbow Beach (goal 300 people a night), families buy; (b) a donation or discount treat for the young DJs at the Tuesday class. Staci's auto-reply to this Dec 9 email (seen in the Outlook Sent Items thread): out of office until Wed Dec 9, 9 am; backup 877-692-8662 / ORCcatering@buona.com. Owner Stephen (form); ball with them on the two ideas.$q$,
  next_step_due='2026-12-11'
where id='a3c81e52-7d94-4b6f-a051-2e9f6c4d8b01'
and not exists(select 1 from fs_partner_activity where summary like '%[src:sent-2026-12-09-0423CT-rainbow-cone-reply]%');
insert into fs_partner_activity(partner_id,kind,summary,stage_after,by_email,by_name,created_at)
select 'a3c81e52-7d94-4b6f-a051-2e9f6c4d8b01','email',$q$Wed Dec 9, 2026 4:23 am CST: Stephen replied to Staci (Staci@RainbowCone.com), cc stephen@. Thanked her for the Benefit Night details; Stephen will complete the online form for a store and date. Re-offered two open ideas: (a) a Rainbow Cone truck stop at one of the 14 free Rainbow Wednesdays at Rainbow Beach (goal 300 people a night) where families buy; (b) a donation or discount treat for the young DJs at the Tuesday class; plus "Anything else you see." Linked the Rainbow Cone one-pager. Staci's auto-reply to this Dec 9 email (seen in the Outlook Sent Items thread): out of office until Wed Dec 9, 9 am; backup 877-692-8662 / ORCcatering@buona.com. No dollar amounts stated. [src:sent-2026-12-09-0423CT-rainbow-cone-reply]$q$,
 'in_conversation','stephen@selassiefest.com','Stephen (from Outlook Sent Items)','2026-12-09 04:23:00-06'
where exists(select 1 from fs_partners where id='a3c81e52-7d94-4b6f-a051-2e9f6c4d8b01')
and not exists(select 1 from fs_partner_activity where summary like '%[src:sent-2026-12-09-0423CT-rainbow-cone-reply]%');

-- 6 Nubian Marketplace: reply sent 4:23 AM CST
update fs_partners set ball_with='us', last_contact_at=greatest(coalesce(last_contact_at,'epoch'),'2026-12-09 04:23:00-06'::timestamptz),
  next_step=$q$Print 50 final 4 x 6 counter cards (confirmed to David Pruitt Dec 9), hand-deliver to Nubian Marketplace, message David the day before, log the delivery. Offered a flyer or poster for a window; waiting on whether he wants one. Owner Stephen.$q$,
  next_step_due='2026-12-11'
where id='ac4fe002-2b7b-456e-90a5-223dc1f2254e'
and not exists(select 1 from fs_partner_activity where summary like '%[src:sent-2026-12-09-0423CT-nubian-reply]%');
insert into fs_partner_activity(partner_id,kind,summary,stage_after,by_email,by_name,created_at)
select 'ac4fe002-2b7b-456e-90a5-223dc1f2254e','email',$q$Wed Dec 9, 2026 4:23 am CST: Stephen replied to David Pruitt (info@nubianmarketplace.com), cc stephen@, answering his Dec 7 8:00 am order. Confirmed 50 of the 4 x 6 counter cards; will hand-deliver and message David the day before; offered a flyer or poster for a window. No delivery date stated. [src:sent-2026-12-09-0423CT-nubian-reply]$q$,
 'committed','stephen@selassiefest.com','Stephen (from Outlook Sent Items)','2026-12-09 04:23:00-06'
where exists(select 1 from fs_partners where id='ac4fe002-2b7b-456e-90a5-223dc1f2254e')
and not exists(select 1 from fs_partner_activity where summary like '%[src:sent-2026-12-09-0423CT-nubian-reply]%');

-- 7 BLU 9 / Michelle M. Blu: soft no for now, inbound Tue Dec 8 7:53 pm CST
update fs_partners set ball_with='them', last_contact_at=greatest(coalesce(last_contact_at,'epoch'),'2026-12-08 19:53:00-06'::timestamptz),
  next_step=$q$Soft no for now: Tuesdays do not work (patients until 8 pm, not in the city); she will not know her availability until summer 2027 when the school year is complete and asked to circle back then. Circle back in early June 2027 (one short Greetings email). Meanwhile watch her personal page: she said she would pick a date and topic shortly. If she picks one, log it and confirm a Tuesday.$q$,
  next_step_due='2027-06-01'
where id='9abda78b-c6e2-41de-b66e-96e08718d3f1'
and not exists(select 1 from fs_partner_activity where summary like '%[src:inbound-2026-12-08-1953CT-blu9-reply]%');
insert into fs_partner_activity(partner_id,kind,summary,stage_after,by_email,by_name,created_at)
select '9abda78b-c6e2-41de-b66e-96e08718d3f1','email',$q$Tue Dec 8, 2026 7:53 pm CST: Michelle M. Blu (BLU 9, blu9chicago@gmail.com) replied to "Re: BLU 9, would you teach one Tuesday at Rainbow Beach?": thanked us, called it an incredible project, but Tuesdays are awful for her (sees patients until 8 pm, not in the city) and she will not know until the summer months when the school year is complete; asked to circle back then. Said she will head to her personal page to pick a date and topic shortly. Soft no for now, not a decline; circle back early June 2027; her page answer may still come. No fee discussed. [src:inbound-2026-12-08-1953CT-blu9-reply]$q$,
 'reached_out','blu9chicago@gmail.com','Michelle M. Blu (from Outlook Partnered)','2026-12-08 19:53:00-06'
where exists(select 1 from fs_partners where id='9abda78b-c6e2-41de-b66e-96e08718d3f1')
and not exists(select 1 from fs_partner_activity where summary like '%[src:inbound-2026-12-08-1953CT-blu9-reply]%');

-- 8 City of Chicago / Stender Von Oehsen: replied Tue Dec 8 4:27 pm CST
update fs_partners set stage='in_conversation', ball_with='us', last_contact_at=greatest(coalesce(last_contact_at,'epoch'),'2026-12-08 16:27:00-06'::timestamptz),
  phone=coalesce(phone,'954-614-1935'),
  contacts=case when contacts::text like '%954.614.1935%' or contacts::text like '%954-614-1935%' then contacts else coalesce(contacts,'[]'::jsonb)||jsonb_build_array(jsonb_build_object('name','Stender Von Oehsen','email','Stender.VonOehsen@cityofchicago.org','title','Youth Programs Manager (per his Dec 8, 2026 email signature)','phone','954.614.1935','role','City of Chicago; named by Deputy Mayor Humphries; reply of Dec 8, 2026')) end,
  next_step=$q$REPLY OWED TODAY Wed Dec 9, 2026: confirm a time Thu Dec 10, 2026 after 2 pm CT for the call he proposed (he asked "How does this Thursday after 2PM work"); propose a specific time (for example 2:30 pm CT) and a video link. Online first; his number 954.614.1935 is on file. Reply in his thread to his Dec 8 message. Add the calendar event once confirmed.$q$,
  next_step_due='2026-12-09'
where id='d9a63e42-7fb5-4c80-a134-5ebf2a9c3d73'
and not exists(select 1 from fs_partner_activity where summary like '%[src:inbound-2026-12-08-1627CT-vonoehsen-reply]%');
insert into fs_partner_activity(partner_id,kind,summary,stage_after,by_email,by_name,created_at)
select 'd9a63e42-7fb5-4c80-a134-5ebf2a9c3d73','email',$q$Tue Dec 8, 2026 4:27 pm CST: Stender Von Oehsen (Youth Programs Manager, City of Chicago, Stender.VonOehsen@cityofchicago.org, c. 954.614.1935) replied to Stephen's Nov 25 introduction: happy to connect, apologized for the delay, and asked "How does this Thursday after 2PM work for you?" (Thursday = Dec 10, 2026). We owe a reply confirming a time after 2 pm CT. Supersedes the earlier Dec 11 nudge date. [src:inbound-2026-12-08-1627CT-vonoehsen-reply]$q$,
 'in_conversation','Stender.VonOehsen@cityofchicago.org','Stender Von Oehsen (from Outlook Partnered)','2026-12-08 16:27:00-06'
where exists(select 1 from fs_partners where id='d9a63e42-7fb5-4c80-a134-5ebf2a9c3d73')
and not exists(select 1 from fs_partner_activity where summary like '%[src:inbound-2026-12-08-1627CT-vonoehsen-reply]%');

-- 9 Leyda "Lady Sol" Garcia: Lady Sol 4:29 pm and Paul Kelly 4:37 pm CST Dec 8 (two activities)
update fs_partners set last_contact_at=greatest(coalesce(last_contact_at,'epoch'),'2026-12-08 16:37:00-06'::timestamptz),
  contacts=case when contacts::text like '%p.a.kelly2361@gmail.com%' then contacts else coalesce(contacts,'[]'::jsonb)||jsonb_build_array(jsonb_build_object('name','Paul Kelly','email','p.a.kelly2361@gmail.com','phone','312-857-3695','role','MA, MHS, LPC; Self-Improvement Philosophy LLC, 980 N Michigan Ave Ste 1090, Chicago IL 60611; chairperson for this initiative (also Pkelly@self-improvementphilosophylife.org)')) end
where id='7db43808-f246-4320-bcac-46eeb58f727e'
and not exists(select 1 from fs_partner_activity where summary like '%[src:inbound-2026-12-08-1629CT-ladysol-reply]%');
insert into fs_partner_activity(partner_id,kind,summary,stage_after,by_email,by_name,created_at)
select '7db43808-f246-4320-bcac-46eeb58f727e','email',$q$Tue Dec 8, 2026 4:29 pm CST: Lady Sol (ladysolinc@gmail.com; cc selassiefest@gmail.com, Pkelly@self-improvementphilosophylife.org and one more) replied to Stephen's 2:15 pm email: "Very much looking forward to mtg everyone and hearing more about this potential collaboration." Meeting stays Wed Dec 9, 2026 11:00 am CT on Google Meet. No terms discussed. [src:inbound-2026-12-08-1629CT-ladysol-reply]$q$,
 'meeting_set','ladysolinc@gmail.com','Lady Sol Garcia (from Outlook Partnered)','2026-12-08 16:29:00-06'
where exists(select 1 from fs_partners where id='7db43808-f246-4320-bcac-46eeb58f727e')
and not exists(select 1 from fs_partner_activity where summary like '%[src:inbound-2026-12-08-1629CT-ladysol-reply]%');
insert into fs_partner_activity(partner_id,kind,summary,stage_after,by_email,by_name,created_at)
select '7db43808-f246-4320-bcac-46eeb58f727e','email',$q$Tue Dec 8, 2026 4:37 pm CST: Paul Kelly (p.a.kelly2361@gmail.com; MA MHS LPC, Self-Improvement Philosophy LLC, 980 N Michigan Ave Ste 1090, Chicago IL 60611, 312-857-3695) replied "Thank you Albert" ahead of the Wed Dec 9, 2026 11:00 am CT meeting. Added to the row's contacts. [src:inbound-2026-12-08-1637CT-kelly-reply]$q$,
 'meeting_set','p.a.kelly2361@gmail.com','Paul Kelly (from Outlook Partnered)','2026-12-08 16:37:00-06'
where exists(select 1 from fs_partners where id='7db43808-f246-4320-bcac-46eeb58f727e')
and not exists(select 1 from fs_partner_activity where summary like '%[src:inbound-2026-12-08-1637CT-kelly-reply]%');

commit;
select count(*) new_tagged_activities from fs_partner_activity where summary like '%[src:sent-2026-12-09-04%' or summary like '%[src:inbound-2026-12-08-1953CT-blu9%' or summary like '%[src:inbound-2026-12-08-1627CT-vonoehsen%' or summary like '%[src:inbound-2026-12-08-1629CT-ladysol%' or summary like '%[src:inbound-2026-12-08-1637CT-kelly%';
select p.name,p.stage,p.ball_with,p.last_contact_at,p.next_step_due from fs_partners p where p.id in ('01eb66ed-d800-4f91-8601-82b73a5db884','b0678615-8298-438c-9cbd-8cdf20c73110','94216570-aae6-4135-890a-53d346f49813','a04aaeeb-406c-4fb2-bc7a-43ad2c69e9d7','a3c81e52-7d94-4b6f-a051-2e9f6c4d8b01','ac4fe002-2b7b-456e-90a5-223dc1f2254e','9abda78b-c6e2-41de-b66e-96e08718d3f1','d9a63e42-7fb5-4c80-a134-5ebf2a9c3d73','7db43808-f246-4320-bcac-46eeb58f727e') order by p.name;
