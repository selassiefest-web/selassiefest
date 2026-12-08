-- Slice A (steward-A): add Message-ID-bearing activity entries for Outlook items already logged by sender+date+substance (18), plus the Rae Chardonnay auto-reply (040, not yet an activity row) and a grant-notes Message-ID for A Better Chicago (023).
-- NOT APPLIED. Re-runnable: every insert guarded on summary ILIKE '%<Message-ID local part>%'. No partner row fields changed (existing next steps and dates are current).
-- File times in the Outlook export are UTC; created_at uses them as UTC.
begin;

-- 000: City of Chicago: Stender Von Oehsen (named by Deputy Mayor Humphries)
insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select p.id, 'email', $s$Wed Nov 25, 2026 12:17 PM CT: Stephen SENT to Stender.VonOehsen@cityofchicago.org, subject "Deputy Mayor Humphries suggested we connect: a free DJ class for South Side youth": intro after the Humphries meeting, free Tuesday DJ class opening Jan 12, 2027 at the Rainbow Beach fieldhouse, pitch deck link, ask for a 15-minute video call on how the City connects youth to out-of-school programs. Same send as the earlier afternoon entry; this entry adds the Message-ID. No reply yet. Message-ID: <CO6P220MB03380275C0D2E52A75160FABD7432@CO6P220MB0338.NAMP220.PROD.OUTLOOK.COM> [src:steward-A-000]$s$, null, 'stephen@selassiefest.com', 'partner-records-steward', timestamptz '2026-11-25 18:17:38+00'
from fs_partners p where p.name = $n$City of Chicago: Stender Von Oehsen (named by Deputy Mayor Humphries)$n$
and not exists (select 1 from fs_partner_activity a where a.summary ilike '%CO6P220MB03380275C0D2E52A75160FABD7432%');

-- 001: DJ Lady D (guest woman DJ, one Tuesday)
insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select p.id, 'email', $s$Sat Dec 5, 2026 7:31 PM CT: Stephen SENT to thedjladyd@gmail.com (cc stephen@selassiefest.com), subject "DJ Lady D, would you teach one Tuesday at Rainbow Beach?": guest-instructor invitation, 30 minutes 5:30-6:00 pm on a Tuesday she chooses in 2027, Yes/Maybe/No links, nothing booked until she confirms a date. Same send as the Dec 5 entry; this entry adds the Message-ID (the Outlook export holds it twice, Sent Items indexes 001 and 046). Message-ID: <CO6P220MB0338DF537738F39BC3E77090D7482@CO6P220MB0338.NAMP220.PROD.OUTLOOK.COM> [src:steward-A-001]$s$, null, 'stephen@selassiefest.com', 'partner-records-steward', timestamptz '2026-12-06 01:31:59+00'
from fs_partners p where p.name = $n$DJ Lady D (guest woman DJ, one Tuesday)$n$
and not exists (select 1 from fs_partner_activity a where a.summary ilike '%CO6P220MB0338DF537738F39BC3E77090D7482%');

-- 006: Chicago Park District: Temeszja Drummond (named by Deputy Mayor Humphries)
insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select p.id, 'email', $s$Mon Nov 30, 2026 7:08 PM CT: Stephen ACCEPTED (calendar response, empty body) to Temeszja.Drummond@ChicagoParkDistrict.com, subject "Accepted: Free DJ class at Rainbow Beach": acceptance of her Teams invite for Wed Dec 2, 2026, 2:30-3:00 pm CT. Same event as the Nov 30 7:08 pm CT meeting entry; this entry adds the Message-ID. Message-ID: <CO6P220MB0338A52D428A5200C167132DD74D2@CO6P220MB0338.NAMP220.PROD.OUTLOOK.COM> [src:steward-A-006]$s$, null, 'stephen@selassiefest.com', 'partner-records-steward', timestamptz '2026-12-01 01:08:47+00'
from fs_partners p where p.name = $n$Chicago Park District: Temeszja Drummond (named by Deputy Mayor Humphries)$n$
and not exists (select 1 from fs_partner_activity a where a.summary ilike '%CO6P220MB0338A52D428A5200C167132DD74D2%');

-- 012: Ableton
insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select p.id, 'email', $s$Sun Dec 6, 2026 1:31 PM CT: Stephen SENT (To field blank in the export, cc stephen@selassiefest.com), subject "Partnership: Ableton Live for the Rainbow DJ Lab, free youth music program at Rainbow Beach": asks for free Live Intro licenses, a named production-software partnership, and help making Live and Audima Sway work together; offers to work with their marketing team; short reply or 15-minute video call. Same send as the Dec 6 entry; this entry adds the Message-ID. No reply yet. Message-ID: <CO6P220MB033812B5263AB719BEE74F01D7482@CO6P220MB0338.NAMP220.PROD.OUTLOOK.COM> [src:steward-A-012]$s$, null, 'stephen@selassiefest.com', 'partner-records-steward', timestamptz '2026-12-06 19:31:37+00'
from fs_partners p where p.name = $n$Ableton$n$
and not exists (select 1 from fs_partner_activity a where a.summary ilike '%CO6P220MB033812B5263AB719BEE74F01D7482%');

-- 018: Giving Others Dreams
insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select p.id, 'email', $s$Fri Nov 27, 2026 9:44 PM CT: Stephen SENT to celiac@givingothersdreams.info, subject "Re: Rainbow DJ Lab - yes, very interested", replying to Dr. Dame Celia Colon (Nov 27, 9:22 am CT): proposed a 15-minute video call Tue Dec 1 12:30 pm CT, Thu Dec 3 10:30 am CT or Tue Dec 8 11:30 am CT, program one-pager link, said the Jan 12, 2027 opening depends on Park District review and he will tell her the day that changes, offered to work with her team on describing the class to parents. Same send as the Nov 27 9:44 pm CT entry; this entry adds the Message-ID. Message-ID: <CO6P220MB03383351EF1B79E8DAF0FFCAD7402@CO6P220MB0338.NAMP220.PROD.OUTLOOK.COM> [src:steward-A-018]$s$, null, 'stephen@selassiefest.com', 'partner-records-steward', timestamptz '2026-11-28 03:44:58+00'
from fs_partners p where p.name = $n$Giving Others Dreams$n$
and not exists (select 1 from fs_partner_activity a where a.summary ilike '%CO6P220MB03383351EF1B79E8DAF0FFCAD7402%');

-- 019: Colette (guest woman DJ, one Tuesday; via booking contact Nneka)
insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select p.id, 'email', $s$Sat Dec 5, 2026 7:35 PM CT: Stephen SENT to nneka@aptentertainment.com (cc stephen@selassiefest.com), subject "For Colette: would she teach one Tuesday at Rainbow Beach?": invitation passed through her booking contact, 30 minutes 5:30-6:00 pm on a Tuesday she chooses in 2027, Yes/Maybe/No links; mentions DJ Heather got her own invitation. Same send as the Dec 5 entry; this entry adds the Message-ID. Message-ID: <CO6P220MB0338D4981C636314D90B9FC8D7482@CO6P220MB0338.NAMP220.PROD.OUTLOOK.COM> [src:steward-A-019]$s$, null, 'stephen@selassiefest.com', 'partner-records-steward', timestamptz '2026-12-06 01:35:04+00'
from fs_partners p where p.name = $n$Colette (guest woman DJ, one Tuesday; via booking contact Nneka)$n$
and not exists (select 1 from fs_partner_activity a where a.summary ilike '%CO6P220MB0338D4981C636314D90B9FC8D7482%');

-- 024: John Walt Foundation
insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select p.id, 'email', $s$Thu Nov 26, 2026 1:58 PM CT: Stephen SENT to nachellep@johnwaltfoundation.org, subject "Young musicians on the South Side: 15 minutes by video?": intro to the free Rainbow DJ Lab (opens Jan 12, 2027, Tuesdays 4-6 pm, Rainbow Beach fieldhouse), deck link, ask for a 15-minute video call to learn from their workshops and apprenticeships. Same send as the Nov 26 1:58 PM CT entry; this entry adds the Message-ID. No reply yet. Message-ID: <CO6P220MB03381FE9943E0A7F824F51A3D7422@CO6P220MB0338.NAMP220.PROD.OUTLOOK.COM> [src:steward-A-024]$s$, null, 'stephen@selassiefest.com', 'partner-records-steward', timestamptz '2026-11-26 19:58:36+00'
from fs_partners p where p.name = $n$John Walt Foundation$n$
and not exists (select 1 from fs_partner_activity a where a.summary ilike '%CO6P220MB03381FE9943E0A7F824F51A3D7422%');

-- 028: Shine On Chicago
insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select p.id, 'email', $s$Thu Nov 26, 2026 1:56 PM CT: Stephen SENT to jim@shineonchicago.com, subject "Teen media makers and a free summer music series: 15 minutes by video?": intro to the Rainbow DJ Lab and Rainbow Wednesdays, deck link, ask for a 15-minute video call and whether Shine On students might photograph and film the summer nights. Same send as the Nov 26 1:56 PM CT entry; this entry adds the Message-ID. No reply yet. Message-ID: <CO6P220MB033852662BF32344D2623FDDD7422@CO6P220MB0338.NAMP220.PROD.OUTLOOK.COM> [src:steward-A-028]$s$, null, 'stephen@selassiefest.com', 'partner-records-steward', timestamptz '2026-11-26 19:56:30+00'
from fs_partners p where p.name = $n$Shine On Chicago$n$
and not exists (select 1 from fs_partner_activity a where a.summary ilike '%CO6P220MB033852662BF32344D2623FDDD7422%');

-- 029: United Way of Metro Chicago (Chicago BridgeBuilders Fund)
insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select p.id, 'email', $s$Thu Dec 3, 2026 6:31 PM CT: Stephen SENT to communityimpact@liveunitedchicago.org, subject "Re: Chicago BridgeBuilders Fund: when does the next cohort open?", replying to Kyle Landgraf (Nov 30): e-CImpact account created and approved Dec 3, Lab opens Jan 12, 2027, asks whether an organization incorporated June 2026 can apply directly or needs a fiscal sponsor. Landgraf said (Nov 30) the next cohort application opens late summer 2027 and the 2026 guidelines were attached as a reference. Same send as the Dec 3 6:31 pm CT entry; this entry adds the Message-ID. Their answer is the next event. Message-ID: <CO6P220MB033850EFF9BDE4993695470CD74B2@CO6P220MB0338.NAMP220.PROD.OUTLOOK.COM> [src:steward-A-029]$s$, null, 'stephen@selassiefest.com', 'partner-records-steward', timestamptz '2026-12-04 00:31:31+00'
from fs_partners p where p.name = $n$United Way of Metro Chicago (Chicago BridgeBuilders Fund)$n$
and not exists (select 1 from fs_partner_activity a where a.summary ilike '%CO6P220MB033850EFF9BDE4993695470CD74B2%');

-- 030: AlphaTheta / Pioneer DJ
insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select p.id, 'email', $s$Thu Dec 3, 2026 4:04 PM CT: Stephen SENT (signed Albert Harris, Secretary) to israel.rodriguez@alphatheta.com, subject "Re: Following up: Start From Scratch in Chicago": the Lab chose the XDJ-AN for all 13 stations, opening Jan 12, 2027; awaiting Chicago Park District approval before purchase and will write when it arrives so the order can be placed. No dollar amounts, no publicity. Same send as the Dec 3 4:04 pm CT entry; this entry adds the Message-ID. Private arrangement. Message-ID: <CO6P220MB0338CB15779C2F696818B2C4D74D2@CO6P220MB0338.NAMP220.PROD.OUTLOOK.COM> [src:steward-A-030]$s$, null, 'stephen@selassiefest.com', 'partner-records-steward', timestamptz '2026-12-03 22:04:16+00'
from fs_partners p where p.name = $n$AlphaTheta / Pioneer DJ$n$
and not exists (select 1 from fs_partner_activity a where a.summary ilike '%CO6P220MB0338CB15779C2F696818B2C4D74D2%');

-- 031: Chicago Park District: Temeszja Drummond (named by Deputy Mayor Humphries)
insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select p.id, 'email', $s$Wed Nov 25, 2026 12:15 PM CT: Stephen SENT to temeszja.drummond@chicagoparkdistrict.com, subject "Deputy Mayor Humphries suggested we connect: a free DJ class at Rainbow Beach": intro, free Tuesday DJ class opening Jan 12, 2027, Rainbow Wednesdays, deck link, ask for a 15-minute video call, offer to work with her team on recognition. Same send as the Nov 25 entry; this entry adds the Message-ID. She replied Nov 30 (logged). Message-ID: <CO6P220MB033820A3A4A7B91F64CDFB3CD7432@CO6P220MB0338.NAMP220.PROD.OUTLOOK.COM> [src:steward-A-031]$s$, null, 'stephen@selassiefest.com', 'partner-records-steward', timestamptz '2026-11-25 18:15:48+00'
from fs_partners p where p.name = $n$Chicago Park District: Temeszja Drummond (named by Deputy Mayor Humphries)$n$
and not exists (select 1 from fs_partner_activity a where a.summary ilike '%CO6P220MB033820A3A4A7B91F64CDFB3CD7432%');

-- 033: Prestige Sound International (owned by Stephen Henry: RELATED PARTY)
insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select p.id, 'email', $s$Sun Dec 6, 2026 8:21 PM CT: Stephen SENT to the four non-recused directors (Paul Kelly, Albert Harris, Craig Rainford, Marlon Reid), subject "Board review: Prestige Sound International and the Rainbow DJ Lab Strengths Map (Stephen recused)": asks them to decide (1) the conflict-of-interest disclosure line, (2) the Strengths Map next-steps menu with Prestige never first and never alone, (3) the guardrails; reply to all with Approve, Approve with changes, or Do not approve by Sun Dec 20, 2026; Albert records the vote and Stephen leaving and returning in the minutes (Appendix C); Appendix A disclosure within 14 days of approval. Nothing public until approved. Same send as the Dec 6 8:21 PM CT entry; this entry adds the Message-ID. Message-ID: <CO6P220MB03389226C2D1AC83A25B4F85D7572@CO6P220MB0338.NAMP220.PROD.OUTLOOK.COM> [src:steward-A-033]$s$, null, 'stephen@selassiefest.com', 'partner-records-steward', timestamptz '2026-12-07 02:21:43+00'
from fs_partners p where p.name = $n$Prestige Sound International (owned by Stephen Henry: RELATED PARTY)$n$
and not exists (select 1 from fs_partner_activity a where a.summary ilike '%CO6P220MB03389226C2D1AC83A25B4F85D7572%');

-- 034: Rae Chardonnay (guest woman DJ, one Tuesday)
insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select p.id, 'email', $s$Sat Dec 5, 2026 7:33 PM CT: Stephen SENT to contact@raechardonnay.com (cc stephen@selassiefest.com), subject "Rae Chardonnay, would you teach one Tuesday at Rainbow Beach?": guest-instructor invitation, 30 minutes 5:30-6:00 pm on a Tuesday she chooses in 2027, Yes/Maybe/No links, nothing booked until she confirms a date. Same send as the Dec 5 entry; this entry adds the Message-ID. Message-ID: <CO6P220MB033838E53A58E1D5A35454F3D7482@CO6P220MB0338.NAMP220.PROD.OUTLOOK.COM> [src:steward-A-034]$s$, null, 'stephen@selassiefest.com', 'partner-records-steward', timestamptz '2026-12-06 01:33:14+00'
from fs_partners p where p.name = $n$Rae Chardonnay (guest woman DJ, one Tuesday)$n$
and not exists (select 1 from fs_partner_activity a where a.summary ilike '%CO6P220MB033838E53A58E1D5A35454F3D7482%');

-- 040: Rae Chardonnay (guest woman DJ, one Tuesday)
insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select p.id, 'email', $s$Sat Dec 5, 2026 7:33 PM CT: AUTO-REPLY from contact@raechardonnay.com, subject "Inquiry received. What's next? Re: Rae Chardonnay, would you teach one Tuesday at Rainbow Beach?": says she is away from email until 8/20 and will respond when back online. Stale vacation text, not a decline and not a personal reply. Ball stays with them; the Dec 18 follow-up step stands. Message-ID in this summary is the auto-reply's own. Message-ID: <CAB1trW6+SumDwuLpYGcvk3J9JTrdfnZL4OXJWDHdjJM+tkpMaw@mail.gmail.com> [src:steward-A-040]$s$, null, 'contact@raechardonnay.com', 'partner-records-steward', timestamptz '2026-12-06 01:33:24+00'
from fs_partners p where p.name = $n$Rae Chardonnay (guest woman DJ, one Tuesday)$n$
and not exists (select 1 from fs_partner_activity a where a.summary ilike '%CAB1trW6+SumDwuLpYGcvk3J9JTrdfnZL4OXJWDHdjJM+tkpMaw%');

-- 039: Boys & Girls Clubs of Chicago (central office)
insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select p.id, 'email', $s$Thu Nov 26, 2026 2:02 PM CT: Stephen SENT to info@bgcc.org, subject "Is a Boys & Girls Club serving South Shore? A free DJ class nearby": asks whether any club or school-based site serves South Shore or South Chicago now (older listings showed 1733 E. 75th St. and LEARN South Chicago) and who to speak with; deck link; short reply or 15-minute video call. Same send as the Nov 26 2:02 PM CT entry; this entry adds the Message-ID. No reply yet. Message-ID: <CO6P220MB03384F33CBC0CD31F5F5D3C6D7422@CO6P220MB0338.NAMP220.PROD.OUTLOOK.COM> [src:steward-A-039]$s$, null, 'stephen@selassiefest.com', 'partner-records-steward', timestamptz '2026-11-26 20:02:07+00'
from fs_partners p where p.name = $n$Boys & Girls Clubs of Chicago (central office)$n$
and not exists (select 1 from fs_partner_activity a where a.summary ilike '%CO6P220MB03384F33CBC0CD31F5F5D3C6D7422%');

-- 041: Boys & Girls Clubs of Chicago - LEARN South Chicago Club
insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select p.id, 'email', $s$Thu Nov 26, 2026 2:03 PM CT: Stephen SENT to contactus@learncharter.org (attn Cheron McMath), subject "Attn Cheron McMath: a free DJ class for LEARN South Chicago students": asks to be pointed to whoever coordinates after-school or enrichment programs at LEARN South Chicago; Lab details and deck link; 15-minute video call. Same send as the Nov 26 2:03 PM CT entry; this entry adds the Message-ID. No reply yet. Message-ID: <CO6P220MB03380FD1C89D7C0F0A867AB5D7422@CO6P220MB0338.NAMP220.PROD.OUTLOOK.COM> [src:steward-A-041]$s$, null, 'stephen@selassiefest.com', 'partner-records-steward', timestamptz '2026-11-26 20:03:50+00'
from fs_partners p where p.name = $n$Boys & Girls Clubs of Chicago - LEARN South Chicago Club$n$
and not exists (select 1 from fs_partner_activity a where a.summary ilike '%CO6P220MB03380FD1C89D7C0F0A867AB5D7422%');

-- 043: Phalanx Family Services
insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select p.id, 'email', $s$Thu Nov 26, 2026 1:53 PM CT: Stephen SENT to info@phalanxgrpservices.org, subject "A free DJ class for Far South Side youth: 15 minutes by video?": intro to the free Rainbow DJ Lab and Rainbow Wednesdays, deck link, ask for a 15-minute video call on how the families they serve could join. Same send as the Nov 26 1:53 PM CT entry; this entry adds the Message-ID. No reply yet. Message-ID: <CO6P220MB03384E3F754B5D8454430523D7422@CO6P220MB0338.NAMP220.PROD.OUTLOOK.COM> [src:steward-A-043]$s$, null, 'stephen@selassiefest.com', 'partner-records-steward', timestamptz '2026-11-26 19:53:20+00'
from fs_partners p where p.name = $n$Phalanx Family Services$n$
and not exists (select 1 from fs_partner_activity a where a.summary ilike '%CO6P220MB03384E3F754B5D8454430523D7422%');

-- 047: Chicago Youth Centers: Rebecca K. Crown Center
insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select p.id, 'email', $s$Thu Nov 26, 2026 2:05 PM CT: Stephen SENT to thomasina.bolling@chicagoyouthcenters.org, cc lanise.reed@chicagoyouthcenters.org, subject "A free DJ class for South Shore children, and your recording studio": follow-up to his October note, addressed to the Out-of-School Time Program Manager at the Rebecca K. Crown Youth Center; mentions their recording and editing studio; Lab details, deck link, 15-minute video call. Same send as the Nov 26 2:05 PM CT entry; this entry adds the Message-ID. No reply yet. Message-ID: <CO6P220MB0338526501D52FA024BB0EBCD7422@CO6P220MB0338.NAMP220.PROD.OUTLOOK.COM> [src:steward-A-047]$s$, null, 'stephen@selassiefest.com', 'partner-records-steward', timestamptz '2026-11-26 20:05:58+00'
from fs_partners p where p.name = $n$Chicago Youth Centers: Rebecca K. Crown Center$n$
and not exists (select 1 from fs_partner_activity a where a.summary ilike '%CO6P220MB0338526501D52FA024BB0EBCD7422%');

-- 053: Project Exploration (My CHI. My Future. Community Anchor, Austin)
insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select p.id, 'email', $s$Wed Nov 25, 2026 12:14 PM CT: Stephen SENT to jwilliams@projectexploration.org, subject "Deputy Mayor Humphries suggested we connect: a teen beach party at Rainbow Beach in 2027": references the Aug 19 North Avenue Beach teen party (20 youth employees, Sun-Times account), the Lab, a hoped-for youth-led teen beach party in 2027 if the Park District approves; asks for a 15-minute video call and, if willing, the site plan, run of show, staffing and transportation plan, budget and debrief; deck link. Same send as the Nov 25 entry (also logged on the MCMF South Shore and Citywide row); this entry adds the Message-ID. No reply yet. Message-ID: <CO6P220MB03386055B8F6C66A5B73E4A4D7432@CO6P220MB0338.NAMP220.PROD.OUTLOOK.COM> [src:steward-A-053]$s$, null, 'stephen@selassiefest.com', 'partner-records-steward', timestamptz '2026-11-25 18:14:38+00'
from fs_partners p where p.name = $n$Project Exploration (My CHI. My Future. Community Anchor, Austin)$n$
and not exists (select 1 from fs_partner_activity a where a.summary ilike '%CO6P220MB03386055B8F6C66A5B73E4A4D7432%');

-- 023: A Better Chicago is a GRANT-ONLY record (no fs_partners row). Append Message-ID to the grant notes (grants-awards-steward owns the row).
update fs_grant_deadlines set notes = coalesce(notes,'') || $s$
[2026-11-26][src:steward-A-023] Follow-up to grants@abetterchicago.org SENT Nov 26, 2026 2:31 PM CT (20:31:01 UTC), subject "Following up: Ras Tafari Inc. interest, free DJ classes for South Side youth", deck link, 15-minute video call ask. Message-ID: <CO6P220MB0338C71AF0EBFC57BB26B64FD7422@CO6P220MB0338.NAMP220.PROD.OUTLOOK.COM>$s$
where id = '9d279d3a-a048-4c95-ac29-af9df6c8a77f' and funder = 'A Better Chicago' and coalesce(notes,'') not ilike '%CO6P220MB0338C71AF0EBFC57BB26B64FD7422%';

commit;

-- Verify: expect 19 activity rows (one per distinct Message-ID below) and 1 grant row marked.
select 'activity' src, count(*) from fs_partner_activity a where a.summary ilike '%CO6P220MB03380275C0D2E52A75160FABD7432%' or a.summary ilike '%CO6P220MB0338DF537738F39BC3E77090D7482%' or a.summary ilike '%CO6P220MB0338A52D428A5200C167132DD74D2%' or a.summary ilike '%CO6P220MB033812B5263AB719BEE74F01D7482%' or a.summary ilike '%CO6P220MB03383351EF1B79E8DAF0FFCAD7402%' or a.summary ilike '%CO6P220MB0338D4981C636314D90B9FC8D7482%' or a.summary ilike '%CO6P220MB03381FE9943E0A7F824F51A3D7422%' or a.summary ilike '%CO6P220MB033852662BF32344D2623FDDD7422%' or a.summary ilike '%CO6P220MB033850EFF9BDE4993695470CD74B2%' or a.summary ilike '%CO6P220MB0338CB15779C2F696818B2C4D74D2%' or a.summary ilike '%CO6P220MB033820A3A4A7B91F64CDFB3CD7432%' or a.summary ilike '%CO6P220MB03389226C2D1AC83A25B4F85D7572%' or a.summary ilike '%CO6P220MB033838E53A58E1D5A35454F3D7482%' or a.summary ilike '%CAB1trW6+SumDwuLpYGcvk3J9JTrdfnZL4OXJWDHdjJM+tkpMaw%' or a.summary ilike '%CO6P220MB03384F33CBC0CD31F5F5D3C6D7422%' or a.summary ilike '%CO6P220MB03380FD1C89D7C0F0A867AB5D7422%' or a.summary ilike '%CO6P220MB03384E3F754B5D8454430523D7422%' or a.summary ilike '%CO6P220MB0338526501D52FA024BB0EBCD7422%' or a.summary ilike '%CO6P220MB03386055B8F6C66A5B73E4A4D7432%';
select p.name, count(*) marker_rows from fs_partner_activity a join fs_partners p on p.id=a.partner_id where a.summary like '%[src:steward-A-%' group by p.name order by 1;
select 'grant' src, count(*) from fs_grant_deadlines where notes ilike '%CO6P220MB0338C71AF0EBFC57BB26B64FD7422%';