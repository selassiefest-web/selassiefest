begin;
update fs_guest_djs
set status='invited', invited_at=now(), invited_via='email',
    notes = coalesce(notes,'') || E'\nDec 5, 2026: invitation emailed from Outlook (stephen@selassiefest.com), cc Stephen, to thedjladyd@gmail.com (2021 archived page address). Same format as Ariel Zetina (no pay line). Suggested "Mix on the One". If it bounces, resend to djladydchicago@gmail.com. Wait for her answer on her personal page.'
where invite_key='e4syxcwg' and status='ready';
commit;
select name,status,invited_via from fs_guest_djs where invite_key='e4syxcwg';
