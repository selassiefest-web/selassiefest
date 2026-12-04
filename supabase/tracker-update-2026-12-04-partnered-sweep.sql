-- 2026-12-04 Partnered sweep: gaps found reading every message. Replay-safe via [src:] tags.
begin;
insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select 'c3f702e4-7d9c-4051-9e83-2f4bad6c9a33','email',
 'Fri Dec 4, 2026 (about 11:41 pm and 11:46 pm CT Dec 3; 05:41 and 05:46 UTC): LIO Broker Portal (Okta, no-reply@lioinsurance.com) confirmed two security methods enrolled for stephen@selassiefest.com (an email method, then a phone method). Stephen set up the LIO portal login so the past-due balance could be paid (payment RURB2F, $698.63, confirmed 05:56 UTC). System notices only; no reply needed. [src:lio-okta-enroll-20261204]',
 null,'stephen@selassiefest.com','Claude','2026-12-04 05:46:00+00'
where not exists (select 1 from fs_partner_activity where partner_id='c3f702e4-7d9c-4051-9e83-2f4bad6c9a33' and strpos(summary,'[src:lio-okta-enroll-20261204]')>0);

insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select '95f55b39-4eef-407a-a6ec-7f181127529a','email',
 'Thu Aug 13, 2026 3:48 pm CT (20:48 UTC): Samuel Falk, Special Event Manager, Chicago Park District Department of Revenue (Samuel.Falk@ChicagoParkDistrict.com), answered Stephen''s South Shore Cultural Center inquiry: one-time catering event application and vendor policies attached; all required licenses except liquor; 501(c)(3) status takes 40% off the rental fee line; a 60-day rate sheet applies to events inside 60 days; the preferred catering list requires liquor licenses. Attachments: Non Preferred Professional Requirements 2024, Vendor Policies, 60-day rates 2025, SSCC Standard Rates 2025, SEV FAQ. Rate-sheet facts only; no booking made. [src:falk-sscc-20260813]',
 null,'stephen@selassiefest.com','Claude','2026-08-13 20:48:06+00'
where not exists (select 1 from fs_partner_activity where partner_id='95f55b39-4eef-407a-a6ec-7f181127529a' and strpos(summary,'[src:falk-sscc-20260813]')>0);
commit;
select (select count(*) from fs_partner_activity where summary like '%[src:lio-okta-enroll-20261204]%' or summary like '%[src:falk-sscc-20260813]%') as new_rows;
