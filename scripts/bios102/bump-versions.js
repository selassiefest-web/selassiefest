// Gives each week content file (BIOS102/<week>/content/*.js) a ?v= made from what is in it, in every page
// that loads it, so a student's browser fetches the new copy after an edit. Same content, same ?v=.
// Run:  node "C:\Users\mkepr\Documents\GitHub\selassiefest\scripts\bios102\bump-versions.js"          (dry run: lists only)
//       node "C:\Users\mkepr\Documents\GitHub\selassiefest\scripts\bios102\bump-versions.js" --apply
// Or double-click bump-versions.bat. Exit code: 0 = nothing to do or done, 2 = dry run found changes, 1 = error.
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const ROOT = path.resolve(__dirname, '../..');
const apply = process.argv.includes('--apply');

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? walk(p) : /\.(html|js)$/.test(e.name) ? [p] : [];
  });
}
const cache = {};
function version(rel) {
  if (!cache[rel]) {
    const file = path.join(ROOT, 'BIOS102', rel);
    if (!fs.existsSync(file)) throw new Error('a page loads a file that does not exist: BIOS102/' + rel);
    // line endings differ between this PC and GitHub, so they do not count
    cache[rel] = crypto.createHash('sha1').update(fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n')).digest('hex').slice(0, 10);
  }
  return cache[rel];
}

try {
  const REF = /\/BIOS102\/(\d\d_[\w]+\/content\/[\w.-]+\.js)(\?v=[\w.-]*)?(?=["'`])/g;
  const edits = [], files = new Set();
  for (const page of ['BIOS102', 'neotuni'].flatMap(d => walk(path.join(ROOT, d)))) {
    const was = fs.readFileSync(page, 'utf8');
    let count = 0;
    const now = was.replace(REF, (all, rel, v) => {
      const want = '?v=' + version(rel);
      if (v === want) return all;
      count++; files.add(rel);
      return '/BIOS102/' + rel + want;
    });
    if (count) edits.push({ page, now, count });
  }
  if (!edits.length) { console.log('Every page already has the current ?v=. Nothing to do.'); process.exit(0); }
  console.log((apply ? 'Updating' : 'DRY RUN, nothing changed. Would update') + ' ' + edits.length + ' page(s) for ' + files.size + ' content file(s):\n');
  console.log('Content files:'); [...files].sort().forEach(f => console.log('  ' + f + '  ->  ?v=' + version(f)));
  console.log('\nPages:'); edits.forEach(e => console.log('  ' + path.relative(ROOT, e.page) + '  (' + e.count + ')'));
  if (!apply) process.exit(2);
  edits.forEach(e => fs.writeFileSync(e.page, e.now));
  console.log('\nDone. When you upload with GitHub-Sync, choose A (all): these pages are outside the week folders.');
} catch (e) {
  console.error('STOPPED: ' + e.message);
  process.exit(1);
}
