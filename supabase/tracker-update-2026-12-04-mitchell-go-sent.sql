-- Ald. Mitchell (7th Ward) GO update SENT Dec 4, 2026 (Resend id 01a243a7-df9b-7a5e-960d-4589229308ef). Replay-safe.
begin;
insert into fs_partner_activity (partner_id, kind, summary, by_email, by_name, created_at)
select id,'email','Fri Dec 4, 2026: Stephen SENT from stephen@selassiefest.com to ward07@cityofchicago.org, Alderman@gregmitchell7thward.org and 7th@gregmitchell7thward.org (third address from the ward site, UNVERIFIED), cc stephen@ (new thread; earlier emails Oct 18 and Oct 26 unanswered), subject "We got the GO: free DJ classes at Rainbow Beach start January 12." Content: Park District approved in writing Dec 3; Rainbow Beach Park is in the 7th Ward (City boundary data). Asked for the office''s vision, with grouped ideas: spread the word (newsletter, social, ward alerts; landlords and property managers sharing the digital flyer; schools, principals, music teachers, parent apps; faith, seniors, barbershops and laundromats; ward meetings and block clubs), open doors (local partners; youth jobs; a building takes a night), safe and smooth nights (fire and paramedics; 4th District CAPS; city services), join us (opening night Jun 2, 2027). deck hyperlinked to https://selassiefest.com/full-spectrum/deck.html. No money, permit or commitment asked or promised. Resend id 01a243a7-df9b-7a5e-960d-4589229308ef. [src:mitchell-go-sent-20261204]','stephen@selassiefest.com','Stephen Henry', now()
from fs_partners where left(id::text,8)='66ffda25'
 and not exists (select 1 from fs_partner_activity a where a.partner_id=fs_partners.id and a.summary like '%[src:mitchell-go-sent-20261204]%');
update fs_partners set ball_with='them', last_contact_at=now(),
 next_step='WAIT for Alderman Mitchell''s office to share its vision for a 7th Ward partnership (newsletter, landlord and school introductions, fire/paramedic presence, 4th District CAPS). GO email sent Fri Dec 4, 2026; third unanswered email since Oct 18. If no reply by Fri Dec 18, one short nudge via the three addresses; phone (773) 731-7777 is not used (online only).',
 next_step_due='2026-12-18', updated_at=now()
where left(id::text,8)='66ffda25' and ball_with='us';
commit;
