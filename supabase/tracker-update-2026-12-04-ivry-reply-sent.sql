-- Dec 4, 2026: Stephen SENT the reply to Ivry Ector (4:01 pm CT); LIO Chante Forde 8:16 am CT payment/rescind reply. Safe to re-run.
begin;

update fs_partners set
  ball_with = 'them',
  last_contact_at = '2026-12-04 16:01:00-06',
  next_step = 'WAIT for Ivry Ector to answer or call. Stephen is available after 4 pm Sat Dec 5 and all day Mon Dec 7 at 312-296-9816 (or video). Still owed by CPD: Ivry''s weekday days and times for programming, and Marie Huels''s Partnership #8134 agreement (Stephen reads it against the Dec 3 approval before signing). Rainbow & Records page still carries the court wording: reword before Ivry next opens it.',
  next_step_due = '2026-12-07',
  notes = coalesce(notes,'') || E'\n2026-12-04 4:01 pm CT [src:ivry-reply-sent-20261204] Stephen SENT the reply to Ivry (stephen@selassiefest.com to ivry.ector@chicagoparkdistrict.com, no cc, threaded): court idea is a suggestion on our page, never part of #8134, location is her decision, nothing goes up without her say-so; frames Rainbow Wednesday as a suggested partnership circle (funding, donated materials, art, turnout, volunteers, zero cost to CPD, a reliable summer), partner invited only with her permission and approval; offers a call after 4 pm Sat Dec 5 or all day Mon Dec 7 at 312-296-9816, or video. Signed Albert.'
where id = '381db08e-a28a-4466-b74b-261cd248a4a1'
  and coalesce(notes,'') not like '%src:ivry-reply-sent-20261204%';

insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select '381db08e-a28a-4466-b74b-261cd248a4a1','email',
 'Fri Dec 4, 2026 4:01 pm CT: Stephen SENT a reply from stephen@selassiefest.com to Ivry Ector (ivry.ector@chicagoparkdistrict.com), threaded on "Rainbow Wednesday: Rainbow & Records, and what we have secured so far", answering her 8:42 am question: the racquetball/handball idea is a suggestion on our page, never part of #8134, location is her decision. Proposes a Rainbow Wednesday partner circle (more funding, donated materials, richer art, turnout toward 300 a night, volunteers, zero cost to CPD, a reliable summer) as a suggested partnership only, with her permission and approval. Offers a call after 4 pm Sat Dec 5 or all day Mon Dec 7 at 312-296-9816, or video. Awaiting her reply. [src:ivry-reply-sent-20261204]',
 'committed','stephen@selassiefest.com','Claude','2026-12-04 22:01:00+00'
where not exists (select 1 from fs_partner_activity where partner_id='381db08e-a28a-4466-b74b-261cd248a4a1' and summary like '%src:ivry-reply-sent-20261204%');

insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select 'c3f702e4-7d9c-4051-9e83-2f4bad6c9a33','email',
 'Fri Dec 4, 2026 8:16 am CT: Chante Forde (LIO Insurance Service, service@lioinsurance.com; cc Charlie Kosyla, Trey Elder) replied on ticket #148379: payment received; because it was made yesterday afternoon it will be applied to the policy overnight and the pending cancellation will be rescinded. Offers to update the named insured to read "Ras Tafari Inc." if that is the correct way. Written confirmation that the cancellation is rescinded still to be received. [src:lio-chante-rescind-20261204]',
 'committed','service@lioinsurance.com','Claude','2026-12-04 14:16:00+00'
where not exists (select 1 from fs_partner_activity where partner_id='c3f702e4-7d9c-4051-9e83-2f4bad6c9a33' and summary like '%src:lio-chante-rescind-20261204%');

update fs_partners set
  ball_with = 'us',
  next_step = 'Reply to Chante Forde (ticket #148379): yes, update the named insured to read "Ras Tafari Inc."; ask for written confirmation that the Dec 16 cancellation is rescinded and the policy is active. Then re-send the certificate of insurance to CPD if the named insured changes. Owner: Stephen.',
  next_step_due = '2026-12-07',
  notes = coalesce(notes,'') || E'\n2026-12-04 8:16 am CT [src:lio-chante-rescind-20261204] Chante Forde: payment received, applied overnight, pending cancellation will be rescinded; can update the named insured to Ras Tafari Inc.'
where id='c3f702e4-7d9c-4051-9e83-2f4bad6c9a33'
  and coalesce(notes,'') not like '%src:lio-chante-rescind-20261204%';

select id, ball_with, next_step_due, last_contact_at from fs_partners where id in ('381db08e-a28a-4466-b74b-261cd248a4a1','c3f702e4-7d9c-4051-9e83-2f4bad6c9a33');
commit;

-- Applied separately Dec 4, 2026: LIO row ball_with set to us (reply to Chante Forde is ours).
update fs_partners set ball_with = 'us' where id = 'c3f702e4-7d9c-4051-9e83-2f4bad6c9a33';
