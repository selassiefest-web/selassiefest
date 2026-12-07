-- Dec 6, 2026: add the missing Message-IDs for CONTENT_ONLY mail items 38-73 (steward + reviewer passed; item 49 insert corrected). Idempotent.
-- PROPOSED, NOT APPLIED. Adds the missing Message-ID text to existing entries so method 1 passes.
begin;
create temp table _mid(tbl text, id uuid, mid text) on commit drop;
insert into _mid values
  ('act','6599c9ec-8a54-4966-a238-35fce32ddd0d','010001a1b1c32fb2-40901c52-38e2-496d-ab7d-c9b41f8957e5-000000@email.amazonses.com'),
  ('act','a5696341-2d6d-434d-abbc-382a627ccf1c','SA1PR09MB10004545760100B1793A9029BD27F2@SA1PR09MB10004.namprd09.prod.outlook.com'),
  ('act','a4d81712-0599-4036-8779-7639317ce3c9','M69PGZZEJ01_6afbb9bd414b1_834832c37c63df_sprut@zendesk.com'),
  ('act','4127ec9e-677d-4af9-b7ab-3089155918b6','M69PGZZEJ01_6afbbc0943ca2_03a4d1bae00418_sprut@zendesk.com'),
  ('act','8dcd2eb7-f1d7-4562-9f62-23eba68e72c5','SA1PR09MB10004DBF9D44DA65FA985B0FCD27B2@SA1PR09MB10004.namprd09.prod.outlook.com'),
  ('act','2dda4e24-8b7f-4d35-ac43-04adb9aafecf','010001a1f157fd61-640b04fd-d55e-43f3-b881-9ad977fc8a6b-000000@email.amazonses.com'),
  ('act','0d5d7118-8cb2-4a3b-a198-690e6bf8a045','CO6P220MB03388A9C6908C7581F7AEAF2D7422@CO6P220MB0338.NAMP220.PROD.OUTLOOK.COM'),
  ('act','65f8a240-f4c0-40b7-b463-410f04ea590f','010001a22ee4549b-569ab981-e0bf-4a5f-a20b-fdc419721666-000000@email.amazonses.com'),
  ('act','47bd6630-d35d-4191-9127-0699b48baf20','010001a23fb0aea0-804dca46-8898-4f99-a2cb-3d7745260a97-000000@email.amazonses.com'),
  ('act','6ed0c1a1-ffa5-4112-aaa0-93c5126bcb8b','CO6P220MB033839038BC72AB25C72C377D74A2@CO6P220MB0338.NAMP220.PROD.OUTLOOK.COM'),
  ('act','19eebfb4-e4b3-4e24-9712-e1b962f010ef','60RJZD43LLD_6b12cb3436dc7_db42788acc8e48_sprut@zendesk.com'),
  ('act','7b56435d-2efc-4f48-a7d7-1cf8bd368b16','SA0PR09MB6315E3C6F2EEB5017C363C30864A2@SA0PR09MB6315.namprd09.prod.outlook.com'),
  ('act','4c41976d-ff78-41f2-9fde-1ec3ea7f2456','CAPb8-9sNPxmz=-RNnfqHEB2e7s+W7X8SmnsCp3oQhdjTzRc6JA@mail.gmail.com'),
  ('act','61d2ec20-59ab-4364-8010-075c2cdeb179','010001a243751f3c-ea13cb8b-7bbf-4269-8d76-411c4a1fa839-000000@email.amazonses.com'),
  ('act','38ad960f-4ffc-4463-9b9e-0a35792b4096','010001a2437f64f6-481fc637-17bc-4061-b1f6-9e4702245692-000000@email.amazonses.com'),
  ('act','ba6a46b6-0a74-4533-be7d-ee8130daeab3','010001a243896f5c-7df7f14f-a432-45ff-8931-81c6b898fb26-000000@email.amazonses.com'),
  ('act','58fe70c8-fea6-465a-8cbc-6bcad7026e57','010001a243896f5c-7df7f14f-a432-45ff-8931-81c6b898fb26-000000@email.amazonses.com'),
  ('act','cbb7be4d-e029-4d5c-83fc-5912abfe0ceb','010001a2438d493b-9a91ba48-37c4-47ad-ba0d-c830600bb99c-000000@email.amazonses.com'),
  ('act','4a806738-bed7-4468-b027-7b80258641cd','010001a2438d9f9e-39fc03a6-0bfe-4545-85e5-5d231c1bcd81-000000@email.amazonses.com'),
  ('act','69dbcd6d-a196-40da-a877-5214130b7d6a','010001a2439177e6-f92b21ed-d2a9-413c-b071-76aeb9577b57-000000@email.amazonses.com'),
  ('act','c12e2f1d-ae7a-4e96-8656-69f7e7edf713','010001a24393f2b7-18fb3648-5f4a-464a-8ea1-abdb6952d8db-000000@email.amazonses.com'),
  ('act','6e6eb49f-c790-4115-aaba-3585bc052af5','ZKD30XZME1K_6b135918e9274_98200a0e9c8a84_sprut@zendesk.com'),
  ('act','6e6eb49f-c790-4115-aaba-3585bc052af5','ZKD30XZME1K_6b135918eb7af_cf618552841beb_sprut@zendesk.com'),
  ('act','db2583f5-0f6f-43ff-8d7f-48b9c21a5ba1','010001a24394f74a-e0a3c304-b559-47a2-bb63-c96c1b8fba38-000000@email.amazonses.com'),
  ('act','0d730876-f212-4bc8-9f3b-7c1d4462443d','N5L0YE0YZW7_6b13595a7b696_771bad90e40d3c_sprut@zendesk.com'),
  ('act','42b94c19-8a56-481b-88f9-6aa91ad6c454','010001a2439567fe-90a83934-d90d-4b8b-8d85-c28241197ef0-000000@email.amazonses.com'),
  ('act','d2b8ffde-42ca-475d-bc56-d70980d5eb10','010001a243a6100b-6fae6306-caa0-44ce-a1dc-378bdec5c5fc-000000@email.amazonses.com'),
  ('act','7ee242b1-5286-4d61-84e0-3f989e9eab7d','010001a243a7e0a1-e33df4a4-1333-4779-8682-ea54938d0e57-000000@email.amazonses.com'),
  ('act','366085f4-7b1e-438a-9e1f-74d100de4d08','010001a243a96c04-36005d70-60eb-4931-93df-e9908d38da44-000000@email.amazonses.com'),
  ('act','8350b0cb-2894-4ada-a85c-a50a8820f047','CO6P220MB03380C96BD03D94CDEF08904D7492@CO6P220MB0338.NAMP220.PROD.OUTLOOK.COM'),
  ('act','ea4642ca-2f99-41e2-bde9-bdd00318cf4c','CO6P220MB0338D4B59F9697197486B43CD7492@CO6P220MB0338.NAMP220.PROD.OUTLOOK.COM'),
  ('act','e6edaf3d-3ac8-432c-90ae-3416bda618c8','CO6P220MB03383C6B0B0055E385A77232D7492@CO6P220MB0338.NAMP220.PROD.OUTLOOK.COM'),
  ('act','6e6eb49f-c790-4115-aaba-3585bc052af5','ZKDK9Y5N9XN_6b14d007b67e4_d76169a63fbfc7_sprut@zendesk.com'),
  ('grant','dc25d586-f390-4553-964a-01fd8090c8e1','010001a22ee4549b-569ab981-e0bf-4a5f-a20b-fdc419721666-000000@email.amazonses.com'),
  ('grant','3c6a14f9-435b-4a2b-8342-2b181a0381b3','CH4PR07MB1094639837019DBC490955D95E84A2@CH4PR07MB10946.namprd07.prod.outlook.com'),
  ('grant','25f4ac41-f367-4dbc-bf0d-e0f1843679ea','CAGwiUNYZG-RHODuHVEXkXSZ7aDWLNc=OqvrimbjrwbTtWLXT+w@mail.gmail.com'),
  ('grant','bb5d4340-0ec1-4da1-9b19-3ad9734ec5ed','CO6P220MB0338A4A7BCDFA416157DCB11D7492@CO6P220MB0338.NAMP220.PROD.OUTLOOK.COM');

-- 1. activity summaries (append once; skipped if the full Message-ID is already present)
with upd as (
  update fs_partner_activity a
     set summary = a.summary || ' [Message-ID added 2026-12-06 from the saved .eml: '
       || (select string_agg('<' || m.mid || '>', ' ') from _mid m
            where m.tbl='act' and m.id=a.id and position(lower(m.mid) in lower(a.summary))=0) || ']'
   where a.id in (select id from _mid where tbl='act')
     and exists (select 1 from _mid m where m.tbl='act' and m.id=a.id and position(lower(m.mid) in lower(a.summary))=0)
  returning a.id)
select 'activity rows updated' as what, count(*) as n, 'expected up to 31 distinct ids' as note from upd;

-- 2. grant notes (append one line; skipped if present)
with upd as (
  update fs_grant_deadlines g
     set notes = g.notes || E'
[2026-12-06] Message-ID of the entry above: <' || m.mid || '> [src:msgid-' || m.mid || ']'
    from _mid m
   where m.tbl='grant' and m.id=g.id and position(lower(m.mid) in lower(g.notes))=0
  returning g.id)
select 'grant rows updated' as what, count(*) as n, 'expected up to 4' as note from upd;

-- 3. the one UNLOGGED email (item 49, LIO survey, Dec 4 14:16:26 UTC): one entry, once (reviewer-corrected: by_name is NOT NULL)
insert into fs_partner_activity(partner_id, kind, summary, by_name, by_email, created_at)
select 'c3f702e4-7d9c-4051-9e83-2f4bad6c9a33', 'email',
 'Fri Dec 4, 2026 8:16 am CT (14:16:26 UTC): LIO Insurance (Seth Hall, noreply@lioinsurance.com via Mandrill) automated customer-satisfaction (recommend-to-a-friend) survey, subject "Hi STEPHEN, just a quick question about LIO Insurance." Arrived 6 seconds after Chante Forde''s ticket #148379 reply (14:16:20 UTC). No decision, value or term; no action owed. Message-ID <30261476.20261204141626.6b12cb3af246c4.75710688@mail187-131.suw11.mandrillapp.com>. [src:msgid-lio-nps-20261204]',
 'Claude (BOB)', 'noreply@lioinsurance.com', '2026-12-04 14:16:26+00'
where not exists (select 1 from fs_partner_activity where partner_id='c3f702e4-7d9c-4051-9e83-2f4bad6c9a33' and position(lower('30261476.20261204141626.6b12cb3af246c4.75710688@mail187-131.suw11.mandrillapp.com') in lower(summary))>0);

-- verify (read back before commit)
select a.id, position('Message-ID' in a.summary)>0 as has_mid_text from fs_partner_activity a where a.id in (select id from _mid where tbl='act') order by 1;
commit;
