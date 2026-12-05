-- DRAFT, NOT APPLIED. Grant-note Message-ID backfill (grants-awards-steward, Dec 4 2026).
begin;
update fs_grant_deadlines set notes = notes || E'\n2026-12-04 [src:joyce-msgid-20261130] Decline email Message-ID <010001a22ee4549b-569ab981-e0bf-4a5f-a20b-fdc419721666-000000@email.amazonses.com>, Mon Nov 30 2026 23:57:25 UTC (5:57 pm CT), from the Joyce Foundation grant portal system. No other change.'
 where id='dc25d586-f390-4553-964a-01fd8090c8e1' and status='declined' and notes not like '%[src:joyce-msgid-20261130]%';
update fs_grant_deadlines set notes = notes || E'\n2026-12-04 [src:seabury-msgid-20261204] Sent-email Message-ID <CO6P220MB033814EC31AB4AD6A22B4A0BD7492@CO6P220MB0338.NAMP220.PROD.OUTLOOK.COM>, Sat Dec 5 2026 00:54:44 UTC (Dec 4, 6:54 pm CT). Captured from BOB. No other change.'
 where id='f9b02a2f-aca4-4047-bb4f-8b2d627f691d' and status='submitted' and notes not like '%[src:seabury-msgid-20261204]%';
update fs_grant_deadlines set notes = notes || E'\n2026-12-04 [src:springboard-msgid-20261204] Sent-email Message-ID <CO6P220MB03380C96BD03D94CDEF08904D7492@CO6P220MB0338.NAMP220.PROD.OUTLOOK.COM>, Sat Dec 5 2026 00:57:50 UTC (Dec 4, 6:57 pm CT). Captured from BOB. No other change.'
 where id='df858e07-5613-4d46-8f2d-4bbb63507ff1' and status='drafting' and notes not like '%[src:springboard-msgid-20261204]%';
commit;
select id,funder,status from fs_grant_deadlines where notes like '%msgid-2026120%' or notes like '%joyce-msgid-20261130%';
