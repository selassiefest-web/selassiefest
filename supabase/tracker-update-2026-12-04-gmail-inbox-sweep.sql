-- 2026-12-04: selassiefest@gmail.com inbox sweep (12 unread). Only two items needed tracker changes.
-- 1) Alliance for the Great Lakes (greatlakes.org) Adopt-a-Beach close-out request, Nov 10 2026: new partner row + activity.
-- 2) Panchromatic Steel: Chad Bartell's Nov 13 courtesy close logged on the existing row.
-- Replay-safe via [src:...] tags.
begin;

insert into fs_partners (name, category, address, phone, email, website, contacts, stage, ball_with, ask, next_step, next_step_due, source, notes, last_contact_at)
select 'Alliance for the Great Lakes: Adopt-a-Beach cleanup close-out',
 'Communityorg',
 '150 N Michigan Ave, Suite 750, Chicago, IL 60601',
 '312-548-7589',
 'mkeen@greatlakes.org',
 'https://www.greatlakes.org',
 '[{"name":"Melanie Keen","title":"Volunteer Engagement Manager","email":"mkeen@greatlakes.org","phone":"312-548-7589"}]'::jsonb,
 'reached_out','us',
 'Close out our 2026 Adopt-a-Beach cleanup(s) so they count in the annual impact data.',
 'Close out the 2026 Adopt-a-Beach cleanup(s) in the Adopt-a-Beach system (attendance, litter data, close-out), or reply to Melanie Keen with: number of attendees, how long the cleanup lasted, approximate pounds of litter. Alliance says it is wrapping up the year. Stephen to supply the three numbers (not in the tracker).',
 '2026-12-31',
 'Inbound bulk mailing to selassiefest@gmail.com ("Adopt-A-Beach Team Leader"), Nov 10 2026',
 '2026-12-04 Gmail sweep: Tue Nov 10, 2026 4:28 pm: Melanie Keen (Volunteer Engagement Manager, mkeen@greatlakes.org, 312-548-7589, 150 N Michigan Ave Suite 750, Chicago 60601) emailed "Help Us Capture Your Adopt-A-Beach Cleanup''s Impact!": one or more of our 2026 cleanups is not closed out in their system. Org name taken from the greatlakes.org domain; the email itself does not name it. Which cleanup(s) and which beach are NOT in the email or the tracker. Not yet answered. Gmail Message-ID not captured. [src:gmail-sweep-20261204-aab]',
 '2026-11-10 22:28:00+00'
where not exists (select 1 from fs_partners where notes like '%[src:gmail-sweep-20261204-aab]%');

insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select p.id,'email',
 'Tue Nov 10, 2026 4:28 pm: Melanie Keen (Alliance for the Great Lakes, Volunteer Engagement Manager) emailed selassiefest@gmail.com: one or more 2026 Adopt-a-Beach cleanups are not closed out; asks us to submit attendance and litter data and close out, or reply with attendee count, duration and approximate pounds of litter so they can enter it. Logged Dec 4 from the Gmail sweep; no reply sent yet. [src:gmail-sweep-20261204-aab]',
 'reached_out','stephen@selassiefest.com','Claude','2026-11-10 22:28:00+00'
from fs_partners p
where p.notes like '%[src:gmail-sweep-20261204-aab]%'
  and not exists (select 1 from fs_partner_activity a where a.partner_id=p.id and strpos(a.summary,'[src:gmail-sweep-20261204-aab]')>0);

insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select 'd31ba84e-1517-4e50-a2d7-360f25eb57ea','email',
 'Fri Nov 13, 2026 9:04 pm: Chad Bartell (Panchromatic Steel) replied to Stephen''s "we will update you as the performer list comes together": "Sounds great! Thanks much and have a great weekend." Courtesy close, no new ask, no commitment, no fee. Logged Dec 4 from the Gmail sweep. [src:gmail-sweep-20261204-chad]',
 null,'stephen@selassiefest.com','Claude','2026-11-14 03:04:00+00'
where not exists (select 1 from fs_partner_activity where partner_id='d31ba84e-1517-4e50-a2d7-360f25eb57ea' and strpos(summary,'[src:gmail-sweep-20261204-chad]')>0);

commit;
select 'aab_row' k, stage||' / '||ball_with||' / '||next_step_due::text v from fs_partners where notes like '%[src:gmail-sweep-20261204-aab]%'
union all select 'acts', count(*)::text from fs_partner_activity where summary like '%[src:gmail-sweep-20261204-%';
