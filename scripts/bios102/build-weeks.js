// Builds a BIOS102 week folder (101Labs pattern) from BIOS102/shared/labs.json:
//   <folder>/index.html, prelab/prelab.html, during_lab/in-lab.html, postlab/postlab.html
// The pages only list links to the existing addresses. No lesson content is copied.
// Run:  node "C:\Users\mkepr\Documents\GitHub\selassiefest\scripts\bios102\build-weeks.js" 1      (one week)
//       node "C:\Users\mkepr\Documents\GitHub\selassiefest\scripts\bios102\build-weeks.js" all
// Then run build-labs.js, so labs.json (and with it the site map) links to each folder that exists.
'use strict';
const fs = require('fs'), path = require('path');
const BIOS = path.resolve(__dirname, '../../BIOS102');
const read = f => fs.readFileSync(path.join(BIOS, f), 'utf8');
const labs = JSON.parse(read('shared/labs.json'));

const arg = process.argv[2];
const picked = arg === 'all' ? labs : labs.filter(l => l.n === arg);
if (!picked.length) { console.error('Usage: node build-weeks.js <week number 1-' + labs.length + ' | all>'); process.exit(1); }

// same versions of the shared files as lab.html uses
const labHtml = read('lab.html');
function asset(file) {
  const m = labHtml.match(new RegExp('"(/BIOS102/' + file.replace('.', '\\.') + '(?:\\?[^"]*)?)"'));
  if (!m) throw new Error('lab.html no longer loads ' + file);
  return m[1];
}
const FONTS = (labHtml.match(/<link rel="stylesheet" href="(https:\/\/fonts\.googleapis\.com[^"]+)">/) || [])[1];
const CSS = asset('course/course.css');
const SCRIPTS = ['course/weeks-base.js', ...labs.map(l => l.folder + '/content/week.js'), 'course/nav.js'].map(asset);

// stage: key in labs.json, folder, file, title, verb
const STAGES = [['pre', 'prelab', 'prelab.html', 'Pre-Lab', 'Prime'], ['in', 'during_lab', 'in-lab.html', 'In-Lab', 'Perform'], ['post', 'postlab', 'postlab.html', 'Post-Lab', 'Reflect']];

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const url = p => '/BIOS102/' + encodeURI(p);

global.window = {}; require(path.join(BIOS, 'course/photos.js'));
// the station photo for an In-Lab step, if the course has one (credit shown with it)
function photo(lab, t) {
  const at = (t.href.match(/[?&]at=([^&]+)/) || [])[1];
  const p = at && (window.PHOTOS[lab.n] || {})[decodeURIComponent(at)];
  return p && fs.existsSync(path.join(BIOS, 'course/img', p.f)) ? p : null;
}
// one card: a stage and its activities. data-atom keeps it whole on one screen (course/deck.js)
function card(lab, st, heading) {
  return '<section class="' + st[0] + '"><h2>' + heading + '</h2><ol>\n' +
    lab.stages[st[0]].map((t, k) => {
      const p = st[0] === 'in' && photo(lab, t);
      return '<li><a href="' + esc('/BIOS102/' + t.href) + '"' + (p ? ' class="pic"' : '') + '>' +
        (p ? '<img src="/BIOS102/course/img/' + esc(p.f) + '" alt="' + esc(p.what) + '">' : '') +
        '<b><span>' + (k + 1) + '</span><i>' + esc(t.label) + '</i></b>' +
        (p ? '<small>' + esc(p.by) + ' · ' + esc(p.lic) + '</small>' : '') + '</a></li>';
    }).join('\n') +
    '\n</ol></section>';
}

function page(lab, title, navStage, body) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"><script src="/BIOS102/gate.js"></script>
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#1b4d3e">
<title>${esc(title)} | BIOS102</title>
<link rel="stylesheet" href="${FONTS}">
<link rel="stylesheet" href="${CSS}">
<style>body.course main{padding:4px}.wf{flex:1;display:flex;flex-direction:column;gap:4px}.wf .top{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:0 16px}.wf h1{margin:0;font-size:1.35rem}.wf .pages{margin:0}.wf .pages a{display:inline-flex;align-items:center;min-height:44px;margin-left:16px;color:#1b4d3e;font-weight:700}.wf .cols{flex:1;display:grid;gap:4px;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr))}.wf section{display:flex;flex-direction:column;gap:4px;--c:#1b4d3e}.wf section.in{--c:#a24b28}.wf section.post{--c:#2f5d8a}.wf>section{flex:1}.wf h2{margin:0;font-size:1.15rem}.wf h2 a{display:flex;align-items:center;min-height:44px;padding:0 12px;border-radius:8px;background:var(--c);color:#fff;text-decoration:none}.wf ol{flex:1;list-style:none;margin:0;padding:0;display:grid;gap:4px;grid-auto-rows:minmax(44px,1fr)}.wf.solo ol{display:flex;flex-wrap:wrap}.wf.solo li{flex:1 1 240px}.wf li{display:flex}.wf li a{flex:1;display:flex;align-items:center;gap:10px;padding:4px 12px;border:2px solid var(--c);border-radius:8px;background:color-mix(in srgb,var(--c) 14%,#fff);color:#17241f;font-weight:700;font-size:1.1rem;text-decoration:none}.wf li span{display:inline-grid;place-items:center;min-width:28px;height:28px;border-radius:14px;background:var(--c);color:#fff}.wf li i{font-style:normal}.wf li b{display:flex;align-items:center;gap:10px}.wf li a.pic{position:relative;flex-direction:column;align-items:stretch;gap:2px;padding:4px;min-height:150px}.wf li a.pic img{flex:1 1 0;min-height:0;width:100%;object-fit:cover;border-radius:6px}.wf li a.pic small{font-size:.75rem;font-weight:400;line-height:1.2}.wf.solo li a:not(.pic){justify-content:center;background:var(--c);color:#fff}.wf.solo li a:not(.pic) span{background:#fff;color:var(--c)}</style>
</head>
<body class="course">
<!-- Made by scripts/bios102/build-weeks.js from shared/labs.json. Change the list there and run it again; do not edit this page by hand. -->
<nav class="nav" aria-label="Course weeks"></nav>
<main>${body}</main>
${SCRIPTS.map(s => '<script src="' + s + '"></script>').join('\n')}
<script>drawNav(${Number(lab.n)}, '${navStage}');</script>
</body>
</html>
`;
}

for (const lab of picked) {
  const n = lab.n, home = url(lab.folder + '/index.html'), course = '/BIOS102/lab.html?w=' + n;
  const here = st => url(lab.folder + '/' + st[1] + '/' + st[2]);
  const write = (rel, html) => {
    const file = path.join(BIOS, lab.folder, rel);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, html);
    console.log('wrote', file);
  };
  write('index.html', page(lab, 'Week ' + n + ' · ' + lab.title, 'week',
    '<div class="wf"><div class="top"><h1>Week ' + n + ' · ' + esc(lab.title) + '</h1>' +
    '<p class="pages">Manual pages ' + esc(lab.pages) + '<a href="' + course + '">My check marks</a></p></div>\n' +
    '<div class="cols">\n' + STAGES.map(st => card(lab, st, '<a href="' + here(st) + '">' + st[3] + '</a>')).join('\n') + '\n</div></div>'));
  STAGES.forEach((st, i) => {
    const next = STAGES[i + 1];
    write(st[1] + '/' + st[2], page(lab, 'Week ' + n + ' ' + st[3], st[0],
      '<div class="wf solo"><div class="top"><h1>Week ' + n + ' · ' + esc(lab.title) + '</h1>' +
      '<p class="pages"><a href="' + home + '">‹ Week ' + n + '</a>' + (next ? '<a href="' + here(next) + '">' + next[3] + ' ›</a>' : '') + '</p></div>\n' +
      card(lab, st, '<a href="' + here(st) + '">' + st[3] + '</a>') + '\n</div>'));
  });
}
