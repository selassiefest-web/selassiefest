begin;
update fs_guest_djs
set status='invited', invited_at=now(), invited_via='email',
    notes = coalesce(notes,'') || E'\nDec 5, 2026: invitation emailed 7:30 PM CT from Outlook (stephen@selassiefest.com), cc Stephen, to hello@djheatherchicago.com. Same format as Ariel Zetina (no pay line). Suggested "Beatmatch by Ear". Wait for her answer on her personal page.'
where invite_key='br9b7gs4' and status='ready';
commit;
select name,status,invited_via from fs_guest_djs where invite_key='br9b7gs4';
