-- 2026-12-03: United Way reply sent 6:31 pm CT; LIO auto-ack ticket #148379 (6:18 pm CT). Replay-safe via [src:...] tags.
begin;
update fs_partners set
  ball_with = 'them',
  next_step = 'WAIT for Kyle Landgraf (UWMC Grant Operations) to answer whether an organization incorporated June 2026 can apply directly to the Chicago BridgeBuilders Fund or needs a fiscal sponsor. Reply SENT Dec 3, 2026 6:31 pm CT. e-CImpact account approved Dec 3 (confirmation #63682). Check Thu Dec 10; if silent, one nudge.',
  next_step_due = '2026-12-10',
  last_contact_at = '2026-12-04 00:31:00+00',
  notes = concat_ws(chr(10), nullif(notes,''), '2026-12-03 6:31 pm CT: Stephen SENT reply to communityimpact@liveunitedchicago.org: account created and approved; asked whether we can apply directly (incorporated June 2026, 501(c)(3)) or need a fiscal sponsor. Eligibility wording ("two years or fiscal sponsor") came from Stephen''s Dec 3 handoff note, not yet checked against the 2026 guidelines PDF. [src:uw-reply-20261203]'),
  updated_at = now()
where id='5c0d3a7e-9b1f-4c2a-8e64-0a7bd2f1c9e3' and strpos(coalesce(notes,''),'[src:uw-reply-20261203]')=0;

insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select '5c0d3a7e-9b1f-4c2a-8e64-0a7bd2f1c9e3','email',
 'Thu Dec 3, 2026 6:31 pm CT: Stephen SENT a reply from stephen@selassiefest.com to Kyle Landgraf (communityimpact@liveunitedchicago.org): e-CImpact account created Dec 3 and approved; asked whether an organization incorporated June 2026 can apply directly to the Chicago BridgeBuilders Fund or should come with a fiscal sponsor. Awaiting reply. [src:uw-reply-20261203]',
 null,'stephen@selassiefest.com','Claude','2026-12-04 00:31:00+00'
where not exists (select 1 from fs_partner_activity where partner_id='5c0d3a7e-9b1f-4c2a-8e64-0a7bd2f1c9e3' and strpos(summary,'[src:uw-reply-20261203]')>0);

insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select 'c3f702e4-7d9c-4051-9e83-2f4bad6c9a33','email',
 'Thu Dec 3, 2026 6:18 pm CT: LIO Insurance Service auto-acknowledged our extension request as support ticket #148379 ("received and being reviewed"). No decision yet. Reply on the same thread to add comments. [src:lio-ack-148379]',
 'on_hold','stephen@selassiefest.com','Claude','2026-12-04 00:18:30+00'
where not exists (select 1 from fs_partner_activity where partner_id='c3f702e4-7d9c-4051-9e83-2f4bad6c9a33' and strpos(summary,'[src:lio-ack-148379]')>0);
commit;
select 'uw' k, ball_with||' '||next_step_due::text v from fs_partners where id='5c0d3a7e-9b1f-4c2a-8e64-0a7bd2f1c9e3'
union all select 'acts', count(*)::text from fs_partner_activity where summary like '%[src:uw-reply-20261203]%' or summary like '%[src:lio-ack-148379]%';
