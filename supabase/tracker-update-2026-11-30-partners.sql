-- Partner rows and activity, Mon Nov 30, 2026. Safe to re-run ([src:] tag guards). No grant rows. No amounts.
begin;

do $$
declare r record;
begin
  for r in select * from (values
    ('b7e41c20-5d93-4a6e-8f12-3c9d0e7a1b51'::uuid,'[src:drummond-reply-2026-11-30]','reached_out','them','2026-12-02'::date),
    ('c8f52d31-6ea4-4b7f-9023-4dae1f8b2c62','[src:loza-cc-2026-11-30]','reached_out','them','2026-12-02'),
    ('2c3d4e5f-6071-4b82-9ca3-b4d5e6f7a812','[src:god-reply2-sent-2026-11-27]','in_conversation','them','2026-12-02'),
    ('e06a44fd-cfe8-4802-9e78-5176807514c1','[src:menards-reply-2026-11-28]','reached_out','them','2026-12-09'),
    ('eca13bd3-dadf-4586-80ca-f0f1ebb3c30a','[src:stewardship-fw-2026-10-26]','reached_out','cpd_hold','2026-11-26'),
    ('d81947a0-4ffc-4fc3-86db-1cbb16e51463','[src:chambercdc-hold-2026-11-30]','reached_out','them','2026-11-26'),
    ('b7c1e5a2-3d4f-4a6b-9c8d-1e2f3a4b5c6d','[src:luma8-closed-2026-11-30]','not_contacted','us','2026-11-23'),
    ('6e21e33a-c72b-4133-a646-f552e5087f01','[src:bc-route-2026-11-30]','not_contacted','us','2026-11-23')
  ) v(id,tag,stage,ball,due)
  loop
    if not exists (select 1 from fs_partners p where p.id=r.id and (position(r.tag in coalesce(p.notes,''))>0
        or (p.stage=r.stage and p.ball_with=r.ball and p.next_step_due=r.due))) then
      raise exception 'Partner % changed since review; stop', r.id;
    end if;
  end loop;
end $$;

-- 1. Temeszja Drummond replied
update fs_partners set
  stage='in_conversation', ball_with='us',
  phone='312-656-1493',
  address='Kennicott Park, 4474 S. Lake Park Ave, Chicago, IL 60653',
  contacts='[{"name":"Temeszja Drummond","email":"temeszja.drummond@chicagoparkdistrict.com","role":"VERIFIED: Teen Engagement Manager, Chicago Park District (her Nov 30, 2026 signature); work 312-656-1493"},
   {"name":"Jermaine Cox","email":"Jermaine.Cox@ChicagoParkDistrict.com","role":"cc on her Nov 30 reply; role not stated"},
   {"name":"Michael Murray","email":"Michael.Murray@ChicagoParkDistrict.com","role":"cc on her Nov 30 reply; role not stated"},
   {"name":"Karlos Sanchez","email":"Karlos.Sanchez@ChicagoParkDistrict.com","role":"cc on her Nov 30 reply; role not stated"},
   {"name":"Adrian Loza","email":"Adrian.Loza@ChicagoParkDistrict.com","role":"cc on her Nov 30 reply; has own partner row"},
   {"name":"Sandra Olson","email":"Sandra.Olson@ChicagoParkDistrict.com","role":"cc on her Nov 30 reply; role not stated"}]'::jsonb,
  last_contact_at='2026-11-30 18:18:39+00',
  next_step='REPLY OWED (she asked for availability THIS WEEK): Reply All from stephen@selassiefest.com to Temeszja Drummond (keep Cox, Murray, Sanchez, Loza, Olson) with 15-minute video times between Tue Dec 1 and Fri Dec 4. Avoid Wed Dec 2 about 10 am CT (FOIA 6903 in-person review) and Thu Dec 3 10:00-11:30 am (offered to Giving Others Dreams). Thread: In-Reply-To and References <DM8PR09MB6469016BE85C7327AC793437E04E2@DM8PR09MB6469.namprd09.prod.outlook.com>. Draft only; Stephen says send. Owner: Stephen.',
  next_step_due='2026-12-01',
  notes=coalesce(notes,'')||E'\n[src:drummond-reply-2026-11-30] Nov 30, 2026 12:18 pm CT: replied "This is wonderful news. Please share your availability this week." Signature gives title, Kennicott Park address and work phone (supersedes "title unverified"). Previous next_step_due 2026-12-02.',
  updated_at=now()
where id='b7e41c20-5d93-4a6e-8f12-3c9d0e7a1b51' and position('[src:drummond-reply-2026-11-30]' in coalesce(notes,''))=0;

insert into fs_partner_activity (partner_id,kind,summary,stage_after,by_email,by_name,created_at)
select 'b7e41c20-5d93-4a6e-8f12-3c9d0e7a1b51','email',
 'Mon Nov 30, 2026 12:18 pm CT, from Temeszja Drummond (Teen Engagement Manager, Chicago Park District), cc Jermaine Cox, Michael Murray, Karlos Sanchez, Adrian Loza, Sandra Olson, subject "RE: Deputy Mayor Humphries suggested we connect: a free DJ class at Rainbow Beach": "This is wonderful news. Please share your availability this week." Apologized for the delay. Reply owed. Message-ID <DM8PR09MB6469016BE85C7327AC793437E04E2@DM8PR09MB6469.namprd09.prod.outlook.com>. [src:drummond-reply-2026-11-30]',
 'in_conversation','temeszja.drummond@chicagoparkdistrict.com','Temeszja Drummond','2026-11-30 18:18:39+00'
where not exists (select 1 from fs_partner_activity where summary like '%[src:drummond-reply-2026-11-30]%');

-- 2. Adrian Loza copied
update fs_partners set
  next_step='Copied on Temeszja Drummond''s Nov 30 reply; include him in the Reply All (see her row). No separate Dec 2 nudge. He has not written to us himself. On Wed Dec 2 confirm the Reply All went and whether he answered.',
  notes=coalesce(notes,'')||E'\n[src:loza-cc-2026-11-30] Cc on Drummond''s Nov 30 reply (Message-ID <DM8PR09MB6469016BE85C7327AC793437E04E2@DM8PR09MB6469.namprd09.prod.outlook.com>). Supersedes the planned separate Dec 2 nudge.',
  updated_at=now()
where id='c8f52d31-6ea4-4b7f-9023-4dae1f8b2c62' and position('[src:loza-cc-2026-11-30]' in coalesce(notes,''))=0;

insert into fs_partner_activity (partner_id,kind,summary,by_email,by_name,created_at)
select 'c8f52d31-6ea4-4b7f-9023-4dae1f8b2c62','email',
 'Mon Nov 30, 2026 12:18 pm CT: copied on Temeszja Drummond''s reply to our introduction (she asked for our availability this week). Nothing written by Adrian Loza. Message-ID <DM8PR09MB6469016BE85C7327AC793437E04E2@DM8PR09MB6469.namprd09.prod.outlook.com>. [src:loza-cc-2026-11-30]',
 'temeszja.drummond@chicagoparkdistrict.com','Temeszja Drummond (cc Adrian Loza)','2026-11-30 18:18:39+00'
where not exists (select 1 from fs_partner_activity where summary like '%[src:loza-cc-2026-11-30]%');

-- 3. Giving Others Dreams: later Nov 27 message
update fs_partners set
  last_contact_at='2026-11-28 04:01:00+00',
  next_step='WAIT for Dr. Colón to pick a video time. Latest offer (sent Nov 27 10:01 pm CT): Thu Dec 3, 10:00-11:30 am CT (preferred) or Tue Dec 8 after 11 am; video link to follow. Send the link the same day she picks, then add the calendar event. If silent Wed Dec 2, one short nudge (draft only; Stephen says send). The earlier Dec 1 12:30 pm offer is superseded. Owner: Stephen.',
  next_step_due='2026-12-02',
  notes=coalesce(notes,'')||E'\n[src:god-reply2-sent-2026-11-27] Fri Nov 27, 2026 10:01 pm CT: a later message to celiac@ ("Rainbow DJ Lab - yes, very interested") seen in Outlook Sent Items Nov 30; offers Thu Dec 3 10:00-11:30 am (preferred) or Tue Dec 8 after 11 am, link to follow. Supersedes the times in [src:god-reply-sent-2026-11-27]. No reply seen as of Nov 30 5:25 pm CT.',
  updated_at=now()
where id='2c3d4e5f-6071-4b82-9ca3-b4d5e6f7a812' and position('[src:god-reply2-sent-2026-11-27]' in coalesce(notes,''))=0;

insert into fs_partner_activity (partner_id,kind,summary,by_email,by_name,created_at)
select '2c3d4e5f-6071-4b82-9ca3-b4d5e6f7a812','email',
 'Fri Nov 27, 2026 10:01 pm CT: message from stephen@selassiefest.com to celiac@givingothersdreams.info, "Rainbow DJ Lab - yes, very interested", offering video Thu Dec 3 10:00-11:30 am (preferred) or Tue Dec 8 after 11 am, link to follow. Source: Outlook Sent Items checked Nov 30; Message-ID not captured. Awaiting her reply. [src:god-reply2-sent-2026-11-27]',
 'stephen@selassiefest.com','Stephen Henry','2026-11-28 04:01:00+00'
where not exists (select 1 from fs_partner_activity where summary like '%[src:god-reply2-sent-2026-11-27]%');

-- 4. Menards: mail-only route
update fs_partners set
  stage='on_hold', ball_with='parked', next_step_due=null,
  last_contact_at='2026-11-28 16:38:00+00',
  next_step='PARKED: Menards Customer Service cannot process donation requests; their Donation Committee takes written requests by U.S. mail only. No mail (online-only rule). Reopen only if an official online donation route is found. No Dec 9 check.',
  notes=coalesce(notes,'')||E'\n[src:menards-reply-2026-11-28] Sat Nov 28, 2026 10:38 am CT, guest@menard-inc.com (signed Ray): requests go in writing to the Donation Committee, 5101 Menard Drive, Eau Claire, WI 54703; meets monthly; U.S. mail only. No online route searched separately. Previous next_step_due 2026-12-09.',
  updated_at=now()
where id='e06a44fd-cfe8-4802-9e78-5176807514c1' and position('[src:menards-reply-2026-11-28]' in coalesce(notes,''))=0;

insert into fs_partner_activity (partner_id,kind,summary,stage_after,by_email,by_name,created_at)
select 'e06a44fd-cfe8-4802-9e78-5176807514c1','email',
 'Sat Nov 28, 2026 10:38 am CT, from guest@menard-inc.com (signed Ray), answering our Nov 26 web form: Customer Service cannot process donation requests; send in writing to the Donation Committee in Eau Claire, WI; monthly meetings, U.S. mail only. Not a decision on the request. Source: Outlook; Message-ID not captured. [src:menards-reply-2026-11-28]',
 'on_hold','guest@menard-inc.com','Ray (Menards)','2026-11-28 16:38:00+00'
where not exists (select 1 from fs_partner_activity where summary like '%[src:menards-reply-2026-11-28]%');

-- 5. Backfill inbound events
insert into fs_partner_activity (partner_id,kind,summary,by_email,by_name,created_at)
select '0891b777-3154-49cd-b714-450f7876f95f','email',
 'Mon Nov 2, 2026 7:53 am CT, from Anaïs (Algoriddim Support, ticket 262652): sent 13 djay Pro voucher codes, each valid one year once redeemed. Delivered; redemption not done. Codes stay in the private mail only. Message-ID <1ZX9W9XYRWE_6ae895c3967a1_4da381ac4ecf9b_sprut@zendesk.com>. [src:algoriddim-vouchers-2026-11-02]',
 'support@algoriddim.com','Anaïs (Algoriddim Support)','2026-11-02 13:53:07+00'
where not exists (select 1 from fs_partner_activity where summary like '%[src:algoriddim-vouchers-2026-11-02]%');

insert into fs_partner_activity (partner_id,kind,summary,by_email,by_name,created_at)
select 'adf13817-6b5b-45c6-a950-cc871d0051b0','email',
 'Mon Nov 2, 2026 10:31 am CT, from Hilton Global Foundation: unable to support requests of this nature through the Foundation at this time. Foundation only; the Nov 23 property-connection inquiry is separate and still open. Message-ID <IA4PR10MB29969496EC58D504B0446EA917F56A2@IA4PR10MB299694.namprd10.prod.outlook.com>. [src:hilton-hgf-decline-2026-11-02]',
 'HiltonGlobalFoundation@hilton.com','Hilton Global Foundation','2026-11-02 16:31:33+00'
where not exists (select 1 from fs_partner_activity where summary like '%[src:hilton-hgf-decline-2026-11-02]%');

insert into fs_partner_activity (partner_id,kind,summary,by_email,by_name,created_at)
select '1b569e6e-d368-4f78-9cc2-915a532a31b9','email',
 'Sat Oct 31, 2026 7:55 pm CT: Walmart Spark Good receipt: Local Grant application 92610828 to Facility #5965 received. Receipt only; no decision. Message-ID <20261101005527.36d09dd299824af9@prod.walmart.com>. [src:walmart-receipt-92610828]',
 'no-reply-sparkgoodgrants@es.relay.walmart.com','Walmart Spark Good (automated)','2026-11-01 00:55:27+00'
where not exists (select 1 from fs_partner_activity where summary like '%[src:walmart-receipt-92610828]%');

update fs_partners set last_contact_at='2026-11-01 00:55:27+00', updated_at=now()
where id='1b569e6e-d368-4f78-9cc2-915a532a31b9' and last_contact_at is null;

-- 6. CPD Stewardship
update fs_partners set
  last_contact_at=greatest(last_contact_at,'2026-10-26 23:55:37+00'::timestamptz),
  next_step='HOLD until CPD GO for Full Spectrum; no nudge. Their earlier reply is now on file (forwarded Oct 26): Cassi suggested attending Rainbow Beach Dunes habitat restoration days and talking with the Lead Steward first. Stephen decides whether to answer or attend.',
  next_step_due=null,
  notes=coalesce(notes,'')||E'\n[src:stewardship-fw-2026-10-26] Mon Oct 26, 2026 6:55 pm CT: Stewardship@ forwarded Cassi''s Oct 18 reply (first sent to a team member''s personal address). Supersedes "earlier reply never reached us". The workday it named (Oct 24) has passed.',
  updated_at=now()
where id='eca13bd3-dadf-4586-80ca-f0f1ebb3c30a' and position('[src:stewardship-fw-2026-10-26]' in coalesce(notes,''))=0;

insert into fs_partner_activity (partner_id,kind,summary,by_email,by_name,created_at)
select 'eca13bd3-dadf-4586-80ca-f0f1ebb3c30a','email',
 'Mon Oct 26, 2026 6:55 pm CT, from Stewardship@ChicagoParkDistrict.com: forwarded Cassi''s Oct 18 reply to the volunteer and stewardship inquiry: attend habitat restoration days at Rainbow Beach Dunes and check with the Lead Steward whether more leadership help is wanted (next workday then Oct 24). Message-ID <PH8PR09MB96748EF76C3929AA4222B6B9B3612@PH8PR09MB9674.namprd09.prod.outlook.com>. [src:stewardship-fw-2026-10-26]',
 'Stewardship@ChicagoParkDistrict.com','Chicago Park District Stewardship','2026-10-26 23:55:37+00'
where not exists (select 1 from fs_partner_activity where summary like '%[src:stewardship-fw-2026-10-26]%');

-- 7. South Shore Chamber CDC
update fs_partners set
  ball_with='cpd_hold', next_step_due=null,
  next_step='HOLD: ask Tonya Trice for the QLP arts committee introduction only after CPD gives the GO for Full Spectrum.',
  notes=coalesce(notes,'')||E'\n[src:chambercdc-hold-2026-11-30] Nov 26 revisit passed with no CPD GO on record. Stage reached_out has no logged contact (to be decided). Previous next_step_due 2026-11-26.',
  updated_at=now()
where id='d81947a0-4ffc-4fc3-86db-1cbb16e51463' and position('[src:chambercdc-hold-2026-11-30]' in coalesce(notes,''))=0;

insert into fs_partner_activity (partner_id,kind,summary,created_at,by_name,by_email)
select 'd81947a0-4ffc-4fc3-86db-1cbb16e51463','note',
 'Nov 30, 2026 tracker review: no email or other contact with South Shore Chamber CDC is logged on this row. Held for CPD GO. [src:chambercdc-hold-2026-11-30]',
 now(),'Tracker review','stephen@selassiefest.com'
where not exists (select 1 from fs_partner_activity where summary like '%[src:chambercdc-hold-2026-11-30]%');

-- 8. LUMA8 route dropped Nov 22
update fs_partners set
  stage='not_qualified', ball_with='parked', next_step_due=null,
  next_step='CLOSED: Stephen dropped this route Nov 22 (LUMA8 solicits sponsorship from companies like Barry Callebaut). Do not email LUMA8 or Arts in the Dark about Barry Callebaut.',
  notes=coalesce(notes,'')||E'\n[src:luma8-closed-2026-11-30] Aligned with grant row e562dd73 [bc-luma8-dropped-20261122]. Nothing was sent.',
  updated_at=now()
where id='b7c1e5a2-3d4f-4a6b-9c8d-1e2f3a4b5c6d' and position('[src:luma8-closed-2026-11-30]' in coalesce(notes,''))=0;

update fs_partners set
  next_step_due='2026-12-07',
  next_step='LUMA8 / Sharene route dropped Nov 22; do not email LUMA8. Only remaining route is the head-office form https://www.callebaut.com/en-US/contact-us?department=2448 (Subject "Other requests"). Stephen decides by Mon Dec 7 whether to use it.',
  notes=coalesce(notes,'')||E'\n[src:bc-route-2026-11-30] Aligned with grant row e562dd73. Previous next_step_due 2026-11-23.',
  updated_at=now()
where id='6e21e33a-c72b-4133-a646-f552e5087f01' and position('[src:bc-route-2026-11-30]' in coalesce(notes,''))=0;

-- 9. Companion partner rows: same step and date as the grant triage

update fs_partners set
  next_step_due='2026-12-01',
  next_step='Ask Brad D for the right Odyssey contact in the Serato thank-you (ticket 1231468; draft first, send only after Stephen says send), then send the booth request to that contact. Online only. Fallback if no name by Dec 8: Instagram DM to @odysseygear.',
  notes=concat_ws(chr(10),nullif(notes,''),'[src:align-20261130-odyssey] aligned with the grant row. Previous next_step_due 2026-11-25. Previous next_step: '||coalesce(next_step,'')),
  updated_at=now()
where id='43075ae7-1438-49c8-80e5-d6319b69ae31' and next_step_due='2026-11-25' and strpos(coalesce(notes,''),'[src:align-20261130-odyssey]')=0;

update fs_partners set
  next_step_due='2026-12-07',
  next_step='No reply found by the Nov 23 three-week mark. One dashboard check of RQT-730795-2026; Stephen decides whether to close. No written decline.',
  notes=concat_ws(chr(10),nullif(notes,''),'[src:align-20261130-hercules] aligned with the grant row. Previous next_step_due 2026-11-24. Previous next_step: '||coalesce(next_step,'')),
  updated_at=now()
where id='acb6f6a7-7823-42a9-82a2-9b8d550c0eb6' and next_step_due='2026-11-24' and strpos(coalesce(notes,''),'[src:align-20261130-hercules]')=0;

update fs_partners set
  next_step_due='2026-12-01',
  notes=concat_ws(chr(10),nullif(notes,''),'[src:align-20261130-andys] aligned with the grant row. Previous next_step_due 2026-11-27. Previous next_step: '||coalesce(next_step,'')),
  updated_at=now()
where id='a1d5e0c2-5b7a-4e3f-9c61-0d2f8b4a7e11' and next_step_due='2026-11-27' and strpos(coalesce(notes,''),'[src:align-20261130-andys]')=0;

update fs_partners set
  next_step_due='2026-12-01',
  notes=concat_ws(chr(10),nullif(notes,''),'[src:align-20261130-oriental] aligned with the grant row. Previous next_step_due 2026-11-27. Previous next_step: '||coalesce(next_step,'')),
  updated_at=now()
where id='965d7d84-5464-4632-bac0-c97920af6468' and next_step_due='2026-11-27' and strpos(coalesce(notes,''),'[src:align-20261130-oriental]')=0;

update fs_partners set
  next_step_due='2026-12-07',
  next_step='Open, Stephen: change the 2-factor SMS phone if not already done; (1) Declaration https://app.causes.benevity.org/attestations/840-423036705; (2) Donation Method (EFT), blocked until Chase gives an account verification letter (the Nov 5 meeting did not happen); (3) then Account Completion and logo.',
  notes=concat_ws(chr(10),nullif(notes,''),'[src:align-20261130-benevity] aligned with the grant row. Previous next_step_due 2026-11-23. Previous next_step: '||coalesce(next_step,'')),
  updated_at=now()
where id='3fe397bb-f5be-42a3-abc0-3df30b2b862a' and next_step_due='2026-11-23' and strpos(coalesce(notes,''),'[src:align-20261130-benevity]')=0;

update rti_calendar_events set notes=concat(notes,' [2026-11-30: Drummond replied Nov 30 with Loza copied; Reply All is on the Dec 1 alert; do NOT send either a nudge.]')
where key='humphries-referrals-followup-2026-12-02' and strpos(coalesce(notes,''),'Drummond replied Nov 30')=0;

commit;

select (select count(*) from fs_partner_activity where summary ~ '\[src:(drummond-reply-2026-11-30|loza-cc-2026-11-30|god-reply2-sent-2026-11-27|menards-reply-2026-11-28|algoriddim-vouchers-2026-11-02|hilton-hgf-decline-2026-11-02|walmart-receipt-92610828|stewardship-fw-2026-10-26|chambercdc-hold-2026-11-30)\]') as acts_expect_9,
  jsonb_agg(jsonb_build_object('name',left(name,45),'stage',stage,'ball',ball_with,'due',next_step_due,'last',last_contact_at) order by name) as rows_expect_9
from fs_partners where id in ('b7e41c20-5d93-4a6e-8f12-3c9d0e7a1b51','c8f52d31-6ea4-4b7f-9023-4dae1f8b2c62','2c3d4e5f-6071-4b82-9ca3-b4d5e6f7a812','e06a44fd-cfe8-4802-9e78-5176807514c1','eca13bd3-dadf-4586-80ca-f0f1ebb3c30a','d81947a0-4ffc-4fc3-86db-1cbb16e51463','b7c1e5a2-3d4f-4a6b-9c8d-1e2f3a4b5c6d','6e21e33a-c72b-4133-a646-f552e5087f01','1b569e6e-d368-4f78-9cc2-915a532a31b9');
select left(name,45) name, stage, next_step_due, strpos(coalesce(notes,''),'[src:align-20261130-')>0 as aligned_expect_true
from fs_partners where id in ('43075ae7-1438-49c8-80e5-d6319b69ae31','acb6f6a7-7823-42a9-82a2-9b8d550c0eb6','a1d5e0c2-5b7a-4e3f-9c61-0d2f8b4a7e11','965d7d84-5464-4632-bac0-c97920af6468','3fe397bb-f5be-42a3-abc0-3df30b2b862a');
