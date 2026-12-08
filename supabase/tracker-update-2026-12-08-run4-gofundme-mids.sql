-- Run 4 fix: two GoFundMe emails carry a "Message-Id" header; add the real IDs to their activity summaries. Re-runnable.
begin;
update fs_partner_activity set summary = summary||' [Message-ID: 59d42c8069981be1658b456d-6a6a19243dd64489ff04f1bf@prosend.gofundme.com]'
where id='7a867935-8a1e-4449-8134-47ec8584f306' and summary not like '%59d42c8069981be1658b456d-6a6a19243dd64489ff04f1bf@prosend.gofundme.com%';
update fs_partner_activity set summary = summary||' [Message-ID: 632cf480e7d76d4c7b3ef7e4-None@prosend.gofundme.com]'
where id='4ad8b6b7-81d8-414e-ac85-1abf197cc5b6' and summary not like '%632cf480e7d76d4c7b3ef7e4-None@prosend.gofundme.com%';
commit;
select count(*) as fixed from fs_partner_activity where summary like '%59d42c8069981be1658b456d-6a6a19243dd64489ff04f1bf@prosend.gofundme.com%' or summary like '%632cf480e7d76d4c7b3ef7e4-None@prosend.gofundme.com%';
