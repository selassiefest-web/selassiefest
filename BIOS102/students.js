/* Five invented students, each starting with no college credits, for the 4-year schedule and My Path.
   Same finish for all: the Biological Sciences degree (Pre-Health Professions), the MCAT and the first year of medical school.
   terms: fall 2027 (F2027) to spring 2031 (S2031); M is summer. courses.js checks every plan against the same rules. */
(function (r) {
  'use strict';
  var S = [
    { id: 'avery', name: 'Avery', line: 'First in my family at college. I love people and their stories.',
      back: 'Nobody at home has done this before, so I do not know the words or the rules yet.', good: 'Showing up, asking questions, listening', hard: 'Studying alone; knowing what is expected', like: 'People, community, talking things through', not: 'Big rooms where nobody knows my name',
      lang: 'no', mcat: 'Spring or early summer 2030', apply: 'Early summer 2030', med: 'Fall 2031', route: 'Straight from college',
      study: 'Avery studies with other people: a group after chemistry, and office hours every week.',
      terms: {
        F2027: ['MATH 111,CHEM 101,ENGL 101', 'Math, chemistry and writing first: everything later stands on them.'],
        S2028: ['CHEM 102,CHEM 104,BIOS 101,PSYC 101,SPAN 103', 'Psychology because people are the point. Spanish to talk with more patients.'],
        F2028: ['MATH 114,BIOS 102,CHEM 321,SPAN 104', 'Organic chemistry starts now, so the MCAT courses finish in year three.'],
        S2029: ['CHEM 322,BIOS 210,BIOS 260,SOCA 101', 'Heavy in science. Sociology gives a change of pace.'],
        M2029: ['CHEM 323', 'Organic lab alone, with room to work and volunteer.'],
        F2029: ['BIOS 307,PHYS 105,BIOS 300,NURS 101', 'Biochemistry and anatomy. Cultural Diversity in Health Care fits why I am here.'],
        S2030: ['PHYS 106,BIOS 303,CBL 101', 'Only 12 credits, to leave room for the MCAT.'],
        F2030: ['BIOS 341,BIOS 355,PHIL 101,PSYC 210,COMM 107', 'Interviews happen around these classes.'],
        S2031: ['BIOS 317,BIOS 435,BIOS 314,ENGL 167,SOCA 207,PSYC 360', 'Finish the degree. Stories, families and minds round it out.'] },
      beyond: ['Join one club. Volunteer two hours a week in one place and stay there.', 'Keep that place. Shadow a doctor. Let two professors get to know me.', 'Lead something small. Ask for letters. Study for the MCAT.', 'Interview. Keep volunteering. Rest before medical school.'] },
    { id: 'jordan', name: 'Jordan', line: 'I draw everything. Math scares me.',
      back: 'I have not felt good at math since middle school, so I begin with the course before college algebra.', good: 'Drawing, noticing detail, working with my hands', hard: 'Equations; tests against the clock', like: 'Art, anatomy, seeing how things fit', not: 'Pages of numbers with no picture',
      lang: 'done', mcat: 'Spring 2031', apply: 'Early summer 2031', med: 'Fall 2032', route: 'One working year between',
      study: 'Jordan turns notes into pictures, and does a little math every single day.',
      terms: {
        F2027: ['MATH 100,ENGL 101,ART 122,PSYC 101,HLTH 270', 'Math at the right level, with drawing beside it. A strong start matters more than a fast one.'],
        S2028: ['MATH 111,CHEM 101,BIOS 101', 'College algebra goes with the first chemistry and biology.'],
        F2028: ['MATH 114,CHEM 102,CHEM 104,BIOS 102', 'The last math course. After this it is science that uses it.'],
        S2029: ['CHEM 321,BIOS 210,BIOS 260,COMM 105', 'Organic chemistry is shapes in space: drawing helps.'],
        M2029: ['SOCA 101', 'One summer course keeps the year lighter.'],
        F2029: ['CHEM 322,CHEM 323,PHYS 105,BIOS 300', 'Anatomy: the course I have waited for.'],
        S2030: ['PHYS 106,BIOS 303,BIOS 317,EDU 101', 'Developmental biology is a body drawing itself.'],
        M2030: ['ENGL 167', 'Reading for pleasure that also counts.'],
        F2030: ['BIOS 307,BIOS 341,BIOS 355,ART 125,PSYC 205', 'Biochemistry was the last MCAT course. Now I can plan the test.'],
        S2031: ['BIOS 309,BIOS 435,NURS 101,PSYC 220,ART 103', 'A calmer spring, so the MCAT gets real time.'] },
      beyond: ['Use the tutoring center from week one. Sketch every lab.', 'Shadow in two kinds of clinic. Volunteer where hands are useful.', 'Keep one clinical place going. Help another student with drawing or anatomy.', 'Take the MCAT in spring, apply in summer, then work with patients for a year.'] },
    { id: 'casey', name: 'Casey', line: 'I work 20 hours a week and help raise my brother.',
      back: 'I pay my own way, so my plan has to fit around shifts and school pick-up.', good: 'Working hard, staying calm, caring for people', hard: 'Time and tiredness', like: 'Patients, useful work, clear steps', not: 'Busywork',
      lang: 'no', mcat: 'Spring 2031', apply: 'Early summer 2031', med: 'Fall 2032', route: 'One working year between',
      study: 'Casey studies in short blocks between classes, and keeps evenings after work for sleep.',
      busy: [[2, 1020, 1260], [4, 1020, 1260], [6, 480, 960], [0, 1020, 1260]],
      terms: {
        F2027: ['MATH 111,BIOS 101,ENGL 101', '12 credits: full time, and still able to work.'],
        S2028: ['CHEM 101,BIOS 102,SPAN 103', 'Chemistry once algebra is behind me.'],
        M2028: ['CHEM 102,CHEM 104,ETHN 101', 'A summer of chemistry keeps the chain moving.'],
        F2028: ['MATH 114,CHEM 321,PSYC 101', 'Psychology can be the lighter one this term.'],
        S2029: ['CHEM 322,CHEM 323,BIOS 210,SPAN 104', 'Organic chemistry finished in year two.'],
        M2029: ['SOCA 101,PHIL 101', 'Two courses without labs, around extra shifts.'],
        F2029: ['BIOS 260,PHYS 105,BIOS 307', 'Three hard ones and nothing else.'],
        S2030: ['PHYS 106,BIOS 303,NURS 101', 'Microbiology is about what I see at work.'],
        M2030: ['BIOS 494,ENGL 167', 'An internship for credit, if the department approves it.'],
        F2030: ['BIOS 341,BIOS 300,BIOS 355,PSYC 220', 'Physiology and anatomy together: each explains the other.'],
        S2031: ['BIOS 317,BIOS 309,BIOS 435,PSYC 210,HLTH 280', 'The last term, with the MCAT in it.'] },
      beyond: ['Train as a nursing assistant, so work is also clinical experience.', 'Write down hours every week. Ask one doctor at work about their day.', 'Care for my brother counts too: write about it honestly. Shadow in summer.', 'Take the MCAT, apply, and work full time with patients for a year.'] },
    { id: 'riley', name: 'Riley', line: 'I like puzzles and labs. I would rather not talk.',
      back: 'I was the quiet one who stayed late in the science room.', good: 'Patience, patterns, finishing things', hard: 'Speaking up; writing about myself', like: 'Experiments, data, questions with no answer yet', not: 'Group projects and small talk',
      lang: 'done', mcat: 'Early spring 2030', apply: 'Early summer 2030', med: 'Fall 2031', route: 'Straight from college',
      study: 'Riley works alone and early, then explains one idea out loud each day, on purpose.',
      terms: {
        F2027: ['MATH 111,CHEM 101,ENGL 101,PSYC 101', 'Sixteen credits, because this is the part I enjoy.'],
        S2028: ['MATH 114,CHEM 102,CHEM 104,BIOS 101', 'Trigonometry now, so physics can start next fall.'],
        F2028: ['PHYS 105,CHEM 321,BIOS 102,BIOS 207', 'Research Process in Biology: learn how a study is built.'],
        S2029: ['PHYS 106,CHEM 322,BIOS 210,SOCA 101', 'Statistics makes me useful in a lab.'],
        F2029: ['BIOS 307,BIOS 260,CHEM 323,BIOS 300,SOCA 213', 'The last MCAT course is done by December.'],
        S2030: ['BIOS 303,BIOS 309,COMM 105,PHIL 206', 'MCAT this spring. Public speaking on purpose: patients need me to talk.'],
        M2030: ['BIOS 499', 'My own project with a professor, if approved.'],
        F2030: ['BIOS 341,BIOS 355,PSYC 200,MUSI 106', 'Physiology and the brain, with jazz to breathe.'],
        S2031: ['BIOS 317,BIOS 435,BIOS 301,ENGL 202,NURS 101', 'Cells, and learning to write science clearly.'] },
      beyond: ['Read what professors study. Ask one to let me watch.', 'Join a lab. Volunteer with patients weekly, even though it is hard for me.', 'Apply for summer research. Present once. Ask for letters.', 'Practice interviews out loud. Finish the project.'] },
    { id: 'morgan', name: 'Morgan', line: 'I have ADHD. I need to move, and I love music.',
      back: 'I do well when things are short, active and clear, and badly when they are vague.', good: 'Energy, making people laugh, thinking on my feet', hard: 'Long reading; getting started; sitting still', like: 'Music, movement, hands-on labs', not: 'Far-off deadlines with no steps',
      lang: 'no', mcat: 'Early summer 2030', apply: 'Summer 2030', med: 'Fall 2031', route: 'Straight from college',
      study: 'Morgan never studies longer than one block at a time, walks in every break, and sets a start time, not only a due date.', move: 1,
      terms: {
        F2027: ['MATH 111,CHEM 101,HLTH 270', 'Three courses, not four. Wellness helps me build a routine.'],
        S2028: ['BIOS 101,CHEM 102,CHEM 104,ENGL 101', 'Writing gets its own space once I know how college works.'],
        M2028: ['SPAN 103,ETHN 101', 'Summer courses keep fall and spring lighter.'],
        F2028: ['MATH 114,BIOS 102,CHEM 321', 'Three courses again. It works.'],
        S2029: ['CHEM 322,BIOS 210,PSYC 101,MUSI 106', 'One course that is pure joy.'],
        M2029: ['CHEM 323,SPAN 104', 'Organic lab in summer: hands busy, mind on one thing.'],
        F2029: ['BIOS 307,PHYS 105,BIOS 260,SOCA 101', 'Two labs at most in any fall or spring of the first three years.'],
        S2030: ['PHYS 106,BIOS 303,MUSI 100', '12 credits, because the MCAT is the fourth course.'],
        M2030: ['BIOS 494', 'An internship on my feet, if approved.'],
        F2030: ['BIOS 341,BIOS 300,BIOS 355,THEA 125', 'Acting class: good for interviews, and it moves.'],
        S2031: ['BIOS 317,BIOS 435,BIOS 314,NURS 101,PSYC 220', 'Finish with people and evolution.'] },
      beyond: ['Ask about disability services and test accommodations in week one.', 'Volunteer somewhere busy, such as an emergency department. Shadow twice.', 'Ask the AAMC about MCAT accommodations early. Ask for letters.', 'Interview. Keep the routine that got me here.'] }
  ];
  S.forEach(function (s) {
    s.at = {};
    Object.keys(s.terms).forEach(function (k) { s.terms[k][0].split(',').forEach(function (c) { s.at[c] = k; }); });
  });
  if (typeof module !== 'undefined' && module.exports) module.exports = S; else r.Students = S;
})(typeof window !== 'undefined' ? window : this);
