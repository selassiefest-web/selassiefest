-- Reply All to Temeszja Drummond sent Mon Nov 30, 2026 6:15 pm CT. Safe to re-run ([src:] tag guards).
begin;

do $$
begin
  if not exists (select 1 from fs_partners where id='b7e41c20-5d93-4a6e-8f12-3c9d0e7a1b51'
      and (position('[src:drummond-sent-2026-11-30]' in coalesce(notes,''))>0
        or (stage='in_conversation' and ball_with='us' and next_step_due='2026-12-01' and last_contact_at='2026-11-30 18:18:39+00'))) then
    raise exception 'Drummond row changed since review; stop';
  end if;
  if not exists (select 1 from fs_partners where id='c8f52d31-6ea4-4b7f-9023-4dae1f8b2c62'
      and (position('[src:loza-sent-cc-2026-11-30]' in coalesce(notes,''))>0
        or (stage='reached_out' and ball_with='them' and next_step_due='2026-12-02' and position('[src:loza-cc-2026-11-30]' in coalesce(notes,''))>0))) then
    raise exception 'Loza row changed since review; stop';
  end if;
end $$;

update fs_partners set
  ball_with='them',
  last_contact_at='2026-12-01 00:15:00+00',
  next_step='Reply All SENT Mon Nov 30, 6:15 pm CT: video, any 30 minutes Wed Dec 2 1:00-4:00 pm, Thu Dec 3 1:00-4:00 pm or Fri Dec 4 10:00 am-12:00 pm CT; link to follow once picked. WAIT for her pick; check Wed Dec 2 by late morning (first window opens 1 pm). When she picks, send the video link the same day and add the calendar event. No nudge before Fri Dec 4 (Stephen, Nov 30); any nudge is draft only until Stephen says send. Owner: Stephen.',
  next_step_due='2026-12-02',
  notes=coalesce(notes,'')||E'\n[src:drummond-sent-2026-11-30] Nov 30, 2026 6:15 pm CT: Reply All sent from stephen@selassiefest.com (read in Outlook Sent Items). Supersedes REPLY OWED. Previous next_step_due 2026-12-01.',
  updated_at=now()
where id='b7e41c20-5d93-4a6e-8f12-3c9d0e7a1b51' and position('[src:drummond-sent-2026-11-30]' in coalesce(notes,''))=0;

insert into fs_partner_activity (partner_id,kind,summary,by_email,by_name,created_at)
select 'b7e41c20-5d93-4a6e-8f12-3c9d0e7a1b51','email',
 'Mon Nov 30, 2026 6:15 pm CT: Stephen sent a Reply All from stephen@selassiefest.com to Temeszja Drummond, cc Jermaine Cox and four others, subject "Re: Deputy Mayor Humphries suggested we connect: a free DJ class at Rainbow Beach". Offered video, any 30 minutes: Wed Dec 2 1:00-4:00 pm, Thu Dec 3 1:00-4:00 pm, Fri Dec 4 10:00 am-12:00 pm CT; link to follow once picked. Source: Outlook Sent Items; Message-ID not captured. [src:drummond-sent-2026-11-30]',
 'stephen@selassiefest.com','Stephen Henry','2026-12-01 00:15:00+00'
where not exists (select 1 from fs_partner_activity where summary like '%[src:drummond-sent-2026-11-30]%');

update fs_partners set
  last_contact_at='2026-12-01 00:15:00+00',
  next_step='Copied on our Nov 30 6:15 pm CT Reply All to Temeszja Drummond offering video times (Dec 2 and 3 afternoons, Dec 4 morning). WAIT; her row drives scheduling. No separate nudge to him; nothing before Fri Dec 4 (Stephen, Nov 30). If he answers on his own, handle it the same day. Owner: Stephen.',
  next_step_due='2026-12-04',
  notes=coalesce(notes,'')||E'\n[src:loza-sent-cc-2026-11-30] Copied on our Nov 30 6:15 pm CT Reply All. Previous next_step_due 2026-12-02.',
  updated_at=now()
where id='c8f52d31-6ea4-4b7f-9023-4dae1f8b2c62' and position('[src:loza-sent-cc-2026-11-30]' in coalesce(notes,''))=0;

insert into fs_partner_activity (partner_id,kind,summary,by_email,by_name,created_at)
select 'c8f52d31-6ea4-4b7f-9023-4dae1f8b2c62','email',
 'Mon Nov 30, 2026 6:15 pm CT: copied on Stephen''s Reply All to Temeszja Drummond offering video times Dec 2-4. Nothing written by Adrian Loza. Source: Outlook Sent Items; Message-ID not captured. [src:loza-sent-cc-2026-11-30]',
 'stephen@selassiefest.com','Stephen Henry','2026-12-01 00:15:00+00'
where not exists (select 1 from fs_partner_activity where summary like '%[src:loza-sent-cc-2026-11-30]%');

commit;

select left(p.name,45) as name, p.stage, p.ball_with, p.next_step_due, p.last_contact_at,
  (select count(*) from fs_partner_activity a where a.partner_id=p.id and (a.summary like '%[src:drummond-sent-2026-11-30]%' or a.summary like '%[src:loza-sent-cc-2026-11-30]%')) as new_acts_expect_1
from fs_partners p where p.id in ('b7e41c20-5d93-4a6e-8f12-3c9d0e7a1b51','c8f52d31-6ea4-4b7f-9023-4dae1f8b2c62')
order by 1;
