-- Dec 4, 2026: Stephen SENT the printed-materials ask to Nubian Marketplace (replaces the "No email" note). Safe to re-run.
begin;
insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select 'ac4fe002-2b7b-456e-90a5-223dc1f2254e','email',
 'Fri Dec 4, 2026: Stephen SENT from stephen@selassiefest.com (cc stephen@) to David Pruitt at info@nubianmarketplace.com, subject "Nubian Marketplace: what printed materials do you need for the Rainbow DJ Lab?": CPD approved Dec 3, DJ Lab opens Jan 12, 2027; attached the final 4 x 6 counter card with his logo (Nubian-Marketplace-Rainbow-DJ-Lab-card-4x6.pdf); asked which printed materials he wants and how many: 4 x 6 counter card, business-size card 3.5 x 2, letter flyer 8.5 x 11, poster 11 x 17, or another piece; and what size if posters. rti-outreach id 01a243a6-0e8e-7547-8ab4-72bf4ee38f42. [src:nubian-ask-sent-20261204]',
 'committed','stephen@selassiefest.com','Claude', now()
where not exists (select 1 from fs_partner_activity where partner_id='ac4fe002-2b7b-456e-90a5-223dc1f2254e' and summary like '%src:nubian-ask-sent-20261204%');
update fs_partners set
 ball_with='them', last_contact_at=now(), next_step_due='2026-12-11',
 next_step='WAIT for David Pruitt (info@nubianmarketplace.com) to say which printed pieces and how many, and the poster size (asked Dec 4 with the final 4 x 6 card attached). Then rebuild the chosen pieces final (business card, 8.5 x 11 flyer and 11 x 17 poster from Oct 30 still carry a DRAFT banner), print and deliver by hand; log it. Print-ready 4 x 6: C:\Users\mkepr\Documents\GitHub\selassiefest\Claude outputs\flyers\nubian-card-4x6-PRINT.pdf. Owner: Stephen. If silent by Fri Dec 11, one short nudge (draft first).'
where id='ac4fe002-2b7b-456e-90a5-223dc1f2254e' and next_step like '%No email (Stephen, Dec 4)%';
select ball_with, next_step_due, (select count(*) from fs_partner_activity where summary like '%src:nubian-ask-sent-20261204%') n from fs_partners where id='ac4fe002-2b7b-456e-90a5-223dc1f2254e';
commit;
