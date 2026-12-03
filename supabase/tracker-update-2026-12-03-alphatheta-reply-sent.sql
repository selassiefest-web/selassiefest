-- AlphaTheta: Stephen sent the reply to Israel Rodriguez Thu Dec 3, 2026 4:04 pm CT (verified in Outlook Sent Items).
begin;

insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select 'a2e09e2e-5916-4e5a-b232-2369cfc8b57a', 'email',
  'Thu Dec 3, 2026 4:04 pm CT: Stephen SENT from stephen@selassiefest.com (signed Albert Harris, Secretary) a reply to Israel Rodriguez (Education & Training Manager, AlphaTheta Music Americas), threaded to his Nov 26, 2026 message <TY7P286MB68828676494BB49D209CFA04EC422@TY7P286MB6882.JPNP286.PROD.OUTLOOK.COM>. Verified in Outlook Sent Items; other recipients on the message (crew): marlontrc@gmail.com, prestigesoundkirk@gmail.com, Paul Kelly. Said: glad he likes the Sway and the system builder; we chose the XDJ-AN for all 13 stations of the free Rainbow DJ Lab (opens Jan 12, 2027); we await Chicago Park District approval (ARCS) before moving forward with the purchase and will write him as soon as we have it so we can place the order. No terms stated; the arrangement stays private. Our Message-ID not captured. [src:alphatheta-reply-sent-20261203]',
  null, 'stephen@selassiefest.com', 'Stephen Henry', '2026-12-03 22:04:00+00'
where not exists (select 1 from fs_partner_activity where summary like '%[src:alphatheta-reply-sent-20261203]%');

update fs_partners set
  ball_with = 'them', next_step_due = null, last_contact_at = '2026-12-03 22:04:00+00',
  next_step = 'Reply SENT Dec 3, 2026 (XDJ-AN chosen for 13 stations; purchase waits on Chicago Park District ARCS approval). WAIT for CPD approval; no nudge to AlphaTheta. The day approval arrives, write Israel Rodriguez to place the order (draft first, send only after Stephen says send). Arrangement is private; never disclose it. Owner: Stephen Henry / Albert Harris.'
where id = 'a2e09e2e-5916-4e5a-b232-2369cfc8b57a' and next_step like 'Private arrangement; see Stephen%';

update rti_calendar_events set active = false
where key in ('alphatheta-reply-2026-11-30','alphatheta-followup-2026-12-07') and active;
commit;

select name, ball_with, next_step_due::text d, left(next_step,60) ns from fs_partners where id = 'a2e09e2e-5916-4e5a-b232-2369cfc8b57a';
select count(*) acts from fs_partner_activity where summary like '%[src:alphatheta-reply-sent-20261203]%';
select key, active from rti_calendar_events where key like 'alphatheta-%' order by key;
