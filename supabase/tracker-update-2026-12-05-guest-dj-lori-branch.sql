begin;
update fs_guest_djs
set status='invited', invited_at=now(), invited_via='email',
    notes = coalesce(notes,'') || E'\nDec 5, 2026: invitation emailed from Outlook (stephen@selassiefest.com), cc Stephen, to VintageHouseWNUR@gmail.com (shared Vintage House Show inbox). Same format as Ariel Zetina (no pay line). Suggested "Mic, MC and Live Lab". Wait for her answer on her personal page.'
where invite_key='n3x8em92' and status='ready';
commit;
select name,status,invited_via from fs_guest_djs where invite_key='n3x8em92';
