-- Dec 4, 2026: two out-of-office auto-replies to the Mile Square GO email. Safe to re-run.
begin;
insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select 'a04aaeeb-406c-4fb2-bc7a-43ad2c69e9d7','email',
 'Fri Dec 4, 2026 5:59 pm CT: automatic out-of-office reply from Luis Soto (lsoto71@uic.edu) to the "We got the GO" email: away, back Mon Dec 7, 2026; urgent matters to Juan Pablo Mosqueda (mosqueda@uic.edu) or Ingrid Fowler-Wrather (ihf2026@uic.edu). Message-ID <dacc716e20ed402ea6d9de83cf15f04a@CY4PR1301MB2151.namprd13.prod.outlook.com>. Not a person replying; no action. [src:msgid-dacc716e20ed402ea6d9de83cf15f04a]',
 'committed','lsoto71@uic.edu','Claude','2026-12-04 23:59:32+00'
where not exists (select 1 from fs_partner_activity where summary like '%dacc716e20ed402ea6d9de83cf15f04a%');
insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select 'a04aaeeb-406c-4fb2-bc7a-43ad2c69e9d7','email',
 'Fri Dec 4, 2026 5:59 pm CT: automatic out-of-office reply from Ingrid Fowler-Wrather, Manager, Community Relations, UI Health (ihf2026@uic.edu) to the "We got the GO" email: out Fri Dec 4, back Mon Dec 7, 2026; urgent matters to JP Mosqueda (mosqueda@uic.edu) or Luis Soto (lsoto71@uic.edu). Message-ID <f29d278f1f4e4e2d93500e9d9ea3f409@SN4PR13MB5296.namprd13.prod.outlook.com>. Not a person replying; no action. [src:msgid-f29d278f1f4e4e2d93500e9d9ea3f409]',
 'committed','ihf2026@uic.edu','Claude','2026-12-04 23:59:32+00'
where not exists (select 1 from fs_partner_activity where summary like '%f29d278f1f4e4e2d93500e9d9ea3f409%');
select count(*) n from fs_partner_activity where summary like '%dacc716e20ed402ea6d9de83cf15f04a%' or summary like '%f29d278f1f4e4e2d93500e9d9ea3f409%';
commit;
