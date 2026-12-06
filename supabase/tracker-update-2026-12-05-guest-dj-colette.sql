begin;
update fs_guest_djs
set status='invited', invited_at=now(), invited_via='email',
    notes = coalesce(notes,'') || E'\nDec 5, 2026: invitation emailed from Outlook (stephen@selassiefest.com), cc Stephen, to her booking agent nneka@aptentertainment.com (APT Entertainment), asking the agent to pass it to Colette; mentions DJ Heather was invited separately. Suggested "Mic, MC and Live Lab". Wait for her answer on her personal page.'
where invite_key='bnc6ssy2' and status='ready';
commit;
select name,status,invited_via from fs_guest_djs where invite_key='bnc6ssy2';
