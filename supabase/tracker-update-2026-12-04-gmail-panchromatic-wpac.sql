-- Dec 4, 2026: selassiefest@gmail.com. (1) Panchromatic Steel inbound (Chad Bartell, Nov 13 1:19 pm CT = 19:19 UTC) and Stephen's Nov 13 reply (send time not captured). (2) Washington Park Advisory Council retirement-party food request (Keisha Chavers, Dec 3 3:33 pm CT = 21:33 UTC). Re-runnable.
begin;
insert into fs_partners (name, category, source, email, stage, next_step, notes, last_contact_at, contacts)
select 'Panchromatic Steel (Chad Bartell, Madison WI steel band): SelassieFest 2027 inquiry', 'Other', 'Inbound email to selassiefest@gmail.com, Nov 13, 2026', 'cgbartell@gmail.com', 'reached_out',
 'No action now. Stephen told him (Nov 13) we will update him as the performer list is put together. When the 2027 lineup (Saturday July 24, 2027) is being built, decide fit and send him one note; otherwise one polite close-out after the lineup is set.',
 'Nov 13, 2026 1:19 pm CT: Chad Bartell (Panchromatic Steel, multi-instrumental Caribbean-fusion steel band with vocals, Madison, Wisconsin; cgbartell@gmail.com) asked about performing at SelassieFest on July 24 (2027); credits claimed (unverified by us): Great Taste of the Midwest, Summerfest, AtwoodFest, Driftless Music Fest, Breese Stevens Field; video "SocaPop Medley". No fee quoted. Stephen replied Nov 13 (time not captured): "Hello got it - amazing, as we put the performer list together we will update you." No commitment. [src:panchromatic-inquiry-20261113]',
 '2026-11-13 19:19:00+00',
 '[{"name":"Chad Bartell","email":"cgbartell@gmail.com","role":"UNVERIFIED: Panchromatic Steel (his email signature)"}]'::jsonb
where not exists (select 1 from fs_partners where notes like '%[src:panchromatic-inquiry-20261113]%');
insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select p.id,'email','Fri Nov 13, 2026 1:19 pm CT: inbound inquiry from Chad Bartell (Panchromatic Steel) about performing at SelassieFest July 24 (2027). Stephen replied the same day from selassiefest@gmail.com: got it, we will update him as the performer list comes together. No commitment, no fee discussed. [src:panchromatic-inquiry-20261113]','reached_out','cgbartell@gmail.com','Chad Bartell','2026-11-13 19:19:00+00'
from fs_partners p where p.notes like '%[src:panchromatic-inquiry-20261113]%'
 and not exists (select 1 from fs_partner_activity a where a.partner_id=p.id and strpos(a.summary,'[src:panchromatic-inquiry-20261113]')>0);

update fs_partners set
  notes = concat_ws(chr(10), nullif(notes,''), '[2026-12-04] Washington Park Advisory Council email blast, Thu Dec 3 2026 3:33 pm CT, from Keisha Chavers (Secretary, WPAC; chaverskeisha@gmail.com): Ms. Janie Collins retires at the end of December; retirement party Tue Dec 15, 2026, noon to 4 pm, Washington Park Fieldhouse, 5531 S. King Drive. A coordinator asks Advisory Council members to donate a food item that serves 100 guests, individually or for a team or organization; to donate, email Keisha so she can tell the coordinators. Goodwill ask to council members, NOT a request of Ras Tafari Inc.; Albert Harris is a council member. Decision for Stephen and Albert: donate or not (no commitment made). [src:wpac-retirement-party-20261203]'),
  updated_at = now()
where id::text like 'e8aed0e7%' and strpos(coalesce(notes,''),'[src:wpac-retirement-party-20261203]') = 0;
insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select p.id,'email','Thu Dec 3, 2026 3:33 pm CT: Washington Park Advisory Council blast from Keisha Chavers (Secretary): Janie Collins retirement party Tue Dec 15, noon to 4 pm, Washington Park Fieldhouse; members asked to donate a food item for 100 guests (email Keisha to offer). Goodwill ask to council members; no reply sent; no commitment. [src:wpac-retirement-party-20261203]',p.stage,'chaverskeisha@gmail.com','Keisha Chavers','2026-12-03 21:33:00+00'
from fs_partners p where p.id::text like 'e8aed0e7%' and not exists (select 1 from fs_partner_activity a where a.partner_id=p.id and strpos(a.summary,'[src:wpac-retirement-party-20261203]')>0);
commit;
select (select count(*) from fs_partners where notes like '%[src:panchromatic-inquiry-20261113]%') pan_rows, (select count(*) from fs_partner_activity where strpos(summary,'[src:panchromatic-inquiry-20261113]')>0) pan_act, (select count(*) from fs_partner_activity where strpos(summary,'[src:wpac-retirement-party-20261203]')>0) wpac_act;
