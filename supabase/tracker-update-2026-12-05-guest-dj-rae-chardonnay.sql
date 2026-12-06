begin;
update fs_guest_djs
set status='invited', invited_at=now(), invited_via='email',
    notes = coalesce(notes,'') || E'\nDec 5, 2026: invitation emailed from Outlook (stephen@selassiefest.com), cc Stephen, to contact@raechardonnay.com. Same format as Ariel Zetina (no pay line). Suggested "Build Your Crate". Wait for her answer on her personal page.'
where invite_key='hbdh6x8e' and status='ready';
commit;
select name,status,invited_via from fs_guest_djs where invite_key='hbdh6x8e';
