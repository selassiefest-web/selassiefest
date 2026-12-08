begin;
update fs_grant_deadlines set notes = coalesce(notes,'')||E'\n[2026-12-08][src:msgid-slice-B-066] Outbound Outlook replies on the Roots & Shoots grant (Stephen to Alex Biswas, awarded $250): Message-ID <CO6P220MB033804D7A1AADE3C975EF978D74D2@CO6P220MB0338.NAMP220.PROD.OUTLOOK.COM> (Nov 30) and Message-ID <CO6P220MB0338BC4D4A0596DE9F777173D74A2@CO6P220MB0338.NAMP220.PROD.OUTLOOK.COM> (Dec 4, asked for 2 showcase tickets). Awarded card facts already in row.'
where id='38c4ff8b-f15a-4c28-9182-8093fb370263' and coalesce(notes,'') not like '%[src:msgid-slice-B-066]%';

insert into fs_partner_activity (partner_id,kind,summary,stage_after,by_email,by_name,created_at)
select '173942e3-9ece-4c69-970d-f05bf1f6be49'::uuid,'email','Outbound Dec 6 (8:19 pm CST) Sent-Items copy: Stephen asked David Meerman Scott for permission to show his 1980 Stanley Theatre photo (restored) at SelassieFest 2027, credit "Photo: David Meerman Scott, Stanley Theatre, Pittsburgh, September 23, 1980", with the $20 pass disclosure. Message-ID: <CO6P220MB03380526F2FA59CBFA979682D7572@CO6P220MB0338.NAMP220.PROD.OUTLOOK.COM>. [src:msgid-slice-B-062]',null,'stephen@selassiefest.com','autopilot','2026-12-07 02:19:51+00'
where exists (select 1 from fs_partners where id='173942e3-9ece-4c69-970d-f05bf1f6be49')
 and not exists (select 1 from fs_partner_activity a where a.summary ilike '%CO6P220MB03380526F2FA59CBFA979682D7572%');
commit;
select count(*) from fs_partner_activity where summary like '%msgid-slice-B-062%';
