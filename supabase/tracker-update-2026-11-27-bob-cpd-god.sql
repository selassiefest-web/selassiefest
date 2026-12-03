-- BOB .eml batch Fri Nov 27, 2026: Gina Regalado (CPD) Albert Harris cleared; Marie Huels ARCS reply; Celia Colon (Giving Others Dreams) yes;
-- LISC and DFSS auto-replies. Safe to re-run: tagged notes/activity guarded by [src:...] tags. No amounts.
begin;

-- 1. CPD background check: Albert Harris cleared (Full Spectrum). Row = Ivry Ector row (park supervisor Albert will serve with).
update fs_partners set
  ball_with = 'us',
  last_contact_at = '2026-11-27 21:28:05+00',
  next_step = 'REPLY OWED to Gina Regalado (CPD, Gina.Regalado@ChicagoParkDistrict.com) today Fri Nov 27, 2026: she asked who Albert Harris will volunteer with. Answer: Albert is volunteering for Full Spectrum at Rainbow Beach: the Rainbow DJ Lab, Rainbow Wednesdays, SelassieFest, and the other special events in Full Spectrum, Ras Tafari Inc., with Ivry Ector, Rainbow Beach Park Supervisor. Thread to her Message-ID <DM8PR09MB63750D9DAD41D5EE15BC33B6EB412@DM8PR09MB6375.namprd09.prod.outlook.com>. This answers CPD''s own question, so it is not a new ask to Ivry. Everything else on this row stays ON CPD HOLD until CPD GO. Owner: Stephen.',
  notes = coalesce(notes,'') || E'\n[src:gina-cleared-2026-11-27] Fri Nov 27, 2026 4:28 pm CT: Gina Regalado (CPD) emailed selassiefest@gmail.com, subject "cleared": "Albert Harris is cleared to volunteer. Can you please let me know who you will be volunteering with". Albert Harris (Secretary, Ras Tafari Inc.) is the Full Spectrum volunteer (his CPD volunteer background check, submitted via the RTI form). Message-ID <DM8PR09MB63750D9DAD41D5EE15BC33B6EB412@DM8PR09MB6375.namprd09.prod.outlook.com>. Reply not yet sent.'
where id = '381db08e-a28a-4466-b74b-261cd248a4a1'
  and coalesce(notes,'') not like '%[src:gina-cleared-2026-11-27]%';

insert into fs_partner_activity (partner_id, kind, summary, by_email, by_name, created_at)
select '381db08e-a28a-4466-b74b-261cd248a4a1','email',
 'Fri Nov 27, 2026 (4:28 pm CT), from Gina Regalado (CPD), subject "cleared": "Albert Harris is cleared to volunteer. Can you please let me know who you will be volunteering with". Albert Harris volunteers for Full Spectrum at Rainbow Beach. Reply owed to Gina naming Full Spectrum and Ivry Ector. Message-ID <DM8PR09MB63750D9DAD41D5EE15BC33B6EB412@DM8PR09MB6375.namprd09.prod.outlook.com>. [src:gina-cleared-2026-11-27]',
 'Gina.Regalado@ChicagoParkDistrict.com','Gina Regalado (Chicago Park District)','2026-11-27 21:28:05+00'
where not exists (select 1 from fs_partner_activity where summary like '%[src:gina-cleared-2026-11-27]%');

-- 2. ARCS partnership proposal (CPD New Business Development): Marie Huels, no questions yet
update fs_grant_deadlines set
  next_step = 'Marie Huels (CPD New Business Development) replied Fri Nov 27, 2026: no questions at this time while CPD reviews with Ivry; she will tell us if any come up. WAIT for CPD decision. Answer any question the same day (her mail comes to selassiefest@gmail.com; office 312-742-5694, cell 312-914-2526).',
  notes = coalesce(notes,'') || E'\n[src:marie-arcs-2026-11-27] Fri Nov 27, 2026 1:02 pm CT: Marie Huels (Partnerships.App@ChicagoParkDistrict.com, cc Ivry Ector) answered our Nov 25 update: "I don''t think we have any questions at this time while we review, but definitely will let you know!" Message-ID <PH7PR09MB123760CD3FFEB22DCF74294DCE8412@PH7PR09MB12376.namprd09.prod.outlook.com>. No action owed by us.'
where id = 'b98de382-a203-4205-b9e0-af2b51c05d58'
  and coalesce(notes,'') not like '%[src:marie-arcs-2026-11-27]%';

insert into fs_partner_activity (partner_id, kind, summary, by_email, by_name, created_at)
select '381db08e-a28a-4466-b74b-261cd248a4a1','email',
 'Fri Nov 27, 2026 (1:02 pm CT), from Marie Huels (CPD New Business Development, cc Ivry Ector) on the ARCS Partnership Proposal thread: no questions at this time while CPD reviews; she will let us know. Nothing owed by us. Grant row b98de382 updated. Message-ID <PH7PR09MB123760CD3FFEB22DCF74294DCE8412@PH7PR09MB12376.namprd09.prod.outlook.com>. [src:marie-arcs-2026-11-27]',
 'Partnerships.App@ChicagoParkDistrict.com','Marie Huels (Chicago Park District)','2026-11-27 19:02:43+00'
where not exists (select 1 from fs_partner_activity where summary like '%[src:marie-arcs-2026-11-27]%');

-- 3. Giving Others Dreams: Celia Colon says yes
update fs_partners set
  stage = 'in_conversation', ball_with = 'us', email = 'celiac@givingothersdreams.info',
  last_contact_at = '2026-11-27 15:22:49+00',
  contacts = coalesce(contacts,'[]'::jsonb) || '[{"name":"Dr. Dame Celia Colón","email":"celiac@givingothersdreams.info","role":"VERIFIED: replied from this address Nov 27, 2026; signs as Dr. Dame Celia Colón"}]'::jsonb,
  next_step = 'REPLY OWED today Fri Nov 27, 2026 to celiac@givingothersdreams.info (thread Message-ID <CACs3LZdAtTGQdyPNNhw8buuLFS5i0=_6eWnkQrmtd00uEn1mOw@mail.gmail.com>): pick one of her 15-minute video slots (all Central): Tue Dec 1 12:00-1:30 pm, Thu Dec 3 10:00-11:30 am, Tue Dec 8 after 11:00 am; send what she should read first. Be plain that the Lab depends on CPD approval and dates are proposed (she raised it). Draft only; Stephen says send. Owner: Stephen.',
  notes = coalesce(notes,'') || E'\n[src:god-yes-2026-11-27] Fri Nov 27, 2026 9:22 am CT: Dr. Dame Celia Colón (celiac@givingothersdreams.info) replied to stephen@: "Yes, I am very interested"; wants to get some of their kids into the program; offers the three 15-minute video slots above; asks for anything to read first. Notes the Lab depends on CPD approval and dates are proposed. Offers outreach: 600 to 800 families through their pantry every week; their peacekeepers already distribute information in the zones they cover (a direct way to reach parents). No money asked or offered. Message-ID <CACs3LZdAtTGQdyPNNhw8buuLFS5i0=_6eWnkQrmtd00uEn1mOw@mail.gmail.com>.'
where id = '2c3d4e5f-6071-4b82-9ca3-b4d5e6f7a812'
  and coalesce(notes,'') not like '%[src:god-yes-2026-11-27]%';

insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select '2c3d4e5f-6071-4b82-9ca3-b4d5e6f7a812','email',
 'Fri Nov 27, 2026 (9:22 am CT), from Dr. Dame Celia Colón (celiac@givingothersdreams.info): "Yes, I am very interested." Wants kids from their community in the DJ Lab; offers 15-minute video slots Tue Dec 1 12-1:30 pm, Thu Dec 3 10-11:30 am, Tue Dec 8 after 11 am (Central); asks what to read first; notes dependence on CPD approval and proposed dates; pantry reaches 600 to 800 families weekly and peacekeepers distribute information. Reply owed. Message-ID <CACs3LZdAtTGQdyPNNhw8buuLFS5i0=_6eWnkQrmtd00uEn1mOw@mail.gmail.com>. [src:god-yes-2026-11-27]',
 'in_conversation','celiac@givingothersdreams.info','Dr. Dame Celia Colón','2026-11-27 15:22:49+00'
where not exists (select 1 from fs_partner_activity where summary like '%[src:god-yes-2026-11-27]%');

-- 4. Auto-replies (no substance beyond dates)
insert into fs_partner_activity (partner_id, kind, summary, by_email, by_name, created_at)
select 'baaca774-111c-40d5-a0cb-0af242c6018b','email',
 'Thu Nov 26, 2026: automatic reply from Jaime Arteaga (LISC, JArteaga@lisc.org): out of office until Nov 30, 2026. Not a real reply; no change. Message-ID <d26735db6a7f4495b6b94aec1b37716e@DM6PR13MB2825.namprd13.prod.outlook.com>. [src:lisc-ooo-2026-11-26]',
 'JArteaga@lisc.org','Jaime Arteaga (LISC)','2026-11-26 20:17:04+00'
where not exists (select 1 from fs_partner_activity where summary like '%[src:lisc-ooo-2026-11-26]%');

insert into fs_partner_activity (partner_id, kind, summary, by_email, by_name, created_at)
select 'd6fb4185-a0c7-4e92-9384-512c9f7b0e34','email',
 'Thu Nov 26, 2026 (3:04 pm CT): automatic acknowledgment from DFSS@cityofchicago.org to our Safe Spaces question: someone will review and reply only if resources are available; standard shelter and services text. Not a real reply; ball stays with them. Message-ID <80d50adf8ae04570a2443d6b75e6ed3e@DM6PR09MB4646.namprd09.prod.outlook.com>. [src:dfss-auto-2026-11-26]',
 'DFSS@cityofchicago.org','DFSS auto-reply','2026-11-26 21:04:59+00'
where not exists (select 1 from fs_partner_activity where summary like '%[src:dfss-auto-2026-11-26]%');

commit;

select (select count(*) from fs_partner_activity where summary ~ '\[src:(gina-cleared|marie-arcs|god-yes)-2026-11-27\]|\[src:(lisc-ooo|dfss-auto)-2026-11-26\]') acts_expect_5,
  (select ball_with from fs_partners where id='381db08e-a28a-4466-b74b-261cd248a4a1') ivry_ball,
  (select stage||'/'||ball_with from fs_partners where id='2c3d4e5f-6071-4b82-9ca3-b4d5e6f7a812') god;
