begin;
update fs_guest_djs
set status='invited', invited_at=now(), invited_via='email',
    notes = coalesce(notes,'') || E'\nDec 5, 2026: invitation emailed from Outlook (stephen@selassiefest.com), cc Stephen, to blu9chicago@gmail.com. Same format as Ariel Zetina (no pay line). Suggested "Beats, Bars and Phrases". Wait for her answer on her personal page.'
where invite_key='gfd4f76k' and status='ready';
commit;
select name,status,invited_at,invited_via from fs_guest_djs where invite_key='gfd4f76k';
