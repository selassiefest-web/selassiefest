-- 2026-12-03. Replay-safe (guarded by [src:...] tags). Three BOB/Outlook items not yet logged:
--  1. Roots & Shoots: Alex Biswas Dec 1 reply (grant 38c4ff8b; no partner row exists)
--  2. S. Wolf & Associates / LIO Insurance: Notice of Intent to Cancel, Dec 2 (partner c3f702e4)
--  3. Serato: auto-acknowledgement ticket #1244233 (partner 85a2975b)
begin;

update fs_grant_deadlines set
  next_step = 'ANSWER ALEX BISWAS NOW (ball with us): Dec 1, 2026 she said YES, we may attend the Dec 12 Youth Showcase as guests (youth showcase 12:00-1:00 pm; museum admission complimentary; registration link not live yet, she will send it) and asked HOW MANY TICKETS to set aside. Draft reply: C:\Users\mkepr\Documents\GitHub\selassiefest\Claude outputs\roots-shoots\reply-ticket-count.md. Then redeem the $250 Tremendous card if not done; $250 report due Dec 30.',
  next_step_due = '2026-12-03',
  notes = concat_ws(chr(10), nullif(notes,''),
    '2026-12-01 15:32:45 UTC (9:32 am CST): Alex Biswas (Roots & Shoots Chicago, ABiswas@janegoodall.org, 773-682-8851) to stephen@selassiefest.com, "Re: Roots & Shoots Grant", Message-ID <BY3PR13MB49781ACCD59DC2CEEF4A73B9B04D2@BY3PR13MB4978.namprd13.prod.outlook.com>: guests welcome at the Dec 12 Youth Showcase (12-1 pm, activities and networking), asks how many tickets to set aside, registration link pending. [src:msgid-BY3PR13MB49781ACCD59DC2CEEF4A73B9B04D2]'),
  updated_at = now()
where id = '38c4ff8b-f15a-4c28-9182-8093fb370263'
  and strpos(coalesce(notes,''), '[src:msgid-BY3PR13MB49781ACCD59DC2CEEF4A73B9B04D2]') = 0;

update fs_partners set
  ball_with = 'us',
  next_step = 'PAY OR RESOLVE NOW: LIO Insurance (service@lioinsurance.com, 1-877-546-7155, cc charlie@swolfways.com) emailed Dec 2, 2026 9:30 am CT a Notice of Intent to Cancel for non-payment of a past-due balance on the general liability policy (PDF attached to the email in the stephen@ Inbox, not yet read). A lapse would break the Park District certificate (CPD requires coverage). Stephen pays via the LIO Payment Portal (billing profile first); then confirm in writing that the policy stays in force and the certificate holds. Also still open: signed TRIA rejection form, LIO application, policyholder name printed "Ras tafari".',
  next_step_due = '2026-12-03',
  notes = concat_ws(chr(10), nullif(notes,''),
    '2026-12-02 9:30 am CT: service@lioinsurance.com (LIO Underwriting Team, cc charlie@swolfways.com) "Notice of Intent to Cancel - Ras tafari - 12.01.2026.PDF": policy pending cancellation for non-payment; remit via LIO Payment Portal. No amount or cancel date in the body. [src:lio-cancel-20261202]'),
  last_contact_at = '2026-12-02 15:30:00+00',
  updated_at = now()
where id = 'c3f702e4-7d9c-4051-9e83-2f4bad6c9a33'
  and strpos(coalesce(notes,''), '[src:lio-cancel-20261202]') = 0;

insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select 'c3f702e4-7d9c-4051-9e83-2f4bad6c9a33','email',
 'Wed Dec 2, 2026 9:30 am CT: LIO Underwriting Team (service@lioinsurance.com, 1-877-546-7155; cc charlie@swolfways.com) sent a Notice of Intent to Cancel for the Ras tafari general liability policy: past-due balance, pending cancellation for non-payment; asks us to pay through the LIO Payment Portal. PDF attached (not yet read). Owner: Stephen. [src:lio-cancel-20261202]',
 'on_hold','stephen@selassiefest.com','Claude','2026-12-02 15:30:00+00'
where not exists (select 1 from fs_partner_activity where partner_id='c3f702e4-7d9c-4051-9e83-2f4bad6c9a33' and strpos(summary,'[src:lio-cancel-20261202]')>0);

insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select '85a2975b-ae91-4f6f-b7d7-7dd14181c167','email',
 'Thu Dec 3, 2026 3:49 pm CT: Serato Sales auto-acknowledged our Dec 3 thank-you as ticket #1244233 ("one of the team will respond"). No human reply, value or term yet. Next: Serato DJ Pro activation on 14 computers and the student profile (Stephen); Odyssey contact ask to Brad D Jan 5, 2027. [src:serato-ack-1244233]',
 null,'stephen@selassiefest.com','Claude','2026-12-03 21:49:00+00'
where not exists (select 1 from fs_partner_activity where partner_id='85a2975b-ae91-4f6f-b7d7-7dd14181c167' and strpos(summary,'[src:serato-ack-1244233]')>0);

commit;
select 'R&S' k, next_step_due::text from fs_grant_deadlines where id='38c4ff8b-f15a-4c28-9182-8093fb370263'
union all select 'LIO', ball_with||' '||next_step_due::text from fs_partners where id='c3f702e4-7d9c-4051-9e83-2f4bad6c9a33'
union all select 'acts', count(*)::text from fs_partner_activity where summary like '%[src:lio-cancel-20261202]%' or summary like '%[src:serato-ack-1244233]%';
