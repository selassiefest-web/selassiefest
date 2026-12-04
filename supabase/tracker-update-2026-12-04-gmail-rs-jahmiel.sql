-- Dec 4, 2026: selassiefest@gmail.com mail. (1) Griffin MSI order #4TP-H9L-ZT4J for Roots & Shoots Youth Showcase (ticket for ALBERT HARRIS, 1 adult, $0, Dec 3 8:09 pm CT = Dec 4 02:09 UTC).
-- (2) Inbound booking inquiry for Jahmiel (Christina Loney, A-List Booking / Lisha Lo PR), Dec 2 9:26 pm CT = Dec 3 03:26 UTC. Re-runnable.
begin;
update fs_grant_deadlines set
  notes = concat_ws(chr(10), nullif(notes,''), '[2026-12-03 8:09 pm CT] Griffin MSI confirmation (tickets@griffinmsi.org) order #4TP-H9L-ZT4J: 1x Individual Adult, $0.00, registered in the name ALBERT HARRIS (ticket #4TP*H9LZT4J*), Sat Dec 12 2026, West Pavilion Main Level 2: 10 am check-in, 10:30 am event begins, 12-1 pm Youth Mixer / VIP reception; free garage parking, validate at check-in. Second ticket (Stephen Henry) NOT confirmed: no second order email seen. Medical form due Dec 11 only if anyone under 18 attends unaccompanied. [src:rs-order-4TP-H9L-ZT4J]'),
  next_step = 'Albert Harris ticket REGISTERED (order #4TP-H9L-ZT4J, Dec 3). Fri Dec 4: Stephen registers his own complimentary ticket on the same link (https://tickets.msichicago.org/events/01a22e41-4ca2-eec7-d1bb-d1c05e629883) and saves the confirmation; if the link allows only one per email, use his own email. Showcase Sat Dec 12, 10 am check-in, Griffin MSI West Pavilion; report Dec 30.',
  updated_at = now()
where id::text like '38c4ff8b%' and strpos(coalesce(notes,''),'[src:rs-order-4TP-H9L-ZT4J]') = 0;
insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select '381db08e-a28a-4466-b74b-261cd248a4a1','email',
 'Thu Dec 3, 2026 8:09 pm CT: Griffin Museum of Science and Industry (tickets@griffinmsi.org) order confirmation #4TP-H9L-ZT4J for the Roots & Shoots Chicago Youth Project Showcase, Sat Dec 12, 2026 (West Pavilion Main Level 2; 10 am check-in, 10:30 event, 12-1 Youth Mixer): 1 free adult ticket in the name ALBERT HARRIS to selassiefest@gmail.com. Second ticket (Stephen Henry) still to confirm. [src:rs-order-4TP-H9L-ZT4J]',
 'committed','tickets@griffinmsi.org','Griffin MSI','2026-12-04 02:09:00+00'
where not exists (select 1 from fs_partner_activity where partner_id='381db08e-a28a-4466-b74b-261cd248a4a1' and strpos(summary,'[src:rs-order-4TP-H9L-ZT4J]')>0);

insert into fs_partners (name, category, source, email, stage, next_step, next_step_due, notes, last_contact_at, contacts)
select 'Jahmiel (A-List Booking / Lisha Lo PR): SelassieFest 2027 booking inquiry', 'Other', 'Inbound email to selassiefest@gmail.com, Dec 2, 2026', 'lishalopr@gmail.com', 'not_contacted',
 'Stephen decides if Jahmiel fits the 2027 festival. If yes: one short reply asking for availability, rate and technical rider, with no commitment; if no: one polite decline. Nothing is owed or promised yet.',
 '2026-12-11',
 'Dec 2, 2026 9:26 pm CT: Christina Loney (Artist Booking & Public Relations, A-List Booking / Lisha Lo PR; lishalopr@gmail.com; call/text/WhatsApp +1 860-865-9102) wrote to SelassieFest & Ras Tafari Inc. on behalf of Jamaican reggae and dancehall artist Jahmiel, asking to discuss booking terms, availability and arrangements for SelassieFest 2027; press kit "Jahmiel - Official Press Kit (1).pdf" attached (not reviewed in detail). Claims in the email (unverified by us): 500,000+ monthly Spotify listeners, 2M+ followers, 70M+ YouTube views on "U Me Luv"; played Rebel Salute, Reggae Sumfest, SummerJam, Uppsala Reggae Festival. No fee quoted. Unsolicited inbound. [src:jahmiel-inquiry-20261202]',
 '2026-12-03 03:26:00+00',
 '[{"name":"Christina Loney","email":"lishalopr@gmail.com","phone":"+1 860-865-9102","role":"UNVERIFIED: Artist Booking & Public Relations, A-List Booking / Lisha Lo PR (her email signature)"}]'::jsonb
where not exists (select 1 from fs_partners where notes like '%[src:jahmiel-inquiry-20261202]%');
insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select p.id,'email','Wed Dec 2, 2026 9:26 pm CT: inbound booking inquiry from Christina Loney (lishalopr@gmail.com) for Jahmiel at SelassieFest 2027; press kit PDF attached; no fee or date quoted; no reply sent. [src:jahmiel-inquiry-20261202]','not_contacted','lishalopr@gmail.com','Christina Loney','2026-12-03 03:26:00+00'
from fs_partners p where p.notes like '%[src:jahmiel-inquiry-20261202]%'
 and not exists (select 1 from fs_partner_activity a where a.partner_id=p.id and strpos(a.summary,'[src:jahmiel-inquiry-20261202]')>0);
commit;
select (select count(*) from fs_partners where notes like '%[src:jahmiel-inquiry-20261202]%') jahmiel_rows, (select ball_with from fs_partners where notes like '%[src:jahmiel-inquiry-20261202]%') ball, (select count(*) from fs_partner_activity where strpos(summary,'[src:rs-order-4TP-H9L-ZT4J]')>0) rs_act, (select count(*) from fs_grant_deadlines where strpos(notes,'[src:rs-order-4TP-H9L-ZT4J]')>0) rs_note;
