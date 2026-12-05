-- Dec 4, 2026: "It Is Official!" card SENT to Serato (Stephen said send). Safe to re-run.
begin;
insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select '85a2975b-ae91-4f6f-b7d7-7dd14181c167','email',
 'Fri Dec 4, 2026: Stephen SENT the "It Is Official!" card from stephen@selassiefest.com (cc stephen@) to Brad at sales@serato.com: CPD approved our 2027 programming at Rainbow Beach Park, we are moving forward; Serato DJ Pro on 14 computers, Tuesdays from Jan 12, 2027; we are waiting for our Pioneer DJ XDJ-AN decks to arrive and will proceed with the software access as soon as they do. rti-outreach id 01a24393-f199-7ec6-aa2e-0fe7ffb6afc8. [src:official-card-serato-20261204]',
 'confirmed','stephen@selassiefest.com','Claude', now()
where not exists (select 1 from fs_partner_activity where partner_id='85a2975b-ae91-4f6f-b7d7-7dd14181c167' and summary like '%src:official-card-serato-20261204%');
update fs_partners set last_contact_at = now(), ball_with='them' where id='85a2975b-ae91-4f6f-b7d7-7dd14181c167';
select count(*) n from fs_partner_activity where summary like '%src:official-card-serato-20261204%';
commit;
