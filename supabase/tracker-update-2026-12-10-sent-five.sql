-- Dec 10, 2026: five emails Stephen sent from stephen@selassiefest.com (cc himself), verified in Outlook Sent Items.
-- No Message-IDs captured. Safe to re-run (keyed on [src:] markers). Any unexpected current value aborts everything.
begin;

do $do$
declare r record; n int;
begin
  for r in
    select * from (values
    (
      'c5ea3074-9fb6-4d81-8273-401b8e6fad23'::uuid, '[src:sent-2026-12-10-lostboyz-jo]',
      '2026-12-10 01:50:00-06'::timestamptz, 'reached_out', '2026-12-11'::date, '2026-11-26 19:41:00+00'::timestamptz,
      'reached_out', 'them', '2026-12-17'::date,
      $q$Waiting on Jo McAllister (jmcallister@lostboyzinc.org) to answer the Dec 10 introduction (15-minute video call asked). If silent by Thu Dec 17, 2026, one short nudge (draft in Outlook; Stephen says send).$q$,
      $q$Thu Dec 10, 2026 1:50 am CST: Stephen sent (cc stephen@selassiefest.com) to Jo McAllister (jmcallister@lostboyzinc.org), subject "Stender Von Oehsen suggested we connect: free DJ classes at Rainbow Beach". Introduced the Rainbow DJ Lab, Tuesdays 4 to 6 pm at Rainbow Beach Park from Jan 12, 2027, approved in writing by the Chicago Park District Dec 3; gave overview and family sign-up links; asked for a 15-minute video call. Verified in Outlook Sent Items; Message-ID not captured.$q$
    ),
    (
      '6d9d71d1-2f9d-4f0f-b9dc-36c97dfee077'::uuid, '[src:sent-2026-12-10-lepenseur-brown]',
      '2026-12-10 01:50:00-06'::timestamptz, 'not_contacted', '2026-12-11'::date, null::timestamptz,
      'reached_out', 'them', '2026-12-17'::date,
      $q$Waiting on Stefani Brown (sbrown@lepenseur.org) to answer the Dec 10 introduction (15-minute video call on how their families would best hear about the Lab). If silent by Thu Dec 17, 2026, one short nudge (draft in Outlook; Stephen says send).$q$,
      $q$Thu Dec 10, 2026 1:50 am CST: Stephen sent (cc stephen@selassiefest.com) to Stefani Brown (sbrown@lepenseur.org), subject "Stender Von Oehsen suggested we connect: free DJ classes at Rainbow Beach". Introduced the Rainbow DJ Lab, Tuesdays 4 to 6 pm at Rainbow Beach Park from Jan 12, 2027, approved in writing by the Chicago Park District Dec 3; gave overview and family sign-up links; asked for a 15-minute video call on how their families would best hear about it. Verified in Outlook Sent Items; Message-ID not captured.$q$
    ),
    (
      '9fc1db7b-5b95-4c83-b883-1de23e65b489'::uuid, '[src:sent-2026-12-10-rosenblum-accept]',
      '2026-12-10 01:52:00-06'::timestamptz, 'in_conversation', '2026-12-11'::date, '2026-12-10 02:14:17+00'::timestamptz,
      'meeting_set', 'us', '2026-12-12'::date,
      $q$Sat Dec 12, 2026, 11:00 to noon, South Shore International High School cafeteria: meet the Rosenblum PAC officers (we told Dr. Jaye Jones that Albert Harris, Stephen Henry and Paul Kelly will be there). Introduce yourselves to the park supervisor if present. Log the outcome and any follow-up by Mon Dec 14.$q$,
      $q$Thu Dec 10, 2026 1:52 am CST: Stephen sent (cc stephen@selassiefest.com) to Dr. Jaye Jones (admin@rosenblumpac.org), subject "Following up: free DJ classes for South Side kids at Rainbow Beach". Accepted the invitation to meet the officers Sat Dec 12, 11:00 to noon, South Shore International High School cafeteria: Albert Harris, Stephen Henry and Paul Kelly will be there. Shared the Chicago Park District approval and the Jan 12, 2027 opening with the DJ Lab plan link. Verified in Outlook Sent Items; Message-ID not captured.$q$
    ),
    (
      '28a4c361-26ac-44fb-b221-132e6c0448e7'::uuid, '[src:sent-2026-12-10-jahmiel-terms]',
      '2026-12-10 01:52:00-06'::timestamptz, 'in_conversation', '2026-12-11'::date, '2026-12-09 17:34:42+00'::timestamptz,
      'in_conversation', 'them', '2026-12-17'::date,
      $q$Waiting on Christina Loney (lishalopr@gmail.com) to email the package: fee, what it covers (travel, lodging, commission, DJ), technical and hospitality rider; 15-minute video meeting offered. If silent by Thu Dec 17, 2026, one short nudge (Stephen says send). No artist budget confirmed; the board needs terms in writing before any booking.$q$,
      $q$Thu Dec 10, 2026 1:52 am CST: Stephen sent (cc stephen@selassiefest.com) to lishalopr@gmail.com (greeting Christina), subject "Artist Booking Proposal – Jahmiel | SelassieFest 2027". Said no artist budget is confirmed yet and the board needs terms in writing before any booking; asked them to email the package (fee; what it covers: travel, lodging, commission, DJ; technical and hospitality rider); offered a 15-minute video meeting. Verified in Outlook Sent Items; Message-ID not captured.$q$
    ),
    (
      '01eb66ed-d800-4f91-8601-82b73a5db884'::uuid, '[src:sent-2026-12-10-kingeq-session-length]',
      '2026-12-10 01:53:00-06'::timestamptz, 'in_conversation', '2026-12-10'::date, '2026-12-09 17:58:31+00'::timestamptz,
      'in_conversation', 'them', '2026-12-14'::date,
      $q$Jennifer's information expected Fri Dec 11, 2026: how long King Earthquake usually plays in the yard format, a quote on that basis and a shorter option. Check Mon Dec 14; if nothing, one short nudge (Stephen says send). Nothing confirmed; no artist budget confirmed. SelassieFest is Sat July 24, 2027.$q$,
      $q$Thu Dec 10, 2026 1:53 am CST: Stephen sent (cc stephen@selassiefest.com) to Jennifer Latchman-Atkins (jennyla@goodgoblinproductions.com), subject "King Earthquake: UK Sound-System Heritage | SelassieFest 2027". Said Friday is perfectly fine; the yard session length is not fixed; asked how long King Earthquake usually plays in that format and to quote on that basis, with a shorter option. Verified in Outlook Sent Items; Message-ID not captured.$q$
    )
    ) as t(pid, marker, sent, old_stage, old_due, old_last, new_stage, new_ball, new_due, step, summary)
  loop
    if exists (select 1 from fs_partner_activity a where a.partner_id = r.pid and a.summary like '%' || r.marker || '%') then
      continue;
    end if;

    update fs_partners set
      notes = coalesce(notes, '') || E'\n[2026-12-10] Email sent, see activity. ' || r.marker
              || ' Prior next_step_due: ' || coalesce(next_step_due::text, 'none')
              || '. Prior next_step: ' || coalesce(next_step, 'none'),
      stage = r.new_stage,
      ball_with = r.new_ball,
      last_contact_at = greatest(coalesce(last_contact_at, r.sent), r.sent),
      next_step = r.step,
      next_step_due = r.new_due,
      updated_at = now()
    where id = r.pid
      and stage = r.old_stage
      and ball_with = 'us'
      and next_step_due is not distinct from r.old_due
      and last_contact_at is not distinct from r.old_last;
    get diagnostics n = row_count;
    if n <> 1 then
      raise exception 'Partner % changed since review (% rows); nothing applied', r.pid, n;
    end if;

    -- the stage trigger can override ball_with when only the stage changes
    update fs_partners set ball_with = r.new_ball where id = r.pid and ball_with is distinct from r.new_ball;

    insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
    values (r.pid, 'email', r.summary || ' ' || r.marker, r.new_stage,
            'stephen@selassiefest.com', 'Stephen (from Outlook Sent Items)', r.sent);
  end loop;

  update fs_partners set
    next_step = replace(next_step,
      'Introduce ourselves to Stefani Brown (sbrown@lepenseur.org) and Jo McAllister (jmcallister@lostboyzinc.org).',
      'Introductions to Stefani Brown and Jo McAllister sent Dec 10.'),
    updated_at = now()
  where id = 'd9a63e42-7fb5-4c80-a134-5ebf2a9c3d73'
    and position('Introduce ourselves to Stefani Brown (sbrown@lepenseur.org) and Jo McAllister (jmcallister@lostboyzinc.org).' in next_step) > 0;

  update rti_calendar_events set
    notes = coalesce(notes, '') || $q$ Dec 10, 1:52 am CST: Stephen ACCEPTED by email; attending: Albert Harris, Stephen Henry, Paul Kelly. Overlap to settle: Stephen and Albert are also listed for the Roots and Shoots showcase that morning. [src:sent-2026-12-10-rosenblum-accept]$q$
  where key = 'rosenblum-pac-2026-12-12'
    and starts_at = '2026-12-12 17:00:00+00'
    and position('[src:sent-2026-12-10-rosenblum-accept]' in coalesce(notes, '')) = 0;

  if not exists (select 1 from rti_calendar_events where key = 'rosenblum-pac-2026-12-12'
                 and notes like '%[src:sent-2026-12-10-rosenblum-accept]%') then
    raise exception 'Rosenblum calendar event not updated; nothing applied';
  end if;
end
$do$;

commit;

select p.name, p.stage, p.ball_with, p.last_contact_at at time zone 'America/Chicago' as last_contact_ct,
       p.next_step_due, a.created_at at time zone 'America/Chicago' as sent_ct, a.id as activity_id,
       (select e.notes from rti_calendar_events e where e.key = 'rosenblum-pac-2026-12-12') as rosenblum_event_notes
from fs_partners p
join fs_partner_activity a on a.partner_id = p.id and a.summary like '%[src:sent-2026-12-10-%'
order by a.created_at, p.name;
