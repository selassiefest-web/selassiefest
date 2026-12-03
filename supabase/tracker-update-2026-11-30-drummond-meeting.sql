-- Meeting booked with Temeszja Drummond: Wed Dec 2, 2026, 2:30-3:00 pm CT. Safe to re-run ([src:] tag guards).
-- Previous Drummond next_step is appended to notes. Join link and meeting ID are deliberately not stored; they are in the Outlook invite.
begin;

do $$
begin
  if not exists (select 1 from fs_partners where id='b7e41c20-5d93-4a6e-8f12-3c9d0e7a1b51'
      and (position('[src:drummond-meeting-2026-12-02]' in coalesce(notes,''))>0
        or (stage='in_conversation' and ball_with='them' and next_step_due='2026-12-02' and last_contact_at='2026-12-01 00:15:00+00'))) then
    raise exception 'Drummond row changed since review; stop';
  end if;
end $$;

update fs_partners set
  stage='meeting_set',
  ball_with='us',
  last_contact_at='2026-12-01 01:08:00+00',
  next_step='MEETING SET: Wed Dec 2, 2026, 2:30-3:00 pm CT, Microsoft Teams, "Free DJ class at Rainbow Beach" (her invite, accepted by Stephen Nov 30). Albert Harris attends (told to her Nov 30); join from the Outlook invite. The same day, log who attended and what was agreed, and draft any thank-you or follow-up (send only after Stephen says send). Calendar: drummond-call-2026-12-02. Owner: Stephen.',
  next_step_due='2026-12-02',
  notes=coalesce(notes,'')||E'\n[src:drummond-meeting-2026-12-02] Meeting booked Nov 30, 2026 for Wed Dec 2, 2:30-3:00 pm CT. Supersedes the wait-for-her-pick step and the other offered times. Previous next_step: '||coalesce(next_step,''),
  updated_at=now()
where id='b7e41c20-5d93-4a6e-8f12-3c9d0e7a1b51' and position('[src:drummond-meeting-2026-12-02]' in coalesce(notes,''))=0;

insert into fs_partner_activity (partner_id,kind,summary,by_email,by_name,created_at)
select 'b7e41c20-5d93-4a6e-8f12-3c9d0e7a1b51','email',
 'Mon Nov 30, 2026 6:59 pm CT, from Temeszja Drummond: "December 2nd at 2:30 is sufficient would you like for me to send a meeting invite?" Source: Outlook; Message-ID not captured. [src:drummond-pick-2026-11-30]',
 'temeszja.drummond@chicagoparkdistrict.com','Temeszja Drummond','2026-12-01 00:59:00+00'
where not exists (select 1 from fs_partner_activity where summary like '%[src:drummond-pick-2026-11-30]%');

insert into fs_partner_activity (partner_id,kind,summary,by_email,by_name,created_at)
select 'b7e41c20-5d93-4a6e-8f12-3c9d0e7a1b51','email',
 'Mon Nov 30, 2026 7:02 pm CT: Stephen replied to Temeszja Drummond: yes to the invite, and Albert Harris will be attending (phone number given). Source: Outlook; Message-ID not captured. [src:drummond-yes-2026-11-30]',
 'stephen@selassiefest.com','Stephen Henry','2026-12-01 01:02:00+00'
where not exists (select 1 from fs_partner_activity where summary like '%[src:drummond-yes-2026-11-30]%');

insert into fs_partner_activity (partner_id,kind,summary,stage_after,by_email,by_name,created_at)
select 'b7e41c20-5d93-4a6e-8f12-3c9d0e7a1b51','meeting',
 'Mon Nov 30, 2026: Temeszja Drummond sent the invite "Free DJ class at Rainbow Beach", Wed Dec 2, 2026, 2:30-3:00 pm CT, Microsoft Teams; Stephen accepted at 7:08 pm CT. Meeting booked, not yet held. Calendar event drummond-call-2026-12-02 confirmed. [src:drummond-invite-accepted-2026-11-30]',
 'meeting_set','stephen@selassiefest.com','Stephen Henry','2026-12-01 01:08:00+00'
where not exists (select 1 from fs_partner_activity where summary like '%[src:drummond-invite-accepted-2026-11-30]%');

-- Loza: replace the superseded waiting-for-a-time step
update fs_partners set
  next_step='Drummond meeting booked for Wed Dec 2, 2:30-3:00 pm CT (see her row); whether he is on the invite is not recorded. WAIT; no separate nudge, nothing before Fri Dec 4 (Stephen, Nov 30). After the call, note any follow-up for him. Owner: Stephen.',
  notes=coalesce(notes,'')||E'
[src:loza-meeting-2026-12-02] Drummond meeting booked Nov 30. Previous next_step: '||coalesce(next_step,''),
  updated_at=now()
where id='c8f52d31-6ea4-4b7f-9023-4dae1f8b2c62' and ball_with='them' and next_step_due='2026-12-04'
  and position('[src:loza-meeting-2026-12-02]' in coalesce(notes,''))=0;

update rti_calendar_events set notes=concat(notes,' [drummond-meeting-2026-12-02: meeting booked Dec 2 2:30 pm; nothing to chase for Drummond or Loza.]')
where key='humphries-referrals-followup-2026-12-02' and strpos(coalesce(notes,''),'[drummond-meeting-2026-12-02:')=0;

commit;

select stage, ball_with, next_step_due, last_contact_at,
  (select count(*) from fs_partner_activity where summary ~ '\[src:(drummond-pick|drummond-yes|drummond-invite-accepted)-2026-11-30\]') as acts_expect_3
from fs_partners where id='b7e41c20-5d93-4a6e-8f12-3c9d0e7a1b51';
