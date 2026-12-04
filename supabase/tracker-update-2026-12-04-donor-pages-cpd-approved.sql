-- Dec 4, 2026: private donor pages (rti_donor_pages) still said "subject to Chicago Park District approval".
-- CPD approved Partnership #8134 on Dec 3, 2026; written agreement is being drafted, not signed.
-- Safe to re-run: each replace() only matches the old text.
begin;
update rti_donor_pages set html = replace(html,
 '<b>Proposed program.</b> Dates, times and the venue are subject to Chicago Park District approval. Nothing here is a confirmed reservation.',
 '<b>Approved by the Chicago Park District, December 3, 2026.</b> The Park District approved our Rainbow Beach Park partnership and is drafting the written agreement. Event dates, times and spaces are still being set with the park, so nothing here is a confirmed reservation yet.')
 where key in ('9cvcv8ptwcx2dw7w','9nxymcfgp5p3cduu');
update rti_donor_pages set html = replace(replace(html,
 'Proposed program, subject to Chicago Park District approval &middot;',
 'Approved by the Chicago Park District, December 3, 2026 &middot;'),
 'Proposed, subject to Chicago Park District approval.',
 'The Chicago Park District approved the partnership on December 3, 2026; the date and the lawn setup are being set with the Park Supervisor.')
 where key in ('yrnunq5cmfxe6yry','23wkyvh675aak98v','yef5fwsf95zjwbgt');
update rti_donor_pages set html = replace(html,
 '<b>Proposed program.</b> Dates, times and the venue are subject to Chicago Park District approval. Partner names appear only with written permission.',
 '<b>Approved by the Chicago Park District, December 3, 2026.</b> The Park District approved our Rainbow Beach Park partnership and is drafting the written agreement. Dates, times and spaces are still being set with the park. Partner names appear only with written permission.')
 where key = '9nxymcfgp5p3cduu';
commit;
select donor, left(key,6) k,
  (html ilike '%subject to Chicago Park District approval%') still_stale,
  (html ilike '%approved%December 3, 2026%') has_approved
from rti_donor_pages where key in ('9cvcv8ptwcx2dw7w','9nxymcfgp5p3cduu','yrnunq5cmfxe6yry','23wkyvh675aak98v','yef5fwsf95zjwbgt');
