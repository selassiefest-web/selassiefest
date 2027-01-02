/* Big Idea, Think Like a Scientist and the Biology Map: one entry per lab week.
   IDEA: say = the idea; steps = put in order (correct order as written); why = explain from memory; use = [new situation, answer].
   LINKS: [week a, week b, how they belong together]. */
window.IDEA = Object.assign(window.IDEA || {}, {
 1: { say: 'Names and groups follow shared ancestry. Tap the taxa from most inclusive to least inclusive.', steps: ['Class', 'Domain', 'Family', 'Genus', 'Kingdom', 'Order', 'Phylum', 'Species'], stepsKey: '~81c6c0cfed', why: ['Why are homologous structures useful for classifying organisms?', '~d9d1e920a3~16'], use: ['Cyanobacteria used to be called blue-green algae. Why are they classified as bacteria and not as algae?', '~ec9c98fe21~18'] }
});
/* The class videos and readings, week by week. They stay with their owners: never copies. [address, name]
   No video is only watched: every video here must be a video quiz, never a plain link (Stephen, Dec 31, 2026). */
window.VIDEOS = Object.assign(window.VIDEOS || {}, {
 1: [['/BIOS102/video-quiz.html?w=1&v=methodeasy', 'Video quiz: Scientific method made easy (9 min)'], ['/BIOS102/video-quiz.html?w=1&v=methodsteps', 'Video quiz: Scientific method steps (4 min)'], ['/BIOS102/course-info.html', 'Lab safety and course guide'], ['https://www.sciencebuddies.org/blog/a-strong-hypothesis', 'Writing a strong hypothesis (reading)'], ['https://www.khanacademy.org/science/high-school-biology/hs-biology-foundations/hs-biology-and-the-scientific-method/a/the-science-of-biology', 'The scientific method (reading)']]
});
/* Worksheets the manual hands out: a place to plan and record. The graded copy is still handed in as the course says.
   part = [heading, note, [writing lines], table: [column names, row names] or nothing] */
window.SHEETS = Object.assign(window.SHEETS || {}, {
 1: [
  ['Pilobolus hypothesis (manual p. 38)', 'Extra credit, up to 2 points. Due by the beginning of your lab period next week. Before you write, recall: the sporangium (capsule with spores) is discharged as a unit when moisture and light conditions are appropriate. Write your answers here. Be ready to talk about it in lab.', ['My hypothesis', 'My prediction: constant light (control)', 'My prediction: no light (foil)']]
 ]
});

/* Teach me something: ideas a student can choose to explain, each with where to check it. Course materials only. */
window.TEACH = Object.assign(window.TEACH || {}, {
 1: [
  { t: 'Independent and dependent variables in the Pilobolus experiment', href: '/BIOS102/lab.html?w=1&s=pre&at=method' },
  { t: 'The chain of cells and the heterocyst in Anabaena', href: '/BIOS102/lab.html?w=1&s=in&at=II%20B' },
  { t: 'Prokaryote versus eukaryote', href: '/BIOS102/lab.html?w=1&s=pre&at=lesson' },
  { t: 'How cyanobacteria make oxygen without chloroplasts', href: '/BIOS102/lab.html?w=1&s=pre&at=lesson' },
  { t: 'My own mnemonic for phylogeny', ask: 'Make up your own mnemonic for the order of the taxa, from most inclusive to least inclusive. Then teach it to me.', href: '/BIOS102/lab.html?w=1&s=post&at=idea' }
 ]
});
