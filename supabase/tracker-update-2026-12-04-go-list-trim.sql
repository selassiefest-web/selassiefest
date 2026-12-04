-- 2026-12-04 GO-update list trim (Stephen). Replay-safe via [src:go-trim-20261204] guard.
-- Removed: 13 park advisory councils; aldermen 5/8/10; CPD 3rd District CAPS (do not serve Rainbow Beach: 7th Ward, 4th District per City boundary data).
begin;
update fs_partners set name='Chicago Police 4th District (South Chicago) CAPS',
  notes=concat_ws(chr(10),nullif(notes,''),'[2026-12-04] Row renamed from "Chicago Police Department: Office of the Superintendent"; the contact is CAPS.004District@chicagopolice.org and the 4th District serves Rainbow Beach (City boundary data). [src:go-trim-20261204]'),
  updated_at=now()
where left(id::text,8)='21adc056' and strpos(coalesce(notes,''),'[src:go-trim-20261204]')=0;

update fs_partners set ball_with='parked', next_step_due=null,
  notes=concat_ws(chr(10),nullif(notes,''),'[2026-12-04] Removed from the CPD GO update list by Stephen. prior next_step_due '||coalesce(next_step_due::text,'none')||'. Not a send now; reopen only if Stephen asks. [src:go-trim-20261204]'),
  next_step='Parked Dec 4, 2026: removed from the GO update list (does not serve Rainbow Beach, or park advisory council cut by Stephen). No send planned; reopen only if Stephen asks.',
  updated_at=now()
where left(id::text,8) in ('a7af1a34','14507a81','d216cb43','0914b657',
 '533eb164','9fc1db7b','c5f17fd1','57eb3d08','2d81617f','65ed593b','f64cf078','080f16d7','54ef7d3c','2644e48e','6f6a62cb','19cafc3b','03537e93')
 and strpos(coalesce(notes,''),'[src:go-trim-20261204]')=0;
commit;
select ball_with,count(*) from fs_partners where notes like '%[src:go-trim-20261204]%' group by 1;
