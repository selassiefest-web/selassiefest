// Builds BIOS102/shared/labs.json (same shape as 101Labs/shared/labs.json).
// Run:  node "C:\Users\mkepr\Documents\GitHub\selassiefest\scripts\bios102\build-labs.js"
// It runs the course scripts in the order lab.html loads them, then lets course/app.js draw each
// week's overview and reads the three step lists off it. Nothing about the steps is typed here.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const BIOS = path.resolve(__dirname, '../../BIOS102');
// the week folders are BIOS102/01_... to 11_...: the number in front is the week
const FOLDERS = fs.readdirSync(BIOS).filter(d => /^\d\d_/.test(d)).reduce((o, d) => (o[Number(d.slice(0, 2))] = d, o), {});
const read = f => fs.readFileSync(path.join(BIOS, f), 'utf8');

const scripts = [...read('lab.html').matchAll(/<script src="\/BIOS102\/([^"?]+)/g)].map(m => m[1])
  .filter(f => f !== 'gate.js' && f !== 'course/sync.js' && f !== 'course/deck.js');
if (!scripts.includes('course/app.js')) throw new Error('lab.html no longer loads course/app.js');

// a stand-in for the browser: accepts anything, remembers only what app.js writes into #app
function any() {
  const store = {};
  const f = function () {};
  const p = new Proxy(f, {
    get(t, k) {
      if (k in store) return store[k];
      if (k === Symbol.toPrimitive) return () => '';
      if (k === Symbol.iterator) return function* () {};
      if (k === 'length') return 0;
      if (k === 'then') return undefined;
      if (k === 'forEach' || k === 'map' || k === 'filter') return () => [];
      return (store[k] = any());
    },
    set(t, k, v) { store[k] = v; return true; },
    apply() { return any(); },
    construct() { return any(); }
  });
  return p;
}
function run(n) {
  const app = any(), document = any();
  document.getElementById = id => id === 'app' ? app : any();
  document.readyState = 'loading';
  document.fonts = undefined;
  const sandbox = {
    document, console, URLSearchParams, URL, setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, clearInterval() {},
    location: { search: '?w=' + n, pathname: '/BIOS102/lab.html', hash: '', href: '', replace() {} },
    localStorage: { getItem: () => null, setItem() {}, removeItem() {}, key: () => null, length: 0 },
    sessionStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    navigator: any(), history: any(), matchMedia: () => ({ matches: false, addEventListener() {}, addListener() {} }),
    MutationObserver: function () { return { observe() {}, disconnect() {} }; },
    addEventListener() {}, removeEventListener() {}, requestAnimationFrame: () => 0, alert() {}, fetch: () => new Promise(() => {}),
    Image: function () { return any(); }, performance: any(), customElements: any()
  };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  for (const f of scripts) vm.runInContext(read(f), sandbox, { filename: f });
  return { w: sandbox, html: String(app.innerHTML) };
}
const text = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');

// the card line, the "In progress" list and the card picture come from the course home page
const home = read('index.html');
const BUILDING = JSON.parse(home.match(/var BUILDING = (\[[\d,\s]*\])/)[1]);
const BLURB = vm.runInNewContext('(' + home.match(/var BLURB = (\{[\s\S]*?\});/)[1] + ')');

const first = run(1), total = first.w.WEEKS.length, labs = [];
for (let n = 1; n <= total; n++) {
  const { w, html } = n === 1 ? first : run(n);
  const week = w.WEEKS[n - 1];
  const cols = [...html.matchAll(/<section class="sc"[^>]*><h2>[\s\S]*?<ol>([\s\S]*?)<\/ol>/g)].map(m =>
    [...m[1].matchAll(/<a href="([^"]+)"><span>\d+<\/span><i>([\s\S]*?)<\/i>/g)].map(a => ({ label: text(a[2]), href: a[1].replace(/^\/BIOS102\//, '') })));
  if (cols.length !== 3 || cols.some(c => !c.length)) throw new Error('week ' + n + ': could not read the three step lists');
  if (!w.WEEK_DATES[n] || !FOLDERS[n] || !BLURB[n]) throw new Error('week ' + n + ': missing date, folder or blurb');
  labs.push({
    n: String(n), week: w.WEEK_DATES[n], read: '', pages: String(week.pages), title: week.title, folder: FOLDERS[n],
    image: 'w' + String(n).padStart(2, '0'), status: BUILDING.includes(n) ? 'building' : 'ready', blurb: BLURB[n],
    stages: { pre: cols[0], in: cols[1], post: cols[2] },
    // the week folder made by build-weeks.js, once it exists
    links: fs.existsSync(path.join(BIOS, FOLDERS[n], 'index.html')) ? [{ label: 'Week folder', href: FOLDERS[n] + '/index.html' }] : []
  });
}
fs.mkdirSync(path.join(BIOS, 'shared'), { recursive: true });
fs.writeFileSync(path.join(BIOS, 'shared/labs.json'), '[\n' + labs.map(l => '  ' + JSON.stringify(l)).join(',\n') + '\n]\n');
console.log('wrote', labs.length, 'weeks:', labs.map(l => l.n + '=' + ['pre', 'in', 'post'].map(s => l.stages[s].length).join('/')).join(' '));
