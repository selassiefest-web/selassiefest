-- Dec 10, 2026: JP Mosqueda invite sent; Stender 2:30 pm call removed on Stephen's report.
-- Safe to re-run (keyed on [src:] markers). Any unexpected current value aborts everything.
begin;

do $do$
declare n int;
begin
  -- 1) JP Mosqueda partner row and activity
  if not exists (select 1 from fs_partner_activity
                 where partner_id = 'a04aaeeb-406c-4fb2-bc7a-43ad2c69e9d7'
                   and summary like '%[src:sent-2026-12-10-mosqueda-invite]%') then
    update fs_partners set
      notes = coalesce(notes, '') || E'\n[2026-12-10] Meeting invitation sent, see activity. [src:sent-2026-12-10-mosqueda-invite]'
              || ' Prior next_step_due: ' || coalesce(next_step_due::text, 'none')
              || '. Prior next_step: ' || coalesce(next_step, 'none'),
      next_step = $q$Thu Dec 10, 2026, 11:30 am to 12:00 pm CT: attend the video call with JP Mosqueda (just Stephen and JP; invitation sent, no RSVP logged), then log the outcome the same day. The older acceptance draft in Outlook is superseded: do not send it. Waiting on UI Health information and the Audiology answer. No logo or affiliation without UI Health Marketing approval.$q$,
      next_step_due = '2026-12-10',
      last_contact_at = '2026-12-10 02:30:00-06',
      updated_at = now()
    where id = 'a04aaeeb-406c-4fb2-bc7a-43ad2c69e9d7'
      and stage = 'committed' and ball_with = 'us'
      and next_step_due = '2026-12-10'
      and last_contact_at = '2026-12-09 20:26:20+00';
    get diagnostics n = row_count;
    if n <> 1 then raise exception 'JP partner row changed since review; nothing applied'; end if;

    insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
    values ('a04aaeeb-406c-4fb2-bc7a-43ad2c69e9d7', 'email',
      $q$Thu Dec 10, 2026 about 2:30 am CST: Outlook meeting invitation sent from stephen@selassiefest.com, on Stephen's instruction, to mosqueda@uic.edu only: "Video call: Stephen Henry (Ras Tafari Inc.) and JP Mosqueda", Thu Dec 10, 11:30 am to 12:00 pm CT. Accepted his time (just the two of us, 30 minutes), asked him to disregard the bracketed note in Stephen's last message, and gave a video link. Supersedes the unsent acceptance draft. Message-ID not captured. [src:sent-2026-12-10-mosqueda-invite]$q$,
      'committed', 'stephen@selassiefest.com', 'Claude (on Stephen''s instruction)', '2026-12-10 02:30:00-06');
  end if;

  -- 2) JP calendar event
  if not exists (select 1 from rti_calendar_events where key = 'mosqueda-offer-2026-12-10'
                 and notes like '%[src:sent-2026-12-10-mosqueda-invite]%') then
    update rti_calendar_events set
      title = 'Video call: Stephen Henry and JP Mosqueda (UI Health), 11:30 am to noon: accepted, invite sent',
      place = 'Video (link is in the Outlook invitation)',
      notes = 'Accepted; invitation sent Dec 10 about 2:30 am CT to JP only. No RSVP logged. Attend, then log the outcome. Do not send the older acceptance draft. [src:sent-2026-12-10-mosqueda-invite]'
    where key = 'mosqueda-offer-2026-12-10' and active
      and starts_at = '2026-12-10 17:30:00+00';
    get diagnostics n = row_count;
    if n <> 1 then raise exception 'JP calendar event changed since review; nothing applied'; end if;
  end if;

  -- 3) Stender partner row and activity
  if not exists (select 1 from fs_partner_activity
                 where partner_id = 'd9a63e42-7fb5-4c80-a134-5ebf2a9c3d73'
                   and summary like '%[src:chat-2026-12-10-stender-talked]%') then
    update fs_partners set
      notes = coalesce(notes, '') || E'\n[2026-12-10] 2:30 pm call invite removed on Stephen''s report, see activity. [src:chat-2026-12-10-stender-talked]'
              || ' Prior next_step_due: ' || coalesce(next_step_due::text, 'none')
              || '. Prior next_step: ' || coalesce(next_step, 'none'),
      stage = 'in_conversation',
      next_step = $q$Thu Dec 10, 2026: send Stender the thank-you email with three links (still unsent in Outlook Drafts; Stephen says send). No video invite: Stephen reports we already talked. He asked us to send materials for the City to promote when ready, and to connect them once there is a specific plan for reaching other parks.$q$,
      next_step_due = '2026-12-10',
      updated_at = now()
    where id = 'd9a63e42-7fb5-4c80-a134-5ebf2a9c3d73'
      and stage = 'meeting_set' and ball_with = 'us'
      and next_step_due = '2026-12-10'
      and last_contact_at = '2026-12-09 22:03:01+00';
    get diagnostics n = row_count;
    if n <> 1 then raise exception 'Stender partner row changed since review; nothing applied'; end if;

    update fs_partners set ball_with = 'us'
    where id = 'd9a63e42-7fb5-4c80-a134-5ebf2a9c3d73' and ball_with is distinct from 'us';

    insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
    values ('d9a63e42-7fb5-4c80-a134-5ebf2a9c3d73', 'note',
      $q$Stephen's report in chat, Thu Dec 10, 2026 about 2:35 am CT (time of the report, not of the talk): "We already talked with Stender today please remove that invite". Time, attendees and outcome of the talk not stated. No video invite was sent for the 2:30 pm call; an unused 2:30 pm video meeting was deleted. [src:chat-2026-12-10-stender-talked]$q$,
      'in_conversation', 'stephen@selassiefest.com', 'Stephen (reported in chat)', '2026-12-10 02:35:00-06');
  end if;

  -- 4) Stender calendar event
  if not exists (select 1 from rti_calendar_events where key = 'stender-call-2026-12-10' and not active
                 and notes like '%[src:chat-2026-12-10-stender-talked]%') then
    update rti_calendar_events set
      active = false,
      notes = coalesce(notes, '') || ' REMOVED Dec 10: Stephen reports we already talked with Stender; no invite was sent. [src:chat-2026-12-10-stender-talked]'
    where key = 'stender-call-2026-12-10' and active
      and starts_at = '2026-12-10 20:30:00+00';
    get diagnostics n = row_count;
    if n <> 1 then raise exception 'Stender calendar event changed since review; nothing applied'; end if;
  end if;
end
$do$;

commit;

select 'partner' as item, p.name as k, p.stage || ' / ' || p.ball_with || ' / due ' || p.next_step_due as state,
       p.next_step as detail
from fs_partners p
where p.id in ('a04aaeeb-406c-4fb2-bc7a-43ad2c69e9d7', 'd9a63e42-7fb5-4c80-a134-5ebf2a9c3d73')
union all
select 'activity', a.id::text, (a.created_at at time zone 'America/Chicago')::text, a.summary
from fs_partner_activity a
where a.summary like '%[src:sent-2026-12-10-mosqueda-invite]%' or a.summary like '%[src:chat-2026-12-10-stender-talked]%'
union all
select 'event', e.key, 'active=' || e.active, e.title
from rti_calendar_events e
where e.key in ('mosqueda-offer-2026-12-10', 'stender-call-2026-12-10')
union all
select 'still-reminding-stender (expect none)', e.key, e.starts_at::text, e.title
from rti_calendar_events e
where e.active and e.starts_at > now() and (e.title || ' ' || coalesce(e.notes, '')) ~* '(stender|oehsen)';
