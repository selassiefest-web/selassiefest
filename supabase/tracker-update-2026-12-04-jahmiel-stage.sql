begin;
update fs_partners set stage='reached_out'
 where id='28a4c361-26ac-44fb-b221-132e6c0448e7' and stage='not_contacted';
commit;
select id, stage, ball_with, next_step_due from fs_partners where id='28a4c361-26ac-44fb-b221-132e6c0448e7';
