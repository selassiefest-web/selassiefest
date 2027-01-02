/* Big Idea, Think Like a Scientist and the Biology Map: one entry per lab week.
   IDEA: say = the idea; steps = put in order (correct order as written); why = explain from memory; use = [new situation, answer].
   LINKS: [week a, week b, how they belong together]. */
window.IDEA = Object.assign(window.IDEA || {}, {
 10: { say: 'A jointed exoskeleton suits many ways of life, and behavior can be tested.', steps: ['Calculate chi-square', 'Compare with the table value', 'Count the isopods', 'Set up the choices', 'State the null hypothesis', 'Work out the expected numbers'], stepsKey: '~2a24003ca1', why: ['How do you decide whether to reject the null hypothesis?', '~149a49b519~130'], use: ['In the habitat test, your class calculates a chi-square of 2.1 with 3 degrees of freedom. The table value is 7.82. What do you conclude?', '~5a149a1f05~130'] }
});
/* The class videos and readings, week by week. They stay with their owners: never copies. [address, name]
   No video is only watched: every video here must be a video quiz, never a plain link (Stephen, Dec 31, 2026). */
window.VIDEOS = Object.assign(window.VIDEOS || {}, {
 10: [['/BIOS102/video-quiz.html?w=10&v=arthropods', 'Video quiz: Terrestrial arthropods (14 min)'], ['/BIOS102/video-quiz.html?w=10&v=chisq', 'Video quiz: One-variable chi-square (11 min)']]
});
/* Worksheets the manual hands out: a place to plan and record. The graded copy is still handed in as the course says.
   part = [heading, note, [writing lines], table: [column names, row names] or nothing] */
window.SHEETS = Object.assign(window.SHEETS || {}, {
 10: [
  ['Animal behavior write-up notes (p. 131)', '20 points. Due by the beginning of your lab period next week. Write it here, then be ready to talk about it in lab. Your data are in My Sheet. Late submissions will be deducted two points/24 hours after the due date for up to 48 hours (max -4 pts). Late submissions will not be accepted after the 48 hours unless under extenuating circumstances with documentation provided to instructor.', ['Introduction', 'Methods', 'Results', 'Discussion', 'Chi-square for habitat, pH and light: calculated value, table value, degrees of freedom, p, null hypothesis rejected or not', 'Biological reasons for each result, with a source', 'My own test: what happened, and what I would do differently', 'Reference']]
 ]
});

/* Teach me something: ideas a student can choose to explain, each with where to check it. Course materials only. */
window.TEACH = Object.assign(window.TEACH || {}, {
 10: [
  { t: 'Centipede versus millipede legs', href: '/BIOS102/lab.html?w=10&s=pre&at=lesson' },
  { t: 'How isopods manage to live on land', href: '/BIOS102/lab.html?w=10&s=pre&at=lesson' },
  { t: 'What a null hypothesis says about isopod preference', href: '/BIOS102/lab.html?w=10&s=pre&at=lesson' },
  { t: 'When a chi-square result rejects the null hypothesis', href: '/BIOS102/lab.html?w=10&s=pre&at=lesson' },
  { t: 'What makes an arthropod an arthropod', href: '/BIOS102/lab.html?w=10&s=pre&at=lesson' }
 ]
});
