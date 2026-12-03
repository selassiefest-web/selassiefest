-- Addison Rao "Connecting" email Mon Nov 30, 2026 10:26 am CT: Humphries connects Albert with Travis Moore-Murray (music nights at Rainbow Beach). Safe to re-run ([src:connecting-2026-11-30] guard).
begin;

update fs_partners set
  ball_with='us', stage='in_conversation',
  last_contact_at='2026-11-30 16:26:16+00',
  contacts = contacts || '[{"name":"Travis Moore-Murray","email":"Travis.Moore-Murray@cityofchicago.org","role":"Mayor''s Office staff; introduced by Deputy Mayor Humphries for Rainbow Beach music nights (title unverified)"}]'::jsonb,
  next_step='REPLY OWED to Addison Rao and Travis Moore-Murray (draft ready, threaded to the Nov 30 "Connecting" email): propose a 30-minute video Wed Dec 2 1-4 pm, Thu Dec 3 1-4 pm or Fri Dec 4 10 am-12 pm CT. Send only after Stephen says send. On his pick, send the video link the same day and add the calendar event. Letter of support from Humphries still unanswered. Draft: C:\Users\mkepr\Documents\GitHub\selassiefest\Claude outputs\travis-moore-murray\reply-email.html',
  next_step_due='2026-12-01',
  notes=coalesce(notes,'')||E'\n[src:connecting-2026-11-30] Nov 30, 2026 10:26 am CT: Addison Rao emailed Albert (selassiefest@gmail.com) and Travis Moore-Murray, subject "Connecting": Deputy Mayor Humphries wanted Travis connected to Albert to discuss the idea to host music nights at Rainbow Beach. Travis is the first named City contact for the program. Message-ID <SJ0PR09MB11418143B3C9AF973D46B95DDE04E2@SJ0PR09MB11418.namprd09.prod.outlook.com>. Addison mobile (312) 405-0333. Supersedes the Dec 4 no-nudge step: a reply arrived, so it is handled now.',
  updated_at=now()
where id='b0678615-8298-438c-9cbd-8cdf20c73110' and position('[src:connecting-2026-11-30]' in coalesce(notes,''))=0;

insert into fs_partner_activity (partner_id,kind,summary,by_email,by_name,created_at)
select 'b0678615-8298-438c-9cbd-8cdf20c73110','email',
 'Mon Nov 30, 2026 10:26 am CT: Addison Rao (Executive Assistant, Office of the Mayor) emailed Albert and Travis Moore-Murray (Travis.Moore-Murray@cityofchicago.org), subject "Connecting": "Deputy Mayor Humphries wanted me to connect you with Travis Moore-Murray from our team to discuss your idea to host music nights at Rainbow Beach." No answer yet on the letter of support. We owe a reply proposing a video call. Message-ID <SJ0PR09MB11418143B3C9AF973D46B95DDE04E2@SJ0PR09MB11418.namprd09.prod.outlook.com>. [src:connecting-2026-11-30]',
 'Addison.Rao@cityofchicago.org','Addison Rao','2026-11-30 16:26:16+00'
where not exists (select 1 from fs_partner_activity where summary like '%[src:connecting-2026-11-30]%');

commit;

select p.name,p.stage,p.ball_with,p.next_step_due,p.last_contact_at,
 jsonb_array_length(p.contacts) contacts,
 (select count(*) from fs_partner_activity a where a.summary like '%[src:connecting-2026-11-30]%') acts_expect_1
from fs_partners p where p.id='b0678615-8298-438c-9cbd-8cdf20c73110';
