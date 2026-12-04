-- Dec 4, 2026 (Stephen): remove "and is drafting the written agreement" from website text. Safe to re-run.
begin;
update rti_donor_pages set html = regexp_replace(html, ',? and is drafting the written agreement', '', 'gi')
 where html ~* ',? and is drafting the written agreement';
select left(key,6) k, (html ~* 'drafting the written agreement') still_has from rti_donor_pages where key in ('9cvcv8ptwcx2dw7w','9nxymcfgp5p3cduu');
commit;
