-- Siragusa I.M.P.A.C.T. Council courtesy reply, Fri Dec 4 2026 7:55 PM CT. Safe to re-run (keyed on the src tag).
begin;
insert into fs_partner_activity (partner_id, kind, summary, by_name, by_email, created_at)
select '91fc75dc-2373-4e37-a9cf-130ef88200a6','email',
 'Fri Dec 4, 2026 7:55 PM CT: I.M.P.A.C.T. Council (ImpactCouncil@siragusa.org) replied to our Dec 4 GO update: courtesy thanks and well-wishes only. It did not answer the next-round timing, Arts Learning fit or video-call questions, and gave no date, amount or contact. Message-ID <IA1PR11MB880175FD9EC945BBD0F1DB8DD4492@IA1PR11MB8801.namprd11.prod.outlook.com>, In-Reply-To <CO6P220MB0338CF57F4369B016DFF1DE8D7492@CO6P220MB0338.NAMP220.PROD.OUTLOOK.COM> (our Dec 4 send). [src:msgid-IA1PR11MB8801-75FD9EC9]',
 'I.M.P.A.C.T. Council','ImpactCouncil@siragusa.org','2026-12-05 01:55:11+00'
where not exists (select 1 from fs_partner_activity where summary like '%[src:msgid-IA1PR11MB8801-75FD9EC9]%');
update fs_partners set last_contact_at='2026-12-05 01:55:11+00',
 next_step='Watch for the next-round announcement (no date set). Council replied Dec 4 with thanks only and did not answer our 3 questions: do not chase, no unsolicited LOI.',
 next_step_due='2027-01-11'
where id='91fc75dc-2373-4e37-a9cf-130ef88200a6';
commit;
select p.last_contact_at,p.next_step_due,(select count(*) from fs_partner_activity where summary like '%[src:msgid-IA1PR11MB8801-75FD9EC9]%') as logged from fs_partners p where p.id='91fc75dc-2373-4e37-a9cf-130ef88200a6';
