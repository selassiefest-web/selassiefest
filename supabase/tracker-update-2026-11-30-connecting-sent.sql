-- Reply All to Addison Rao + Travis Moore-Murray sent Mon Nov 30, 2026 (~10:45 pm CT) from selassiefest@gmail.com (Albert), cc Stephen. Re-run safe ([src:connecting-sent-2026-11-30] guard).
begin;
update fs_partners set
  ball_with='them',
  last_contact_at=now(),
  next_step='Reply All SENT Mon Nov 30 evening from selassiefest@gmail.com (Albert), cc Stephen, to Addison Rao and Travis Moore-Murray: offered 30-min video Thu Dec 3 1:00-4:00 pm or Fri Dec 4 10:00 am-12:00 pm CT (Wed Dec 2 left out: Drummond call 2:30 pm, FOIA 6903 review 10 am). WAIT for Travis. Check Thu Dec 3 morning; when he picks, send the video link the same day and add the calendar event. No nudge before Fri Dec 4 (Stephen, Nov 30). Letter of support from Humphries still unanswered. Owner: Albert/Stephen.',
  next_step_due='2026-12-03',
  notes=coalesce(notes,'')||E'\n[src:connecting-sent-2026-11-30] Reply sent Nov 30 evening; supersedes REPLY OWED (previous next_step_due 2026-12-01).',
  updated_at=now()
where id='b0678615-8298-438c-9cbd-8cdf20c73110' and position('[src:connecting-sent-2026-11-30]' in coalesce(notes,''))=0;

insert into fs_partner_activity (partner_id,kind,summary,by_email,by_name,created_at)
select 'b0678615-8298-438c-9cbd-8cdf20c73110','email',
 'Mon Nov 30, 2026 evening CT: Reply All sent from selassiefest@gmail.com (Albert Harris), cc stephen@selassiefest.com, to Addison Rao and Travis Moore-Murray, subject "Re: Connecting" (threaded to her Message-ID <SJ0PR09MB11418143B3C9AF973D46B95DDE04E2@SJ0PR09MB11418.namprd09.prod.outlook.com>). Thanked Addison, one-paragraph program (Rainbow Wednesdays + Rainbow DJ Lab opening Jan 12, 2027), deck https://selassiefest.com/full-spectrum/mayor/, asked Travis for 30 minutes by video: Thu Dec 3 1-4 pm or Fri Dec 4 10 am-12 pm CT. Source: Stephen confirmed sent in chat. [src:connecting-sent-2026-11-30]',
 'selassiefest@gmail.com','Albert Harris',now()
where not exists (select 1 from fs_partner_activity where summary like '%[src:connecting-sent-2026-11-30]%');
commit;
select name,ball_with,next_step_due,last_contact_at,(select count(*) from fs_partner_activity where summary like '%[src:connecting-sent-2026-11-30]%') acts_expect_1 from fs_partners where id='b0678615-8298-438c-9cbd-8cdf20c73110';
