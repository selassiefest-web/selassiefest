-- Dec 6, 2026: four note additions found by the ID_ONLY mail review (steward + reviewer passed). Each is guarded by a marker, so re-running changes nothing.
begin;

-- GAP 1: S. Wolf / LIO confirmation of coverage subjectivities
update fs_partners set notes = coalesce(notes,'') || E'\n2026-10-23 [coc-subjectivities-20261023] LIO Confirmation of Coverage (policy LIO1100198319-00, eff 10/22/2026-10/22/2027, premium $650) says coverage is bound subject to two open items due within 10 days (about Nov 2, 2026): Signed TRIA Rejection Form and Signed LIO Application. Whether both were returned is NOT evidenced in the tracker: Stephen to confirm with Trey Elder (and Charlie Kosyla, who bound the policy) when the named-insured change is answered. Source: Message-ID <CAH9Z7cfe-FOuEQiu9_R+GTGAyz1kv8aE+cOS1ofXAnfVnKkhsQ@mail.gmail.com>.'
where id='c3f702e4-7d9c-4051-9e83-2f4bad6c9a33' and coalesce(notes,'') not like '%[coc-subjectivities-20261023]%';

-- GAP 2: Blick form facts
update fs_grant_deadlines set notes = coalesce(notes,'') || E'\n2026-11-23 [blick-form-facts-20261123] Form also stated: event date 06-02-2027, support due 05-19-2027, expected attendance 300 (goal 300 a night), event type Art Project/Program, Blick store IL-Chicago Loop (Randolph), shipping 1401 E. 71st St. Receipt only, not a decision. [src:msgid-jLTneXjjg9QXQn4JRZY6U5qLK1E3ya9J5T1YuTANAw]'
where id='07eaeb9e-90d8-4cbd-a59d-1225d04c2c9d' and coalesce(notes,'') not like '%[blick-form-facts-20261123]%';

-- Kilwins: the Nov 1 email DID ask for a pilot day or July month-of-giving
update fs_grant_deadlines set notes = coalesce(notes,'') || E'\n2026-11-01 [kilwins-ask-20261101] CORRECTION: the 11/1 email (Message-ID <010001a196679843-b9f989d6-8b6f-4adb-b209-63789e34b128-000000@email.amazonses.com>, addressed for Jacqueline Jackson) DID ask two things: donate ice cream for a pilot day, or run a July month-of-giving like Kilwins Arlington Heights ($1 per quart to a local cause). It sized the need at about 20 servings Tuesdays and 30 Wednesdays (50 a week), single-serve. This supersedes the earlier line saying the $1-per-quart idea was not a request to make here. No reply yet.'
where id='6b719593-c8fb-445d-9f88-f4cb80e52cea' and coalesce(notes,'') not like '%[kilwins-ask-20261101]%';

-- First Bank: request title and fallback tiers
update fs_grant_deadlines set notes = coalesce(notes,'') || E'\n2026-11-24 [firstbank-tiers-20261124] The 1:28 am CT receipt-confirmation email (Message-ID <CO6P220MB0338EEF6E342FD0C63CE9CFED7442@CO6P220MB0338.NAMP220.PROD.OUTLOOK.COM>) named the request "Rainbow DJ Lab: a DJ station of their own for Chicago kids" at $3,750 and offered $1,000 and $500 options if a smaller gift is easier, plus a short video call.'
where id='1e5002c8-5b07-4685-b001-766672f3f25c' and coalesce(notes,'') not like '%[firstbank-tiers-20261124]%';

commit;
select
 (select notes like '%[coc-subjectivities-20261023]%' from fs_partners where id='c3f702e4-7d9c-4051-9e83-2f4bad6c9a33') as wolf,
 (select notes like '%[blick-form-facts-20261123]%' from fs_grant_deadlines where id='07eaeb9e-90d8-4cbd-a59d-1225d04c2c9d') as blick,
 (select notes like '%[kilwins-ask-20261101]%' from fs_grant_deadlines where id='6b719593-c8fb-445d-9f88-f4cb80e52cea') as kilwins,
 (select notes like '%[firstbank-tiers-20261124]%' from fs_grant_deadlines where id='1e5002c8-5b07-4685-b001-766672f3f25c') as firstbank;
