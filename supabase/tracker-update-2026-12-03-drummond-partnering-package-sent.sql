-- Temeszja Drummond (CPD Teen Engagement Manager): Dec 2 call held, she is partnering for Rainbow Wednesdays;
-- Dec 3 package email sent (Resend id 01a23d98-3599-7d90-9117-9ede3d131310). Safe to re-run (keyed by [src:] tags).
begin;

insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select p.id, 'meeting',
 'Wed Dec 2, 2026, 2:30-3:00 pm CT (Teams), Stephen Henry and Albert Harris with Temeszja Drummond. Per Stephen: the meeting went well and she is partnering with us for Rainbow Wednesdays. Her offers: (1) bus in children from Park District programs to attend Rainbow Wednesdays (she and the programs handle the logistics); (2) help market and promote the events; (3) equipment to furnish the event: a stage each Wednesday (stage area 12 ft x 14 ft, power available where it sits) and possibly furniture such as tables and chairs. No dollar value stated. What the Park District and its vendors can supply is not yet known. [src:drummond-call-held-2026-12-02]',
 'committed', 'stephen@selassiefest.com', 'Stephen Henry', '2026-12-02 20:30:00+00'
from fs_partners p where p.name like 'Chicago Park District: Temeszja Drummond%'
and not exists (select 1 from fs_partner_activity a where a.partner_id=p.id and a.summary like '%[src:drummond-call-held-2026-12-02]%');

insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select p.id, 'email',
 'Thu Dec 3, 2026 2:28 pm CT: Stephen SENT the Rainbow Wednesdays partnership package from stephen@selassiefest.com via rti-outreach (Resend id 01a23d98-3599-7d90-9117-9ede3d131310) to Temeszja.Drummond@ChicagoParkDistrict.com, cc Jermaine Cox, Michael Murray, Karlos Sanchez, Adrian Loza, Sandra Olson and stephen@; threaded to her Dec 1 00:58 UTC message (Message-ID <DM8PR09MB64695CCEE1DD70F915414620E04D2@DM8PR09MB6469.namprd09.prod.outlook.com>), subject "RE: Deputy Mayor Humphries suggested we connect: a free DJ class at Rainbow Beach". Links: package page https://selassiefest.com/full-spectrum/cpd/rainbow-wednesdays-requests-t4m8/ (program, lawn about 18,300 sq ft and capacity, supporters, $42,450 budget, 27 requests) and marketing collateral #collateral (season poster, newsletter banner, performer recruitment card, 14 weekly feed posts and stories with a unique image each, copy for her newsletter and Teens in the Parks listing; all marked partner review drafts). Three priorities named: sound to the immediate neighbors, the permit path to sell ice cream and snacks to raise funds, co-branding and co-planning. Asked for her guidance on reaching children through social media. Said she is on a birthday celebration and break; short reply on any items is the next step. [src:drummond-package-sent-2026-12-03]',
 'committed', 'stephen@selassiefest.com', 'Stephen Henry', '2026-12-03 20:28:35+00'
from fs_partners p where p.name like 'Chicago Park District: Temeszja Drummond%'
and not exists (select 1 from fs_partner_activity a where a.partner_id=p.id and a.summary like '%[src:drummond-package-sent-2026-12-03]%');

update fs_partners set
  stage='committed',
  ball_with='them',
  commitment='Partnering for Rainbow Wednesdays (Dec 2, 2026 call): she offers to bus in children from Park District programs, help market and promote the events, and supply equipment to furnish the event (a 12 ft x 14 ft stage each Wednesday with power at the stage, possibly tables and chairs). No dollar value stated; specifics of what the Park District and its vendors can supply are in the 27-item request list sent Dec 3.',
  next_step='Package sent Dec 3, 2026 (package page and marketing collateral). Waiting for her reply on the 27 requests (priorities: sound reaching the neighbors, the permit path to sell ice cream and snacks, co-branding and co-planning) and her guidance on reaching children through social media. She is on a birthday celebration and break. Check for a reply Thu Dec 10, 2026 (online only); if silent, one short reply-all nudge. Open on our side: collateral fixes (rainbow flags in the Jun 2 and Sep 1 posts and the poster; small Riddim subtitle; Park District seal line is review-only); the public page selassiefest.com/rainbow-wednesdays/ (every QR points to it) is stale. Owner: Stephen.',
  next_step_due='2026-12-10',
  last_contact_at='2026-12-03 20:28:35+00',
  updated_at=now()
where name like 'Chicago Park District: Temeszja Drummond%';

commit;

select p.stage, p.ball_with, p.next_step_due, p.last_contact_at,
  (select count(*) from fs_partner_activity a where a.partner_id=p.id and (a.summary like '%[src:drummond-call-held-2026-12-02]%' or a.summary like '%[src:drummond-package-sent-2026-12-03]%')) as new_activity_rows
from fs_partners p where p.name like 'Chicago Park District: Temeszja Drummond%';
