-- Julie Partynski (DCASE) out-of-office auto-reply, Dec 5, 2026. Safe to re-run (keyed on Message-ID).
begin;
update fs_grant_deadlines set notes = notes || E'\n[2026-12-05] Automatic reply from Julie Partynski (DCASE) to our "Which 2027 DCASE grant fits a free youth DJ program" email: out of office, will respond on return Mon Dec 7, 2026. Not an answer yet; watch for her reply Dec 7. Message-ID <14a4db2365bd4e6c84d5278e18de030d@SA1PR09MB7503.namprd09.prod.outlook.com>'
where funder = 'City of Chicago DCASE' and status = 'drafting' and notes not like '%14a4db2365bd4e6c84d5278e18de030d%';
select funder, status, (notes like '%14a4db2365bd4e6c84d5278e18de030d%') logged from fs_grant_deadlines where funder='City of Chicago DCASE';
commit;
