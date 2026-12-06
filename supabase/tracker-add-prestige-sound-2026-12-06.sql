-- Stephen, Dec 6, 2026: Prestige Sound International is owned by Stephen Henry (RTI president). RELATED PARTY: tracked, not pitched. Safe to re-run.
begin;
insert into fs_partners (name, category, partner_types, program_parts, stage, ball_with, ask, notes, source, website, next_step, next_step_due)
select 'Prestige Sound International (owned by Stephen Henry: RELATED PARTY)', 'Small business', array['in_kind']::text[], array['classes']::text[], 'in_conversation', 'parked',
 'None. Not a funder or a pitch. Candidate outside next step for Rainbow DJ Lab graduates (free Prestige DJ Academy, gigs and clashes, sound rentals, DJ for hire).',
 'Stephen Henry owns Prestige Sound International (Chicago, Jamaica, Florida, New York; says est. 1994; free DJ Academy, gigs and clashes, sound rentals, DJ for hire, dubplates). Stephen is RTI president, so this is a related-party conflict under the Lab conflict of interest policy (sections 4, 8 and 12: business ownership, performance/booking and talent pipeline, and an officer''s private business is not marketed to Lab families). Do NOT list Prestige on the Strengths Map, a Lab page or any family material until the board (directors with no stake, Stephen recused) approves in minutes and the disclosure is on the COI page and register. Draft wording: Claude outputs\prestige-sound\prestige-sound-conflict-draft.md. [src:prestige-related-party-2026-12-06]',
 'Stephen, Dec 6, 2026', 'https://sites.google.com/view/prestigesoundintl/index',
 'Board review: disinterested directors approve disclosure and the Strengths Map wording; Stephen recuses; record in minutes and the COI register. Until then nothing public.', date '2026-12-20'
where not exists (select 1 from fs_partners where name like 'Prestige Sound International%');
select id, name, stage, ball_with, next_step_due from fs_partners where name like 'Prestige Sound International%';
commit;
