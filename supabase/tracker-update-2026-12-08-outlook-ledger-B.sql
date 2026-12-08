-- steward-B: log Message-IDs for Outlook items (slice B). Re-runnable; every insert is guarded by NOT EXISTS on the Message-ID core.
-- No partner-row updates: matched rows already carry equal or later last_contact_at and current next steps.
-- Timestamps are UTC header times of the exported messages (same convention as existing activity rows).
-- Skipped: 065 (newsletter forward, no row), 066 and 077 (Roots and Shoots, grant-only: Grants and Awards Steward).
begin;

-- 057 Urban Male Network
insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select p.id, 'email', $s$Nov 26, 2026 1:45 pm CT: Stephen sent from stephen@selassiefest.com to info@urbanmalenetwork.org, subject "A free DJ class for South Side youth: 15 minutes by video?". Introduced the free Rainbow DJ Lab (opens Tue Jan 12, 2027) and asked for a 15-minute video call and whether an introduction to the youth they serve makes sense. Message-ID: <CO6P220MB0338E226936D8B4FDB8F86B0D7422@CO6P220MB0338.NAMP220.PROD.OUTLOOK.COM> [src:msgid-CO6P220MB0338E226936D8B4FDB8F86B0D7422]$s$, null, 'stephen@selassiefest.com', 'Stephen Henry', timestamptz '2026-11-26 19:45:57+00'
from fs_partners p
where p.name = 'Urban Male Network (claimed 2025 Safe Spaces partner, South Shore)'
  and (select count(*) from fs_partners q where q.name = p.name) = 1
  and not exists (select 1 from fs_partner_activity a where a.summary ilike '%CO6P220MB0338E226936D8B4FDB8F86B0D7422%');

-- 060 Robert R. McCormick Foundation
insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select p.id, 'email', $s$Nov 26, 2026 2:12 pm CT: Stephen sent from stephen@selassiefest.com to info@rrmf.org, subject "Chicago Bulls Community Assist Fund: how can a free youth DJ program be considered?". Asked whether there is a process to follow or whether the Fund selects organizations itself; offered a 15-minute video call and the plan and budget; offered to work with their team on recognition. This is the delivered resend after the typo bounce. Message-ID: <CO6P220MB0338A1E2DE3BE127F2A7C5BAD7422@CO6P220MB0338.NAMP220.PROD.OUTLOOK.COM> [src:msgid-CO6P220MB0338A1E2DE3BE127F2A7C5BAD7422]$s$, null, 'stephen@selassiefest.com', 'Stephen Henry', timestamptz '2026-11-26 20:12:29+00'
from fs_partners p
where p.name = 'Robert R. McCormick Foundation'
  and (select count(*) from fs_partners q where q.name = p.name) = 1
  and not exists (select 1 from fs_partner_activity a where a.summary ilike '%CO6P220MB0338A1E2DE3BE127F2A7C5BAD7422%');

-- 063 DJ Heather
insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select p.id, 'email', $s$Sat Dec 5, 2026 7:30 pm CST: Stephen sent (cc stephen@selassiefest.com) to hello@djheatherchicago.com, subject "DJ Heather, would you teach one Tuesday at Rainbow Beach?". Guest-instructor invitation: 30 minutes, 5:30 to 6:00 pm, a Tuesday she chooses in 2027; her story plus one signature technique; Yes, Maybe or No links to her partner page. Nothing booked until she confirms a date. Message-ID: <CO6P220MB033819E98795509D56BDAF45D7482@CO6P220MB0338.NAMP220.PROD.OUTLOOK.COM> [src:msgid-CO6P220MB033819E98795509D56BDAF45D7482]$s$, null, 'stephen@selassiefest.com', 'Stephen Henry', timestamptz '2026-12-06 01:30:58+00'
from fs_partners p
where p.name = 'DJ Heather (guest woman DJ, one Tuesday)'
  and (select count(*) from fs_partners q where q.name = p.name) = 1
  and not exists (select 1 from fs_partner_activity a where a.summary ilike '%CO6P220MB033819E98795509D56BDAF45D7482%');

-- 068 Office of Mayor (Stephen reply to Humphries, cc Rao)
insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select p.id, 'email', $s$Nov 25, 2026 12:13 pm CT: Stephen replied from stephen@selassiefest.com to Khari Humphries (cc Addison Rao and selassiefest@gmail.com), subject "RE: Meeting Today": thanked him for the names and the Keystone Teen Party video; said the team is writing that day to Temeszja Drummond and Adrian Loza (Chicago Park District), Stender Von Oehsen (City of Chicago) and Janeicia Williams (Project Exploration); asked for a direct contact at DFSS Youth Services, the current My CHI. My Future. partners serving South Shore and Rainbow Beach, and the South Shore community anchor (City Dec 2024 announcement lists Lost Boyz Inc.); noted the public inbox MyCHIMyFuture@cityofchicago.org and would welcome a citywide partner-meeting invitation. No reply to this message on record. Message-ID: <CO6P220MB03386FE61A60C49989169B2DD7432@CO6P220MB0338.NAMP220.PROD.OUTLOOK.COM> [src:msgid-CO6P220MB03386FE61A60C49989169B2DD7432]$s$, null, 'stephen@selassiefest.com', 'Stephen Henry', timestamptz '2026-11-25 18:13:33+00'
from fs_partners p
where p.name = 'Office of Mayor Brandon Johnson'
  and (select count(*) from fs_partners q where q.name = p.name) = 1
  and not exists (select 1 from fs_partner_activity a where a.summary ilike '%CO6P220MB03386FE61A60C49989169B2DD7432%');

-- 069 S. Wolf (LIO reply-all, Dec 3)
insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select p.id, 'email', $s$Thu Dec 3, 2026 6:18 pm CT: Stephen replied from stephen@selassiefest.com to service@lioinsurance.com (cc charlie@swolfways.com, trey@swolfways.com), subject "Re: Notice of Intent to Cancel - Ras tafari": will keep policy LIO1100198319-00 (account 142617) in force and pay the $675.00 balance ($650.00 plus $25.00 late fee); asked to extend the cancel date from Dec 16, 2026 to Jan 15, 2027 pending the Park District decision. Later superseded: balance paid Dec 3 and the notice rescinded Dec 4 (see earlier entries). Message-ID: <CO6P220MB0338014C32F70C70234887E8D74A2@CO6P220MB0338.NAMP220.PROD.OUTLOOK.COM> [src:msgid-CO6P220MB0338014C32F70C70234887E8D74A2]$s$, null, 'stephen@selassiefest.com', 'Stephen Henry', timestamptz '2026-12-04 00:18:34+00'
from fs_partners p
where p.name = 'S. Wolf & Associates (insurance broker, general liability)'
  and (select count(*) from fs_partners q where q.name = p.name) = 1
  and not exists (select 1 from fs_partner_activity a where a.summary ilike '%CO6P220MB0338014C32F70C70234887E8D74A2%');

-- 070 DFSS
insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select p.id, 'email', $s$Nov 26, 2026 3:04 pm CT: Stephen sent from stephen@selassiefest.com to dfss@cityofchicago.org, subject "DFSS Youth Services: who covers 2027 Safe Spaces near Rainbow Beach?". Asked that it be passed to Youth Services staff; asked who the 2027 Safe Spaces delegate serving Rainbow Beach is and who the direct DFSS Youth Services contact is; offered a 15-minute video call. Only an automatic acknowledgment has come back. Message-ID: <CO6P220MB033898E2AF49D457F7923A07D7422@CO6P220MB0338.NAMP220.PROD.OUTLOOK.COM> [src:msgid-CO6P220MB033898E2AF49D457F7923A07D7422]$s$, null, 'stephen@selassiefest.com', 'Stephen Henry', timestamptz '2026-11-26 21:04:02+00'
from fs_partners p
where p.name = 'Chicago DFSS Youth Services: My CHI. My Future. public inbox'
  and (select count(*) from fs_partners q where q.name = p.name) = 1
  and not exists (select 1 from fs_partner_activity a where a.summary ilike '%CO6P220MB033898E2AF49D457F7923A07D7422%');

-- 071 BGC Jordan Club
insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select p.id, 'email', $s$Nov 26, 2026 2:00 pm CT: Stephen sent from stephen@selassiefest.com to wedmondson@bgcc.org (Will Edmondson), subject "A free DJ class for teens, after your club's Keystone Teen Party video". Introduced the Rainbow DJ Lab (opens Tue Jan 12, 2027, 4 to 6 pm, Rainbow Beach fieldhouse) and asked for a 15-minute video call about what the teens love about music and events. Message-ID: <CO6P220MB0338804732CA7A158188F26DD7422@CO6P220MB0338.NAMP220.PROD.OUTLOOK.COM> [src:msgid-CO6P220MB0338804732CA7A158188F26DD7422]$s$, null, 'stephen@selassiefest.com', 'Stephen Henry', timestamptz '2026-11-26 20:00:26+00'
from fs_partners p
where p.name = 'Boys & Girls Clubs of Chicago: James R. Jordan Club'
  and (select count(*) from fs_partners q where q.name = p.name) = 1
  and not exists (select 1 from fs_partner_activity a where a.summary ilike '%CO6P220MB0338804732CA7A158188F26DD7422%');

-- 073 Drummond (Stephen's Nov 30 reply-all offering times)
insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select p.id, 'email', $s$Mon Nov 30, 2026 6:15 pm CT: Stephen replied (reply-all; cc Jermaine Cox, Michael Murray, Karlos Sanchez, Adrian Loza, Sandra Olson) to Temeszja Drummond, subject "Re: Deputy Mayor Humphries suggested we connect: a free DJ class at Rainbow Beach", offering video times Wed Dec 2 1 to 4 pm, Thu Dec 3 1 to 4 pm and Fri Dec 4 10 am to 12 pm CT. She picked Dec 2 at 2:30 pm; the meeting was held Dec 2 (see earlier entries). Her signature lists Teen Engagement Manager, Kennicott Park. Message-ID: <SJ0P220MB0349FFCD7A774AFDD3F3C0C3D74D2@SJ0P220MB0349.NAMP220.PROD.OUTLOOK.COM> [src:msgid-SJ0P220MB0349FFCD7A774AFDD3F3C0C3D74D2]$s$, null, 'stephen@selassiefest.com', 'Stephen Henry', timestamptz '2026-12-01 00:15:37+00'
from fs_partners p
where p.name = 'Chicago Park District: Temeszja Drummond (named by Deputy Mayor Humphries)'
  and (select count(*) from fs_partners q where q.name = p.name) = 1
  and not exists (select 1 from fs_partner_activity a where a.summary ilike '%SJ0P220MB0349FFCD7A774AFDD3F3C0C3D74D2%');

-- 080 Smartpress support chat reply (inbound)
insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select p.id, 'email', $s$Mon Dec 7, 2026 11:46 am CST: Smartpress Support Chat (Emma, via Intercom) replied to Stephen's Dec 6 request "Custom quote and physical proof for a 300-piece SelassieFest collector edition": a custom quote request form must be submitted and a sales representative will contact within 24 business hours. No price quoted. Next move is ours: submit the custom quote form (the Intercom reply address is a support chat, not a sales rep). Message-ID: <67f9d2ed-7b536701-1796665560-215477187166957-1207369@support-chat-95dedf32f3cb.intercom-mail-300.com> [src:msgid-67f9d2ed-7b536701-1796665560-215477187166957-1207369]$s$, null, 'emma.schuele@support-chat-95dedf32f3cb.intercom-mail.com', 'Emma (Smartpress Support Chat)', timestamptz '2026-12-07 17:46:04+00'
from fs_partners p
where p.name = 'Smartpress (300-piece collector edition quote)'
  and (select count(*) from fs_partners q where q.name = p.name) = 1
  and not exists (select 1 from fs_partner_activity a where a.summary ilike '%67f9d2ed-7b536701-1796665560-215477187166957-1207369%');

-- 081 Chicago Community Trust
insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select p.id, 'email', $s$Nov 26, 2026 2:39 pm CT: Stephen sent from stephen@selassiefest.com to sponsorships@cct.org, subject "Following up: 2027 sponsorship cycle for 14 free summer nights" (follow-up to Oct 31 and Nov 18). Asked which 2027 cycle covers June through August, whether one application can cover a series, and the typical sponsorship range; Rainbow Wednesdays, 14 nights, goal 300 neighbors a night; offered to work with their team on recognition. Message-ID: <CO6P220MB03382AA29BD04942EC4919BED7422@CO6P220MB0338.NAMP220.PROD.OUTLOOK.COM> [src:msgid-CO6P220MB03382AA29BD04942EC4919BED7422]$s$, null, 'stephen@selassiefest.com', 'Stephen Henry', timestamptz '2026-11-26 20:39:28+00'
from fs_partners p
where p.name = 'Chicago Community Trust'
  and (select count(*) from fs_partners q where q.name = p.name) = 1
  and not exists (select 1 from fs_partner_activity a where a.summary ilike '%CO6P220MB03382AA29BD04942EC4919BED7422%');

-- 082 SGA micro-grants
insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select p.id, 'email', $s$Nov 26, 2026 1:36 pm CT: Stephen sent from stephen@selassiefest.com to youthmicrogrants@sga-youth.org, subject "Following up: 2027 My CHI. My Future. micro-grant round" (follow-up to Oct 31). Asked to be added to the notice list for a 2027 micro-grant round and for the expected opening window, or a 15-minute video call. No reply on record. Message-ID: <CO6P220MB0338BD5E22BB0558DA05C3E3D7422@CO6P220MB0338.NAMP220.PROD.OUTLOOK.COM> [src:msgid-CO6P220MB0338BD5E22BB0558DA05C3E3D7422]$s$, null, 'stephen@selassiefest.com', 'Stephen Henry', timestamptz '2026-11-26 19:36:46+00'
from fs_partners p
where p.name = 'My CHI. My Future. Micro-Grants (SGA Youth & Family Services)'
  and (select count(*) from fs_partners q where q.name = p.name) = 1
  and not exists (select 1 from fs_partner_activity a where a.summary ilike '%CO6P220MB0338BD5E22BB0558DA05C3E3D7422%');

-- 083 Lost Boyz
insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select p.id, 'email', $s$Nov 26, 2026 1:41 pm CT: Stephen sent from stephen@selassiefest.com to info@lostboyzinc.org, subject "A free DJ class on the South Side: 15 minutes by video?". Introduced the free Rainbow DJ Lab (opens Tue Jan 12, 2027) and asked for a 15-minute video call to learn how young people reach them. No reply on record. Message-ID: <CO6P220MB0338F81E96B1C71B3D462EF6D7422@CO6P220MB0338.NAMP220.PROD.OUTLOOK.COM> [src:msgid-CO6P220MB0338F81E96B1C71B3D462EF6D7422]$s$, null, 'stephen@selassiefest.com', 'Stephen Henry', timestamptz '2026-11-26 19:41:50+00'
from fs_partners p
where p.name = 'Lost Boyz Inc. (My CHI. My Future. Community Anchor, South Shore)'
  and (select count(*) from fs_partners q where q.name = p.name) = 1
  and not exists (select 1 from fs_partner_activity a where a.summary ilike '%CO6P220MB0338F81E96B1C71B3D462EF6D7422%');

-- 084 Drummond (Stephen's yes to Dec 2 2:30)
insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select p.id, 'email', $s$Mon Nov 30, 2026 7:02 pm CT: Stephen replied to Temeszja Drummond (same thread, subject "Re: Deputy Mayor Humphries suggested we connect: a free DJ class at Rainbow Beach") accepting her offer of Dec 2 at 2:30 pm and a meeting invite; said Albert Harris will be attending; gave phone 312 296 9816. Message-ID: <CO6P220MB0338939CD78CC362E2B9131DD74D2@CO6P220MB0338.NAMP220.PROD.OUTLOOK.COM> [src:msgid-CO6P220MB0338939CD78CC362E2B9131DD74D2]$s$, null, 'stephen@selassiefest.com', 'Stephen Henry', timestamptz '2026-12-01 01:02:12+00'
from fs_partners p
where p.name = 'Chicago Park District: Temeszja Drummond (named by Deputy Mayor Humphries)'
  and (select count(*) from fs_partners q where q.name = p.name) = 1
  and not exists (select 1 from fs_partner_activity a where a.summary ilike '%CO6P220MB0338939CD78CC362E2B9131DD74D2%');

-- 085 M13 automated acknowledgment (inbound)
insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select p.id, 'email', $s$Sun Dec 6, 2026 6:37 pm CST: M13 Graphics automated acknowledgment "Thanks for Contacting M13 Graphics" to stephen@selassiefest.com: message received, they will respond as soon as they can. Not a real reply; Keith MacKenzie's substantive reply came Dec 7 (see earlier entry). Message-ID: <ezlCz5oxTVyzqu0GVIjBXg@geopod-ismtpd-130> [src:msgid-ezlCz5oxTVyzqu0GVIjBXg]$s$, null, 'noreply@m13.com', 'M13 Graphics (automated, do not reply)', timestamptz '2026-12-07 00:37:10+00'
from fs_partners p
where p.name = 'M13 Graphics (display card and cloth printing, Keith MacKenzie)'
  and (select count(*) from fs_partners q where q.name = p.name) = 1
  and not exists (select 1 from fs_partner_activity a where a.summary ilike '%ezlCz5oxTVyzqu0GVIjBXg%');

-- 086 Jackson Park renaming (Grady, Taft Law) under the JPAC row; Mr. Grady has no row
insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select p.id, 'email', $s$Mon Dec 7, 2026 9:33 pm CST: message sent from the stephen@selassiefest.com mailbox to ggrady@taftlaw.com, subject "Jackson Park renaming proposal", written in Al Harris's voice as a Jackson Park Advisory Council member: asks where the renaming effort stands, how South Side residents and community organizations can get involved, and for a 15-minute phone call (312 296 9816). No reply on record. Message-ID: <CO6P220MB0338483C5E84EC233CE2567AD7562@CO6P220MB0338.NAMP220.PROD.OUTLOOK.COM> [src:msgid-CO6P220MB0338483C5E84EC233CE2567AD7562]$s$, null, 'stephen@selassiefest.com', 'Stephen Henry', timestamptz '2026-12-08 03:33:15+00'
from fs_partners p
where p.name = 'Jackson Park Advisory Council (JPAC)'
  and (select count(*) from fs_partners q where q.name = p.name) = 1
  and not exists (select 1 from fs_partner_activity a where a.summary ilike '%CO6P220MB0338483C5E84EC233CE2567AD7562%');

-- 087 Lori Branch
insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select p.id, 'email', $s$Sat Dec 5, 2026 7:32 pm CST: Stephen sent (cc stephen@selassiefest.com) to VintageHouseWNUR@gmail.com, subject "Lori Branch, would you teach one Tuesday at Rainbow Beach?". Guest-instructor invitation: 30 minutes, 5:30 to 6:00 pm, a Tuesday she chooses in 2027; suggested "Mic, MC and Live Lab"; Yes, Maybe or No links to her partner page. Nothing booked until she confirms a date. Message-ID: <CO6P220MB0338DB8B722098D5DF08A52ED7482@CO6P220MB0338.NAMP220.PROD.OUTLOOK.COM> [src:msgid-CO6P220MB0338DB8B722098D5DF08A52ED7482]$s$, null, 'stephen@selassiefest.com', 'Stephen Henry', timestamptz '2026-12-06 01:32:38+00'
from fs_partners p
where p.name = 'Lori Branch (guest woman DJ, one Tuesday)'
  and (select count(*) from fs_partners q where q.name = p.name) = 1
  and not exists (select 1 from fs_partner_activity a where a.summary ilike '%CO6P220MB0338DB8B722098D5DF08A52ED7482%');

-- 088 Giving Others Dreams
insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select p.id, 'email', $s$Fri Nov 27, 2026 10:01 pm CST: Stephen replied from stephen@selassiefest.com to celiac@givingothersdreams.info (Dr. Colon), subject "Re: Rainbow DJ Lab - yes, very interested": offered video Thu Dec 3 10:00 to 11:30 am (preferred) or Tue Dec 8 after 11 am; sent the program one-pager and deck; explained the Lab opens Jan 12, 2027 only after the Park District completes its review and dates stay proposed until then. Message-ID: <CO6P220MB0338CCFE2B4CE3B816CB8BD6D7402@CO6P220MB0338.NAMP220.PROD.OUTLOOK.COM> [src:msgid-CO6P220MB0338CCFE2B4CE3B816CB8BD6D7402]$s$, null, 'stephen@selassiefest.com', 'Stephen Henry', timestamptz '2026-11-28 04:01:18+00'
from fs_partners p
where p.name = 'Giving Others Dreams'
  and (select count(*) from fs_partners q where q.name = p.name) = 1
  and not exists (select 1 from fs_partner_activity a where a.summary ilike '%CO6P220MB0338CCFE2B4CE3B816CB8BD6D7402%');

commit;

-- verify: expect 17 rows after first apply (062 insert is held back, see report)
select p.name, a.created_at, a.by_email, left(a.summary, 60) s
from fs_partner_activity a join fs_partners p on p.id = a.partner_id
where a.summary ilike any (array[
 '%CO6P220MB0338E226936D8B4FDB8F86B0D7422%','%CO6P220MB0338A1E2DE3BE127F2A7C5BAD7422%','%CO6P220MB033819E98795509D56BDAF45D7482%',
 '%CO6P220MB03386FE61A60C49989169B2DD7432%','%CO6P220MB0338014C32F70C70234887E8D74A2%','%CO6P220MB033898E2AF49D457F7923A07D7422%','%CO6P220MB0338804732CA7A158188F26DD7422%',
 '%SJ0P220MB0349FFCD7A774AFDD3F3C0C3D74D2%','%67f9d2ed-7b536701-1796665560-215477187166957-1207369%','%CO6P220MB03382AA29BD04942EC4919BED7422%','%CO6P220MB0338BD5E22BB0558DA05C3E3D7422%',
 '%CO6P220MB0338F81E96B1C71B3D462EF6D7422%','%CO6P220MB0338939CD78CC362E2B9131DD74D2%','%ezlCz5oxTVyzqu0GVIjBXg%','%CO6P220MB0338483C5E84EC233CE2567AD7562%',
 '%CO6P220MB0338DB8B722098D5DF08A52ED7482%','%CO6P220MB0338CCFE2B4CE3B816CB8BD6D7402%'])
order by a.created_at;
