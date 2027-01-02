/* NOETUNI: from "your cell" to graduation. Courses, terms and prerequisites come from /BIOS102/catalog.js
   (2026-2027 UW-Parkside catalog); the sample plans from /BIOS102/students.js. Everything the student chooses
   stays on this device: the key starts bios102 (so "Clear my work" removes it) and is not bios102v2 (never synced). */
(function () {
  'use strict';
  var KEY = 'bios102device.noetuni2';
  var ORDER = ['F2026', 'S2027', 'M2027', 'F2027', 'S2028', 'M2028', 'F2028', 'S2029', 'M2029', 'F2029', 'S2030'];
  var NOW = 'S2027';
  var YEARS = [
    { terms: ['F2026', 'S2027', 'M2027'], stage: 'Notice', say: 'I know how I learn and what throws me.', icon: 'eye' },
    { terms: ['F2027', 'S2028', 'M2028'], stage: 'Question', say: 'I ask why, and I ask for help early.', icon: 'circle-question' },
    { terms: ['F2028', 'S2029', 'M2029'], stage: 'Test', say: 'I try my ideas in labs and with people, and I revise.', icon: 'flask' },
    { terms: ['F2029', 'S2030'], stage: 'Create', say: 'I can explain it, teach it and choose what is next.', icon: 'wand-magic-sparkles' }
  ];
  var TRACKS = {
    med: { name: 'Doctor', icon: 'stethoscope', exam: 'MCAT', after: 'Medical school', apply: 'Take the MCAT in spring 2029 and apply that summer.' },
    pa: { name: 'Physician assistant', icon: 'user-doctor', exam: 'PA admissions', after: 'PA school', apply: 'PA programs want patient-care hours: start them in year 2. Check each program for its tests and courses.' },
    dental: { name: 'Dentist', icon: 'tooth', exam: 'DAT', after: 'Dental school', apply: 'Shadow a dentist early. Take the DAT before you apply. Check each school for its courses.' },
    pharm: { name: 'Pharmacist', icon: 'prescription-bottle-medical', exam: 'Pharmacy application', after: 'Pharmacy school', apply: 'Work or volunteer in a pharmacy. Check each school for its courses.' },
    nurse: { name: 'Nurse', icon: 'user-nurse', exam: 'Nursing admission', after: 'the nursing license exam', apply: 'Nursing courses open only after admission to the major, and admission is not automatic. Meet the nursing adviser this term.' }
  };
  // nursing: the pre-nursing and major courses on the consortial program's catalog page, in one possible order
  var NURSE = {
    F2026: 'MATH 111,ENGL 101,PSYC 101,CHEM 115', S2027: 'BIOS 102,CHEM 215,BIOS 105,PSYC 210', F2027: 'BIOS 106,BIOS 202,NURS 101,SOCA 101', S2028: 'BIOS 190,ENGL 201',
    F2028: 'NURS 351,NURS 352,NURS 353,NURS 354,NURS 398,NURS 399', S2029: 'NURS 400,NURS 419,NURS 420,NURS 421,NURS 422,NURS 423',
    F2029: 'NURS 431,NURS 432,NURS 433,NURS 434,NURS 435', S2030: 'NURS 476,NURS 477,NURS 478,NURS 480'
  };
  var LIFE = [
    { id: 'job', q: 'A job?', opts: [['none', 'No job', 0], ['some', 'Under 10 h', 8], ['half', '10 to 20 h', 15], ['lots', 'Over 20 h', 28]] },
    { id: 'travel', q: 'Getting to campus?', opts: [['on', 'I live on campus', 0], ['near', 'Short drive', 3], ['far', 'Long drive', 8]] },
    { id: 'care', q: 'Caring for someone?', opts: [['no', 'No', 0], ['yes', 'Yes', 12]] },
    { id: 'team', q: 'On a sports team?', opts: [['no', 'No', 0], ['yes', 'Yes', 20]] },
    { id: 'plans', q: 'Someone whose time or plans you plan around?', opts: [['no', 'No', 0], ['yes', 'Yes', 0]] },
    { id: 'charge', q: 'You recharge…', opts: [['people', 'With people', 0], ['alone', 'On my own', 0]] },
    { id: 'style', q: 'You like…', opts: [['set', 'A set plan', 0], ['room', 'Room to change', 0]] }
  ];
  var LIKE_WHO = { 'People': 'avery', 'Community': 'avery', 'Listening': 'avery', 'Asking questions': 'avery', 'Art': 'jordan', 'Anatomy': 'jordan', 'Drawing': 'jordan', 'Noticing details': 'jordan', 'Useful work': 'casey', 'Staying calm': 'casey', 'Caring for people': 'casey', 'Puzzles': 'riley', 'Labs': 'riley', 'Finishing things': 'riley', 'Music': 'morgan', 'Moving': 'morgan', 'Making people laugh': 'morgan' };
  var STEP = {
    'Math': 'Go to math tutoring in week 1, before you are lost.', 'Timed tests': 'Practice with a timer once a week, short and small.',
    'Chemistry': 'Go to chemistry tutoring in week 1. Work a few problems every week.', 'Physics': 'Go to physics tutoring in week 1. Draw each problem before you calculate.',
    'Not knowing the rules': 'Read each syllabus once and put every due date on your calendar.', 'Studying alone': 'Find one study partner in each science class.',
    'No time': 'Block two study hours on your calendar like a class.', 'Speaking up': 'Ask one question a week, even a small one.',
    'Writing about myself': 'Keep three lines a week about what you did. It becomes your essay.', 'Sitting still': 'Study in 25-minute rounds and stand up between them.',
    'Getting started': 'Do the first five minutes only. Then decide.'
  };

  var root, S, picked, step = 0, sel = null, grow = null;
  var SEMS = ['F2026', 'S2027', 'F2027', 'S2028', 'F2028', 'S2029', 'F2029', 'S2030'];
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function ic(n) { return '<i class="fa-solid fa-' + n + '" aria-hidden="true"></i>'; }
  function label(k) { return ({ F: 'Fall ', S: 'Spring ', M: 'Summer ' })[k[0]] + k.slice(1); }
  function course(code) {
    var c = window.Catalog.courses.filter(function (x) { return x[0] === code; })[0];
    return c ? { code: c[0], title: c[1], cr: c[2], terms: c[4] || '', pre: c[6] || '' } : { code: code, title: code, cr: 3, terms: '', pre: '' };
  }
  function offered(c, term) {
    if (!c.terms || /yearly/i.test(c.terms)) return true;
    var season = { F: 'Fall', S: 'Spring', M: 'Summer' }[term[0]], y = +term.slice(1);
    if (c.terms.indexOf(season) < 0) return false;
    if (/odd years/i.test(c.terms)) return y % 2 === 1;
    if (/even years/i.test(c.terms)) return y % 2 === 0;
    return true;
  }
  // prerequisites this plan puts too late. A clause with "or" is met by any one course; placement and recommendations are not checked.
  function early(code, k) {
    var c = course(code), out = [], now = ORDER.indexOf(k), together = /concurrent/i.test(c.pre);
    c.pre.split(';').forEach(function (part) {
      if (/recommended|placement|proficiency/i.test(part)) return;
      part = part.replace(/,?\s*or (the )?(equivalent|consent).*$/i, '');
      (/\bor\b/i.test(part) ? [part] : part.split(/,|\band\b/)).forEach(function (clause) {
        var late = [], met = false;
        (clause.match(/[A-Z]{2,4} \d{3}/g) || []).forEach(function (need) {
          var at = ORDER.filter(function (t) { return S.plan[t].indexOf(need) >= 0; })[0];
          if (!at || need === code) return;
          var d = ORDER.indexOf(at) - now;
          if (d < 0 || (d === 0 && together)) met = true; else late.push(need);
        });
        if (!met) late.forEach(function (n) { if (out.indexOf(n) < 0) out.push(n); });
      });
    });
    return out;
  }
  function sample() {
    var n = {}, best = 'riley';
    [].concat(picked[0], picked[1]).forEach(function (t) { var w = LIKE_WHO[t]; if (w) n[w] = (n[w] || 0) + 1; });
    Object.keys(n).forEach(function (w) { if (n[w] > (n[best] || 0)) best = w; });
    return window.Students.filter(function (s) { return s.id === best; })[0];
  }
  function freshPlan(track) {
    var p = {}, src = sample().plans.first.terms;
    ORDER.forEach(function (k) {
      var list = track === 'nurse' ? NURSE[k] : src[k] && src[k][0];
      p[k] = list ? list.split(',') : [];
    });
    return p;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify({ v: 1, S: S, picked: picked })); } catch (e) { /* storage blocked: the plan lasts until the page closes */ } }
  function hours(k) {
    var cr = S.plan[k].reduce(function (a, c) { return a + course(c).cr; }, 0);
    var other = LIFE.reduce(function (a, q) { var o = q.opts.filter(function (x) { return x[0] === S.life[q.id]; })[0]; return a + (o ? o[2] : 0); }, 0);
    return { cr: cr, week: cr * 3 + other, other: other };
  }

  // ---- screens ----
  function reveal() {
    var like = picked[0].slice(0, 3), good = picked[1].slice(0, 2);
    return '<div class="jc center"><p class="kick">' + ic('dna') + ' No one else has your mix</p><h2>You are <em>Noetuni</em>.</h2>' +
      '<p>' + (like.length ? 'You are drawn to <b>' + like.map(esc).join(', ').toLowerCase() + '</b>. ' : '') + (good.length ? 'You already bring <b>' + good.map(esc).join(' and ').toLowerCase() + '</b>.' : '') + '</p>' +
      '<p class="dim">Next is one possible four years. It can be done, and it is yours to change.</p></div>';
  }
  function tracks() {
    return '<div class="jc center"><h2>Where might you be headed?</h2><div class="orbs">' + Object.keys(TRACKS).map(function (k) {
      return '<button type="button" class="orb' + (S.track === k ? ' on' : '') + '" data-track="' + k + '"><span>' + ic(TRACKS[k].icon) + '</span>' + TRACKS[k].name + '</button>';
    }).join('') + '</div><p class="dim">You can change your mind. Many students do.</p></div>';
  }
  function life() {
    return '<div class="jc center"><h2>Your life, around the classes</h2><p class="dim">Optional. It stays on this device.</p><div class="asks">' + LIFE.map(function (q) {
      return '<div class="ask"><b>' + q.q + '</b><div>' + q.opts.map(function (o) { return '<button type="button" class="chip' + (S.life[q.id] === o[0] ? ' on' : '') + '" data-life="' + q.id + ':' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</div></div>';
    }).join('') + '</div></div>';
  }
  function classes(k) {
    var h = hours(k), past = ORDER.indexOf(k) < ORDER.indexOf(NOW);
    return '<section class="term"><h3>' + label(k) + '<small>' + h.cr + ' credits' + (h.cr > 18 ? ' · too many' : '') + '</small></h3><div class="cl">' + S.plan[k].map(function (code) {
      var c = course(code), id = k + '|' + code, bad = !offered(c, k), soon = early(code, k);
      return '<button type="button" class="course' + (sel === id ? ' on' : '') + (bad || soon.length ? ' bad' : '') + '" data-course="' + esc(id) + '" title="' + esc(c.title) + '"><b>' + esc(code) + '</b></button>' +
        (sel === id ? '<div class="detail"><p><b>' + esc(c.title) + '</b> · ' + c.cr + ' credits · offered: ' + esc(c.terms || 'see catalog') + (bad ? ' <b>(not offered this term)</b>' : '') + '</p>' + (soon.length ? '<p><b>Check the order:</b> ' + soon.join(', ') + ' should come first.</p>' : '') + (c.pre ? '<p>Needs first: ' + esc(c.pre) + '</p>' : '') +
          (past ? '' : '<p><button type="button" class="chip" data-move="-1">← earlier</button> <button type="button" class="chip" data-move="1">later →</button></p>') + '</div>' : '');
    }).join('') + (S.plan[k].length ? '' : '<p class="dim">Open.</p>') + '</div></section>';
  }
  function week(k) {
    var h = hours(k), school = h.cr * 3, sleep = 56, free = Math.max(0, 168 - sleep - h.week);
    var bar = function (n, c, name) { return n ? '<i style="flex:' + n + ';background:' + c + '" title="' + name + '">' + (n > 11 ? n : '') + '</i>' : ''; };
    return '<section class="card"><div class="week">' + bar(sleep, '#5b6ee1', 'Sleep') + bar(school, '#2ceaa3', 'Class and study') + bar(h.other, '#ffb13d', 'Job, travel, care, team') + bar(free, '#ff5f7e', 'Yours') + '</div>' +
      '<p class="key"><span style="--k:#5b6ee1">sleep</span><span style="--k:#2ceaa3">class and study</span>' + (h.other ? '<span style="--k:#ffb13d">job, travel, care, team</span>' : '') + '<span style="--k:#ff5f7e">yours ' + free + ' h</span></p>' +
      (h.week > 65 ? '<p class="dim"><b>A very full week.</b> Move a class, or look at work hours.</p>' : '') + '</section>';
  }
  function semester(i) {
    var k = SEMS[i], yr = Math.floor(i / 2), y = YEARS[yr], m = window.Semesters(S.track, k), past = ORDER.indexOf(k) < ORDER.indexOf(NOW), summer = y.terms[2];
    var fear = picked[2][yr % Math.max(1, picked[2].length)];
    var extra = [];
    if (i % 2 === 0) {
      if (fear) extra.push(['mountain', 'Your hard part: ' + fear, STEP[fear]]);
      if (S.life.charge || S.life.style) extra.push(['bolt', 'How you work', [S.life.charge === 'people' ? 'Study with one or two others.' : S.life.charge === 'alone' ? 'Study on your own first, then check with one person.' : '', S.life.style === 'set' ? 'Put your study times on the calendar now.' : S.life.style === 'room' ? 'Set two fixed study times and leave the rest open.' : ''].join(' ')]);
    }
    if (i === 5 && S.life.plans === 'yes') extra.push(['people-arrows', 'Plan it together', 'Before you choose where to apply, talk it through with the people it affects.']);
    return '<div class="jc"><p class="kick">' + ic(y.icon) + ' Year ' + (yr + 1) + ' · ' + y.stage + (k === NOW ? ' · you are here' : past ? ' · behind you' : '') + '</p><h2>' + label(k) + ' <em>' + m.form + '</em></h2>' +
      '<p class="think">“' + m.think + '”</p>' + classes(k) + (summer && i % 2 && S.plan[summer].length ? classes(summer) : '') +
      '<div class="rows">' + m.rows.map(function (r) {
        var id = S.track + '.' + k + '.' + r.id, done = !!(S.done && S.done[id]);
        return '<button type="button" class="row' + (done ? ' done' : '') + '" data-done="' + id + '" aria-pressed="' + done + '"><span>' + ic(done ? 'check' : r.icon) + '</span><span><b>' + r.name + '</b>' + r.text + '</span></button>';
      }).join('') + extra.map(function (e) { return '<div class="row note"><span>' + ic(e[0]) + '</span><span><b>' + esc(e[1]) + '</b>' + esc(e[2]) + '</span></div>'; }).join('') + '</div>' +
      week(k) + '<p class="dim">Tap a line when you have done it: your form gains a light.</p></div>';
  }
  function graduate() {
    var t = TRACKS[S.track], lit = Object.keys(S.done || {}).filter(function (k) { return k.indexOf(S.track + '.') === 0; }).length;
    var path = YEARS.map(function (y, i) { return '<li>' + ic(y.icon) + '<b>' + y.stage + '</b><span>' + y.say + '</span></li>'; }).join('');
    return '<div class="jc center"><p class="kick">' + ic('graduation-cap') + ' May 2030</p><h2>You, <em>graduating</em>.</h2>' +
      '<p>' + (S.track === 'nurse' ? 'A nursing degree from UW–Milwaukee, studied at UW–Parkside' : 'A Biological Sciences degree from UW–Parkside') + '. Next: <b>' + esc(t.after) + '</b>.</p>' +
      '<ol class="arc">' + path + '</ol>' + (lit ? '<p class="dim">' + lit + ' lights earned so far.</p>' : '') + '</div>';
  }
  function whole() {
    return '<div class="jc"><h2>Your whole map</h2><div class="terms all">' + ORDER.filter(function (k) { return S.plan[k].length; }).map(function (k) {
      return '<section class="term"><h3>' + label(k) + '<small>' + hours(k).cr + ' credits</small></h3><p>' + S.plan[k].map(esc).join('<br>') + '</p></section>';
    }).join('') + '</div><p class="dim">A possible plan, saved only on this device. Check it against the current catalog before you register.</p>' +
      '<p class="acts"><button type="button" class="chip" data-print>Print or save as PDF</button> <a class="chip" href="/neotuni/path.html#cal">My calendar</a> <button type="button" class="chip" data-reset>Start my plan over</button></p></div>';
  }

  var SCREENS = [reveal, tracks, life].concat(SEMS.map(function (k, i) { return function () { return semester(i); }; }), [graduate, whole]);
  var NAMES = ['You', 'Direction', 'Life'].concat(SEMS.map(function (k, i) { return 'Year ' + (Math.floor(i / 2) + 1); }), ['Graduation', 'My map']);
  // which form shows behind each screen
  function formFor() { return step < 3 ? 0 : step < 11 ? step - 3 : 8; }

  function draw(keep) {
    var body = root.querySelector('.jbody'), y = body.scrollTop;
    body.innerHTML = SCREENS[step]();
    body.scrollTop = keep ? y : 0;
    root.className = step === SCREENS.length - 1 ? 'map' : step >= 3 && step < 11 ? 'sem' : step === 11 ? 'grad' : 'open';
    grow.sparks = Object.keys(S.done || {}).filter(function (k) { return k.indexOf(S.track + '.') === 0; }).length;
    grow.to(formFor());
    root.querySelector('.jbar span').textContent = NAMES[step] + ' · ' + (step + 1) + ' of ' + SCREENS.length;
    root.querySelector('.jfill').style.width = (step + 1) / SCREENS.length * 100 + '%';
    root.querySelector('[data-next]').hidden = step === SCREENS.length - 1;
    root.querySelector('[data-next]').disabled = step === 1 && !S.track;
  }
  function move(dir) {
    var p = sel.split('|'), from = p[0], code = p[1], c = course(code), i = ORDER.indexOf(from);
    for (i += dir; i >= ORDER.indexOf(NOW) && i < ORDER.length; i += dir) if (offered(c, ORDER[i])) break;
    if (i < ORDER.indexOf(NOW) || i >= ORDER.length) return;
    var to = ORDER[i];
    S.plan[from] = S.plan[from].filter(function (x) { return x !== code; });
    S.plan[to].push(code);
    sel = to + '|' + code;
    var at = SEMS.indexOf(to[0] === 'M' ? 'S' + to.slice(1) : to);
    if (at >= 0) step = 3 + at;
    save(); draw(true);
  }
  function click(e) {
    var b = e.target.closest('button'); if (!b) return;
    var d = b.dataset;
    if (d.track) { if (S.track !== d.track) { S.track = d.track; S.plan = freshPlan(d.track); } save(); draw(true); }
    else if (d.life) { var p = d.life.split(':'); S.life[p[0]] = S.life[p[0]] === p[1] ? undefined : p[1]; save(); draw(true); }
    else if (d.course) { sel = sel === d.course ? null : d.course; draw(true); }
    else if (d.move) move(+d.move);
    else if (d.done) { S.done = S.done || {}; if (S.done[d.done]) delete S.done[d.done]; else S.done[d.done] = 1; save(); draw(true); }
    else if ('next' in d) { step++; sel = null; draw(); }
    else if ('prev' in d) { if (step) { step--; sel = null; draw(); } else { grow.stop(); root.remove(); root = null; window.NOE.back(); } }
    else if ('print' in d) window.print();
    else if ('reset' in d) { try { localStorage.removeItem(KEY); } catch (x) { /* nothing saved */ } S = { life: {}, track: null, plan: null }; step = 1; draw(); }
  }

  window.Journey = {
    steps: STEP,
    start: function (chosen, at) {
      var old = null;
      try { old = JSON.parse(localStorage.getItem(KEY)); } catch (e) { old = null; }
      picked = chosen || (old && old.picked) || [[], [], []];
      S = old && old.S && old.S.track ? old.S : { life: {}, track: null, plan: null };
      sel = null;
      root = document.createElement('div'); root.id = 'journey';
      root.innerHTML = '<div class="jbar"><span></span><div><b class="jfill"></b></div></div><div class="jmain"><canvas class="jform" aria-hidden="true"></canvas><div class="jbody"></div></div><nav><button type="button" data-prev>← back</button><button type="button" data-next class="go">next →</button></nav>';
      root.addEventListener('click', click);
      document.body.appendChild(root);
      grow = window.Grow(root.querySelector('canvas'));
      step = at ? SCREENS.length - 1 : 0;
      draw();
    },
    saved: function () { try { var o = JSON.parse(localStorage.getItem(KEY)); return !!(o && o.S && o.S.track); } catch (e) { return false; } }
  };
})();
