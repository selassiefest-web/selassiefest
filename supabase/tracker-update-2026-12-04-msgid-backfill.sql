-- PROPOSED 2026-12-04 (not applied): Message-ID backfill + Loza cc. Replay-safe: every write guards on the Message-ID / src tag being absent.
begin;

-- 1. Drummond (b7e41c20): our Dec 3 package send (activity row exists; Message-ID only in partner notes)
update fs_partner_activity set summary = summary || ' Message-ID <010001a23d983690-cf1fc5c3-1e0a-494c-946b-af50cc9adb80-000000@email.amazonses.com> (BOB 20261203-202839Z). [src:msgid-010001a23d983690]'
where partner_id='b7e41c20-5d93-4a6e-8f12-3c9d0e7a1b51' and strpos(summary,'[src:drummond-package-sent-2026-12-03]')>0
  and strpos(summary,'010001a23d983690')=0;

-- 2. UWMC partner (5c0d3a7e): the two e-CImpact system emails (activity row exists, IDs "not captured")
update fs_partner_activity set summary = summary || ' Message-IDs now captured from BOB: Approved <OcQn7uGWQIWtgLOymDDihA@geopod-ismtpd-185> (20261203-222234Z); Received <hoo6scA1ThuShU_rQu2JAw@geopod-ismtpd-30> (20261203-222237Z); both Date Thu Dec 3, 2026 22:22:30 UTC = 4:22 pm CT. [src:msgid-OcQn7uGWQIWtgLOymDDihA]'
where partner_id='5c0d3a7e-9b1f-4c2a-8e64-0a7bd2f1c9e3' and strpos(summary,'[src:uwmc-approved-20261203]')>0
  and strpos(summary,'OcQn7uGWQIWtgLOymDDihA')=0;

-- 2b. UWMC companion grant row (85bff1e5): note the approved agency account; status stays to_research
update fs_grant_deadlines set notes = concat_ws(chr(10), nullif(notes,''),
 '2026-12-03 4:22 pm CT: e-CImpact agency account for RAS TAFARI INC approved (portal access only; not an award, not BridgeBuilders eligibility). System Message-IDs <OcQn7uGWQIWtgLOymDDihA@geopod-ismtpd-185> (Approved) and <hoo6scA1ThuShU_rQu2JAw@geopod-ismtpd-30> (Received). Kyle Landgraf answer on direct-apply vs fiscal sponsor still pending (our Dec 3 6:31 pm CT reply; Message-ID not captured, Outlook Sent Items only). [src:msgid-OcQn7uGWQIWtgLOymDDihA]'),
 updated_at=now()
where id='85bff1e5-1cc5-430b-888b-e26890c808af' and strpos(coalesce(notes,''),'OcQn7uGWQIWtgLOymDDihA')=0;

-- 3. Jahmiel (28a4c361): our Dec 4 reply (sent as a NEW message, In-Reply-To empty)
update fs_partner_activity set summary = summary || ' Message-ID <010001a23fc5524e-a6e3b10b-4a2f-46d6-832d-7c7129064be8-000000@email.amazonses.com> (BOB 20261204-063710Z; Date 06:37:06 UTC = 12:37 am CT Dec 4). Opening was "Hi Christina" (before the Greetings rule was applied); next message opens "Greetings Christina,". [src:msgid-010001a23fc5524e]'
where partner_id='28a4c361-26ac-44fb-b221-132e6c0448e7' and strpos(summary,'[src:jahmiel-reply-sent-20261204]')>0
  and strpos(summary,'010001a23fc5524e')=0;

-- 4. King Earthquake (01eb66ed): our Dec 4 reply
update fs_partner_activity set summary = summary || ' Message-ID <010001a23fd9f877-498de15a-941f-449b-af3f-9231122a5f29-000000@email.amazonses.com> (BOB 20261204-065942Z; Date 06:59:39 UTC = 12:59 am CT Dec 4). [src:msgid-010001a23fd9f877]'
where partner_id='01eb66ed-d800-4f91-8601-82b73a5db884' and strpos(summary,'[src:kingeq-reply-sent-20261204]')>0
  and strpos(summary,'010001a23fd9f877')=0;

-- 5. LIO / S. Wolf (c3f702e4): payment confirmation Message-ID
update fs_partner_activity set summary = summary || ' Message-ID <31538301.20261204055633.6b1256111b63d4.50553816@mail136-11.atl41.mandrillapp.com> (BOB 20261204-055638Z). Expense of $698.63 (insurance $675.00 + $23.63 fee) is NOT in rti_fin_books (books end Sep 30). [src:msgid-31538301-RURB2F]'
where partner_id='c3f702e4-7d9c-4051-9e83-2f4bad6c9a33' and strpos(summary,'[src:lio-payment-RURB2F]')>0
  and strpos(summary,'31538301.20261204055633')=0;

-- 6. Awesome Foundation grant (a6428d42): decline already recorded; add Message-ID
update fs_grant_deadlines set notes = concat_ws(chr(10), nullif(notes,''),
 '2026-12-04 Message-ID captured from BOB 20261130-142325Z: <CAMgR74zhWHKJEmJdmQDBhcLOoVg1ftex2k-bW4V-TXZuZY1u6g@mail.gmail.com> (Mon Nov 30, 2026 08:23:02 -0600; To undisclosed-recipients). Form letter; suggests DCASE grants newsletter (https://www.chicago.gov/city/en/depts/dca/provdrs/grants.html). [src:msgid-CAMgR74zhWHKJEmJdmQDBhcLOoVg1ftex2k]'),
 updated_at=now()
where id='a6428d42-9cd8-423e-bff9-36b3e943185c' and strpos(coalesce(notes,''),'CAMgR74zhWHKJEmJdmQDBhcLOoVg1ftex2k')=0;

-- 7. Adrian Loza (c8f52d31): copied on the Dec 3 package; his next_step_due (today) is stale; align with Drummond's Dec 10 check
update fs_partners set
  next_step='Copied on our Dec 3, 2:28 pm CT Rainbow Wednesdays package to Temeszja Drummond (27 requests; sound, permit path, co-branding). WAIT; her row drives it. No separate nudge to him; if he answers on his own, handle it the same day. Check Thu Dec 10 with her row. Owner: Stephen.',
  next_step_due='2026-12-10',
  last_contact_at=timestamp with time zone '2026-12-03 20:28:35+00',
  notes=concat_ws(chr(10),nullif(notes,''),'[src:loza-cc-package-20261203] Cc on our Dec 3 package email, Message-ID <010001a23d983690-cf1fc5c3-1e0a-494c-946b-af50cc9adb80-000000@email.amazonses.com>. Previous next_step_due 2026-12-04.'),
  updated_at=now()
where id='c8f52d31-6ea4-4b7f-9023-4dae1f8b2c62' and strpos(coalesce(notes,''),'[src:loza-cc-package-20261203]')=0;

insert into fs_partner_activity(partner_id,kind,summary,stage_after,by_email,by_name,created_at)
select 'c8f52d31-6ea4-4b7f-9023-4dae1f8b2c62','email',
 'Thu Dec 3, 2026 2:28 pm CT: Adrian Loza was copied on Stephen''s Rainbow Wednesdays partnership package to Temeszja Drummond (stephen@selassiefest.com via rti-outreach; Message-ID <010001a23d983690-cf1fc5c3-1e0a-494c-946b-af50cc9adb80-000000@email.amazonses.com>). No reply from him. Ball stays with them. [src:loza-cc-package-20261203]',
 'reached_out','stephen@selassiefest.com','Stephen Henry', timestamp with time zone '2026-12-03 20:28:35+00'
where not exists (select 1 from fs_partner_activity where partner_id='c8f52d31-6ea4-4b7f-9023-4dae1f8b2c62' and strpos(summary,'[src:loza-cc-package-20261203]')>0);
commit;

select 'act' k, left(partner_id::text,8) id, count(*) from fs_partner_activity where strpos(summary,'[src:msgid-010001a23d983690]')>0 or strpos(summary,'[src:msgid-OcQn7uGWQIWtgLOymDDihA]')>0 or strpos(summary,'[src:msgid-010001a23fc5524e]')>0 or strpos(summary,'[src:msgid-010001a23fd9f877]')>0 or strpos(summary,'[src:msgid-31538301-RURB2F]')>0 or strpos(summary,'[src:loza-cc-package-20261203]')>0 group by 2
union all select 'grant', left(id::text,8), 1 from fs_grant_deadlines where strpos(notes,'[src:msgid-OcQn7uGWQIWtgLOymDDihA]')>0 or strpos(notes,'[src:msgid-CAMgR74zhWHKJEmJdmQDBhcLOoVg1ftex2k]')>0
union all select 'loza', left(id::text,8), 1 from fs_partners where left(id::text,8)='c8f52d31' and next_step_due='2026-12-10';
-- expected: act rows for b7e41c20, 5c0d3a7e, 28a4c361, 01eb66ed, c3f702e4, c8f52d31 (1 each); grant 85bff1e5 and a6428d42; loza 1.
