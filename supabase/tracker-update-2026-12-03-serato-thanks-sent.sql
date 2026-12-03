-- Serato thank-you to Brad D SENT Dec 3, 2026 (favor request dropped from it; Odyssey ask deferred to Tue Jan 5, 2027 by Stephen).
begin;

insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select '85a2975b-ae91-4f6f-b7d7-7dd14181c167', 'email',
  'Thu Dec 3, 2026: Stephen SENT a thank-you to Brad D (Serato Sales, sales@serato.com) from stephen@selassiefest.com via rti-outreach (Resend id 01a23de1-b316-76b9-baf1-eef3eb19303b), cc stephen@selassiefest.com, threaded to Brad''s Nov 24 reply <M69PGZZEJ01_6b04dd383d227_6bc4c79e94df4f_sprut@zendesk.com> on ticket 1231468: thanks for adding Serato DJ Pro and allowing activation on 14 computers; Rainbow DJ Lab opens Jan 12, 2027. Thank-you only: the Odyssey contact ask was left out on Stephen''s instruction and deferred to Tue Jan 5, 2027. [src:serato-thanks-sent-20261203]',
  null, 'stephen@selassiefest.com', 'Stephen Henry', now()
where not exists (select 1 from fs_partner_activity where summary like '%[src:serato-thanks-sent-20261203]%');

update fs_partners set
  next_step = 'Thank-you to Brad D SENT Dec 3, 2026 (no ask in it). Activate Serato DJ Pro, confirm License Active, and set up the generic student profile per the signed Student Data Policy. Do not nudge about the software or the account name. The Odyssey contact ask is a separate step on Tue Jan 5, 2027 (Odyssey row 43075ae7).',
  next_step_due = null, ball_with = 'them', last_contact_at = now()
where id = '85a2975b-ae91-4f6f-b7d7-7dd14181c167' and next_step like 'Check Outlook Sent Items for a thank-you%';

update fs_partners set
  next_step = 'Tue Jan 5, 2027 (Stephen, Dec 3, 2026): ask Brad D (Serato Sales, ticket 1231468) for the right Odyssey contact for a DJ booth and cases request; draft first, send only after Stephen says send. Then send the booth request to that contact. Online only. Replaces the Dec 8 Instagram DM fallback.',
  next_step_due = '2027-01-05', ball_with = 'us'
where id = '43075ae7-1438-49c8-80e5-d6319b69ae31' and next_step like 'Ask Brad D for the right Odyssey contact in the Serato thank-you%';

update fs_grant_deadlines set
  next_step = 'Tue Jan 5, 2027 (Stephen, Dec 3, 2026): ask Brad D (Serato, ticket 1231468) for the right Odyssey contact; draft first, send only after Stephen says send; then send the booth request to that contact. Online only. Replaces the Dec 8 Instagram DM fallback.',
  next_step_due = '2027-01-05'
where id = '95fcca73-11d4-4d8d-afdd-0420c2382c7a' and next_step like 'Ask Brad D for the right Odyssey contact in the Serato thank-you%';

update rti_calendar_events set active = false where key = 'serato-thankyou-2026-11-30' and active;
commit;

select 'partner' k, name n, next_step_due::text d, ball_with b from fs_partners where id::text in ('85a2975b-ae91-4f6f-b7d7-7dd14181c167','43075ae7-1438-49c8-80e5-d6319b69ae31')
union all select 'grant', funder, next_step_due::text, status from fs_grant_deadlines where id::text like '95fcca73%'
union all select 'activity', left(summary,40), created_at::date::text, '' from fs_partner_activity where summary like '%[src:serato-thanks-sent-20261203]%';
