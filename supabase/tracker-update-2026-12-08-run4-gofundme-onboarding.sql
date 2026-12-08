-- Run 4 (Dec 8, 2026): 16 GoFundMe Pro onboarding/marketing emails (Jul 28 - Aug 20, 2026) found in mail-store\incoming.
-- Logged on the existing GoFundMe Pro row. Safe to re-run (keyed on the Message-ID text inside the summary).
begin;
with e(mid, sent, frm, subj, what) as (values
 ('1529446845.3160808.1785264410526@marketo-platform--email-sender-prod-trigger-cluster-5bff5b2g8rp', timestamptz '2026-07-28 18:46:50+00', 'GoFundMe Pro <sales@gofundme.com>', 'STEPHEN, we received your demo request', 'auto-confirmation that a GoFundMe Pro demo request from stephen@selassiefest.com was received'),
 ('1014793923.3263343.1785275123034@marketo-platform--email-sender-prod-trigger-cluster-5bff5bdsplz', timestamptz '2026-07-28 21:45:23+00', 'GoFundMe Pro <marketingteam@gofundme.com>', 'Thanks for requesting more information!', 'auto reply to the information request'),
 ('NOMID-gofundme-2026-07-29-welcome', timestamptz '2026-07-29 15:15:49+00', 'GoFundMe Pro <info@prosend.gofundme.com>', 'Welcome to GoFundMe Pro', 'welcome message (no Message-ID header): the GoFundMe Pro account was created'),
 ('24507371.3849633.1785338596596@marketo-platform--email-sender-prod-trigger-cluster-5bff5bj9r4j', timestamptz '2026-07-29 15:23:16+00', 'GoFundMe Pro <marketingteam@gofundme.com>', 'STEPHEN, you are almost there!', 'prompt to finish activating the account'),
 ('1916936506.568045.1785351349957@marketo-platform--email-sender-prod-batch-cluster-5d85c6f6fv4vc', timestamptz '2026-07-29 18:55:49+00', 'GoFundMe Pro <coaching@gofundme.com>', 'Welcome to GoFundMe Pro! Start here (7 steps in 7 days)', 'onboarding series step 1'),
 ('1948014820.5098202.1785423640771@marketo-platform--email-sender-prod-trigger-cluster-5bff5bj9r4j', timestamptz '2026-07-30 15:00:40+00', 'GoFundMe Pro <marketingteam@gofundme.com>', 'Reminder: Activate your GoFundMe Pro account', 'activation reminder'),
 ('1024316040.4211296.1785427332325@marketo-platform--email-sender-prod-batch-cluster-5d85c6f6fv4vc', timestamptz '2026-07-30 16:02:12+00', 'GoFundMe Pro <coaching@gofundme.com>', 'Step 2: Add your billing info', 'onboarding step 2'),
 ('NOMID-gofundme-2026-07-30-processor', timestamptz '2026-07-30 23:44:44+00', 'GoFundMe Pro <info@prosend.gofundme.com>', 'Your payment processor has been added!', 'system notice (no Message-ID header): a payment processor was added to the GoFundMe Pro account on Jul 30, 2026'),
 ('974942343.6247680.1785510029750@marketo-platform--email-sender-prod-trigger-cluster-5bff5b2g8rp', timestamptz '2026-07-31 15:00:29+00', 'GoFundMe Pro <marketingteam@gofundme.com>', 'Learn how GoFundMe Pro can boost your fundraising', 'marketing'),
 ('358376764.1997848.1785513614806@marketo-platform--email-sender-prod-batch-cluster-5d85c6f6vtzbs', timestamptz '2026-07-31 16:00:14+00', 'GoFundMe Pro <coaching@gofundme.com>', 'Step 3: Create your first campaign', 'onboarding step 3'),
 ('648969933.66186.1785789335491@marketo-platform--email-sender-prod-batch-cluster-5d85c6f6cfrkk', timestamptz '2026-08-03 20:35:35+00', 'Rilee at GoFundMe <coaching@gofundme.com>', 'Recording available | Setting up your organization''s account', 'training recording link'),
 ('88500828.1407590.1785945624120@marketo-platform--email-sender-prod-batch-cluster-64fc5ff786n5b', timestamptz '2026-08-05 16:00:23+00', 'GoFundMe Pro <coaching@gofundme.com>', 'Step 6: Add your campaign to your website', 'onboarding step 6'),
 ('1836574211.2431048.1786550632240@marketo-platform--email-sender-prod-batch-cluster-7785b77cdlchk', timestamptz '2026-08-12 16:03:52+00', 'Rilee Eidsmoe <coaching@gofundme.com>', 'Rebuild your top campaigns before Giving Tuesday', 'marketing / coaching'),
 ('61576042.206307.1786726883846@marketo-platform--email-sender-prod-batch-cluster-7785b77clxsz6', timestamptz '2026-08-14 17:01:23+00', 'Kristina Araque <coaching@gofundme.com>', 'Save your spot for this month''s training', 'training invitation'),
 ('832680810.1092704.1787256045256@marketo-platform--email-sender-prod-batch-cluster-5d777f45g996s', timestamptz '2026-08-20 20:00:45+00', 'Rilee at GoFundMe <coaching@gofundme.com>', 'Join my updated workshop', 'workshop invitation'),
 ('1037646692.1094770.1787256092383@marketo-platform--email-sender-prod-batch-cluster-5d777f45b4tlv', timestamptz '2026-08-20 20:01:32+00', 'Emily Herrin <coaching@gofundme.com>', 'You''re so close to getting your first donation!', 'nudge: no donation received yet on the account')
)
insert into fs_partner_activity (partner_id, kind, summary, stage_after, by_email, by_name, created_at)
select 'cf3a0f8a-c5f6-4f0e-a807-5d35f7d77c08'::uuid, 'email',
 to_char(e.sent at time zone 'America/Chicago','Dy Mon DD, YYYY HH12:MI AM')||' CT: automated email from '||e.frm||', subject "'||e.subj||'": '||e.what||'. GoFundMe Pro onboarding drip; no action owed. [Message-ID: '||e.mid||'] [src:mail-store-2026-12-08-run4]',
 null, 'stephen@selassiefest.com', 'autopilot', e.sent
from e
where not exists (select 1 from fs_partner_activity a where a.summary like '%[Message-ID: '||e.mid||']%');

update fs_partners set notes = coalesce(notes,'')||E'\n[2026-12-08] RTI has a live GoFundMe Pro account: demo request Jul 28, 2026, account created Jul 29, payment processor added Jul 30, 2026; coaching emails through Aug 20 say no first donation yet (16 automated emails logged with Message-IDs). Relevant to the Dec 10 security check.'
where id = 'cf3a0f8a-c5f6-4f0e-a807-5d35f7d77c08' and coalesce(notes,'') not like '%RTI has a live GoFundMe Pro account%';
commit;
select count(*) as logged from fs_partner_activity where summary like '%[src:mail-store-2026-12-08-run4]%';
