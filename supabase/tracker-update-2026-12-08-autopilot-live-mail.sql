-- Autopilot, Dec 8, 2026: live Outlook mail not yet logged (Sent Items Dec 5-7, Inbox, Partnered).
-- Guarded by name/src tag; safe to re-run.
begin;

-- 1 Portillo's For Good (approved Nov 24, 2026; no row existed)
insert into fs_partners(name,category,stage,ball_with,email,address,commitment,next_step,next_step_due,last_contact_at,notes)
select 'Portillo''s For Good (fundraiser night, 520 W. Taylor St.)','Fundraiser','confirmed','us','fundraishers@portillos.com',
 '520 W. Taylor St., Chicago, IL',
 'APPROVED fundraiser night (ref PG-40918): Tue Jan 19, 2027, 5:00-8:00 pm, Portillo''s at 520 W. Taylor St. Ras Tafari Inc. gets 20% back of sales from guests who show the flyer, mention us, or use the flyer code on a direct advance PICKUP order (drive-thru guests must tell the first order-taker). $200 minimum fundraising sales required to receive a donation. Gift cards, delivery and third-party apps excluded; catering counts.',
 'Promote the night with the attached Portillo''s flyer (code on it) starting Mon Jan 4, 2027; after Jan 19 send photos to fundraishers@portillos.com. Owner Stephen. Local notes: Claude outputs\portillos\.',
 '2027-01-04','2026-11-24 14:40:00+00',
 'Approval email Tue Nov 24, 2026 8:40 am from Portillo''s Fundraising Team (Laura), fundraishers@portillos.com, to stephen@selassiefest.com. Attachments: Fundraiser FAQs 5-8pm.pdf, Stephen Henry Ras Tafari Inc. 520 W. Taylor St. flyer pdf (opened: facts above). Spanish flyer available on request. Photos may be used by Portillo''s for promotion.'
where not exists(select 1 from fs_partners where name ilike 'Portillo%For Good%');
update fs_partners set email='fundraisers@portillos.com' where name ilike 'Portillo%For Good%' and email='fundraishers@portillos.com';
update fs_partners set next_step=replace(next_step,'fundraishers@','fundraisers@') where name ilike 'Portillo%For Good%';
insert into fs_partner_activity(partner_id,kind,summary,stage_after,by_email,by_name,created_at)
select p.id,'email',$q$Tue Nov 24, 2026 8:40 am CST (14:40 UTC): Portillo's Fundraising Team (Laura, fundraisers@portillos.com) APPROVED our fundraiser night, request ref PG-40918: Tue Jan 19, 2027, 5:00-8:00 pm at Portillo's, 520 W. Taylor St., Chicago. 20% back on flyer, mention or digital-code pickup orders; $200 minimum sales; flyer and FAQ PDFs attached. [src:portillos-for-good-2026-11-24-PG-40918]$q$,'confirmed','stephen@selassiefest.com','Autopilot (from live Outlook Partnered)','2026-11-24 08:40:00-06'
from fs_partners p where p.name ilike 'Portillo%For Good%'
and not exists(select 1 from fs_partner_activity where summary like '%[src:portillos-for-good-2026-11-24-PG-40918]%');

-- 2 David Meerman Scott (1980 Stanley Theatre photo)
insert into fs_partners(name,category,stage,ball_with,email,address,contacts,commitment,next_step,next_step_due,last_contact_at,notes)
select 'David Meerman Scott (1980 Stanley Theatre photo permission)','Marley / Heritage','confirmed','us','david@freshspot.com',
 'Freshspot Marketing LLC, 32 Turning Mill Road, Lexington, MA 02420',
 '[{"name":"David Meerman Scott","role":"Photographer; david@davidmeermanscott.com and david@freshspot.com; site davidmeermanscott.com"}]'::jsonb,
 'PERMISSION GRANTED, no charge (Dec 7, 2026): use of his 1980 Stanley Theatre photo at SelassieFest 2027; we may link to davidmeermanscott.com. His two asks: (1) email him the restored version, (2) send him a patch. Optional: he sells signed unframed 8x12 prints (about 12x16 with border) for $250 shipped by FedEx; multiples negotiable. He asks that this private email not be shared on social networks unless cleared with him first.',
 'Reply to David (Greetings opening, thread to his Dec 7 message): thank him, attach the restored photo, ask where to mail the patch (his Lexington MA address is on file), credit him with a link to davidmeermanscott.com, and ask for clearance before any social post. Draft in Claude outputs\drafts-2026-12-08\. Stephen sends.',
 '2026-12-11','2026-12-07 13:48:00+00',
 'Stephen asked permission Sun Dec 6, 2026 8:19 pm CT; David replied Mon Dec 7, 2026 7:48 am CT. Attachment from David: signed-print price sheet. He plans to put July 24, 2027 in his calendar and may come.'
where not exists(select 1 from fs_partners where name ilike 'David Meerman Scott%');
insert into fs_partner_activity(partner_id,kind,summary,stage_after,by_email,by_name,created_at)
select p.id,'email',$q$Sun Dec 6, 2026 8:19 pm CST: Stephen emailed David Meerman Scott (david@DavidMeermanScott.com) asking permission to show his 1980 Stanley Theatre photo at SelassieFest 2027 (Sat July 24, 2027, Main Stage, Rainbow Beach). [src:sent-2026-12-06-2019CT-meerman-scott]$q$,'reached_out','stephen@selassiefest.com','Autopilot (from live Outlook Sent Items)','2026-12-06 20:19:00-06'
from fs_partners p where p.name ilike 'David Meerman Scott%'
and not exists(select 1 from fs_partner_activity where summary like '%[src:sent-2026-12-06-2019CT-meerman-scott]%');
insert into fs_partner_activity(partner_id,kind,summary,stage_after,by_email,by_name,created_at)
select p.id,'email',$q$Mon Dec 7, 2026 7:48 am CST (13:48 UTC): David Meerman Scott (david@freshspot.com) replied: yes, no charge, link to davidmeermanscott.com. Asks: email him the restored version; send him a patch. Offers signed 8x12 prints at $250 shipped (not requested by us; multiples negotiable). Do not share his private email on social without clearing it. He has the date in his calendar and may attend. We owe: restored photo, a patch, a reply. [src:meerman-scott-2026-12-07-0748CT]$q$,'confirmed','stephen@selassiefest.com','Autopilot (from live Outlook Inbox)','2026-12-07 07:48:00-06'
from fs_partners p where p.name ilike 'David Meerman Scott%'
and not exists(select 1 from fs_partner_activity where summary like '%[src:meerman-scott-2026-12-07-0748CT]%');

-- 3 Smartpress (collector edition quote)
insert into fs_partners(name,category,stage,ball_with,email,commitment,next_step,next_step_due,last_contact_at,notes)
select 'Smartpress (300-piece collector edition quote)','Printing','reached_out','us','customerservice@smartpress.com',
 'No quote yet. Request: custom quote and physical proof for 300 keepsakes reproducing the Stanley Theatre backstage pass (Marley and the Wailers, Sept 23, 1980).',
 'Submit the custom quote request at smartpress.com/pages/custom-quote (support chat said a sales rep then replies within 24 business hours). Use David Meerman Scott permission (granted Dec 7, no charge) before ordering. Owner Stephen.',
 '2026-12-09','2026-12-07 17:46:00+00',
 'Support chat (Emma) replied Mon Dec 7, 2026 11:46 am CST via Intercom; transcript email from operator@support-chat Intercom.'
where not exists(select 1 from fs_partners where name ilike 'Smartpress%');
insert into fs_partner_activity(partner_id,kind,summary,stage_after,by_email,by_name,created_at)
select p.id,'email',$q$Sun Dec 6, 2026 6:40 pm CST: Stephen emailed customerservice@smartpress.com asking a custom quote and physical proof for 300 collector keepsakes (Stanley Theatre backstage pass). Mon Dec 7 11:46 am CST: Emma (Smartpress support chat) replied: submit the custom quote form (smartpress.com/pages/custom-quote); a sales rep contacts us within 24 business hours. No price. [src:smartpress-2026-12-06-1840CT-and-chat-2026-12-07-1146CT]$q$,'reached_out','stephen@selassiefest.com','Autopilot (from live Outlook)','2026-12-07 11:46:00-06'
from fs_partners p where p.name ilike 'Smartpress%'
and not exists(select 1 from fs_partner_activity where summary like '%[src:smartpress-2026-12-06-1840CT-and-chat-2026-12-07-1146CT]%');

-- 4 Seven guest-instructor invitations sent Sat Dec 5, 2026 (Outlook Sent Items), no rows existed
create temporary table _dj(name text, em text, t timestamptz, extra text) on commit drop;
insert into _dj values
('BLU 9 (guest woman DJ, one Tuesday)','blu9chicago@gmail.com','2026-12-05 19:30:00-06',''),
('DJ Heather (guest woman DJ, one Tuesday)','hello@djheatherchicago.com','2026-12-05 19:30:00-06',''),
('DJ Lady D (guest woman DJ, one Tuesday)','thedjladyd@gmail.com','2026-12-05 19:31:00-06',''),
('Lori Branch (guest woman DJ, one Tuesday)','VintageHouseWNUR@gmail.com','2026-12-05 19:32:00-06',''),
('Rae Chardonnay (guest woman DJ, one Tuesday)','contact@raechardonnay.com','2026-12-05 19:33:00-06',' Auto-reply received Dec 5 7:33 pm: "away from emails until 8/20" (stale vacation text; not a decline).'),
('Showbiz Shelly (guest woman voice, one Tuesday)','media@showbizshelly.com','2026-12-05 19:34:00-06',''),
('Colette (guest woman DJ, one Tuesday; via booking contact Nneka)','nneka@aptentertainment.com','2026-12-05 19:35:00-06',' Sent to Colette''s booking contact, asked to pass it on; mentions DJ Heather was invited separately.');
insert into fs_partners(name,category,stage,ball_with,email,commitment,next_step,next_step_due,last_contact_at,notes)
select d.name,'Guest DJ','reached_out','them',d.em,
 'Invitation (not booked): one Tuesday as the weekly guest woman instructor at the Rainbow DJ Lab, 30 minutes 5:30-6:00 pm, a Tuesday of their choice in 2027. Nothing is booked until they confirm a date. No fee stated in the email.',
 'Watch for a Yes, Maybe or No on their personal page or by reply. If nothing by Fri Dec 18, 2026, draft one short follow-up (Greetings opening) from Outlook for Stephen to send; log the reply.',
 '2026-12-18',d.t,
 'Sent Sat Dec 5, 2026 from stephen@selassiefest.com (cc Stephen). Email says the Chicago Park District approved us in writing Dec 3, 2026 and the Lab opens Jan 12, 2027 at Rainbow Beach Park.'||d.extra
from _dj d where not exists(select 1 from fs_partners p where lower(p.email)=lower(d.em));
insert into fs_partner_activity(partner_id,kind,summary,stage_after,by_email,by_name,created_at)
select p.id,'email','Sat Dec 5, 2026 '||to_char(d.t at time zone 'America/Chicago','HH12:MI am')||' CST: Stephen SENT from stephen@selassiefest.com to '||d.em||' the guest-instructor invitation "would you teach one Tuesday at Rainbow Beach?": 30 minutes, 5:30-6:00 pm, a Tuesday of their choice in 2027, Yes/Maybe/No on a personal page; nothing booked until a date is confirmed.'||d.extra||' [src:guest-dj-invite-2026-12-05-'||lower(d.em)||']','reached_out','stephen@selassiefest.com','Autopilot (from live Outlook Sent Items)',d.t
from _dj d join fs_partners p on lower(p.email)=lower(d.em)
where not exists(select 1 from fs_partner_activity a where a.summary like '%[src:guest-dj-invite-2026-12-05-'||lower(d.em)||']%');

-- 5 JPAC row: Dec 7 Sent Items note (parked row, stays parked)
insert into fs_partner_activity(partner_id,kind,summary,by_email,by_name,created_at)
select p.id,'email',$q$Mon Dec 7, 2026 9:33 pm CST: a message went from the stephen@selassiefest.com mailbox to ggrady@taftlaw.com, subject "Jackson Park renaming proposal", written in Al Harris's voice as a Jackson Park Advisory Council member asking for a 15-minute call on where the effort stands and how South Side residents and organizations can get involved. Not a Rainbow Beach / Full Spectrum ask; row stays parked. [src:sent-2026-12-07-2133CT-ggrady-taftlaw]$q$,'stephen@selassiefest.com','Autopilot (from live Outlook Sent Items)','2026-12-07 21:33:00-06'
from fs_partners p where p.id='533eb164-0103-4f9a-80b4-e7e4f1333ba5'
and not exists(select 1 from fs_partner_activity where summary like '%[src:sent-2026-12-07-2133CT-ggrady-taftlaw]%');

commit;
select (select count(*) from fs_partner_activity where summary like '%[src:%2026-12-0%' and created_at>'2026-11-23' and by_name like 'Autopilot (from live%') acts,
 (select count(*) from fs_partners where name ilike 'Portillo%For Good%' or name ilike 'David Meerman%' or name ilike 'Smartpress%' or category='Guest DJ') rows;
