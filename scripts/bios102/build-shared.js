// Builds BIOS102/student|instructor|account|docs/index.html (101Labs folder names), same page style as build-weeks.js.
// The pages only list links to existing addresses. Run: node "C:\Users\mkepr\Documents\GitHub\selassiefest\scripts\bios102\build-shared.js"
'use strict';
const fs = require('fs'), path = require('path');
const BIOS = path.resolve(__dirname, '../../BIOS102');
const week = fs.readFileSync(path.join(BIOS, '01_Classification_Cyanobacteria/index.html'), 'utf8');
const head = week.slice(week.indexOf('<link rel="stylesheet"'), week.indexOf('<style>'));
const from = week.indexOf('<script src="/BIOS102/course/weeks-base');
if (from < 0) throw new Error('the week 1 page no longer loads course/weeks-base.js');
const scripts = week.slice(from, week.indexOf('<script>drawNav'));
const deck = fs.readFileSync(path.join(BIOS, 'lab.html'), 'utf8').match(/<script src="\/BIOS102\/course\/deck\.js[^"]*"><\/script>/)[0];
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

const PAGES = {
  student: ['Student pages', 'Your own pages for the course.', [
    ['My course', [['Review', 'review.html'], ['Study for exams', 'exams.html'], ['My grades', 'my-grades.html'], ['Live slides', 'live.html'], ['Search', 'search.html']]],
    ['My study things', [['My Study Plan', 'plan.html'], ['My Biology Map', 'map.html'], ['My Slides', 'slides.html'], ['Take It With Me', 'keep.html']]],
    ['My Path', [['My Path', '/neotuni/path.html'], ['My 4-year schedule', 'courses.html'], ['My week, honestly', 'week.html'], ['One step today', 'help.html'], ['My progress', 'summary.html'], ['My tools', 'tools.html']]]
  ]],
  instructor: ['Instructor pages', 'For course instructors. These pages check your account on the server: a student account cannot read the class records or make changes.', [
    ['Class and grades', [['Class list', 'grades.html#manage'], ['Insights', 'grades.html#insights'], ['Students', 'grades.html#people'], ['Gradebook', 'grades.html#book'], ['Enter scores', 'grades.html#enter'], ['Final lab scores', 'grades.html#final'], ['Video quiz results', 'grades.html#quiz']]],
    ['Open access', [['Class codes', 'class-code.html'], ['Check receipts', 'receipt-check.html']]],
    ['In lab', [['Coach queue', 'coach.html'], ['Write-ups', 'writeups.html'], ['Live slides', 'live.html']]],
    ['Exam 1', [['Mock exam and who can take it', 'mock-exam.html'], ['Study sessions', 'study-guide.html']]]
  ]],
  account: ['My account', 'If you signed in, Log out is in the bar at the top, or in the ☰ menu on a phone. On a shared computer, the ☰ menu also has Clear my work from this device.', [
    ['Sign-in and records', [['My grades', 'my-grades.html'], ['Sign in again', 'signin.html?again=1']]]
  ]],
  docs: ['Course documents', 'Guides to read or print.', [
    ['Course guides', [['Lab safety and course guide', 'course-info.html'], ['Pronunciation guide', 'pronounce.html']]],
    ['Exam study', [['Exam 1 study guide', 'study-guide.html'], ['Exam 3 study guide', 'exam-3-study-guide.html'], ['Lab Exam 2 practice (PDF)', 'files/BIOS102_Mock_Lab_Exam_2_Practice.pdf']]]
  ]]
};

for (const [dir, [title, blurb, cards]] of Object.entries(PAGES)) {
  const body = cards.map(([h, links]) => '<section class="sc" data-atom><h2>' + esc(h) + '</h2><ol>\n' +
    links.map(([label, href], k) => {
      const url = href.startsWith('/') ? href : '/BIOS102/' + href; // a leading / means outside BIOS102
      if (!fs.existsSync(path.join(BIOS, '..', url.split(/[?#]/)[0]))) throw new Error('missing ' + href);
      return '<li><a href="' + esc(url) + '"><span>' + (k + 1) + '</span><i>' + esc(label) + '</i></a></li>';
    }).join('\n') + '\n</ol></section>').join('\n');
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"><script src="/BIOS102/gate.js"></script>
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#1b4d3e">
<title>${esc(title)} | BIOS102</title>
${head}<style>.w101 .top .pages{flex:1 1 100%;margin:0}.w101 .sc ol{columns:220px;column-gap:24px}.w101 .sc li{break-inside:avoid;border-top:0;border-bottom:1px solid #e3d9c8}.w101 .stages .sc::before{content:none}</style>
</head>
<body class="course">
<!-- Made by scripts/bios102/build-shared.js. Change the list there and run it again; do not edit this page by hand. -->
<nav class="nav" aria-label="Course weeks"></nav>
<main><div class="w101">
<div class="top"><h1>${esc(title)}</h1><p class="pages">${esc(blurb)}</p></div>
<div class="stages">
${body}
</div>
</div></main>
${scripts}<script>drawNav(0, 'tool');</script>
${deck}
</body>
</html>
`;
  fs.writeFileSync(path.join(BIOS, dir, 'index.html'), html);
  console.log('wrote', dir + '/index.html');
}
