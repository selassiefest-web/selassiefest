-- Dec 10, 2026: stop the public (and any self-signed-up user) from adding, changing or deleting rows
-- in tables that had "public full access". Reading is unchanged. Safe to re-run.
-- To reopen one table: grant insert, update, delete on public.<table> to anon, authenticated;
begin;

revoke insert, update, delete, truncate on
  public.deadlines,
  public.grants_answers,
  public.grants_org_profile,
  public.grants_programs,
  public.grants_questions,
  public.proposal_2027_cost_rows,
  public.proposal_2027_sections,
  public.proposal_2027_team_contacts,
  public.run_of_show_chapter_djs,
  public.run_of_show_chapters,
  public.ticket_event_drafts,
  public.ticket_event_ticket_types,
  public.war_room_action_items,
  public.war_room_contacts,
  public.war_room_opportunities
from anon, authenticated;

commit;

select c.relname,
       bool_or(has_table_privilege(r.role, c.oid, 'insert') or has_table_privilege(r.role, c.oid, 'update')
               or has_table_privilege(r.role, c.oid, 'delete') or has_table_privilege(r.role, c.oid, 'truncate')) as can_still_write,
       bool_and(has_table_privilege(r.role, c.oid, 'select')) as can_read
from pg_class c
join pg_namespace n on n.oid = c.relnamespace and n.nspname = 'public'
cross join (values ('anon'), ('authenticated')) as r(role)
where c.relname in ('deadlines','grants_answers','grants_org_profile','grants_programs','grants_questions',
  'proposal_2027_cost_rows','proposal_2027_sections','proposal_2027_team_contacts','run_of_show_chapter_djs',
  'run_of_show_chapters','ticket_event_drafts','ticket_event_ticket_types','war_room_action_items',
  'war_room_contacts','war_room_opportunities')
group by c.relname order by 1;
