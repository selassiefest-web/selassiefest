-- DRAFT, NOT APPLIED. Partner Message-ID backfill + stale next_step refresh (partner-records-steward, Dec 4 2026).
begin;
update fs_partner_activity set summary = summary||' Message-ID <e52b0c9bc80348c9a667364086ae5c2e@menard-inc.com>. [src:msgid-e52b0c9bc80348c9]'
 where id='bd10c1f6-a563-4100-b58b-20a7b371e886' and strpos(summary,'msgid-e52b0c9bc80348c9')=0;
update fs_partner_activity set summary = summary||' Message-ID <010001a22ee4549b-569ab981-e0bf-4a5f-a20b-fdc419721666-000000@email.amazonses.com>. [src:msgid-010001a22ee4549b]'
 where id='65f8a240-f4c0-40b7-b463-410f04ea590f' and strpos(summary,'msgid-010001a22ee4549b')=0;
update fs_partner_activity set summary = summary||' Message-ID <CAKSj72hUCWu5=cGbjijicWSqU2RvwtiBCbidqjn1tQPTrdREjA@mail.gmail.com>. [src:msgid-CAKSj72hUCWu5]'
 where id='db6bc1e0-5da2-42b8-917a-e169d373e164' and strpos(summary,'msgid-CAKSj72hUCWu5')=0;
update fs_partner_activity set summary = summary||' Message-ID <010001a243a7e0a1-e33df4a4-1333-4779-8682-ea54938d0e57-000000@email.amazonses.com>. [src:msgid-010001a243a7e0a1]'
 where id='7ee242b1-5286-4d61-84e0-3f989e9eab7d' and strpos(summary,'msgid-010001a243a7e0a1')=0;
update fs_partner_activity set summary = summary||' Message-ID <010001a243a96c04-36005d70-60eb-4931-93df-e9908d38da44-000000@email.amazonses.com>. [src:msgid-010001a243a96c04]'
 where id='366085f4-7b1e-438a-9e1f-74d100de4d08' and strpos(summary,'msgid-010001a243a96c04')=0;
update fs_partner_activity set summary = summary||' Message-ID <CO6P220MB03380C96BD03D94CDEF08904D7492@CO6P220MB0338.NAMP220.PROD.OUTLOOK.COM>. [src:msgid-CO6P220MB03380C96BD]'
 where id='8350b0cb-2894-4ada-a85c-a50a8820f047' and strpos(summary,'msgid-CO6P220MB03380C96BD')=0;

update fs_partners set
 next_step='Reply to Chante Forde (ticket #148379): yes, update the policy named insured to "Ras Tafari Inc." (COI already correct per Trey Elder, Dec 4). Ask for WRITTEN confirmation that the Dec 16 cancellation is rescinded and the policy is active. Re-send the COI to CPD only if LIO says it changes. Owner: Stephen. Draft not yet written.',
 updated_at=now()
 where id='c3f702e4-7d9c-4051-9e83-2f4bad6c9a33' and next_step_due='2026-12-07' and ball_with='us'
 and left(next_step,40)='Reply to Chante Forde (ticket #148379): ';

update fs_partners set ball_with='us', next_step_due='2026-12-07',
 next_step='Send one GO-format update (Greetings; Park District approved us in writing Dec 3; ask for their vision; no dollar figures; deck link under its word). Draft in Outlook; Stephen sends after saying send. Then log activity with Message-ID. CPD hold released Dec 3.',
 updated_at=now()
 where left(id::text,8) in ('d9a63e42','e0b74f53','b4d92f63','c5ea3074','e70c5296')
 and ball_with='them' and next_step_due='2026-12-04' and next_step ilike 'NO NUDGE BEFORE Fri Dec 4%';
commit;
select left(id::text,8), ball_with, next_step_due from fs_partners where left(id::text,8) in ('c3f702e4','d9a63e42','e0b74f53','b4d92f63','c5ea3074','e70c5296');
select count(*) from fs_partner_activity where summary like '%[src:msgid-e52b0c9bc80348c9]%' or summary like '%[src:msgid-CO6P220MB03380C96BD]%';
