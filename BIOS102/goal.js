/* My Path: the student's career goal, what to build for later applications, and the acceptance that opens Summer Plan.
   Kept in bios102v2.goal, so sync.js carries it with the account. */
(function () {
  'use strict';
  var KEY = 'bios102v2.goal';
  var GOALS = {
    md: 'Doctor (MD or DO)', dent: 'Dentist', pharm: 'Pharmacist', pa: 'Physician Assistant',
    sci: 'Basic science researcher', unsure: 'Not sure yet'
  };
  // [id, first year to work on it, text]. Each line opens step.html; its links and sources are in kit.js.
  var COMMON = [
    ['adviser', 1, 'Meet the UW–Parkside pre-health adviser and plan your courses.'],
    ['gpa', 1, 'Protect your science grades from the first semester.'],
    ['faculty', 1, 'Get to know two faculty members well enough that they could write you a letter.'],
    ['record', 1, 'Start a résumé and a log of hours: where, what you did, who supervised you.'],
    ['story', 1, 'Write a few lines on why you want this career. Add to them each semester.'],
    ['summer', 2, 'Choose summer research programs you qualify for and apply when you are ready.']
  ];
  var TRACK = {
    md: [
      ['clin', 1, 'Start clinical experience you can stay with for a semester or more.'],
      ['shadow', 1, 'Ask to shadow a physician. It can take time to get permission.'],
      ['service', 1, 'Pick one community service commitment and keep it.'],
      ['prereq', 2, 'Map your prerequisites with your adviser: biology, general and organic chemistry, physics, biochemistry.'],
      ['test', 2, 'Decide with your adviser when you will take the MCAT.']
    ],
    dent: [
      ['shadow', 1, 'Shadow a dentist, more than one if you can.'],
      ['service', 1, 'Keep a community service commitment.'],
      ['hands', 1, 'Practice something that builds fine hand skill, and note it.'],
      ['prereq', 2, 'Plan at least a year each of biology, general chemistry, organic chemistry and physics.'],
      ['test', 3, 'The ADA says to take the Dental Admission Test in spring of junior year or the summer right after.']
    ],
    pharm: [
      ['early', 1, 'Ask about the Rosalind Franklin pharmacy agreement: for Biological Sciences majors, apply after year 2 and, if accepted, start the Pharm.D. after year 3.'],
      ['see', 1, 'See the work up close: talk with a pharmacist, volunteer or work in a pharmacy.'],
      ['prereq', 1, 'Check the courses each pharmacy school requires. The PCAT is no longer used.']
    ],
    pa: [
      ['hours', 1, 'Start patient care hours now. Programs differ widely in how many they ask for.'],
      ['shadow', 1, 'Shadow a physician assistant.'],
      ['prereq', 2, 'Plan the usual courses: anatomy, physiology, microbiology, biochemistry, organic chemistry, statistics, psychology.'],
      ['test', 3, 'Check which test each program asks for; some ask for none.']
    ],
    sci: [
      ['lab', 1, 'Ask a faculty member about helping in a lab or on field work.'],
      ['notebook', 1, 'Keep a careful lab notebook. It becomes your evidence.'],
      ['poster', 2, 'Present a poster or talk about your project.'],
      ['mentor', 3, 'Plan graduate school letters from the people who supervised your research.']
    ],
    unsure: [
      ['two', 1, 'Shadow or talk with people in two different health or science careers.']
    ]
  };

  // Items every career goal has: kept as "all.<step>" so they survive a change of goal. Same rule in goal.js and kit.js.
  var SHARED = ['adviser', 'gpa', 'faculty', 'record', 'story', 'summer'];
  var ONGOING = ['clin', 'shadow', 'service', 'hours', 'hands', 'lab', 'record', 'story', 'notebook'];
  var TERMLY = ['gpa', 'faculty'];
  function kindOf(step) { return ONGOING.indexOf(step) >= 0 ? 'ongoing' : TERMLY.indexOf(step) >= 0 ? 'term' : 'once'; }
  function keyOf(step, goal) { return (SHARED.indexOf(step) >= 0 ? 'all' : goal || 'unsure') + '.' + step; }
  // Jan to May spring, Jun to Aug summer, Sep to Dec fall
  function term() { var d = new Date(), m = d.getMonth(); return (m < 5 ? 'spring' : m < 8 ? 'summer' : 'fall') + d.getFullYear(); }
  function termName() { return term().replace(/(\d+)$/, ' $1'); }
  // copies old "<goal>.<step>" marks of shared items to "all.<step>"; the old ones are left in place. True if anything changed.
  function migrate(v) {
    var changed = false, done = v.done = v.done || {}, due = v.due || {}, names = v.dueName || {};
    var goals = [v.goal || 'unsure', 'md', 'dent', 'pharm', 'pa', 'sci', 'unsure'];
    SHARED.forEach(function (step) {
      var all = 'all.' + step;
      if (done[all] === undefined && goals.some(function (g) { return done[g + '.' + step]; })) { done[all] = 1; changed = true; }
      if (due[all] === undefined) {
        var from = goals.map(function (g) { return g + '.' + step; }).filter(function (k) { return due[k]; });
        // the date under the goal now chosen, otherwise the earliest
        var k = from[0] === goals[0] + '.' + step ? from[0] : from.sort(function (a, b) { return due[a].localeCompare(due[b]); })[0];
        if (k) { v.due = due; due[all] = due[k]; if (names[k]) { v.dueName = names; names[all] = names[k]; } changed = true; }
      }
    });
    // a term item: the tick belongs to one term. done["all.gpa"] only mirrors this term, for pages that read it.
    TERMLY.forEach(function (step) {
      var all = 'all.' + step, has = Object.keys(done).some(function (k) { return k.indexOf(all + '@') === 0; });
      // a tick saved before terms were stamped was made in fall 2026, whenever it is first read
      if (!has) { if (!done[all]) return; done[all + '@fall2026'] = 1; changed = true; }
      var now = done[all + '@' + term()] ? 1 : 0;
      if (done[all] !== now) { done[all] = now; changed = true; }
    });
    return changed;
  }
  // written a few seconds late, so sync.js can first bring down a newer copy from the account
  setTimeout(function () {
    try { var v = JSON.parse(localStorage.getItem('bios102v2.goal')); if (v && migrate(v)) localStorage.setItem('bios102v2.goal', JSON.stringify(v)); } catch (e) {}
  }, 5000);

  function read() { try { var v = JSON.parse(localStorage.getItem(KEY)); return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; } }
  var S = read(); migrate(S);
  var list = [];
  function save() { localStorage.setItem(KEY, JSON.stringify(S)); }
  function el(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  var HOURS = { clin: 'clinical', shadow: 'shadow', service: 'service', hours: 'clinical', see: 'work', hands: 'other', lab: 'research' };
  function stored(k) { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } }
  function today() { var d = new Date(); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); }
  function short(iso) { return new Date(iso + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); }
  // what is on record for a line: hours, kit rows, log entries, the date of the last one and the weeks with any
  function record(step) {
    var kit = stored('bios102v2.kit')[step] || {}, rows = kit.rows || {}, entries = stored('bios102v2.log').entries || {};
    var r = { h: 0, count: 0, last: '', weeks: 0, n: { who: 0, course: 0, note: 0 }, dates: [], filled: false }, weeks = {};
    var seen = function (d) {
      r.count++;
      if (!d) return;
      r.dates.push(d);
      if (d > r.last) r.last = d;
      var t = new Date(d + 'T12:00:00');
      t.setDate(t.getDate() - (t.getDay() + 6) % 7);
      weeks[t.toDateString()] = 1;
    };
    Object.keys(rows).forEach(function (k) { var x = rows[k]; if (x.del) return; r.n[x.who ? 'who' : x.course ? 'course' : 'note']++; seen(x.date); });
    Object.keys(entries).forEach(function (k) { var e = entries[k]; // a Done press counts only for the line it was matched to, never for the résumé
      if (e.del || (e.done ? step === 'record' || e.step !== step : step !== 'record' && e.kind !== HOURS[step])) return; r.h += +e.hours || 0; seen(e.date); });
    // course plan, test plan and transcript numbers are kept as fields, not rows
    r.filled = Object.keys(kit.f || {}).some(function (k) { var x = kit.f[k]; return k !== 'say' && x && (typeof x !== 'object' || x.term || (x.s && x.s !== 'Not yet')); });
    r.weeks = Object.keys(weeks).length;
    return r;
  }
  function termStart() { var t = term(); return t.slice(-4) + (t.indexOf('spring') === 0 ? '-01-01' : t.indexOf('summer') === 0 ? '-06-01' : '-09-01'); }
  function info(x, goal) {
    var step = x[0], id = keyOf(step, goal), kind = kindOf(step), r = record(step), state;
    var at = (S.at || {})[id] || '', note = (S.note || {})[id] || '';
    if (kind === 'ongoing') {
      var idle = r.last ? Math.round((new Date(today() + 'T12:00:00') - new Date(r.last + 'T12:00:00')) / 864e5) : 0;
      state = r.count ? (idle >= 30 ? 'slipping' : 'going') : S.done[id] ? 'said' : 'new';
    } else if (kind === 'term') {
      var backed = step === 'gpa' ? r.count || r.filled : r.dates.some(function (d) { return d >= termStart(); });
      state = S.done[id + '@' + term()] ? (backed ? 'done' : 'said') : 'open';
    } else state = S.done[id] ? (at || note || r.count || r.filled ? 'done' : 'said') : 'open';
    var due = (S.due || {})[id] || '';
    // a date left over from an earlier, ticked term does not make the new term overdue
    if (kind === 'term' && due < termStart() && Object.keys(S.done).some(function (k) { return k.indexOf(id + '@') === 0 && S.done[k]; })) due = '';
    if (state === 'done' || state === 'said') due = '';
    return { id: id, step: step, kind: kind, text: x[2], link: '/BIOS102/step.html?s=' + step, year: x[1], state: state, due: due, r: r, at: at, note: note };
  }

  function item(i) {
    var r = i.r, out = [];
    if (i.kind === 'ongoing') {
      out.push({ going: 'Going', slipping: '<b class="late">Slipping</b>', said: 'You said so', 'new': 'Not started' }[i.state]);
      if (r.h) out.push(Math.round(r.h * 10) / 10 + ' h');
      if (r.last) out.push('last ' + short(r.last));
      if (r.weeks) out.push(r.weeks + (r.weeks > 1 ? ' weeks' : ' week') + ' active');
    } else {
      if (i.kind === 'term') out.push((i.state === 'open' ? 'open for ' : 'ticked for ') + termName());
      if (i.state === 'said') out.push('you said so');
      if (i.at) out.push(short(i.at));
      if (i.note) out.push(esc(i.note));
      if (r.h) out.push(Math.round(r.h * 10) / 10 + ' h');
      [['who', 'contact'], ['course', 'course'], ['note', 'note']].forEach(function (t) { if (r.n[t[0]]) out.push(r.n[t[0]] + ' ' + t[1] + (r.n[t[0]] > 1 ? 's' : '')); });
      if (r.last) out.push('last ' + short(r.last));
    }
    if (i.due) out.push(i.due < today() ? '<b>set for ' + short(i.due) + '</b>' : '<b>due ' + short(i.due) + '</b>');
    var text = esc(i.text) + (out.length ? '<small class="rec">' + out.join(' · ') + '</small>' : '');
    return '<li>' + (i.kind === 'ongoing' ? '<div class="txt">' + text + '</div>'
      : '<label><input type="checkbox" data-id="' + i.id + '"' + (i.state === 'open' ? '' : ' checked') + '> ' + text + '</label>') +
      ' <a href="' + i.link + '" aria-label="' + (i.kind === 'ongoing' ? 'Log it' : 'Open') + ': ' + esc(i.text) + '">' + (i.kind === 'ongoing' ? 'Log it' : 'Open') + ' ›</a></li>';
  }

  function heading(now) {
    var tick = now.filter(function (i) { return i.kind !== 'ongoing'; }), on = now.filter(function (i) { return i.kind === 'ongoing'; });
    var n = function (l, s) { return l.filter(function (i) { return s.indexOf(i.state) >= 0; }).length; };
    var out = ['Work on now'];
    if (tick.length) out.push(n(tick, ['done', 'said']) + ' of ' + tick.length + ' ticked');
    if (on.length) out.push(n(on, ['going']) + ' of ' + on.length + ' ongoing going');
    if (n(on, ['slipping'])) out.push(n(on, ['slipping']) + ' slipping');
    if (n(on, ['said'])) out.push(n(on, ['said']) + ' on your word');
    return out.join(' · ');
  }

  // never write over a newer copy: a step page, another tab or the account may have saved since the last draw
  function fresh() { S = read(); migrate(S); }

  function draw() {
    fresh();
    // a redraw keeps what is being typed and where the keyboard is
    var typed = el('wonName') ? el('wonName').value : '', active = document.activeElement, at = active && (active.id === 'wonName' ? '#wonName' : active.getAttribute('data-id') && 'input[data-id="' + active.getAttribute('data-id') + '"]');
    el('goal').value = S.goal || '';
    el('year').value = S.year || '1';
    var key = S.goal || 'unsure', year = +(S.year || 1);
    var all = TRACK[key].concat(COMMON).map(function (x) { return info(x, key); });
    var now = all.filter(function (i) { return i.year <= year; }), next = all.filter(function (i) { return i.year > year; });
    list = now.concat(next);
    // closed to start with on a phone; stays as the student left it
    var open = el('coming') ? el('coming').open : window.matchMedia('(min-width:601px)').matches;
    el('todo').innerHTML = '<div class="card"><h3>' + heading(now) + '</h3><ul>' + now.map(item).join('') + '</ul></div>' +
      '<details class="card" id="coming"' + (open ? ' open' : '') + '><summary><h3>Coming next</h3></summary><ul>' + (next.length ? next.map(item).join('') : '<li>Keep going with your list.</li>') + '</ul></details>';
    el('summer').innerHTML = S.won
      ? '<p><b>Congratulations: ' + esc(S.won) + '</b></p><div class="links"><a href="/BIOS102/summer.html">Open Summer Plan</a><button type="button" id="unwon">Change</button></div>'
      : '<form id="won"><input class="wide" id="wonName" required maxlength="120" placeholder="I have been accepted to…" aria-label="I have been accepted to"><button class="wide" type="submit">Open Summer Plan</button></form>';
    if (el('won')) el('won').onsubmit = function (e) { e.preventDefault(); fresh(); S.won = el('wonName').value.trim(); if (S.won) { save(); draw(); } };
    if (el('unwon')) el('unwon').onclick = function () { fresh(); S.won = ''; save(); draw(); };
    if (typed && el('wonName')) el('wonName').value = typed;
    var back = at && document.querySelector(at);
    if (back) back.focus();
    window.dispatchEvent(new Event('mypath-draw'));
  }

  window.MyPath = {
    // tick a line from the This week card; ongoing lines have no tick. Returns the hours-log kind for the line.
    done: function (id) {
      var step = id.split('.')[1], kind = kindOf(step);
      if (kind !== 'ongoing') { S = read(); migrate(S); if (kind === 'term') S.done[id + '@' + term()] = 1; S.done[id] = 1; save(); draw(); }
      return HOURS[step] || 'other';
    },
    // takes back a tick that done() made
    untick: function (id) {
      fresh();
      if (kindOf(id.split('.')[1]) === 'term') S.done[id + '@' + term()] = 0;
      S.done[id] = 0; save(); draw();
    },
    items: function () {
      return list.map(function (i) { return { id: i.id, step: i.step, kind: i.kind, text: i.text, link: i.link, year: i.year, state: i.state, due: i.due }; });
    }
  };

  // what the current programs on this site ask for, counted from the Application Hub's own list
  function asks() {
    var P = (window.AP_PROGRAMS || []).filter(function (p) { return /^(open|upcoming|check|notannounced)$/.test(p.status); });
    if (!P.length) return;
    var n = function (f) { return P.filter(f).length; };
    var has = function (re) { return function (p) { return re.test((p.materials || []).join(' ')); }; };
    el('asks').innerHTML = '<li>' + n(function (p) { return p.recs >= 2; }) + ' ask for two or more recommendation letters</li>' +
      '<li>' + n(has(/transcript/i)) + ' list a transcript</li>' +
      '<li>' + n(has(/essay|statement/i)) + ' list an essay or personal statement</li>' +
      '<li>' + n(function (p) { return p.req && p.req.gpa; }) + ' set a minimum GPA, most often 3.0</li>' +
      '<li>' + n(function (p) { return p.req && p.req.years; }) + ' take only second year students or above</li>';
    el('askN').textContent = P.length;
  }

  el('goal').innerHTML = '<option value="">choose your goal</option>' + Object.keys(GOALS).map(function (k) { return '<option value="' + k + '">' + GOALS[k] + '</option>'; }).join('');
  el('goal').onchange = function () { fresh(); S.goal = this.value; save(); draw(); };
  el('year').onchange = function () { fresh(); S.year = this.value; save(); draw(); };
  el('todo').onchange = function (e) {
    var id = e.target.getAttribute('data-id'), v = e.target.checked ? 1 : 0;
    if (!id) return;
    fresh();
    if (kindOf(id.split('.')[1]) === 'term') S.done[id + '@' + term()] = v;
    S.done[id] = v; save(); draw();
    var box = el('todo').querySelector('input[data-id="' + id + '"]');
    if (box) box.focus();
  };
  var style = document.createElement('style');
  style.textContent = '#todo .txt{flex:1}';
  document.head.appendChild(style);
  window.addEventListener('bios-log', draw);
  window.addEventListener('mypath-next', draw);
  window.addEventListener('pageshow', draw);
  window.addEventListener('storage', function (e) { if (!e.key || e.key.indexOf('bios102v2.') === 0) draw(); });
  draw();
  asks();
})();
