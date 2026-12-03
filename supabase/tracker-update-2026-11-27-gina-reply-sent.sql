-- Stephen sent the reply to Gina Regalado (CPD) Fri Nov 27, 2026 9:41 pm CT from selassiefest@gmail.com. Safe to re-run (tag guard).
begin;
update fs_partners set
  ball_with = 'cpd_hold',
  last_contact_at = '2026-11-28 03:41:20+00',
  next_step = 'Reply to Gina Regalado SENT Nov 27, 2026 9:41 pm CT (Albert Harris volunteers for Full Spectrum: Rainbow DJ Lab, Rainbow Wednesdays, SelassieFest, other Full Spectrum special events; Ivry Ector named as Park District contact). WAIT for Gina if she needs more for his file. Everything else on this row stays ON CPD HOLD until CPD GO (lawn plan, $250 Roots & Shoots art). Owner: Stephen.',
  notes = coalesce(notes,'') || E'\n[src:gina-reply-sent-2026-11-27] Sent Fri Nov 27, 2026 9:41 pm CT from selassiefest@gmail.com, threaded to Gina''s Message-ID. Cc: Paul Kelly, Kirk, Marlon, Q-Ality, E. Louis. Sent Message-ID <CAKSj72io6TLo26XMGutnyV58RxgA=kr1D+2o1tC-FSK6e0P3TQ@mail.gmail.com>. Supersedes "Reply not yet sent" in the [src:gina-cleared-2026-11-27] note.'
where id = '381db08e-a28a-4466-b74b-261cd248a4a1'
  and coalesce(notes,'') not like '%[src:gina-reply-sent-2026-11-27]%';

insert into fs_partner_activity (partner_id, kind, summary, by_email, by_name, created_at)
select '381db08e-a28a-4466-b74b-261cd248a4a1','email',
 'Fri Nov 27, 2026 (9:41 pm CT): Stephen replied to Gina Regalado (CPD) from selassiefest@gmail.com, subject "Re: cleared": thanked her for clearing Albert Harris; Albert volunteers with Full Spectrum at Rainbow Beach (Rainbow DJ Lab, Rainbow Wednesdays, SelassieFest, other Full Spectrum special events); named Ivry Ector as park contact and Marie Huels for the partnership application; offered anything else for his file. Cc Paul Kelly, Kirk, Marlon, Q-Ality, E. Louis. Message-ID <CAKSj72io6TLo26XMGutnyV58RxgA=kr1D+2o1tC-FSK6e0P3TQ@mail.gmail.com>. [src:gina-reply-sent-2026-11-27]',
 'selassiefest@gmail.com','Stephen Henry','2026-11-28 03:41:20+00'
where not exists (select 1 from fs_partner_activity where summary like '%[src:gina-reply-sent-2026-11-27]%');
commit;
select ball_with, last_contact_at, (select count(*) from fs_partner_activity where summary like '%[src:gina-reply-sent-2026-11-27]%') act_expect_1 from fs_partners where id='381db08e-a28a-4466-b74b-261cd248a4a1';
