/* Big Idea, Think Like a Scientist and the Biology Map: one entry per lab week.
   IDEA: say = the idea; steps = put in order (correct order as written); why = explain from memory; use = [new situation, answer].
   LINKS: [week a, week b, how they belong together]. */
window.IDEA = Object.assign(window.IDEA || {}, {
 4: { say: 'Plants alternate between a haploid gametophyte and a diploid sporophyte.', steps: ['A gametophyte grows', 'A spore germinates', 'Gametes form by mitosis', 'Meiosis makes spores', 'Sperm swims to the egg', 'The zygote grows into a sporophyte'], stepsKey: '~ec60fea9d0', why: ['Why are mosses small?', '~ff029ac14d~43', 'Why are mosses found only in moist habitats?', '~197e2e2748~43'], use: ['You see a Marchantia plant with umbrella-shaped heads. Is it a male or a female plant?', '~8c8d840b47~45', 'Which reproductive organs are on the umbrella-shaped heads of a Marchantia plant?', '~7cdf23879e~45'] }
});
/* The class videos and readings, week by week. They stay with their owners: never copies. [address, name]
   No video is only watched: every video here must be a video quiz, never a plain link (Stephen, Dec 31, 2026). */
window.VIDEOS = Object.assign(window.VIDEOS || {}, {
 4: [['/BIOS102/video-quiz.html?w=4&v=altgen', 'Video quiz: Alternation of generations (10 min)'], ['/BIOS102/video-quiz.html?w=4&v=bryo', 'Video quiz: Nonvascular plants (3 min)']]
});

/* Teach me something: ideas a student can choose to explain, each with where to check it. Course materials only. */
window.TEACH = Object.assign(window.TEACH || {}, {
 4: [
  { t: 'Why bryophytes stay small', href: '/BIOS102/lab.html?w=4&s=pre&at=lesson' },
  { t: 'Gametophyte versus sporophyte', href: '/BIOS102/lab.html?w=4&s=pre&at=lesson' },
  { t: 'How Marchantia reproduces with and without sex', href: '/BIOS102/lab.html?w=4&s=pre&at=lesson' },
  { t: 'From a moss spore to a new sporophyte', href: '/BIOS102/lab.html?w=4&s=pre&at=lesson' },
  { t: 'My own mnemonic for alternation of generations', ask: 'Make up your own mnemonic for the order of alternation of generations, starting with a spore. Then teach it to me.', href: '/BIOS102/lab.html?w=4&s=pre&at=lesson' }
 ]
});
