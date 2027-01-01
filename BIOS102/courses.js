/* My 4-year schedule: five sample students (students.js), and a plan the student builds from every UW–Parkside course (catalog.js).
   Rules are from catalog.uwp.edu, read Dec 31, 2026. The student's plan is kept in bios102v2.courses.mine:
   { from, start: 2026, lang: 'done'|'no', extra: other credits, at: { 'BIOS 101': 'F2027' or '' when taken out } }. week-plan.js draws each week. */
(function (root) {
  'use strict';
  var node = typeof module !== 'undefined' && module.exports, cat = node ? require('./catalog.js') : root.Catalog, C = {};
  function fill() { (cat ? cat.courses : []).forEach(function (x) { C[x[0]] = { id: x[0], n: x[1], c: x[2], low: x[3], when: x[4], ge: x[5] ? x[5].split(' ') : [], pre: x[6] }; }); }
  fill();
  var NAMES = { F: 'Fall', S: 'Spring', M: 'Summer' };
  // earlier term: need; same term is fine: near. A list inside a list means any one of them
  var A = 'MATH 111', B = 'BIOS 101', D = 'BIOS 102', TRIG = ['MATH 114', 'MATH 113', 'MATH 221'];
  var RULE = {
    'MATH 114': { need: [A] }, 'BIOS 101': { near: [[A, 'MATH 114', 'MATH 221']] }, 'BIOS 102': { near: [[A, 'MATH 114', 'MATH 221']] }, 'CHEM 101': { near: [[A, 'MATH 114', 'MATH 221', 'CHEM 100']] },
    'CHEM 102': { need: ['CHEM 101'], near: ['CHEM 104'] }, 'CHEM 104': { need: ['CHEM 101'], near: ['CHEM 102'] }, 'BIOS 210': { need: [B, D, TRIG] }, 'BIOS 260': { need: [B, D, 'CHEM 102', 'CHEM 104'], near: ['BIOS 210'] },
    'CHEM 321': { need: ['CHEM 102', 'CHEM 104'] }, 'CHEM 322': { need: ['CHEM 321'] }, 'CHEM 323': { near: ['CHEM 322'] }, 'PHYS 105': { need: [TRIG] }, 'PHYS 106': { need: ['PHYS 105'] },
    'BIOS 300': { need: [B, D] }, 'BIOS 303': { need: ['BIOS 260'] }, 'BIOS 307': { need: [B, D, 'CHEM 322'] }, 'BIOS 317': { need: [B, D] }, 'BIOS 341': { need: ['BIOS 210', 'CHEM 321'] }, 'BIOS 435': { need: ['CHEM 322', 'BIOS 210', 'BIOS 260'] },
    'BIOS 301': { need: ['BIOS 260'], near: ['CHEM 322'] }, 'BIOS 309': { need: ['BIOS 260'], near: ['CHEM 322'] }, 'BIOS 311': { need: [B, D] }, 'BIOS 314': { need: [B, D, 'BIOS 260'] }, 'BIOS 351': { need: ['BIOS 260', 'CHEM 321'] }, 'BIOS 355': { need: ['BIOS 260'], near: ['CHEM 322'] },
    'BIOS 207': { need: [[B, D]] }, 'BIOS 494': { need: ['BIOS 210'] }, 'SPAN 104': { need: ['SPAN 103'] }, 'FREN 104': { need: ['FREN 103'] }, 'ITAL 104': { need: ['ITAL 103'] }, 'SOCA 207': { need: ['SOCA 101'] },
    'PSYC 205': { need: ['PSYC 101'] }, 'PSYC 210': { need: ['PSYC 101'] }, 'PSYC 220': { need: ['PSYC 101'] }, 'PSYC 360': { need: [['PSYC 205', 'PSYC 210', 'PSYC 220', 'PSYC 260']] }, 'ENGL 202': { need: ['ENGL 101'] }
  };
  var MAJOR = [B, D, 'BIOS 210', 'BIOS 260', 'CHEM 101', 'CHEM 102', 'CHEM 104', 'CHEM 321', 'CHEM 322', 'CHEM 323', 'BIOS 300', 'BIOS 303', 'BIOS 307', 'BIOS 317', 'BIOS 341', 'BIOS 435'];
  var ELECT = ['BIOS 301', 'BIOS 309', 'BIOS 311', 'BIOS 314', 'BIOS 351', 'BIOS 355'];
  var MCAT = [B, D, 'CHEM 101', 'CHEM 102', 'CHEM 104', 'CHEM 321', 'CHEM 322', 'PHYS 105', 'PHYS 106', 'BIOS 307', 'PSYC 101', 'SOCA 101'];
  var GE = [['MQR', 'Math and quantitative reasoning', 4, 1], ['CL', 'Communication and literacy', 6, 2], ['SBS', 'Social and behavioral science', 6, 2], ['HA', 'Humanities and the arts', 6, 2], ['NSW', 'Natural science and wellness', 7, 2], ['CP', 'Civics and perspectives', 6, 2]];
  // below college level: not counted here toward the 120
  var BELOW = { 'MATH 100': 1, 'ENGL 100': 1 };

  function num(k) { return +k.slice(1) * 3 + 'SMF'.indexOf(k.charAt(0)); }
  function label(k) { return NAMES[k.charAt(0)] + ' ' + k.slice(1); }
  function credits(id) { return C[id] && !BELOW[id] ? C[id].c : 0; }
  // eight semesters and the three summers between them, from the fall of the given year
  function terms(y) { var o = []; for (var i = 0; i < 4; i++) { o.push('F' + (y + i), 'S' + (y + i + 1)); if (i < 3) o.push('M' + (y + i + 1)); } return o; }
  function runs(id, k) {
    var w = C[id].when, s = k.charAt(0), y = +k.slice(1);
    if (!w || /Yearly|Occasionally/.test(w)) return null;
    if (w.indexOf(NAMES[s]) < 0) return false;
    if (/odd/.test(w)) return y % 2 === 1;
    if (/even/.test(w)) return y % 2 === 0;
    return true;
  }

  // the term a student is planning now: the next one, once the current one is ending
  function nowTerm(d) { var x = (d.getMonth() + 1) * 100 + d.getDate(), y = d.getFullYear(); return x >= 1215 ? 'S' + (y + 1) : x >= 816 ? 'F' + y : x >= 516 ? 'M' + y : 'S' + y; }

  // everything still wrong or missing in a plan. Terms before `now` are finished, so they are not questioned.
  // stop: must change. look: check it yourself. gap: still to add
  function check(at, lang, year, now, extra) {
    var ids = Object.keys(at).filter(function (id) { return at[id] && C[id]; }), stop = [], look = [], gap = [], sum = {}, total = +extra || 0, upper = 0, from = now ? num(now) : 0;
    function when(id) { return at[id] && C[id] ? num(at[id]) : Infinity; }
    ids.forEach(function (id) {
      var k = at[id], r = RULE[id], t = num(k);
      sum[k] = (sum[k] || 0) + C[id].c; total += credits(id);
      if (+id.split(' ')[1].slice(0, 3) >= 300) upper += credits(id);
      if (t < from) return;
      var ok = runs(id, k);
      if (ok === false) stop.push(id + ' is not offered in ' + label(k) + '. The catalog says: ' + C[id].when + '.');
      if (ok === null) look.push(id + ': the catalog does not say which term it runs. Ask before you count on it.');
      function any(x) { return [].concat(x); }
      if (r) {
        (r.need || []).forEach(function (n) { if (!any(n).some(function (z) { return when(z) < t; })) stop.push(id + ' needs ' + any(n).join(' or ') + ' in an earlier term.'); });
        (r.near || []).forEach(function (n) { if (!any(n).some(function (z) { return when(z) <= t; })) stop.push(id + ' needs ' + any(n).join(' or ') + ' before it or in the same term.'); });
      } else {
        var named = (C[id].pre.match(/[A-Z]{2,4} \d{3}/g) || []);
        // a placement test, or ENGL 101 itself, stands in for ENGL 100
        if (id === 'MATH 111' && !at['MATH 100'] || id === 'ENGL 101' && !at['ENGL 100']) { look.push('Your placement test decides whether you can start in ' + id + '.'); named = []; }
        if (named.indexOf('ENGL 100') >= 0 && (when('ENGL 101') < Infinity || named.length === 1)) named = [];
        if (named.length && !named.some(function (z) { return when(z) <= t; })) look.push(id + ' asks for: ' + C[id].pre + '.');
      }
      if (/consent of instructor|instructor consent|consent of/i.test(C[id].pre) && !/or consent/i.test(C[id].pre)) look.push(id + ' needs someone to say yes first: ' + C[id].pre + '.');
    });
    terms(year || 2027).forEach(function (k) {
      if (num(k) < from) return;
      if (k.charAt(0) === 'M' ? sum[k] > 12 : sum[k] > 20) stop.push(label(k) + ' has ' + sum[k] + ' credits. That needs special permission.');
      else if (k.charAt(0) !== 'M' && sum[k] > 17) look.push(label(k) + ' has ' + sum[k] + ' credits. That is a lot.');
      else if (k.charAt(0) !== 'M' && (sum[k] || 0) < 12) look.push(label(k) + ' has ' + (sum[k] || 0) + ' credits. Under 12 is part time, which can change financial aid.');
    });
    function has(id) { return !!(at[id] && C[id]); }
    var miss = MAJOR.filter(function (id) { return !has(id); });
    if (miss.length) gap.push(['Major courses', miss.join(', ')]);
    var el = ELECT.filter(has).reduce(function (n, id) { return n + C[id].c; }, 0);
    if (el < 6) gap.push(['Biology electives: ' + el + ' of 6 credits', 'Choose from ' + ELECT.join(', ')]);
    if (!ids.some(function (id) { return TRIG.indexOf(id) >= 0; })) gap.push(['Math', 'MATH 114, for statistics and physics']);
    var pm = ['PHYS 105', 'PHYS 106', 'PSYC 101', 'SOCA 101'].filter(function (id) { return !has(id); });
    if (pm.length) gap.push(['For the MCAT', pm.join(', ')]);
    // each course counts in one category; the ones with the fewest choices are placed first
    var used = {};
    GE.forEach(function (g) {
      var list = ids.filter(function (id) { return !used[id] && C[id].ge.indexOf(g[0]) >= 0; }).sort(function (a, b) { return C[a].ge.length - C[b].ge.length || C[b].c - C[a].c; }), cr = 0, n = 0, lab = false;
      if (g[0] === 'CL') list.sort(function (a, b) { return key(b) - key(a); });
      function key(id) { return id === 'ENGL 101' ? 2 : C[id].ge.indexOf('LANG') >= 0 ? 1 : 0; }
      if (g[0] === 'NSW') list.sort(function (a, b) { return (C[b].ge.indexOf('LAB') >= 0) - (C[a].ge.indexOf('LAB') >= 0); });
      list.forEach(function (id) { if (cr >= g[2] && n >= g[3]) return; used[id] = 1; cr += C[id].c; n++; if (C[id].ge.indexOf('LAB') >= 0) lab = true; });
      if (cr < g[2] || n < g[3]) gap.push([g[1] + ': ' + n + ' of ' + g[3] + (g[3] > 1 ? ' courses' : ' course'), g[0], g[0]]);
      else if (g[0] === 'NSW' && !lab) gap.push(['A natural science course with a lab', 'NSW', 'NSW']);
    });
    if (!has('ENGL 101')) gap.push(['Writing', 'ENGL 101, unless you place past it']);
    if (lang !== 'done' && !ids.some(function (id) { return C[id].ge.indexOf('LANG') >= 0; })) gap.push(['Language', 'Two semesters of one language, ending in SPAN, FREN or ITAL 104']);
    if (upper < 36) gap.push(['Courses numbered 300 or above: ' + upper + ' of 36 credits', 'Add upper-level courses']);
    if (total < 120) gap.push(['Credits: ' + total + ' of 120', (120 - total) + ' more, in anything you like']);
    var last = MCAT.every(has) ? Math.max.apply(null, MCAT.map(function (id) { return num(at[id]); })) : 0;
    return { stop: stop, look: look, gap: gap, sum: sum, total: total, upper: upper, mcat: last ? at[MCAT.filter(function (id) { return num(at[id]) === last; })[0]] : '' };
  }

  var api = { courses: C, check: check, terms: terms, label: label, runs: runs, num: num, nowTerm: nowTerm };
  if (node) { module.exports = api; return; }
  root.CoursePlan = api;

  var KEY = 'bios102v2.courses', S = root.Students || [];
  function load() { try { var v = JSON.parse(localStorage.getItem(KEY)); return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; } }
  function save(v) { localStorage.setItem(KEY, JSON.stringify(v)); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  api.load = load; api.save = save; api.esc = esc;
  var NOW = nowTerm(new Date());
  // first year or sophomore: chosen here, or the year chosen on My Path
  function level() { var v = load().level; if (v) return v; try { return +JSON.parse(localStorage.getItem('bios102v2.goal')).year === 2 ? 'soph' : 'first'; } catch (e) { return 'first'; } }

  // the student's own plan for any other page: fn(null) when there is none. The course list (206 KB) is fetched only for a student who has a plan
  api.my = function (fn) {
    if (!load().mine) { fn(null); return; }
    function go() {
      var m = load().mine;
      if (!m) { fn(null); return; }
      var at = m.at || {}, year = +m.start || 2026, extra = Math.max(0, Math.min(90, +m.extra || 0)), r = check(at, m.lang || 'no', year, NOW, extra), had = extra;
      Object.keys(at).forEach(function (id) { if (at[id] && num(at[id]) < num(NOW)) had += credits(id); });
      fn({ check: r, had: had, now: r.sum[NOW] || 0, nowName: label(NOW), start: year,
        // finished semesters copied from a sample student are not the student's own until they say so
        unsure: num('F' + year) < num(NOW) && !m.ok,
        terms: terms(year).map(function (k) { return { key: k, name: label(k), done: num(k) < num(NOW), here: k === NOW, credits: r.sum[k] || 0, ids: Object.keys(at).filter(function (id) { return at[id] === k && C[id]; }) }; }).filter(function (t) { return t.ids.length; }) });
    }
    if (cat) { go(); return; }
    var s = document.createElement('script');
    s.src = '/BIOS102/catalog.js?v=1';
    s.onload = function () { if (!cat) { cat = root.Catalog; fill(); } go(); };
    document.head.appendChild(s);
  };

  // My Path: the student's own plan once there is one, otherwise the five students
  var small = document.getElementById('fourYears');
  if (small) {
    var title = document.getElementById('fyHead'), mineNow = function (d) {
      if (!d) return;
      var k = d.check, todo = k.stop.length + k.gap.length;
      title.textContent = 'My 4-year plan';
      small.innerHTML = '<ol class="row4">' + [0, 1, 2, 3].map(function (y) {
        var from = num('F' + (d.start + y)), part = d.terms.filter(function (t) { return num(t.key) >= from && num(t.key) < from + 3; });
        return '<li class="card' + (part.some(function (t) { return t.here; }) ? ' now' : '') + '"><span class="tag">Year ' + (y + 1) + '</span>' + (part.map(function (t) {
          return '<p><b>' + t.name + (t.done ? ' · finished' : t.here ? ' · now' : '') + '</b> · ' + t.credits + ' credits<br>' + t.ids.join(', ').replace(/([A-Z]) (\d)/g, '$1&nbsp;$2') + '</p>';
        }).join('') || '<p>No courses yet.</p>') + '</li>';
      }).join('') + '</ol><p class="planLine">' + (d.unsure ? '<b>First: are the finished semesters true for you?</b> Fix them, then tick the box in your plan.' : '<b>' + d.had + ' credits finished</b>, ' + k.total + ' of 120 planned. ' + (todo ? todo + (todo > 1 ? ' things' : ' thing') + ' to fix or add.' : 'Everything the degree and the MCAT need is here.')) +
        '</p><div class="links"><a href="/BIOS102/courses.html?s=mine">Open my plan</a>' + S.map(function (s) { return '<a href="/BIOS102/courses.html?s=' + s.id + '">' + s.name + '</a>'; }).join('') + '</div>';
    }, brief = function () {
      var m = load().mine;
      small.innerHTML = '<ol class="row5">' + S.map(function (s) { return '<li class="card"><span class="tag">' + s.name + '</span><p>' + esc(s.line) + '</p><p>Medical school: ' + s.plans[level()].med + '</p><div class="links"><a href="/BIOS102/courses.html?s=' + s.id + '">See ' + s.name + '’s four years</a></div></li>'; }).join('') +
        '<li class="card now"><span class="tag">Me</span><p>' + (m ? 'My plan is started.' : 'Start from the student most like you, then change anything.') + '</p><div class="links"><a href="/BIOS102/courses.html?s=mine">' + (m ? 'Open my plan' : 'Build my own') + '</a></div></li></ol>';
      api.my(mineNow);
    };
    window.addEventListener('pageshow', brief);
    var yr = document.getElementById('year'); if (yr) yr.addEventListener('change', function () { var v = load(); if (yr.value === '1' || yr.value === '2') { v.level = yr.value === '2' ? 'soph' : 'first'; save(v); } setTimeout(brief, 0); });
    brief();
  }

  var box = document.getElementById('plan');
  if (!box || !S.length) return;   // the progress page has its own #plan and no sample students
  var who = new URLSearchParams(location.search).get('s') || (load().mine ? 'mine' : 'avery'), find = { q: '', sub: '', ge: '', term: '' }, said = '';
  function view(v) { if (root.One) root.One.go(v); }
  function student(id) { return S.filter(function (s) { return s.id === id; })[0]; }
  if (who !== 'mine' && !student(who)) who = 'avery';
  function current() {
    if (who !== 'mine') { var s = student(who), p = s.plans[level()]; return { at: p.at, year: p.start, lang: s.lang, s: s, p: p }; }
    var m = load().mine;
    return m ? { at: m.at || {}, year: +m.start || 2026, lang: m.lang || 'no', extra: Math.max(0, Math.min(90, +m.extra || 0)), mine: m } : null;
  }
  // the terms week-plan.js draws
  function list(cur) {
    return terms(cur.year).map(function (k) {
      return { key: k, name: label(k), ids: Object.keys(cur.at).filter(function (id) { return cur.at[id] === k && C[id]; }) };
    }).filter(function (t) { return t.ids.length || t.key.charAt(0) !== 'M'; });
  }
  api.lines = function (t) { return t.ids.map(function (id) { return { id: id, n: C[id].n, c: C[id].c, short: id }; }); };
  function option(v, text, on) { return '<option value="' + esc(v) + '"' + (on ? ' selected' : '') + '>' + esc(text) + '</option>'; }

  function cards(cur) {
    var all = list(cur), mine = !!cur.mine, r = check(cur.at, cur.lang, cur.year, NOW, cur.extra), n = 0;
    return '<div class="years">' + [0, 1, 2, 3].map(function (y) {
      var from = num('F' + (cur.year + y)), part = all.filter(function (t) { return num(t.key) >= from && num(t.key) < from + 3; });
      return '<div class="year"><h3 class="yr">Year ' + (y + 1) + '</h3><div class="terms">' + part.map(function (t) {
        if (t.key.charAt(0) !== 'M') n++;
        var done = num(t.key) < num(NOW), here = t.key === NOW;
        return '<section class="card' + (done ? ' past' : here ? ' here' : '') + '"><h4>' + (t.key.charAt(0) === 'M' ? '' : 'Semester ' + n + ' · ') + t.name + (done ? ' · finished' : here ? ' · you are here' : '') + '</h4>' + (cur.s ? '<p class="why">' + esc(cur.p.terms[t.key][1]) + '</p>' : '') + '<table>' +
          t.ids.map(function (id) {
            return '<tr><td><b>' + id + '</b> ' + esc(C[id].n) + (BELOW[id] ? ' (not counted in the 120)' : '') + (mine ? '<br><select data-move="' + id + '" aria-label="Move ' + id + '">' + terms(cur.year).map(function (k) { return option(k, k === t.key ? label(k) : 'Move to ' + label(k), k === t.key); }).join('') + option('', 'Take it out') + '</select>' : '') + '</td><td>' + C[id].c + '</td></tr>';
          }).join('') + '<tr class="sum"><td>Credits</td><td>' + (r.sum[t.key] || 0) + '</td></tr></table>' + (r.mcat === t.key ? '<p class="mark">MCAT courses done after this term.</p>' : '') +
          '<p class="noprint">' + (t.ids.length && !done ? '<button type="button" data-week="' + t.key + '" aria-label="See a week in ' + t.name + '">See a week</button> ' : '') + (mine ? '<button type="button" data-add="' + t.key + '" aria-label="Add a course to ' + t.name + '">Add a course</button>' : '') + '</p></section>';
      }).join('') + '</div>' + (cur.s ? '<p><b>Beyond class:</b> ' + esc(cur.s.beyond[y]) + '</p>' : '') + '</div>';
    }).join('') + '</div>';
  }

  function results(cur) {
    var words = find.q.toLowerCase().split(/\s+/).filter(Boolean), hits = Object.keys(C).filter(function (id) {
      var x = C[id];
      if (find.sub && id.split(' ')[0] !== find.sub) return false;
      if (find.ge && x.ge.indexOf(find.ge) < 0) return false;
      if (find.fit && runs(id, find.term) === false) return false;
      var text = (id + ' ' + x.n).toLowerCase();
      return words.every(function (w) { return text.indexOf(w) >= 0; });
    });
    if (!words.length && !find.sub && !find.ge) return '<p>Type a word, or pick a subject or a requirement. All ' + Object.keys(C).length + ' undergraduate courses in the catalog are here.</p>';
    return '<p>' + hits.length + ' found' + (hits.length > 40 ? '; the first 40 are shown. Add a word to narrow it.' : '.') + '</p><ul class="found">' + hits.slice(0, 40).map(function (id) {
      var x = C[id], on = cur.at[id];
      return '<li><b>' + id + '</b> ' + esc(x.n) + ' · ' + (x.low ? x.low + ' to ' : '') + x.c + ' cr · ' + esc(x.when || 'term not listed') + (x.pre ? '<br>Needs: ' + esc(x.pre) : '') + '<br>' + (on ? '<b>In your plan: ' + label(on) + '</b>' : '<button type="button" data-put="' + id + '">Add to ' + label(find.term) + '</button>') + '</li>';
    }).join('') + '</ul>';
  }

  function draw() {
    var lv = level(), cur = current(), was = box.querySelector('#look') && box.querySelector('#look').open;
    var html = (cur && cur.mine ? '' : '<div class="tabs who noprint" role="group" aria-label="Where I am"><b>I am a</b>' + [['first', 'First-year student: I began in fall 2026'], ['soph', 'Sophomore: I began in fall 2025']].map(function (x) { return '<button type="button" data-level="' + x[0] + '" aria-pressed="' + (lv === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div>') +
      '<div class="tabs who noprint" role="group" aria-label="Whose plan">' + S.map(function (s) { return '<button type="button" data-who="' + s.id + '" aria-pressed="' + (who === s.id) + '">' + s.name + '</button>'; }).join('') + '<button type="button" data-who="mine" aria-pressed="' + (who === 'mine') + '">Build my own</button></div>';
    if (cur && cur.s) {
      var s = cur.s, p = cur.p, r = check(cur.at, cur.lang, cur.year, NOW), T = terms(cur.year), big = T.filter(function (k) { return k.charAt(0) !== 'M'; });
      var had = Object.keys(cur.at).reduce(function (n, id) { return n + (num(cur.at[id]) < num(NOW) ? credits(id) : 0); }, 0), sem = big.indexOf(NOW) + 1;
      html += '<div class="card meet"><h4>' + s.name + ': ' + esc(s.line) + '</h4><div class="me"><p>' + esc(s.back) + '</p><p><b>Good at:</b> ' + esc(s.good) + '</p><p><b>Hard for me:</b> ' + esc(s.hard) + '</p><p><b>I like:</b> ' + esc(s.like) + '</p><p><b>I do not like:</b> ' + esc(s.not) + '</p>' +
        '<p><b>I began with:</b> 0 credits' + (s.lang === 'done' ? '; two years of a language in high school' : '') + '</p><p><b>Invented.</b> A sample, not official and not a promise. Check your own plan with your adviser.</p></div></div>' +
        '<ol class="road"><li><b>Began</b>Fall ' + p.start + ', 0 credits</li><li><b>Now</b>' + label(NOW) + (sem ? ', semester ' + sem + ' of 8' : '') + '. ' + had + ' credits finished</li><li><b>MCAT</b>' + p.mcat + '</li><li><b>Apply</b>' + p.apply + '</li><li><b>Graduate</b>Spring ' + (p.start + 4) + ', B.S. in Biological Sciences</li><li><b>First year of medical school</b>' + p.med + '</li></ol>' +
        '<div class="intro"><h2>8 semesters, Fall ' + p.start + ' to Spring ' + (p.start + 4) + ' · ' + r.total + ' credits</h2><p>' + s.route + '. ' + r.upper + ' credits are numbered 300 or above; 36 are needed. <button type="button" class="noprint" data-copy="' + s.id + '">Start my own from ' + s.name + '’s plan</button></p></div>' + cards(cur);
    } else if (!cur) {
      html += '<div class="card meet"><h4>Build my own from every course at UW–Parkside</h4><p>Start from the student most like you, then move, take out or add anything. Or start empty. Your ' + (lv === 'soph' ? 'three finished semesters' : 'finished fall semester') + ' will be there to correct.</p><p>' + S.map(function (s) { return '<button type="button" data-copy="' + s.id + '">' + s.name + ': ' + esc(s.line) + '</button>'; }).join(' ') + ' <button type="button" data-copy="">Start empty</button></p></div>';
    } else {
      if (terms(cur.year).indexOf(find.term) < 0) find.term = terms(cur.year).indexOf(NOW) < 0 ? 'F' + cur.year : NOW;
      var k = check(cur.at, cur.lang, cur.year, NOW, cur.extra), good = !k.stop.length && !k.gap.length;
      html += '<h2 class="tot">My plan: ' + label('F' + cur.year) + ' to ' + label('S' + (cur.year + 4)) + ' · ' + k.total + ' of 120 credits</h2>' +
        '<p class="noprint setup"><label>I began in fall <select data-set="start">' + [2024, 2025, 2026, 2027, 2028].map(function (y) { return option(y, String(y), y === cur.year); }).join('') + '</select></label> <label class="in"><input type="checkbox" data-set="lang"' + (cur.lang === 'done' ? ' checked' : '') + '> I had two years of one language in high school, C- or better</label> <label class="in">Other credits I already have <input type="number" data-set="extra" min="0" max="90" value="' + (cur.extra || '') + '"></label></p>' +
        (num('F' + cur.year) < num(NOW) ? '<p class="setup"><b>First, make the finished semesters true.</b> Take out what you did not take or did not pass, and add what you did. <label class="in"><input type="checkbox" data-set="ok"' + (cur.mine.ok ? ' checked' : '') + '> These finished semesters are right</label></p>' : '') +
        '<div class="card" id="checks"><h4>' + (good ? 'Everything the degree and the MCAT need is here' : 'What to fix or add') + '</h4><div role="status">' + (said ? '<p><b>' + esc(said) + '</b></p>' : '') + '</div>' +
        (k.stop.length ? '<p><b>Fix these:</b></p><ul>' + k.stop.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '') +
        (k.gap.length ? '<p><b>Still to add:</b></p><ul>' + k.gap.map(function (g) { return '<li>' + esc(g[0]) + (g[2] ? ' <button type="button" class="noprint" data-ge="' + g[2] + '">Show courses that count</button>' : ': ' + esc(g[1])) + '</li>'; }).join('') + '</ul>' : '') +
        (k.mcat ? '<p>MCAT courses finish in <b>' + label(k.mcat) + '</b>. ' + (num(k.mcat) <= num('S' + (cur.year + 3)) ? 'That can fit starting medical school the fall after you graduate.' : 'Plan a year between college and medical school. That is a real plan, and Jordan and Casey do it.') + '</p>' : '') +
        (k.look.length ? '<details id="look"' + (was ? ' open' : '') + '><summary>Check these yourself (' + k.look.length + ')</summary><ul>' + k.look.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></details>' : '') + '</div>' +
        '<div class="card noprint" id="finder"><h4>Find any course</h4><p class="ask"><label>Word or number <input type="search" id="q" value="' + esc(find.q) + '" placeholder="for example ethics"></label> <label>Subject <select data-find="sub">' + option('', 'All subjects', !find.sub) + Object.keys(cat.subjects).sort(function (a, b) { return cat.subjects[a] < cat.subjects[b] ? -1 : 1; }).map(function (x) { return option(x, cat.subjects[x] + ' (' + x + ')', find.sub === x); }).join('') + '</select></label> <label>Counts for <select data-find="ge">' + option('', 'Anything', !find.ge) + GE.map(function (g) { return option(g[0], g[1], find.ge === g[0]); }).join('') + '</select></label> <label>Add to <select data-find="term">' + terms(cur.year).map(function (t) { return option(t, label(t), t === find.term); }).join('') + '</select></label> <label class="in"><input type="checkbox" data-find="fit"' + (find.fit ? ' checked' : '') + '> Hide courses not offered that term</label></p><div id="hits">' + results(cur) + '</div></div>' +
        cards(cur) + '<p class="noprint setup"><button type="button" data-redo="1">Start over from another student</button></p>';
    }
    box.innerHTML = html;
    if (root.WeekPlan) root.WeekPlan.draw(cur ? { terms: list(cur).filter(function (t) { return t.ids.length && num(t.key) >= num(NOW); }), student: cur.s, mine: !!cur.mine } : null);
  }
  function change(fn) { var v = load(); v.mine = v.mine || { at: {} }; v.mine.at = v.mine.at || {}; fn(v.mine, v); save(v); draw(); }
  function focus(sel) { var e = box.querySelector(sel); if (e) e.focus(); }

  box.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var g = function (n) { return b.getAttribute('data-' + n); };
    if (g('level')) { var lv = load(); lv.level = g('level'); save(lv); said = ''; draw(); focus('[data-level="' + lv.level + '"]'); }
    else if (g('who')) { who = g('who'); said = ''; history.replaceState(null, '', '?s=' + who); draw(); view(who === 'mine' && load().mine ? 'setup' : 'meet'); focus('[data-who="' + who + '"]'); }
    else if (g('week')) { view('week'); root.WeekPlan.show(g('week')); }
    else if (g('copy') !== null) {
      var s = student(g('copy')), old = load().mine;
      if (old && s && !b.hasAttribute('data-sure')) { b.setAttribute('data-sure', '1'); b.textContent = 'This replaces my own plan. Tap again to do it'; return; }
      who = 'mine'; said = s ? 'Copied from ' + s.name + '. Finished semesters first: make them match what you took.' : 'Empty plan. Add your first course below.';
      history.replaceState(null, '', '?s=mine');
      change(function (m, v) {
        // courses from the old plan are marked out, not dropped, so another device does not bring them back
        var at = {}; Object.keys(m.at).forEach(function (id) { at[id] = ''; });
        var p = s && s.plans[level()];
        if (s) Object.keys(p.at).forEach(function (id) { at[id] = p.at[id]; });
        v.mine = { from: s ? s.id : 'empty', start: level() === 'soph' ? 2025 : 2026, lang: s ? s.lang : 'no', extra: 0, ok: 0, at: at };
      });
      view('setup'); focus('[data-who="mine"]'); box.scrollIntoView();
    } else if (g('put')) { var id = g('put'); said = id + ' added to ' + label(find.term) + '.'; change(function (m) { m.at[id] = find.term; }); focus('#q'); }
    else if (g('add')) { find.term = g('add'); draw(); view('find'); box.querySelector('#finder').scrollIntoView(); focus('#q'); }
    else if (g('ge')) { find.ge = g('ge'); find.q = ''; find.sub = ''; draw(); view('find'); box.querySelector('#finder').scrollIntoView(); focus('[data-find="ge"]'); }
    else if (g('redo')) { who = 'avery'; said = ''; draw(); view('meet'); box.scrollIntoView(); focus('[data-who="avery"]'); }
  });
  box.addEventListener('input', function (e) { if (e.target.id === 'q') { find.q = e.target.value; box.querySelector('#hits').innerHTML = results(current()); } });
  box.addEventListener('change', function (e) {
    var t = e.target, id = t.getAttribute('data-move'), f = t.getAttribute('data-find'), s = t.getAttribute('data-set');
    if (id) { said = t.value ? id + ' moved to ' + label(t.value) + '.' : id + ' taken out.'; change(function (m) { m.at[id] = t.value; }); focus('[data-move="' + id + '"]'); }
    if (f) { find[f] = t.type === 'checkbox' ? t.checked : t.value; box.querySelector('#hits').innerHTML = results(current()); }
    if (s === 'ok') { said = ''; change(function (m) { m.ok = t.checked ? 1 : 0; }); focus('[data-set=ok]'); }
    if (s === 'lang') { said = ''; change(function (m) { m.lang = t.checked ? 'done' : 'no'; }); focus('[data-set=lang]'); }
    if (s === 'extra') { said = ''; change(function (m) { m.extra = t.value; }); focus('[data-set=extra]'); }
    if (s === 'start') {
      said = 'Every course moved with your first fall. Check the list below.';
      change(function (m) { var by = +t.value - (+m.start || 2026); m.start = +t.value; Object.keys(m.at).forEach(function (x) { if (m.at[x]) m.at[x] = m.at[x].charAt(0) + (+m.at[x].slice(1) + by); }); });
      focus('[data-set=start]');
    }
  });
  document.addEventListener('DOMContentLoaded', draw);
  draw();
})(typeof window !== 'undefined' ? window : this);
