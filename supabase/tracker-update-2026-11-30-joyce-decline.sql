-- Joyce Foundation declined our Nov 20 portal registration request (Fluxx email, Mon Nov 30, 2026 5:57 pm CT;
-- read in Outlook Partnered; Message-ID not captured). No LOI was ever filed. Safe to re-run (tag guard).
begin;

do $$
begin
  if not exists (select 1 from fs_grant_deadlines where id='dc25d586-f390-4553-964a-01fd8090c8e1'
      and (position('[src:joyce-decline-20261130-1757CT]' in coalesce(notes,''))>0 or (status='drafting' and next_step_due='2026-12-04'))) then
    raise exception 'Joyce grant row changed since review; stop';
  end if;
  if not exists (select 1 from fs_partners where id='670cf826-1b34-49ac-b1f9-a0b582debb18'
      and (position('[src:joyce-decline-20261130-1757CT]' in coalesce(notes,''))>0 or (stage='in_conversation' and ball_with='them' and next_step_due='2026-12-04'))) then
    raise exception 'Joyce partner row changed since review; stop';
  end if;
end $$;

update fs_grant_deadlines set
  status = 'declined',
  decision_on = '2026-11-30',
  amount_awarded = 0,
  next_step = 'DECLINED Nov 30, 2026: Joyce is unable to move forward with our Nov 20 grant portal registration request at this time (commitments, priorities, resources). No LOI was filed. Nothing awarded or received. No follow-up due. Questions: culture@joycefdn.org.',
  next_step_due = null,
  notes = concat_ws(chr(10), nullif(notes,''),
    '2026-11-30 5:57 pm CT: Joyce Foundation (do-not-reply.grants07-us-east-1@fluxx.io), subject "The Joyce Foundation Grantee Portal Registration Request" (read in Outlook Partnered; Message-ID not captured): referring to our Nov 20 request for grant portal access, "unable to move forward with your request at this time" given commitments, priorities and resources; contact for questions culture@joycefdn.org. This declines the registration request that precedes any LOI; the $16,800 was a planned LOI ask and was never requested. No reapply date stated. Previous status drafting; previous next_step_due '||coalesce(next_step_due::text,'none')||'; previous next_step: '||coalesce(next_step,'(none)')||' [src:joyce-decline-20261130-1757CT]'),
  updated_at = now()
where id = 'dc25d586-f390-4553-964a-01fd8090c8e1' and status = 'drafting'
  and strpos(coalesce(notes,''), '[src:joyce-decline-20261130-1757CT]') = 0;

update fs_partners set
  stage = 'declined',
  ball_with = 'parked',
  last_contact_at = greatest(last_contact_at, '2026-11-30 23:57:00+00'::timestamptz),
  next_step = 'Joyce declined the Nov 20 portal registration request on Nov 30, 2026 ("at this time"). No follow-up due; the Dec 4 nudge and the April 2027 cycle check are moot. Questions only: culture@joycefdn.org.',
  next_step_due = null,
  contacts = coalesce(contacts,'[]'::jsonb) || '[{"name":"Joyce Foundation Culture program","email":"culture@joycefdn.org","role":"Contact for questions named in the Nov 30, 2026 registration decline"}]'::jsonb,
  notes = concat_ws(chr(10), nullif(notes,''),
    '2026-11-30 5:57 pm CT: registration request declined by Fluxx email; contact for questions culture@joycefdn.org. Previous stage '||stage||', ball_with '||coalesce(ball_with,'none')||', next_step_due '||coalesce(next_step_due::text,'none')||'; previous next_step: '||coalesce(next_step,'(none)')||' [src:joyce-decline-20261130-1757CT]'),
  updated_at = now()
where id = '670cf826-1b34-49ac-b1f9-a0b582debb18' and stage = 'in_conversation'
  and strpos(coalesce(notes,''), '[src:joyce-decline-20261130-1757CT]') = 0;

insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select '670cf826-1b34-49ac-b1f9-a0b582debb18', 'email',
  'Mon Nov 30, 2026 (5:57 pm CT), from the Joyce Foundation via Fluxx, subject "The Joyce Foundation Grantee Portal Registration Request": unable to move forward with our Nov 20 grant portal access request "at this time" given commitments, priorities and resources; questions to culture@joycefdn.org. No LOI was filed; nothing awarded. Message-ID not captured (read in Outlook Partnered). [src:joyce-decline-20261130-1757CT]',
  'declined', 'do-not-reply.grants07-us-east-1@fluxx.io', 'Joyce Foundation (Fluxx)', '2026-11-30 23:57:00+00'
where not exists (select 1 from fs_partner_activity
  where partner_id = '670cf826-1b34-49ac-b1f9-a0b582debb18'
    and strpos(summary, '[src:joyce-decline-20261130-1757CT]') > 0);

-- Stop the Joyce follow-up alerts
update rti_calendar_events set active = false,
  notes = concat(notes, ' [joyce-decline-20261130: retired, Joyce declined Nov 30. Do not follow up.]')
where key = 'joyce-followup-2026-12-01' and active;

update rti_calendar_events set notes = concat(notes, ' [joyce-decline-20261130: the Joyce item is void (declined Nov 30, 2026); other items still apply.]')
where key = 'apr01-tasks-2027-04-01' and strpos(coalesce(notes,''), '[joyce-decline-20261130:') = 0;

commit;

-- Verify: expect declined/declined/parked, both dues null, activity count 1
select g.status, g.decision_on, g.amount_awarded, g.next_step_due as grant_due,
  p.stage, p.ball_with, p.next_step_due as partner_due,
  (select count(*) from fs_partner_activity a where a.partner_id = p.id
     and strpos(a.summary, '[src:joyce-decline-20261130-1757CT]') > 0) as acts
from fs_grant_deadlines g, fs_partners p
where g.id = 'dc25d586-f390-4553-964a-01fd8090c8e1' and p.id = '670cf826-1b34-49ac-b1f9-a0b582debb18';
