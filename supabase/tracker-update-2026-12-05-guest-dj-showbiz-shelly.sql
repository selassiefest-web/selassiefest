begin;
update fs_guest_djs
set status='invited', invited_at=now(), invited_via='email',
    notes = coalesce(notes,'') || E'\nDec 5, 2026: invitation emailed from Outlook (stephen@selassiefest.com), cc Stephen, to media@showbizshelly.com. Radio-adapted wording (signature skill, not deck). Suggested "Mic, MC and Live Lab". Wait for her answer on her personal page.'
where invite_key='7f84853z' and status='ready';
commit;
select name,status,invited_via from fs_guest_djs where invite_key='7f84853z';
