/* My Path: the student's career goal, what to build for later applications, and the acceptance that opens Summer Plan.
   Kept in bios102v2.goal, so sync.js carries it with the account. */
(function () {
  'use strict';
  var KEY = 'bios102v2.goal';
  var UWP = 'https://www.uwp.edu/learn/programs/';
  var GOALS = {
    md: 'Doctor (MD or DO)', dent: 'Dentist', pharm: 'Pharmacist', pa: 'Physician Assistant',
    sci: 'Basic science researcher', unsure: 'Not sure yet'
  };
  // [id, first year to work on it, text, link, link words]
  var COMMON = [
    ['adviser', 1, 'Meet the UW–Parkside pre-health adviser and plan your courses.', UWP + 'premedicine/', 'Pre-health contact'],
    ['gpa', 1, 'Protect your science grades from the first semester.', '/BIOS102/my-grades.html', 'My Grades'],
    ['faculty', 1, 'Get to know two faculty members well enough that they could write you a letter.', '/BIOS102/research-match.html', 'Research Match'],
    ['record', 1, 'Start a résumé and a log of hours: where, what you did, who supervised you.'],
    ['story', 1, 'Write a few lines on why you want this career. Add to them each semester.'],
    ['summer', 2, 'Choose summer research programs you qualify for and apply when you are ready.', '/BIOS102/apply.html', 'Application Hub']
  ];
  var TRACK = {
    md: [
      ['clin', 1, 'Start clinical experience you can stay with for a semester or more.', 'https://students-residents.aamc.org/getting-experience/get-experience-medical-field', 'AAMC on experience'],
      ['shadow', 1, 'Ask to shadow a physician. It can take time to get permission.'],
      ['service', 1, 'Pick one community service commitment and keep it.'],
      ['prereq', 2, 'Map your prerequisites with your adviser: biology, general and organic chemistry, physics, biochemistry.'],
      ['test', 2, 'Decide with your adviser when you will take the MCAT.']
    ],
    dent: [
      ['shadow', 1, 'Shadow a dentist, more than one if you can.'],
      ['service', 1, 'Keep a community service commitment.'],
      ['hands', 1, 'Practice something that builds fine hand skill, and note it.'],
      ['prereq', 2, 'Plan at least a year each of biology, general chemistry, organic chemistry and physics.', 'https://www.adea.org/godental/Apply/admissions-process', 'ADEA on admission'],
      ['test', 3, 'Take the Dental Admission Test at least a year before you want to start dental school.', UWP + 'dental/', 'Parkside pre-dental']
    ],
    pharm: [
      ['early', 1, 'Ask about the Rosalind Franklin pharmacy agreement: for Biological Sciences majors, apply after year 2 and, if accepted, start the Pharm.D. after year 3.', UWP + 'pharmacy.cfm', 'Parkside pre-pharmacy'],
      ['see', 1, 'See the work up close: talk with a pharmacist, volunteer or work in a pharmacy.'],
      ['prereq', 1, 'Check the courses each pharmacy school requires. The PCAT is no longer used.', 'https://www.pharmcas.org/application-instructions/standardized-tests', 'PharmCAS on tests']
    ],
    pa: [
      ['hours', 1, 'Start patient care hours now. Programs ask for anything from none to 1,000 or more.', 'https://paeaonline.org/', 'PA programs'],
      ['shadow', 1, 'Shadow a physician assistant.'],
      ['prereq', 2, 'Plan the usual courses: anatomy, physiology, microbiology, biochemistry, organic chemistry, statistics, psychology.'],
      ['test', 3, 'Check which test each program asks for; some ask for none.']
    ],
    sci: [
      ['lab', 1, 'Ask a faculty member about helping in a lab or on field work.', '/BIOS102/research-match.html', 'Research Match'],
      ['notebook', 1, 'Keep a careful lab notebook. It becomes your evidence.'],
      ['poster', 2, 'Present a poster or talk about your project.'],
      ['mentor', 3, 'Plan graduate school letters from the people who supervised your research.']
    ],
    unsure: [
      ['two', 1, 'Shadow or talk with people in two different health or science careers.']
    ]
  };

  function read() { try { var v = JSON.parse(localStorage.getItem(KEY)); return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; } }
  var S = read(); S.done = S.done || {};
  function save() { localStorage.setItem(KEY, JSON.stringify(S)); }
  function el(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  var HOURS = { clin: 'clinical', shadow: 'shadow', service: 'service', hours: 'clinical', see: 'work', hands: 'other', lab: 'research' };
  function stored(k) { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch (e) { return {}; } }
  function today() { var d = new Date(); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); }
  function short(iso) { return new Date(iso + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); }
  // hours, contacts, notes, courses, last entry and due date already recorded for a line
  function record(step, id) {
    var rows = (stored('bios102v2.kit')[step] || {}).rows || {}, entries = stored('bios102v2.log').entries || {};
    var h = 0, last = '', n = { who: 0, course: 0, note: 0 }, out = [];
    var seen = function (d) { if (d && d > last) last = d; };
    Object.keys(rows).forEach(function (k) { var r = rows[k]; if (r.del) return; n[r.who ? 'who' : r.course ? 'course' : 'note']++; seen(r.date); });
    Object.keys(entries).forEach(function (k) { var e = entries[k]; if (e.del || e.kind !== HOURS[step]) return; h += +e.hours || 0; seen(e.date); });
    if (h) out.push(Math.round(h * 10) / 10 + ' h');
    [['who', 'contact'], ['course', 'course'], ['note', 'note']].forEach(function (t) { if (n[t[0]]) out.push(n[t[0]] + ' ' + t[1] + (n[t[0]] > 1 ? 's' : '')); });
    if (last) out.push('last ' + short(last));
    var due = (S.due || {})[id];
    if (due && !S.done[id]) out.push(due < today() ? '<b class="late">overdue ' + short(due) + '</b>' : '<b>due ' + short(due) + '</b>');
    return out.length ? '<small class="rec">' + out.join(' · ') + '</small>' : '';
  }

  function item(x) {
    var id = (S.goal || 'unsure') + '.' + x[0];
    return '<li><label><input type="checkbox" data-id="' + id + '"' + (S.done[id] ? ' checked' : '') + '> ' + esc(x[2]) + record(x[0], id) + '</label>' +
      ' <a href="/BIOS102/step.html?s=' + x[0] + '">Open ›</a></li>';
  }

  function draw() {
    el('goal').value = S.goal || '';
    el('year').value = S.year || '1';
    var key = S.goal || 'unsure', year = +(S.year || 1), all = TRACK[key].concat(COMMON);
    var now = all.filter(function (x) { return x[1] <= year; }), next = all.filter(function (x) { return x[1] > year; });
    var done = now.filter(function (x) { return S.done[key + '.' + x[0]]; }).length;
    el('todo').innerHTML = '<div class="card"><h3>Work on now · ' + done + ' of ' + now.length + ' done</h3><ul>' + now.map(item).join('') + '</ul></div>' +
      '<div class="card"><h3>Coming next</h3><ul>' + (next.length ? next.map(item).join('') : '<li>Keep going with your list.</li>') + '</ul></div>';
    el('summer').innerHTML = S.won
      ? '<p><b>Congratulations: ' + esc(S.won) + '</b></p><div class="links"><a href="/BIOS102/summer.html">Open Summer Plan</a><button type="button" id="unwon">Change</button></div>'
      : '<form id="won"><input class="wide" id="wonName" required maxlength="120" placeholder="I have been accepted to…" aria-label="I have been accepted to"><button class="wide" type="submit">Open Summer Plan</button></form>';
    if (el('won')) el('won').onsubmit = function (e) { e.preventDefault(); S.won = el('wonName').value.trim(); if (S.won) { save(); draw(); } };
    if (el('unwon')) el('unwon').onclick = function () { S.won = ''; save(); draw(); };
  }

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
  el('goal').onchange = function () { S.goal = this.value; save(); draw(); };
  el('year').onchange = function () { S.year = this.value; save(); draw(); };
  el('todo').onchange = function (e) { var id = e.target.getAttribute('data-id'); if (id) { S.done[id] = e.target.checked ? 1 : 0; save(); draw(); } };
  window.addEventListener('bios-log', draw);
  draw();
  asks();
})();
