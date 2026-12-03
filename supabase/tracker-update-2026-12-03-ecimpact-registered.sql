-- United Way e-CImpact agency account created Thu Dec 3, 2026 4:22 pm CST, confirmation #63682.
begin;

insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select '5c0d3a7e-9b1f-4c2a-8e64-0a7bd2f1c9e3', 'note',
  'Thu Dec 3, 2026 4:22 pm CST: Stephen completed the United Way of Metro Chicago e-CImpact agency registration (https://agency.e-cimpact.com/login.aspx?org=15085), confirmation #63682. Agency RAS TAFARI INC, EIN 42-3036705; IRS-matched address 765 E 154th St, South Holland; contact Stephen Henry, President; login is stephen@selassiefest.com (password held by Stephen, not recorded). Registration page states United Way partners with 501(c)(3)s in operation at least two years, or collaboratives using an eligible 501(c)(3) as fiscal sponsor; Ras Tafari Inc. incorporated June 8, 2026, so eligibility for BridgeBuilders is unresolved. Receipt: Claude outputs\united-way\ecimpact-registration-63682.jpg. [src:ecimpact-registered-20261203]',
  null, 'stephen@selassiefest.com', 'Stephen Henry', '2026-12-03 22:22:00+00'
where not exists (select 1 from fs_partner_activity where summary like '%[src:ecimpact-registered-20261203]%');

update fs_partners set
  next_step = 'e-CImpact account CREATED Dec 3, 2026 (confirmation #63682). Reply to Kyle Landgraf drafted in Outlook, not yet sent. Resolve eligibility: United Way funds 501(c)(3)s in operation 2+ years (RTI incorporated June 8, 2026) unless a fiscal sponsor is used; ask Kyle or decide on a sponsor. Watch for the 2027 cohort from Mon Aug 2, 2027 and file the first day it opens if eligible. Owner: Stephen.',
  next_step_due = '2026-12-10'
where id = '5c0d3a7e-9b1f-4c2a-8e64-0a7bd2f1c9e3' and next_step like 'Create the e-CImpact agency account%';

update fs_grant_deadlines set
  next_step = 'e-CImpact account created Dec 3, 2026 (confirmation #63682). Eligibility open: registration page says agencies must be in operation 2+ years or use a fiscal sponsor (RTI incorporated June 8, 2026). 2027 cohort expected late summer 2027; check from Mon Aug 2, 2027; file the first day it opens if eligible. Owner: Stephen.',
  next_step_due = '2026-12-10'
where id = '85bff1e5-1cc5-430b-888b-e26890c808af';

update rti_calendar_events set active = false where key = 'uw-ecimpact-2026-12-02' and active;
commit;

select name, next_step_due::text d from fs_partners where id = '5c0d3a7e-9b1f-4c2a-8e64-0a7bd2f1c9e3'
union all select funder, next_step_due::text from fs_grant_deadlines where id = '85bff1e5-1cc5-430b-888b-e26890c808af'
union all select 'activity', count(*)::text from fs_partner_activity where summary like '%[src:ecimpact-registered-20261203]%';
