-- Dec 4, 2026 Outlook Partnered sweep: Ivry court question, LIO/Trey COI name, Consumers CU decline, Green-Field decline (note), Portillo's = Nov 24 approval, already logged. Safe to re-run.
begin;

update fs_partners set
  ball_with = 'us',
  phone = coalesce(phone, '(312) 745-1479'),
  last_contact_at = '2026-12-04 08:42:00-06',
  next_step = 'REPLY IN WRITING to Ivry Ector today, Fri Dec 4 (she asked for a call about the racquetball/handball idea; our rule is online/video only). Answer: the court idea came from our Rainbow & Records page, was never in the proposal, is not agreed; location is hers to set; wording being removed. Then WAIT for her weekday days and times. WAIT for Marie Huels to send the Partnership #8134 agreement; Stephen reads it against the Dec 3 approval before signing. Owner: Stephen.',
  next_step_due = '2026-12-04',
  notes = coalesce(notes,'') || E'\n2026-12-04 [src:ivry-court-question-20261204] Ivry replied 8:42 am CT to our 1:19 am secured-so-far email: asks for a call because she is unsure what the racquetball/handball court idea is about or came from; does not recall agreeing to it or seeing it in the proposal. Idea came from our Rainbow & Records page (full-spectrum/rainbow-and-records-r7k3), not the CPD proposal. Ball with us. Her signature: Ivry Ector, MSHS/OS, Rainbow Beach Park (Supervisor), (312) 745-1479.'
where id = '381db08e-a28a-4466-b74b-261cd248a4a1'
  and coalesce(notes,'') not like '%src:ivry-court-question-20261204%';

insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select '381db08e-a28a-4466-b74b-261cd248a4a1','email',
 'Fri Dec 4, 2026 8:42 am CT: Ivry Ector (Rainbow Beach Park Supervisor, ivry.ector@chicagoparkdistrict.com, (312) 745-1479) REPLIED to "Rainbow Wednesday: Rainbow & Records, and what we have secured so far": glad you are excited; please call, unsure what the racquetball/handball court idea is about or came from; does not recall agreeing to it or seeing it in the proposal. The idea came from our page, not CPD. Not an agreement. Ball with us. Message-ID: pending (the sorter will save the .eml to BOB). [src:ivry-court-question-20261204]',
 'committed','ivry.ector@chicagoparkdistrict.com','Claude','2026-12-04 14:42:00+00'
where not exists (select 1 from fs_partner_activity where partner_id='381db08e-a28a-4466-b74b-261cd248a4a1' and summary like '%src:ivry-court-question-20261204%');

insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select 'c3f702e4-7d9c-4051-9e83-2f4bad6c9a33','email',
 'Fri Dec 4, 2026 11:02 am CT: Trey Elder (Director of Account Management and Retention, S. Wolf & Associates, trey@swolfways.com, office 773-754-0849, cell 773-531-8165) replied on "[Request received] Re: Notice of Intent to Cancel - Ras tafari": the COI he sent for the Chicago Park District does have "Ras Tafari Inc." on it (name is correct). Notice of Intent to Cancel 12.01.2026 PDF attached to the thread. No written confirmation yet that the cancellation is withdrawn or the policy active. [src:lio-trey-coi-name-20261204]',
 'committed','trey@swolfways.com','Claude','2026-12-04 17:02:00+00'
where not exists (select 1 from fs_partner_activity where partner_id='c3f702e4-7d9c-4051-9e83-2f4bad6c9a33' and summary like '%src:lio-trey-coi-name-20261204%');

update fs_partners set last_contact_at='2026-12-04 11:02:00-06',
  notes = coalesce(notes,'') || E'\n2026-12-04 11:02 am CT [src:lio-trey-coi-name-20261204] Trey Elder: the CPD COI has "Ras Tafari Inc." on it. Payment RURB2F paid; written confirmation that the cancellation is withdrawn / policy active still not received.'
where id='c3f702e4-7d9c-4051-9e83-2f4bad6c9a33'
  and coalesce(notes,'') not like '%src:lio-trey-coi-name-20261204%';

update fs_grant_deadlines set
  status = 'declined', next_step = 'Closed: declined Dec 4, 2026. No further action.', next_step_due = null,
  notes = coalesce(notes,'') || E'\n2026-12-04 11:14 am CT [src:consumers-decline-20261204] Alyse (communityrelations@myconsumers.org) replied to our Nov 22 sponsorship request: unable to provide a donation; current priorities and resources do not allow participation. Declined.'
where id='3c6a14f9-435b-4a2b-8342-2b181a0381b3' and coalesce(notes,'') not like '%src:consumers-decline-20261204%';

update fs_grant_deadlines set
  notes = coalesce(notes,'') || E'\n2026-12-04 1:19 pm CT [src:greenfield-decline-20261204] Matthew Rachman (matthew@matthewrachman.com, cc kathy@greenfieldfoundation.org) wrote: the board has declined to provide funding on our letter of inquiry; wishes us luck. Confirms the Nov 20 decline.'
where id='25f4ac41-f367-4dbc-bf0d-e0f1843679ea' and coalesce(notes,'') not like '%src:greenfield-decline-20261204%';

select id, ball_with, next_step_due, last_contact_at from fs_partners where id in ('381db08e-a28a-4466-b74b-261cd248a4a1','c3f702e4-7d9c-4051-9e83-2f4bad6c9a33');
select funder, status, next_step_due from fs_grant_deadlines where id in ('3c6a14f9-435b-4a2b-8342-2b181a0381b3','25f4ac41-f367-4dbc-bf0d-e0f1843679ea');
select partner_id, created_at, left(summary,70) from fs_partner_activity where summary like '%src:ivry-court-question-20261204%' or summary like '%src:lio-trey-coi-name-20261204%';
commit;
