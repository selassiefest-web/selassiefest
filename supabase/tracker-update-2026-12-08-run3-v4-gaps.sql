-- Run 3 verifier V4 gaps: Smartpress/M13 pass specs, Meerman Scott attachment wording.
begin;
update fs_partners set notes = coalesce(notes,'')||E'\n[2026-12-08][src:run3-v4-specs] Specs in our Dec 6 email (Message-ID CO6P220MB0338E2ED27D9F2EDDBF4B899D7572): 300 cloth passes, no adhesive, finished size 70 mm x 100 mm, rounded corners; 300 numbered display cards 001/300 to 300/300; a physical proof; production template; artwork attached: restored Stanley Theatre backstage pass (Dicesare Engler Productions, Stanley Theatre, Backstage Pass, AFTER SHOW).'
where id::text like '050db0a9%' and false;
update fs_partners set notes = coalesce(notes,'')||E'\n[2026-12-08][src:run3-v4-specs] Specs in our Dec 6 email to Smartpress (Message-ID CO6P220MB0338E2ED27D9F2EDDBF4B899D7572): 300 cloth passes, no adhesive, finished size 70 mm x 100 mm, rounded corners; 300 numbered display cards 001/300 to 300/300; a physical proof; production template; artwork attached: restored Stanley Theatre backstage pass (Dicesare Engler Productions, Stanley Theatre, Backstage Pass, AFTER SHOW).'
where id::text like '050db0a9%' and coalesce(notes,'') not like '%[src:run3-v4-specs]%';
update fs_partners set notes = coalesce(notes,'')||E'\n[2026-12-08][src:run3-v4-specs] For the Dec 9 reply to Keith MacKenzie, display-card specs to send: 300 numbered display cards 001/300 to 300/300, finished size 70 mm x 100 mm with rounded corners, physical proof; cloth declined by M13, display card yes (same specs as our Smartpress request).'
where id::text like '9d11f41b%' and coalesce(notes,'') not like '%[src:run3-v4-specs]%';
update fs_partners set notes = replace(notes, 'signed-print price sheet', 'photo of the framed signed print (the $250 unframed price is from his email body)')
where id::text like '173942e3%' and notes like '%signed-print price sheet%';
commit;
select left(name,30) n, (notes like '%[src:run3-v4-specs]%') has_specs, (notes like '%price sheet%') still_sheet from fs_partners where id::text like any (array['050db0a9%','9d11f41b%','173942e3%']);
