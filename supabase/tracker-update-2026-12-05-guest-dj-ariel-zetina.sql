begin;
update fs_guest_djs
set status='invited', invited_at='2026-12-05 19:29:00-06', invited_via='email',
    notes = coalesce(notes,'') || E'\nDec 5, 2026: invitation emailed from Outlook (stephen@selassiefest.com), cc Stephen, subject "Ariel Zetina, would you teach one Tuesday at Rainbow Beach?". Greetings format, Dec 3 CPD approval, Jan 12, 2027 opening, no pay line (Stephen edited it out on purpose). Wait for her answer on her personal page.'
where invite_key='c6sbh4he' and status='ready';
commit;
select name,status,invited_at,invited_via from fs_guest_djs where invite_key='c6sbh4he';
