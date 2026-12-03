-- Stephen, Mon Nov 30, 2026: "leave all nudges until this Friday" (Dec 4). 103 fs_partners follow-up rows.
-- Changes next_step, next_step_due, notes, updated_at only. Safe to re-run ([src:nudges-to-dec04] guard).
begin;

drop table if exists pg_temp._nudge;
create temp table _nudge (id uuid primary key, ball text, due date, step_md5 text);
insert into _nudge (id,ball,due,step_md5) values
  ('1b569e6e-d368-4f78-9cc2-915a532a31b9'::uuid,'them',date '2026-11-30','ae3a9163922df8b6c69f7cd296a6c775') /* Walmart Spark Good, grant ebb1afe5 */,
  ('ff3deba3-0579-486f-964f-de1c07b05d75'::uuid,'them',date '2026-11-30','820b503b7a6759025652dd991dcc7403') /* LPMC, grant 7fc0186e */,
  ('2b132601-4117-4170-aa03-92d52375573f'::uuid,'them',date '2026-12-02','0ae94cbe9c841c3b05789e09a030f01d') /* CHAUVET DJ, grant ad4a1484 */,
  ('edb0017c-93ea-43bc-943d-55189bd8ac73'::uuid,'them',date '2026-11-23','8d829088ffd032290bd9cb7f0d933a0d') /* Audio-Technica */,
  ('115747c5-4a0c-4999-9bb4-c339925aa356'::uuid,'them',date '2026-11-23','434d18c3477ef42a4b2846d94d280694') /* Candace Parker Foundation */,
  ('fd3cfd57-bd2a-4e64-8c38-68d0ab6d7ff8'::uuid,'them',date '2026-11-23','012ff88dff1ad744200af0329383b52f') /* ETHOS (Environment, Transportation, Health and Open Space of South Shore) */,
  ('8a87d527-b663-4d66-8067-50c26d91c2e4'::uuid,'them',date '2026-11-23','3dc6b420ffd66567531f954509c11d87') /* Gary Comer Youth Center */,
  ('16c32713-5ea2-4a5d-bf48-b8ac6a70b5e1'::uuid,'them',date '2026-11-23','cac94f6b099d579908538fe122afc8ff') /* SkyART (formerly South Chicago Art Center) */,
  ('20dac918-0231-4fca-8819-98fc74ed9bd1'::uuid,'them',date '2026-11-23','5aab99707d77b8aaebe86042fb87abbb') /* chicago.com (Chicago Public Media), South Shore community */,
  ('32ebb972-0e03-40f3-b398-82881dc6cd40'::uuid,'them',date '2026-11-24','65da34c6575b33d49fb8a78bb9588e44') /* Block Club Chicago */,
  ('896b4bcb-825f-4998-860d-c0683e4ab130'::uuid,'them',date '2026-11-24','e97eab7580b7c61d6c1f12fa1da50989') /* C.H.A.M.P.S. Male Mentoring Program */,
  ('3ea87d1b-4c1d-418e-ba26-958c3e6318e9'::uuid,'them',date '2026-11-24','325bfc826d46bc398145487852cb460a') /* Common Ground Foundation (Common) */,
  ('8d58ce7f-3ca0-46bf-82ed-d1f78d350f6e'::uuid,'them',date '2026-11-24','0b61721c45f8dbb852e07ff895366c69') /* DJ.Studio */,
  ('73bc799b-b003-4a5b-918b-762104b2178c'::uuid,'them',date '2026-11-24','41893dde63fcc4086831ea25189038db') /* Instantwhip-Chicago, Inc. */,
  ('efbacd4c-3258-40bd-99db-de00a3657dd4'::uuid,'them',date '2026-11-24','315e204a8dd4a161c041e1e1e5c77790') /* Office of Cook County Commissioner Bill Lowry, 3rd District */,
  ('dd520cb8-434d-4e01-be60-83c50c88ffd6'::uuid,'them',date '2026-11-24','290716eb2122128a760c272d6fa9142a') /* Office of State Representative Marcus C. Evans Jr., 33rd District */,
  ('272826b0-ea13-4994-9390-75d7015b9141'::uuid,'them',date '2026-11-24','b4421dcbc14232b7605c8b26913f1c1b') /* SocialWorks (Chance the Rapper) */,
  ('186bb092-81fd-456a-b181-ac4ec57e66d1'::uuid,'them',date '2026-11-24','65b56772783e9c94e01e23a92ad337a9') /* South Side Weekly */,
  ('4fa06e0e-73e7-4273-b525-9c47f2519779'::uuid,'them',date '2026-11-24','4ec39060cdc582a07c421c77f79b7968') /* UChicago Arts + Public Life (Arts Incubator / Green Line Performing Arts Center) */,
  ('1fa66652-9f16-477e-a899-68e74bbf407f'::uuid,'them',date '2026-11-24','a871cbf83131e711aa946991695a0876') /* UChicago Medicine (Community Health / Urban Health Initiative) */,
  ('cd08a21f-df5b-4163-b494-56e800395304'::uuid,'them',date '2026-11-24','1fccc243ba4c1a50ee92efbc00129861') /* UChicago Office of Civic Engagement - Community Programs Accelerator */,
  ('58b3631c-5dc6-4746-87d4-9507fb60391a'::uuid,'them',date '2026-11-24','1e8de84f1ed7aff9828d044af58fbf86') /* Vocalo Radio 91.1 FM */,
  ('0fbcb5c7-3a21-4ee0-900d-01fcd1291efb'::uuid,'them',date '2026-11-24','9ec736923b4d410fcda940e81945b255') /* WVON 1690 AM */,
  ('6c3aa7b8-1ea6-4799-8a38-82ea5b65c0bb'::uuid,'them',date '2026-11-25','cf35b0f7ae468824477072591cabfb1a') /* Chicago Family Health Center - South Chicago */,
  ('75460f54-325c-4e22-8897-80160ca21842'::uuid,'them',date '2026-11-25','5649493eaaaea2213960f9739ac82626') /* Chicago Police 4th District (South Chicago) CAPS Office */,
  ('2fb595eb-8fb1-487f-a855-c063f2274273'::uuid,'them',date '2026-11-25','1ce1f126c31eec8205495c057d6e5551') /* Chicago Public Library - Avalon Branch */,
  ('7321dc4a-9fdf-48af-b723-886346059dd0'::uuid,'them',date '2026-11-25','66a50e204eb9e14cffad7aa99a5badeb') /* Chicago Public Library - Greater Grand Crossing Branch */,
  ('306834c3-f3f8-4adf-b33d-a0e8c1be21a4'::uuid,'them',date '2026-11-25','c3a654188d0005814e1dff3cc83948ea') /* Chicago Public Library - South Chicago Branch */,
  ('f8fc0371-ab3f-476a-8492-bc7dba82cab1'::uuid,'them',date '2026-11-30','10d46c11a9d364e6025f9ead238b7c63') /* Elevate Care Windsor Park */,
  ('3771b865-51c0-4042-bdda-034316d9d7e3'::uuid,'them',date '2026-11-30','246710d4f5124c1b191b8c7a8a88ac4d') /* Frankie Knuckles Foundation */,
  ('c9d3ff33-aafd-4af3-a4ff-24395fce05e1'::uuid,'them',date '2026-11-30','ff8e5d47f6c2695516ce9c15f26c7ee1') /* Friend Health - Woodlawn Health Center */,
  ('871d759f-41fb-4496-9e42-5242d8b21d14'::uuid,'them',date '2026-11-30','926542fdf737a15b5d6b43f06b4c50f1') /* Hyde Park Art Center */,
  ('e2e11546-32d6-4076-8cc4-5099b35778e6'::uuid,'them',date '2026-11-30','fa9457666a6e10114f86d254c8d86415') /* Merit School of Music - South Shore */,
  ('947993ea-bcad-40b0-a5da-ba745c243a83'::uuid,'them',date '2026-11-30','4fb46668395fdaeef2e33e498bd8979c') /* Real Men Charities */,
  ('4f7ddcab-fe2b-4dc7-a8c5-c919913e575e'::uuid,'them',date '2026-11-30','b0fee77fd6123b410fe16999431c902a') /* South Chicago Parents & Friends (SSA #5 Commercial Ave. service provider) */,
  ('74c9c881-ded9-4ba2-b433-c3d26c5ec916'::uuid,'them',date '2026-12-01','378948e73c5d2911da95ddc79b092ce6') /* Jackson Park Hospital & Medical Center */,
  ('670cf826-1b34-49ac-b1f9-a0b582debb18'::uuid,'them',date '2026-12-01','005496757cd53ce726bca86d5b99f96e') /* Joyce Foundation */,
  ('bf4f3ad5-727f-467b-8f88-de2ad65d9c4d'::uuid,'them',date '2026-12-01','6c7eec9249e8db676c21af4b3845418e') /* Shure */,
  ('ea9e500d-78af-4b8d-a763-d329452a8f7c'::uuid,'them',date '2026-12-01','0e62d4fd04ab601d462fba25c41fc985') /* South Shore Branch, Chicago Public Library */,
  ('f38327af-ab64-4227-afcf-d52a0003284a'::uuid,'them',date '2026-12-01','90aa0d81b2a924874f379041188246c5') /* South Shore Drill Team */,
  ('896f4da3-9615-4de8-a4c0-1eff97a29c41'::uuid,'them',date '2026-12-01','4876ca105fcbbc639e0ae429a6500b55') /* South Shore Hospital */,
  ('76396a8a-b13b-4ead-a1a5-536110364c6e'::uuid,'them',date '2026-12-01','229187339224ef9293ccdbb10513a926') /* Southeast Chicago Chamber of Commerce */,
  ('fd8c40bb-ae8c-47fd-b734-7cdcfc5f0ecb'::uuid,'them',date '2026-12-01','84085bed6466c4516d8581b6dda0beb0') /* We Rock! Chicago (formerly Girls Rock! Chicago) */,
  ('f792d615-d380-4226-8984-5ff37a43a599'::uuid,'them',date '2026-12-01','1c56854ddcbbe952901cc09352825a39') /* eta Creative Arts Foundation */,
  ('7b2e3d95-ae4c-4f68-9b31-6c8d2fae5025'::uuid,'them',date '2026-12-02','32391e2d71fcdd7890e8b92b2eb72b03') /* Boys & Girls Clubs of Chicago (central office) */,
  ('13beae8d-e799-4e25-8a3a-6b8c920e3856'::uuid,'them',date '2026-12-02','2f75c79b6246858839d2357e91825542') /* Boys & Girls Clubs of Chicago - LEARN South Chicago Club */,
  ('6a1f2c84-9d3b-4e57-8a20-5b7c1e9d4f24'::uuid,'them',date '2026-12-02','69449a52e95448977ac296b5615fd93c') /* Boys & Girls Clubs of Chicago: James R. Jordan Club */,
  ('79667949-af89-40e9-afaf-7cd1bc6e4152'::uuid,'them',date '2026-12-02','eb3720209363f016f6bdbae5bfc0a790') /* Chicago Youth Centers: Rebecca K. Crown Center */,
  ('d9a63e42-7fb5-4c80-a134-5ebf2a9c3d73'::uuid,'them',date '2026-12-02','9f7182c9a76b0dd4d0c193b77e8bd4af') /* City of Chicago: Stender Von Oehsen (named by Deputy Mayor Humphries) */,
  ('04e100af-72c7-43a7-9222-c7bd72a36aa7'::uuid,'them',date '2026-12-02','dcfca30142a89adf515c208dc1306bcc') /* Claretian Associates */,
  ('53a3bda4-3793-42d8-b2a9-1a16a7d69708'::uuid,'them',date '2026-12-02','614011a0c11012830fe81d2d480f44b8') /* Coco Hair Braiding */,
  ('0fa79d13-4dc5-4558-bd49-01b63c6a6c4c'::uuid,'them',date '2026-12-02','a73a578a3d7b4a9a8634a134aec515a5') /* ComEd Powering the Arts */,
  ('d4b73419-0b2f-4597-92ba-98be3016cdec'::uuid,'them',date '2026-12-02','1b0b282a7436e7cfdcd57426d2078ef5') /* Fashion Mod */,
  ('6cb8eeb2-3293-4b4a-85c6-b70ca7781eef'::uuid,'them',date '2026-12-02','751e8dc12ca0d4d1e3ff9a44ceb84df1') /* Field Foundation of Illinois (A Road Together) */,
  ('89c68a09-5b75-4060-83b7-28013459a8aa'::uuid,'them',date '2026-12-02','5c966aed726b4baaa3dd9c1cb4c9ba19') /* Full Video Production Services */,
  ('2c3d4e5f-6071-4b82-9ca3-b4d5e6f7a812'::uuid,'them',date '2026-12-02','25193f20a00e333363a7e47aa2462814') /* Giving Others Dreams */,
  ('feb24132-508d-442e-945e-c2ccff03dd06'::uuid,'them',date '2026-12-02','6398015ac5838981a6a2f5648e7212ac') /* Hanchi / Hanpin Electronics (Shenzhen) */,
  ('d9090be0-c0de-45e1-89a2-eca874fbf4ce'::uuid,'them',date '2026-12-02','893a8cafceb6693ebb6bc03926f37ca2') /* Higher Learning Day Care */,
  ('04954b9e-a196-4492-97a8-5c2c60c5ce14'::uuid,'them',date '2026-12-02','f063fd58e8dd45594f43c3cc01758d85') /* Ja' Grill Hyde Park */,
  ('5f607182-93a4-4eb5-8cd6-e7a8b9cadb45'::uuid,'them',date '2026-12-02','7759bd3193476570b467e3423060f0b3') /* John Walt Foundation */,
  ('9617989f-6db1-4a70-962b-c3d1d8ee0065'::uuid,'them',date '2026-12-02','e2c8ba61b797ccb904c6e60bdcecf486') /* Jordan's Beauty Supply & Distributor */,
  ('aebde26e-e30a-4f53-be64-e52464623a85'::uuid,'them',date '2026-12-02','3b2827f42e966c784ddea5f1050a6592') /* Kenyatta's Daycare & Learning Center */,
  ('baaca774-111c-40d5-a0cb-0af242c6018b'::uuid,'them',date '2026-12-02','b488722f6a50b363e99151f9cfb0aa28') /* LISC Chicago */,
  ('c5ea3074-9fb6-4d81-8273-401b8e6fad23'::uuid,'them',date '2026-12-02','bca9095b4970b0e1dee7ec140c7927d2') /* Lost Boyz Inc. (My CHI. My Future. Community Anchor, South Shore) */,
  ('e0b74f53-8ac6-4d91-b245-6fc03b0a4d84'::uuid,'them',date '2026-12-02','855836744ffd17791ef67acda21b719c') /* MCMF South Shore and MCMF Citywide (named by Deputy Mayor Humphries) */,
  ('ae2963a6-136c-4167-a2af-ae418c84b23e'::uuid,'them',date '2026-12-02','517813455de434bd83c43d995ae2fa0d') /* My CHI. My Future. Micro-Grants (SGA Youth & Family Services) */,
  ('17b3c2bc-3071-4d7f-bf1a-78a0b1cfb05a'::uuid,'them',date '2026-12-02','c57cf6b245f840378e86d7965bd8da67') /* NAMM Foundation - Music Program Grants */,
  ('1b2c3d4e-5f60-4a71-8b92-a3c4d5e6f701'::uuid,'them',date '2026-12-02','5f0a95eab099fe4338575ee3e4f9fe0c') /* Phalanx Family Services */,
  ('02010f0d-fa59-47a7-afe8-0bbccd1f4130'::uuid,'them',date '2026-12-02','2281763939a1f0f1ac4436c2303866b3') /* Pritzker Traubert Foundation */,
  ('b4d92f63-8ea5-4c70-b162-3f0a7d5e9c12'::uuid,'them',date '2026-12-02','1e6982c63b4b0bf91cf66a29bee11fc1') /* Project Exploration (My CHI. My Future. Community Anchor, Austin) */,
  ('df05922a-d53a-43a1-b074-ea1949c266e1'::uuid,'them',date '2026-12-02','7ea074d03e75be214b3e6075ada92008') /* Rebuild Foundation / Stony Island Arts Bank */,
  ('d6490169-57b0-48c8-a796-cc00f963507d'::uuid,'them',date '2026-12-02','3456f75074460f6c173d65a873a31c10') /* Robert R. McCormick Foundation */,
  ('f34194d7-0ce8-4a67-81e8-722eda18b9cf'::uuid,'them',date '2026-12-02','d2725fe4bdfd0c9fe592c6ee0768044e') /* Roland (Music Education) */,
  ('3d4e5f60-7182-4c93-adb4-c5e6f7a8b923'::uuid,'them',date '2026-12-02','0d82844e5fb4546e4917e153404511c7') /* Shine On Chicago */,
  ('a3c81e52-7d94-4b6f-a051-2e9f6c4d8b01'::uuid,'them',date '2026-12-02','380dd5494b96fa27070a39227568416a') /* The Original Rainbow Cone (The Buona Companies) */,
  ('e70c5296-b1d8-4fa3-a495-623da08c1f45'::uuid,'them',date '2026-12-02','843f1c3fb03c51f7d9d7d48043e58bae') /* Urban Male Network (claimed 2025 Safe Spaces partner, South Shore) */,
  ('358a7095-4056-4000-a2dc-2aaee2ad494f'::uuid,'them',date '2026-12-03','25e60be34b6e85039ca5979889d9d0a3') /* Archer Daniels Midland */,
  ('bba8e27b-5e1e-45e2-8957-8c284736ec01'::uuid,'them',date '2026-12-03','0e370f50f9d4468f474042ad91231828') /* Little Folks Daycare */,
  ('c361bbc6-ab03-4452-a6af-9f6896422b9c'::uuid,'them',date '2026-12-03','5c195c4abb4e610379612dfbab753097') /* St. Philip Neri Catholic School */,
  ('49fd66e9-ed65-4d79-921f-a8ef408c6c39'::uuid,'them',date '2026-12-03','7182983ba012eacb431b4e4395b3587e') /* Studio 2226 */,
  ('48fd25a1-350b-4dab-a6e3-8011a7edc257'::uuid,'them',date '2026-12-03','62e004a0d70e8c31098d08c2b2e76852') /* Tabor Christian Church */,
  ('41780465-a038-4c6c-9897-c91df7f5877c'::uuid,'them',date '2026-12-03','411f3d21fc0f371a2c505e1c43c1be42') /* The Slab Bar-B-Que */,
  ('328cc4c2-7489-4c13-80ed-4c4c68e0a411'::uuid,'them',date '2026-12-03','f1748a72a3beeb19901ea99b0b4b347e') /* Ultimate Furniture & Mattress */,
  ('d7ed3e46-833b-4da5-8243-ff6bb0ee3462'::uuid,'them',date '2026-12-03','ee8b5a8afa3afd27e4d2d8091d55e889') /* expeRHEEnce, a Candle Bar */,
  ('57ab2744-9456-48c4-9840-f1d5d899cc41'::uuid,'us',date '2026-11-20','eaf8b40ca5168ecd6addf46d9da163d8') /* Chicago Public Library YOUmedia (Teen Services) */,
  ('f597eb91-aa41-4611-8445-ffbc6eff0559'::uuid,'us',date '2026-11-20','6300d87e40737f41fa1d7c995609ae2d') /* Garden of the Phoenix Foundation */,
  ('92614ae5-7364-4d7e-9b72-f9db970372e3'::uuid,'us',date '2026-11-20','e72f440c205e7e716e7570d18f06d2ca') /* Haven of Rest Missionary Baptist Church */,
  ('526975cb-add3-42db-83de-d8ba7793ab6c'::uuid,'us',date '2026-11-20','7bd226340f1ed579b8591345ba07dfdf') /* Little Black Pearl Art & Design Center */,
  ('2d85fa77-cd49-4d32-bc0c-29935372417f'::uuid,'us',date '2026-11-20','c458a610910aab245ade5bf4ddf2aa31') /* Logan Center for the Arts (University of Chicago) */,
  ('df7073c2-e054-4ec6-a055-afc75540a709'::uuid,'us',date '2026-11-20','382c10cd5ed3ea0af3b335b03f5f7449') /* New Life Covenant Church Southeast */,
  ('a4ab6034-15fc-4979-aed8-66af31b708c0'::uuid,'us',date '2026-11-20','9a97e2b39d4050ef4fdf028807be2af0') /* Sennheiser */,
  ('740ad15b-0edf-4473-bdf8-df8ca0144429'::uuid,'us',date '2026-11-20','3ec264af0d00918c353df4188e22caa6') /* Studio Yogi */,
  ('c86c7a57-0f65-4fc8-b242-49802d0503df'::uuid,'us',date '2026-11-23','d42511c4319270ce0b610e00c7adb6a2') /* Hyde Park Herald */,
  ('75c69cd2-d720-4f31-94b2-941ccf82e100'::uuid,'us',date '2026-11-23','57a5e08c947052c3bb0f9a23b098f5bc') /* Lior's Cafe */,
  ('fa646fd1-0c23-4576-8255-811520f69bb3'::uuid,'us',date '2026-11-23','3851a944777ad0023bccb4b252cc859f') /* Muntu Dance Theatre of Chicago */,
  ('9979480f-1f89-4379-9405-a94f56f95bef'::uuid,'us',date '2026-11-23','470ae7ba55aafa4bdf62178e9e20c062') /* P33 */,
  ('10a3ab80-05e7-43b8-8b5c-a4dbd9153c7d'::uuid,'us',date '2026-11-23','686bfe9a2f48dafe013480e430e5e7b8') /* Shrine of Christ the King */,
  ('2c9e2b66-a9e2-42a0-89ea-593629da546f'::uuid,'us',date '2026-11-23','dc6727ba78fb6d9f22d94e47ef5d7e45') /* Sneakers to Scrubs */,
  ('ae11b3b1-ddf9-44e7-a671-7b32b2b10373'::uuid,'us',date '2026-11-23','2afc3345feffba5d4bb7d954b1fe1b4a') /* Xchange Chicago */,
  ('1180ac9f-2880-463c-a679-903417344bd2'::uuid,'us',date '2026-11-24','5ec854c557aa3287c72a3e97750d7a63') /* Chicago Youth Works (City of Chicago / DFSS) */,
  ('71060dd9-94e5-4ffe-ac43-32604c34a3ce'::uuid,'us',date '2026-11-24','8f60628425adec5d1d1e10d3953a2e45') /* STEAM & Dream Liberation Labs */,
  ('8241b50b-7837-458b-bd3b-897ec47e3365'::uuid,'us',date '2026-11-24','016e02693b251f2cc36131756b5a86b0') /* Woodlawn Restorative Justice Hub */,
  ('b0678615-8298-438c-9cbd-8cdf20c73110'::uuid,'us',date '2026-12-02','dcba57e6a5fbf93c3a36ca22163bf4bb') /* Office of Mayor Brandon Johnson */;

do $$
declare bad text;
begin
  select string_agg(v.id::text, ', ') into bad
  from _nudge v left join fs_partners p on p.id=v.id
  where p.id is null or (position('[src:nudges-to-dec04]' in coalesce(p.notes,''))=0
    and (p.ball_with is distinct from v.ball or p.next_step_due is distinct from v.due or md5(p.next_step) is distinct from v.step_md5));
  if bad is not null then raise exception 'Partner rows changed since review; stop: %', bad; end if;
end $$;

update fs_partners p set
  notes = coalesce(p.notes,'') || E'
[src:nudges-to-dec04] Nov 30, 2026: Stephen moved nudges to Fri Dec 4. Previous next_step_due ' || p.next_step_due::text || '. Previous next_step: ' || p.next_step,
  next_step = 'NO NUDGE BEFORE Fri Dec 4, 2026 (Stephen, Nov 30). CPD-hold rules still apply on that day; draft only, send only after Stephen says send. A reply that arrives sooner is handled the same day. Earlier step (its nudge dates are replaced by Dec 4): ' || p.next_step,
  next_step_due = case when p.id='edb0017c-93ea-43bc-943d-55189bd8ac73' then date '2026-12-08' else date '2026-12-04' end, -- Audio-Technica matches grant 6703e13b
  updated_at = now()
from _nudge v
where p.id=v.id and position('[src:nudges-to-dec04]' in coalesce(p.notes,''))=0;

update rti_calendar_events set notes = concat(notes, ' [nudges-to-dec04: Stephen, Nov 30: send NO nudge before Fri Dec 4. Replies owed, thank-yous, RSVPs, filings, deadlines and FOIA in this alert still apply.]')
where key in ('shure-followup-2026-12-01','joyce-followup-2026-12-01','triage-followups-2026-12-01','triage-followups-2026-12-02','triage-followups-2026-12-03','triage-correction-2026-12-02','dec01-tasks-2026-12-01','dec02-followups-2026-12-02','dec03-followups-2026-12-03','humphries-referrals-followup-2026-12-02','blitz-followups-2026-12-02','catchup-2026-12-01')
  and strpos(coalesce(notes,''), '[nudges-to-dec04:') = 0;

commit;

select count(*) as rows_expect_103,
  count(*) filter (where p.next_step_due=date '2026-12-04') as due_dec04_on_first_run_expect_102,
  count(*) filter (where position('[src:nudges-to-dec04]' in p.notes)>0) as tagged_expect_103
from _nudge v join fs_partners p on p.id=v.id;
