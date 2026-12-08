-- Autopilot, Dec 7, 2026 incoming batch (Algoriddim, Nubian, ASM, Rainbow Cone, UI Health, DCASE, Morningstar, Travis, King Earthquake).
-- Guarded: each activity insert is skipped if its Message-ID fragment is already in any activity; safe to re-run.
begin;

-- P1 Algoriddim
insert into fs_partner_activity(partner_id,kind,summary,by_email,by_name,created_at)
select p.id,'email',$q$Mon Dec 7, 2026 3:34 am CST (09:34:39 UTC): Anais (Algoriddim Support, support@algoriddim.com) replied on ticket #265399 to our Dec 4 "It Is Official!" card: glad the Chicago Park District approved the 2027 programming. Courtesy reply only; no new value, term or deadline; nothing owed by us. [src:msgid-N5L0YE0YZW7_6b167dafa95bd_a5b553846eb31b_sprut@zendesk.com]$q$,'stephen@selassiefest.com','Partner Records Steward (from mail)','2026-12-07 03:34:39-06'
from fs_partners p where p.id='0891b777-3154-49cd-b714-450f7876f95f'
and not exists(select 1 from fs_partner_activity where position(lower('N5L0YE0YZW7_6b167dafa95bd_a5b553846eb31b') in lower(coalesce(summary,'')))>0);
update fs_partners set last_contact_at='2026-12-07 09:34:39+00'
where id='0891b777-3154-49cd-b714-450f7876f95f' and (last_contact_at is null or last_contact_at < '2026-12-07 09:34:39+00');

-- P2 Nubian Marketplace
insert into fs_partner_activity(partner_id,kind,summary,by_email,by_name,created_at)
select p.id,'email',$q$Mon Dec 7, 2026 8:00 am CST (14:00:00 UTC): David Pruitt (Nubian Marketplace, info@nubianmarketplace.com) replied: "The 4 x 6 card looks perfect. I would like 50 of the 4 x 6 counter cards." No other piece requested; no value stated; delivery day not set. We owe 50 printed cards. [src:msgid-CAJ1=SDrNLW7AoiYUPN11jDOqP+=bw5KB2w8TrBHsVgeavdt1bg@mail.gmail.com]$q$,'stephen@selassiefest.com','Partner Records Steward (from mail)','2026-12-07 08:00:00-06'
from fs_partners p where p.id='ac4fe002-2b7b-456e-90a5-223dc1f2254e'
and not exists(select 1 from fs_partner_activity where position(lower('CAJ1=SDrNLW7AoiYUPN11jDOqP+=bw5KB2w8TrBHsVgeavdt1bg') in lower(coalesce(summary,'')))>0);
update fs_partners set ball_with='us',
 commitment=coalesce(commitment,'')||' | Dec 7, 2026: David asked for 50 of the 4 x 6 counter cards.',
 next_step='Print 50 final 4 x 6 counter cards, hand-deliver to Nubian Marketplace, message David the day before, log the delivery (owner Stephen). Draft reply in Claude outputs\drafts-2026-12-07\.',
 next_step_due='2026-12-11', last_contact_at='2026-12-07 14:00:00+00'
where id='ac4fe002-2b7b-456e-90a5-223dc1f2254e' and ball_with='them' and position('Dec 7, 2026: David asked for 50' in coalesce(commitment,''))=0;

-- P3 After School Matters
insert into fs_partner_activity(partner_id,kind,summary,by_email,by_name,created_at)
select p.id,'email',$q$Mon Dec 7, 2026 9:29 am CST (15:29:34 UTC): Khaliyah Cannon (After School Matters RFP Team, rfp@afterschoolmatters.org) congratulated us on the Dec 4 update. Our application can stay on file for a year; the Programs team will reach out by phone or email if interested. No interview, amount or deadline. Ball stays with them; next step unchanged. [src:msgid-CH3PR17MB7148BFD3485AB6667FE9FD9ED2572@CH3PR17MB7148.namprd17.prod.outlook.com]$q$,'stephen@selassiefest.com','Partner Records Steward (from mail)','2026-12-07 09:29:34-06'
from fs_partners p where p.id='ffa174aa-db33-4f38-b21c-af00273717f2'
and not exists(select 1 from fs_partner_activity where position(lower('CH3PR17MB7148BFD3485AB6667FE9FD9ED2572') in lower(coalesce(summary,'')))>0);
update fs_partners set last_contact_at='2026-12-07 15:29:34+00'
where id='ffa174aa-db33-4f38-b21c-af00273717f2' and (last_contact_at is null or last_contact_at < '2026-12-07 15:29:34+00');

-- P4 Rainbow Cone
insert into fs_partner_activity(partner_id,kind,summary,stage_after,by_email,by_name,created_at)
select p.id,'email',$q$Mon Dec 7, 2026 9:59 am CST (15:59:01 UTC): Staci Ybarra (The Original Rainbow Cone, Staci@RainbowCone.com; also Sybarra@Buona.com, (877) 692-8662) offered a standing Benefit Night at any store, booked through their online form; Rainbow Cone returns 20% of the event's sales. NOT booked. She did not answer the truck-stop route, the donation/discount route or the sales-manager questions. [src:msgid-BYAPR01MB4150D31BDE51DCA8D0D0764BAA572@BYAPR01MB4150.prod.exchangelabs.com]$q$,'in_conversation','stephen@selassiefest.com','Partner Records Steward (from mail)','2026-12-07 09:59:01-06'
from fs_partners p where p.id='a3c81e52-7d94-4b6f-a051-2e9f6c4d8b01'
and not exists(select 1 from fs_partner_activity where position(lower('BYAPR01MB4150D31BDE51DCA8D0D0764BAA572') in lower(coalesce(summary,'')))>0);
update fs_partners set stage='in_conversation', ball_with='us',
 commitment='OFFER (not booked): Benefit Night at any Rainbow Cone location via their online form; Rainbow Cone returns 20% of the event''s sales (Staci Ybarra, Dec 7, 2026).',
 next_step='Stephen picks a store and date and completes the Benefit Night form; reply on the two open routes (truck at a Rainbow Wednesday, 300 a night; donation or discount for the Tuesday class). Draft in Claude outputs\drafts-2026-12-07\.',
 next_step_due='2026-12-11', last_contact_at='2026-12-07 15:59:01+00'
where id='a3c81e52-7d94-4b6f-a051-2e9f6c4d8b01' and position('OFFER (not booked): Benefit Night' in coalesce(commitment,''))=0;

-- P5 UI Health / Mile Square
insert into fs_partner_activity(partner_id,kind,summary,by_email,by_name,created_at)
select p.id,'email',$q$Mon Dec 7, 2026 10:47 am CST (16:47:28 UTC): Juan Pablo (JP) Mosqueda (mosqueda@uic.edu) replied to our Dec 4 GO email (to Stephen only; Luis Soto and Ingrid Fowler-Wrather not copied). Asks for time this week to learn about the organization; asked the Audiology Team about offsite hearing screenings, unsure they have equipment; UI Health employs no paramedics (those seen are ambulance crews); has UI Health clinical information to share. We owe a reply with times. [src:msgid-CH3PR13MB6580F8074720D86123F87EF5CA572@CH3PR13MB6580.namprd13.prod.outlook.com]$q$,'stephen@selassiefest.com','Partner Records Steward (from mail)','2026-12-07 10:47:28-06'
from fs_partners p where p.id='a04aaeeb-406c-4fb2-bc7a-43ad2c69e9d7'
and not exists(select 1 from fs_partner_activity where position(lower('CH3PR13MB6580F8074720D86123F87EF5CA572') in lower(coalesce(summary,'')))>0);
update fs_partners set ball_with='us',
 next_step='REPLY OWED to JP Mosqueda: offer 2 to 3 video slots Thu Dec 10 or Fri Dec 11 (he asked for time this week), ask for the UI Health clinical information, note paramedics need another source, cc Soto and Fowler-Wrather. No logo or affiliation without UI Health Marketing approval. Draft in Claude outputs\drafts-2026-12-07\ (Stephen fills slots).',
 next_step_due='2026-12-08', last_contact_at='2026-12-07 16:47:28+00'
where id='a04aaeeb-406c-4fb2-bc7a-43ad2c69e9d7' and ball_with='them';

-- P6 Office of Mayor (Travis Moore-Murray)
insert into fs_partner_activity(partner_id,kind,summary,by_email,by_name,created_at)
select p.id,'email',$q$Mon Dec 7, 2026 2:04 pm CST (20:04:18 UTC): Travis Moore-Murray (Recovery Team Program Manager, Youth Intervention and Prevention, Office of the Mayor and CDPH) replied "Re: Connecting" to selassiefest@gmail.com and Addison Rao, cc Stephen: "Would you by chance have some time on Wednesday? Maybe after 3pm?" (Wed Dec 9). First reply; earlier Dec 3/4 slots passed. We owe a confirmation. Humphries letter of support still unanswered. [src:msgid-DSWPR09MB71689154D992BCD3CFAF3AAD4FBA572@DSWPR09MB716891.namprd09.prod.outlook.com]$q$,'stephen@selassiefest.com','Partner Records Steward (from mail)','2026-12-07 14:04:18-06'
from fs_partners p where p.id='b0678615-8298-438c-9cbd-8cdf20c73110'
and not exists(select 1 from fs_partner_activity where position(lower('DSWPR09MB71689154D992BCD3CFAF3AAD4FBA572') in lower(coalesce(summary,'')))>0);
update fs_partners set ball_with='us',
 next_step='Confirm a Wed Dec 9 video call after 3 pm CT (draft proposes 3:30 pm) with Travis Moore-Murray and Addison Rao, reply-all from the selassiefest@gmail.com thread, cc Stephen; send the link the same day; add the calendar event once confirmed. Humphries letter of support still unanswered. Owner Albert/Stephen.',
 next_step_due='2026-12-08', last_contact_at='2026-12-07 20:04:18+00'
where id='b0678615-8298-438c-9cbd-8cdf20c73110' and ball_with='them';

-- P7 King Earthquake / Good Goblin Productions
insert into fs_partner_activity(partner_id,kind,summary,stage_after,by_email,by_name,created_at)
select p.id,'email',$q$Mon Dec 7, 2026 10:08 pm CST (Dec 8 04:08:46 UTC): Jennifer Latchman-Atkins (Good Goblin Productions, jennyla@goodgoblinproductions.com) sent the King Earthquake EPK (PDF, about 10.9 MB; not summarized) and an open Google folder link (rider, images, live examples; not opened). Claims: King travels with his manager; UK-Chicago flights about $2,500 per ticket; hotel about $1,300 for Jul 22-26; plus ground transport, per diem, fee and her commission. NO FEE GIVEN. She asks whether we have a budget in mind. These are her claims, unverified; no commitment. We owe a reply. [src:msgid-CACO7NGRRhsReAxg3jH+UK00iKe=m8f-JtM=FvaF3sVSjHWwoSA@mail.gmail.com]$q$,'in_conversation','stephen@selassiefest.com','Partner Records Steward (from mail)','2026-12-07 22:08:46-06'
from fs_partners p where p.id='01eb66ed-d800-4f91-8601-82b73a5db884'
and not exists(select 1 from fs_partner_activity where position(lower('CACO7NGRRhsReAxg3jH+UK00iKe=m8f-JtM=FvaF3sVSjHWwoSA') in lower(coalesce(summary,'')))>0);
update fs_partners set stage='in_conversation', ball_with='us',
 next_step='Reply owed to Jennifer Latchman-Atkins: review EPK and rider; ask King Earthquake''s fee, per diem and ground-transport estimates, and whether the fee is flexible for a free community event (SelassieFest is Sat July 24, 2027). Any budget figure is Stephen''s decision; no commitment. Draft in Claude outputs\drafts-2026-12-07\.',
 next_step_due='2026-12-11', last_contact_at='2026-12-08 04:08:46+00'
where id='01eb66ed-d800-4f91-8601-82b73a5db884' and (last_contact_at is null or last_contact_at < '2026-12-08 04:08:46+00');

-- P8 Morningstar Commitment to Chicago Fund (two copies of one email)
insert into fs_partner_activity(partner_id,kind,summary,by_email,by_name,created_at)
select p.id,'email',$q$Mon Dec 7, 2026 12:30 pm CST (18:30:40 UTC; second copy 12:40 pm CST from admin@e-cimpact.com): United Way of Metro Chicago Community Strategy (communityimpact@liveunitedchicago.org) invited us to apply to the Morningstar Commitment to Chicago Fund: grants $100,000 to $400,000 to 3 to 5 organizations; areas Creating Career Pathways and Securing Financial Futures; LOI window Dec 7 to Dec 30, 2026; LOI review Jan 4-13; selected notified Jan 15; full application in e-CImpact Jan 19 to Feb 3, 2027; decisions Mar 8, 2027; grant term Apr 1, 2027 to Mar 30, 2028; info sessions Dec 8 and Dec 15 on Zoom (times not stated); questions to MorningstarChicagoFund@uwchicago.org (domain unverified). Amount to request not decided. [src:msgid-DS3PR10MB997748C13B99E31270B76034B2F7572@DS3PR10MB997748.namprd10.prod.outlook.com] [src:msgid-fYbREBoJQWajrDbSIsvg0Q@geopod-ismtpd-52]$q$,'stephen@selassiefest.com','Partner Records Steward (from mail)','2026-12-07 12:30:40-06'
from fs_partners p where p.id='640f3190-2534-4f7a-9b25-41c23bbd34f0'
and not exists(select 1 from fs_partner_activity where position(lower('DS3PR10MB997748C13B99E31270B76034B2F7572') in lower(coalesce(summary,'')))>0);
update fs_partners set ball_with='us',
 next_step='LOI window is open Dec 7 to Dec 30, 2026: register for the Dec 8 info session (Dec 15 backup), read the LOI Standards, file the LOI the first day possible (not Dec 30). Fit is a stretch (career pathways / financial futures); amount to be set from the LOI Standards. Owner Stephen.',
 next_step_due='2026-12-08', last_contact_at='2026-12-07 18:30:40+00'
where id='640f3190-2534-4f7a-9b25-41c23bbd34f0' and ball_with='them';

-- Grants (notes carry the evidence; grants have no activity table)
update fs_grant_deadlines set next_step='Consult DCASE Dec 9 (top-level questions only: 12-month rule for the Neighborhood Access Program, 2027 call timing). File the annual Performing Arts, Music, Dance and Theater Programming Submissions form (application-preparer drafts, Stephen submits).', notes=coalesce(notes,'')||E'\nDec 7, 2026 10:48 am CST: Laura Trejo Lozano (DCASE Cultural Resources, cc Julie Partynski) replied: LLCs not eligible; Individual Artist Program individuals only; Neighborhood Access Program (NAP) is for cultural event programmers hosting events in their own neighborhood (individual, nonprofit or L3C); CityArts is general operating support for arts-mission nonprofits; no info sessions scheduled; no 1:1 grants time at the Dec 9 Consult DCASE (bring top-level questions); programming route is the annual Performing Arts, Music, Dance and Theater Programming Submissions form (booking not guaranteed). The 12-month incorporation question was NOT answered. [src:msgid-PH8PR09MB102492AA4325F4C3171E70767F2572@PH8PR09MB10249.namprd09.prod.outlook.com]'
where id='bb5d4340-0ec1-4da1-9b19-3ad9734ec5ed' and position('PH8PR09MB102492AA4325F4C3171E70767F2572' in coalesce(notes,''))=0;
update fs_grant_deadlines set next_step='CityArts is general operating support for arts-mission nonprofits: likely weak fit; 12-month question unanswered. Bring top-level questions to Consult DCASE Dec 9.', notes=coalesce(notes,'')||E'\nDec 7, 2026: DCASE (Laura Trejo Lozano) says CityArts is general operating support for arts-mission nonprofits, not project support: likely weak fit; 12-month question unanswered. [src:msgid-PH8PR09MB102492AA4325F4C3171E70767F2572@PH8PR09MB10249.namprd09.prod.outlook.com]'
where id='eef3f6bf-2e42-4503-958b-57c0172063cd' and position('PH8PR09MB102492AA4325F4C3171E70767F2572' in coalesce(notes,''))=0;
update fs_grant_deadlines set notes=coalesce(notes,'')||E'\nDec 7, 2026 9:29 am CST: Khaliyah Cannon (ASM RFP Team) replied that our application can stay on file a year and Programs will reach out if interested. [src:msgid-CH3PR17MB7148BFD3485AB6667FE9FD9ED2572@CH3PR17MB7148.namprd17.prod.outlook.com]'
where id='d52c3cbd-d864-4e9e-a09d-718e08c07460' and position('CH3PR17MB7148BFD3485AB6667FE9FD9ED2572' in coalesce(notes,''))=0;
update fs_grant_deadlines set opens_date=coalesce(opens_date,'2026-12-07'), deadline_date=coalesce(deadline_date,'2026-12-30'),
 next_step='LOI open Dec 7 to Dec 30, 2026 (review Jan 4-13, notify Jan 15, full application Jan 19 to Feb 3, decisions Mar 8, 2027). Register for the Dec 8 info session; file the LOI the first day possible; amount requested to be set from the LOI Standards.',
 next_step_due='2026-12-08',
 notes=coalesce(notes,'')||E'\nDec 7, 2026: invitation from United Way Community Strategy; $100,000-$400,000 grants to 3-5 orgs. [src:msgid-DS3PR10MB997748C13B99E31270B76034B2F7572@DS3PR10MB997748.namprd10.prod.outlook.com] [src:msgid-fYbREBoJQWajrDbSIsvg0Q@geopod-ismtpd-52]'
where id='ed906339-e8cf-42f0-91c5-270a11ef34ac' and position('DS3PR10MB997748C13B99E31270B76034B2F7572' in coalesce(notes,''))=0;

commit;

select 'activity' k, count(*) n from fs_partner_activity where summary ~* '(N5L0YE0YZW7_6b167dafa95bd|CAJ1=SDrNLW7AoiYUPN11jDOqP|CH3PR17MB7148BFD3485AB6667FE9FD9ED2572|BYAPR01MB4150D31BDE51DCA8D0D0764BAA572|CH3PR13MB6580F8074720D86123F87EF5CA572|DSWPR09MB71689154D992BCD3CFAF3AAD4FBA572|CACO7NGRRhsReAxg3jH|DS3PR10MB997748C13B99E31270B76034B2F7572)'
union all select 'grant notes', count(*) from fs_grant_deadlines where notes ~ '(PH8PR09MB102492AA4325F4C3171E70767F2572|CH3PR17MB7148BFD3485AB6667FE9FD9ED2572|DS3PR10MB997748C13B99E31270B76034B2F7572)';
