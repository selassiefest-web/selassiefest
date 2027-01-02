/* NOETUNI: the next four years at Parkside, as a sky. Courses come from the 2026–27 UW-Parkside catalog (read Dec 31, 2026).
   The path, week, picks, passed courses (noetuni.map.v1) and fears (noetuni.fears.v1) stay in this browser. Not official advising. */
(function () {
  'use strict';
  var COURSE = {"MATH 111":["College Algebra I",5,"Fall, Spring","MATH 100 with a grade of C- or better; or appropriate placement"],"CHEM 101":["General Chemistry I",5,"Fall, Spring","MATH 111 or concurrent enrollment; or CHEM 100 with a C or better"],"ENGL 101":["Composition and Reading",3,"Fall, Spring","Placement score or grade of C- or better in ENGL 100"],"BIOS 102":["Organismal Biology",4,"Fall, Spring","MATH 111 or concurrent enrollment; placement into ENGL 100 or higher"],"CHEM 102":["General Chemistry II",4,"Fall, Spring, Summer","CHEM 101, CHEM 103, CHEM 104 or concurrent enrollment"],"CHEM 104":["General Chemistry Lab II",1,"Fall, Spring, Summer","CHEM 103; CHEM 102 or concurrent enrollment"],"PSYC 101":["Introduction to Psychological Science",3,"Fall, Spring","ENGL 100 or concurrent registration"],"MATH 114":["College Algebra II/Trigonometry",5,"Fall, Spring","MATH 111 with C or better; or equivalent, or appropriate placement; not open to those wi…"],"BIOS 101":["Bioscience",4,"Fall, Spring","MATH 111 or concurrent enrollment; placement into ENGL 100 or higher"],"CHEM 321":["Organic Chemistry I",4,"Fall, Spring","CHEM 102, CHEM 104; or CHEM 114"],"SOCA 101":["Introduction to Sociology",3,"Fall, Spring, Summer",""],"CHEM 322":["Organic Chemistry II",4,"Fall, Spring","CHEM 321"],"BIOS 210":["Biostatistics",4,"Fall, Spring","BIOS 101, BIOS 102 and MATH 112, MATH 113 or equivalent"],"BIOS 260":["General Genetics",4,"Fall, Spring","BIOS 101, BIOS 102; BIOS 210 or concurrent registration and CHEM 102, CHEM 104"],"CHEM 323":["Organic Chemistry Lab",2,"Fall, Spring, Summer","CHEM 322 or concurrent registration or consent of instructor"],"BIOS 307":["Biochemical Metabolism",3,"Fall","BIOS 101, BIOS 102 and CHEM 322 or consent of instructor"],"PHYS 105":["College Physics I",5,"Fall","MATH 114 or equivalent"],"BIOS 300":["Human Functional Anatomy",4,"Fall, Spring","BIOS 101 and BIOS 102 or consent of instructor"],"PHYS 106":["College Physics II",5,"Spring","PHYS 105"],"BIOS 303":["Microbiology",4,"Spring","BIOS 260 or consent of instructor"],"BIOS 341":["Human Physiology",4,"Fall","BIOS 210, CHEM 321, or consent of instructor; BIOS 300 recommended"],"PSYC 210":["Introduction to Human Development",3,"Fall, Spring","PSYC 101"],"BIOS 435":["Experimental Methods/Biochemistry Laboratory",2,"Fall, Spring","CHEM 322 and consent of instructor"],"PSYC 360":["Psychopathology",3,"Spring","One of: PSYC 205, PSYC 210, PSYC 220 or PSYC 260"],"CHEM 115":["Chemical Science",4,"Fall","UW-Milwaukee math proficiency or UW-Parkside MATH 104 or MATH 111"],"CHEM 215":["Organic and Biochemistry",4,"Spring","CHEM 102 and CHEM 104 or CHEM 114 or CHEM 115"],"BIOS 105":["Human Physiology and Anatomy I",5,"Fall, Spring",""],"BIOS 106":["Human Physiology and Anatomy II",5,"Fall, Spring","BIOS 105"],"BIOS 202":["General Microbiology",4,"Fall","BIOS 101; BIOS 105 or BIOS 106; CHEM 102 and CHEM 104, or CHEM 115; or consent of instru…"],"NURS 101":["Cultural Diversity in Health Care",3,"Fall, Spring",""],"BIOS 190":["Fundamentals of Human Nutrition",2,"Spring","BIOS 106 and CHEM 215 or concurrent enrollment"],"ENGL 168":["Introduction to Professional Writing",3,"Fall, Spring","ENGL 100 with a C- or better"],"NURS 351":["Professional Role I: Foundations of Professional Practice",2,"Fall","Admission to nursing major"],"NURS 352":["Health and Illness Concepts 1: Introduction",3,"Fall","Admission to nursing major"],"NURS 353":["Clinical Practicum 1: Foundations",3,"Fall","Admission to nursing major"],"NURS 354":["Clinical Nursing Skills 1",1,"Fall, Spring","Advanced to the professional nursing major; NURS 353 or concurrent enrollment"],"NURS 398":["Health Assessment and Promotion in Nursing Practice",3,"Fall","Admission to nursing major"],"NURS 399":["Concepts of Pathophysiology and Pharmacotherapeutics",4,"Fall","Admission to nursing major"],"NURS 400":["Concepts of Pathophysiology and Pharmacotherapeutics II",4,"Spring","NURS 399"],"NURS 419":["Concepts of Evidence-Based Nursing Practice",3,"Spring","NURS 352"],"NURS 420":["Professional Role 2: Provider of Care",2,"Spring","NURS 351"],"NURS 421":["Health and Illness Concepts 2: Acute and Chronic Conditions",3,"Spring","NURS 352"],"NURS 422":["Clinical Practicum 2: Acute and Chronic Conditions",3,"Spring","Enroll in any section; clinical site; TBD"],"NURS 423":["Clinical Nursing Skills 2",1,"Fall, Spring","Advanced to the professional nursing major; NURS 422 or concurrent"],"NURS 431":["Health and Illness Concepts IV: Lifespan",3,"Fall","Admission to nursing major"],"NURS 432":["Health and Illness III: Population Health",3,"Fall","Admission to nursing major"],"NURS 433":["Clinical Practicum 3: Population Health",3,"Fall","Admission to nursing major"],"NURS 434":["Nursing Informatics and Technology",3,"Fall","Admission to nursing major"],"NURS 435":["Concepts of Pathophysiology and Pharmacotherapeutics III",3,"Fall, Spring","Advanced to the professional nursing major; NURS 399, NURS 400; or consent of instructor"],"NURS 476":["Professional Role IV: Leading in Complex Systems",3,"Spring","NURS 432"],"NURS 477":["Health and Illness Concepts V: Complex",3,"Spring","NURS 431, 432"],"NURS 478":["Clinical Practicum IV: Complex Care",6,"Spring","NURS 353, 422 and 433"],"NURS 480":["Transition Into Professional Nursing Practice",3,"Spring","NURS 432"]};
  var SCI = [["Y1 Fall","MATH 111,CHEM 101,ENGL 101"],["Y1 Spring","BIOS 102,CHEM 102,CHEM 104,PSYC 101"],["Y2 Fall","MATH 114,BIOS 101,CHEM 321,SOCA 101"],["Y2 Spring","CHEM 322,BIOS 210,BIOS 260"],["Y2 Summer","CHEM 323"],["Y3 Fall","BIOS 307,PHYS 105,BIOS 300"],["Y3 Spring","PHYS 106,BIOS 303,+"],["Y4 Fall","BIOS 341,PSYC 210,+"],["Y4 Spring","BIOS 435,PSYC 360,+"]], NUR = [["Y1 Fall","MATH 111,ENGL 101,PSYC 101,CHEM 115"],["Y1 Spring","CHEM 215,BIOS 105,PSYC 210,SOCA 101"],["Y2 Fall","BIOS 106,BIOS 202,NURS 101,+"],["Y2 Spring","BIOS 190,ENGL 168,+"],["Y3 Fall","NURS 351,NURS 352,NURS 353,NURS 354,NURS 398,NURS 399"],["Y3 Spring","NURS 400,NURS 419,NURS 420,NURS 421,NURS 422,NURS 423"],["Y4 Fall","NURS 431,NURS 432,NURS 433,NURS 434,NURS 435"],["Y4 Spring","NURS 476,NURS 477,NURS 478,NURS 480"]];
  var TRACKS = {
    med: { name: 'Doctor (pre-med)', plan: SCI, end: 'Medical school', extra: ['Join one club. Meet the pre-health advisor.', 'Volunteer in one place and stay. Shadow a doctor.', 'Research or lead. Take the MCAT in spring. Apply in early summer.', 'Interview. Keep volunteering. Rest before medical school.'], note: 'MCAT in spring of year 3.' },
    pa: { name: 'Physician assistant', plan: SCI, end: 'PA school', extra: ['Get a CNA, EMT or phlebotomy card so your hours are paid.', 'Work patient-care hours. Shadow a PA.', 'Count your hours: most programs want at least 500. Apply when ready.', 'Interview. Keep working patient care.'], note: 'Most PA programs want at least 500 healthcare hours.' },
    dent: { name: 'Dentist', plan: SCI, end: 'Dental school', extra: ['Meet the pre-health advisor. Join one club.', 'Shadow a local dentist. Practice fine hand work.', 'Take the DAT. Apply in early summer.', 'Interview. Keep shadowing.'], note: 'Anatomy, physiology and microbiology help for dental school.' },
    nurs: { name: 'Nurse (RN)', plan: NUR, end: 'Registered nurse', extra: ['Keep prerequisite and science GPA at 2.75 or higher. It is competitive.', 'Apply to the nursing major by January 2. A Medical Terminology course is required. Once admitted, get your CPR card before Year 3 starts.', 'Clinicals begin. Your CPR card must be done before the first day of classes.', 'Finish clinicals. Prepare for the licensing exam.'], note: 'Shared with UW-Milwaukee: your degree is from UWM. Admission is not automatic.' },
    pharm: { name: 'Pharmacist', plan: SCI, end: 'Pharmacy school', extra: ['Meet the pre-health advisor about pharmacy.', 'List five pharmacy schools and their required courses.', 'Volunteer or work in a pharmacy. Apply when your courses match.', 'Interview. Keep your science grades up.'], note: 'Parkside publishes no pharmacy course list. This is the science core: check each school.' }
  };
  var MOVE = { 'Not knowing the rules': 'Read each syllabus once and put every due date on your calendar.', 'Studying alone': 'Find one study partner in each science class.', 'Math': 'Go to math tutoring in week 1, before you are lost.', 'Chemistry': 'Go to chemistry tutoring in week 1. Work a few problems every week.', 'Physics': 'Go to physics tutoring in week 1. Draw each problem before you calculate.', 'Timed tests': 'Practice with a timer once a week, short and small.', 'No time': 'Block two study hours on your calendar like a class.', 'Speaking up': 'Ask one question a week, even a small one.', 'Writing about myself': 'Keep three lines a week about what you did. It becomes your essay.', 'Sitting still': 'Study in 25-minute rounds and stand up between them.', 'Getting started': 'Do the first five minutes only. Then decide.' };
  var KEY = 'noetuni.map.v1', FEARS = 'noetuni.fears.v1', NS = 'http://www.w3.org/2000/svg';
  var stage = document.getElementById('stage'), ask = document.getElementById('ask'), hint = document.getElementById('hint');
  var S, view = 1, open = false;
  function read(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage is off */ } }
  function load() { S = read(KEY, {}); S.week = S.week || { job: 0, travel: 5, family: 0, sleep: 8, team: 0, play: 20 }; if (S.week.cls === undefined) { S.week.cls = 15; S.week.study = 30; } S.done = S.done || {}; }
  function save() { write(KEY, S); }
  function ic(n) { var s = document.createElement('span'); s.className = 'ic'; var i = document.createElement('i'); i.className = 'fa-solid fa-' + n; i.setAttribute('aria-hidden', 'true'); s.append(i); return s; }
  var SUBJECT = { MATH: ['square-root-variable', '#ffb13d'], CHEM: ['flask-vial', '#ff5f7e'], BIOS: ['dna', '#2ceaa3'], PHYS: ['atom', '#7fd4ff'], PSYC: ['brain', '#c58bff'], ENGL: ['pen-nib', '#ffd479'], SOCA: ['people-group', '#ff9a6b'], NURS: ['user-nurse', '#7fffdc'] };
  function el(tag, text, at) { var e = document.createElement(tag); if (text) e.textContent = text; return Object.assign(e, at || {}); }
  function btn(text, go, cls) { return el('button', text, { type: 'button', onclick: go, className: cls || '' }); }
  function screen(title, sub) {
    stage.replaceChildren(); ask.innerHTML = title; hint.textContent = sub;
    stage.classList.remove('dive'); void stage.offsetWidth; stage.classList.add('dive');
    document.querySelector('footer').hidden = true; document.getElementById('dots').style.visibility = 'hidden';
    document.body.classList.remove('g1', 'g2', 'g3');
    var wrap = el('div', '', { className: 'map' }); stage.append(wrap); return wrap;
  }

  /* every screen is a step in the browser history, so Back (ours or the browser's) goes one step */
  var cur = '', restoring = false;
  var back = el('button', '← Back', { type: 'button', id: 'goback', hidden: true, onclick: function () { history.back(); } });
  document.body.append(back);
  function mark(n) {
    var key = n + (n === 'sky' ? view : n === 'journey' ? term : n === 'day' ? term + '.' + weekday : '');
    back.hidden = false; window.NHELP.show(); window.NDAY.close();
    if (key === cur) return;
    var sameDayScreen = n === 'day' && cur.indexOf('day') === 0;
    cur = key;
    if (!restoring) history[sameDayScreen ? 'replaceState' : 'pushState']({ n: n, view: view, term: term, weekday: weekday }, '');
  }
  addEventListener('popstate', function (e) {
    var s = e.state;
    if (!s) { if (location.hash === '#saved') location.replace('noetuni.html'); else location.reload(); return; }
    restoring = true; view = s.view; term = s.term; weekday = s.weekday;
    ({ path: path, week: week, noetuni: noetuni, journey: journey, sky: sky, graduate: graduate, day: day })[s.n]();
    restoring = false;
  });
  var weekday = 1;
  function openWeek(k) { term = k; weekday = 1; day(); }
  function day() {
    mark('day');
    var codes = myPlan()[term].filter(function (c) { return c !== '+' && COURSE[c]; });
    var box = screen(window.NDAY.names[weekday] + ', <em>' + (term % 2 ? 'Spring' : 'Fall') + ' of year ' + (Math.floor(term / 2) + 1) + '</em>', codes.join(' · ') || 'Electives');
    box.classList.add('dayview');
    window.NDAY.render({ box: box, codes: codes, courses: COURSE, week: S.week, day: weekday, pick: function (d) { weekday = d; day(); } });
  }
  function path() {
    mark('path');
    var box = screen('Where are you <em>headed</em>?', 'Pick one. You can change it any time.');
    box.classList.add('paths');
    Object.keys(TRACKS).forEach(function (k) { var b = btn(TRACKS[k].name, function () { S.track = k; save(); week(); }, 'path'); b.prepend(ic({ med: 'stethoscope', pa: 'user-doctor', dent: 'tooth', nurs: 'user-nurse', pharm: 'capsules' }[k])); b.setAttribute('aria-pressed', String(S.track === k)); box.append(b); });
    NCELL.on(box, function (W, H) { return [{ x: W / 2, y: H / 2, rx: Math.min(W * .44, 380), ry: H * .45, c: '#2ceaa3', dim: .6 }]; });
  }
  var SLICE = [['sleep', 'Sleep', '#5f7f9e'], ['job', 'Job', '#f2a93b'], ['play', 'Team', '#c58bff'], ['travel', 'Travel', '#7fd4ff'], ['family', 'Family', '#ff7a68']];
  function hours(k) { var W = S.week; return k === 'class' ? +W.cls : k === 'study' ? +W.study : k === 'sleep' ? Math.round(W.sleep * 7) : k === 'play' ? (W.team ? +W.play : 0) : +W[k]; }
  function setHours(k, h) {
    var W = S.week; h = Math.max(0, Math.round(h));
    if (k === 'class') W.cls = Math.min(70, h);
    else if (k === 'study') W.study = Math.min(70, h);
    else if (k === 'sleep') W.sleep = Math.min(70, Math.max(21, h)) / 7;
    else if (k === 'play') { W.team = h > 0 ? 1 : 0; if (h) W.play = Math.min(45, h); }
    else W[k] = Math.min(70, h);
  }
  function xy(h, r) { var a = h / 168 * 6.2832 - 1.5708; return [200 + r * Math.cos(a), 200 + r * Math.sin(a)]; }
  function arc(from, to, r) { if (to - from >= 168) to = from + 167.9; var p = xy(from, r), q = xy(to, r); return 'M' + p + 'A' + r + ' ' + r + ' 0 ' + (to - from > 84 ? 1 : 0) + ' 1 ' + q; }
  function node(tag, at) { var n = document.createElementNS(NS, tag); Object.keys(at).forEach(function (k) { n.setAttribute(k, at[k]); }); return n; }
  function week() {
    mark('week');
    var box = screen('Your real <em>week</em>', 'Type your hours, drag a bar, or stretch a dot on the ring. Watch your cell.');
    var svg = node('svg', { viewBox: '0 0 400 400', 'class': 'ring' }), list = el('div', '', { className: 'hrs' }), say = el('p', '', { className: 'say' }), holding = null;
    var track = node('circle', { cx: 200, cy: 200, r: 160, 'class': 'track' }), arcs = node('g', {}), cell = node('circle', { cx: 200, cy: 200, 'class': 'life-cell' });
    var big = node('text', { x: 200, y: 198, 'class': 'big' }), small = node('text', { x: 200, y: 226, 'class': 'small' }), knobs = node('g', {});
    svg.append(track, arcs, cell, big, small, knobs);
    var parts = [['class', 'Class and lab', '#5aa9ff'], ['study', 'Study', '#2ceaa3']].concat(SLICE);
    var rows = {}, paths = {}, dots = {}, life = { r: 90, c: '#2ceaa3' };
    parts.forEach(function (p) { paths[p[0]] = node('path', { 'class': 'slice', stroke: p[2] }); arcs.append(paths[p[0]]); });
    function start(k) { var from = 0; for (var i = 0; i < parts.length; i++) { if (parts[i][0] === k) return from; from += hours(parts[i][0]); } return from; }
    function show() {
      var from = 0;
      parts.forEach(function (p) {
        var k = p[0], h = hours(k), to = Math.min(168, from + h);
        paths[k].setAttribute('d', to > from ? arc(from, to, 160) : '');
        if (dots[k]) { var at = xy(Math.min(167, from + h), 160); dots[k].setAttribute('transform', 'translate(' + at + ')'); dots[k].setAttribute('aria-valuenow', h); dots[k].setAttribute('aria-valuetext', h + ' hours'); dots[k].style.display = h ? '' : 'none'; /* zero hours: no dot to pile on the next one */ }
        if (rows[k]) rows[k].forEach(function (f) { if (f.type === 'range' || document.activeElement !== f) f.value = h; if (f.type === 'range') f.style.setProperty('--p', h / 70 * 100 + '%'); });
        from += h;
      });
      var free = 168 - from;
      life = { r: Math.max(34, Math.min(128, free * 1.6)), c: free < 25 ? '#ff5f7e' : '#2ceaa3' };
      big.textContent = free; small.textContent = free < 0 ? 'hours too many' : 'hours free';
      say.textContent = free < 0 ? 'That is more than a week holds. Shrink something, or plan a lighter term.' : free < 25 ? 'Tight: eating, errands and rest have to fit in here. Plan a lighter term.' : 'Room to eat, rest, see people and recover.';
      if (S.week.team) say.textContent += ' On a team: ask your athletics advisor about the credit minimum and game days.';
    }
    function step(k, by) { setHours(k, hours(k) + by); save(); show(); }
    SLICE.forEach(function (p) {
      var k = p[0], d = node('g', { 'class': 'knob', tabindex: 0, role: 'slider', 'aria-label': p[1] + ' hours a week', 'aria-valuemin': 0, 'aria-valuemax': 70 });
      d.append(node('circle', { r: 17, fill: 'transparent' }), node('circle', { r: 11, fill: p[2] })); dots[k] = d; knobs.append(d);
      d.onpointerdown = function (e) { holding = k; svg.setPointerCapture(e.pointerId); e.preventDefault(); };
      d.onkeydown = function (e) { var by = /ArrowUp|ArrowRight/.test(e.key) ? 1 : /ArrowDown|ArrowLeft/.test(e.key) ? -1 : 0; if (by) { step(k, by); e.preventDefault(); } };
    });
    parts.forEach(function (p) {
      var k = p[0], line = el('div'), dot = el('i'); dot.style.background = p[2]; line.style.setProperty('--k', p[2]);
      var bar = el('input', '', { type: 'range', min: 0, max: 70, step: 1 }), num = el('input', '', { type: 'number', min: 0, max: 70, step: 1, inputMode: 'numeric' });
      bar.setAttribute('aria-label', p[1] + ' hours a week, slider'); num.setAttribute('aria-label', p[1] + ' hours a week');
      bar.oninput = function () { setHours(k, +bar.value); save(); show(); };
      num.onchange = function () { setHours(k, +num.value || 0); save(); num.blur(); show(); };
      num.onfocus = function () { num.select(); };
      rows[k] = [bar, num]; line.append(dot, el('span', p[1]), bar, num, el('b', 'h')); list.append(line);
    });
    /* the pointer's place on the ring, in hours from the top; the slice's start is taken off */
    svg.onpointermove = function (e) {
      if (!holding) return;
      var r = svg.getBoundingClientRect(), a = Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) + 1.5708, at = ((a + 6.2832) % 6.2832) / 6.2832 * 168;
      var from = start(holding), h = at - from; if (h < -60) h += 168; setHours(holding, h); show();
    };
    svg.onpointerup = svg.onpointercancel = function () { if (holding) save(); holding = null; };
    var wrap = el('div', '', { className: 'weekwrap' }), row = el('div', '', { className: 'row' });
    var ringbox = el('div', '', { className: 'ringbox' }); ringbox.append(svg);
    NCELL.on(ringbox, function (W) { var r = life.r * W / 400; return [{ x: W / 2, y: W / 2, rx: r, ry: r, c: life.c, dim: .7 }]; });
    wrap.append(ringbox, list); row.append(btn('Walk my four years →', function () { term = 0; journey(); }, 'go'));
    box.append(wrap, say, row); show();
  }
  function flank(n, w, h) {
    var out = [], rows = Math.ceil(n / 2), dx = Math.min(w / 2 - (w < 480 ? 74 : 66), 240);
    for (var i = 0; i < n; i++) { var row = Math.floor(i / 2), bow = rows > 2 && (row === 0 || row === rows - 1) ? -12 : 0; out.push([w / 2 + (i % 2 ? 1 : -1) * (dx + bow), h * (row + .5) / rows]); }
    return out;
  }
  var STAGE = [['Notice', 'I know how I learn, and what I reach for when it gets hard.'], ['Question', 'I ask better questions, and I know who helps me answer them.'], ['Test', 'I test what I think I know, and I change my mind when the evidence does.'], ['Create', 'I make something of my own, and I help someone coming behind me.']];
  /* the suggested plan, then the student's own moves: eight terms, Year 1 Fall to Year 4 Spring */
  function termOf(label) { var m = label.split(' '); return (+m[0].slice(1) - 1) * 2 + (m[1] === 'Fall' ? 0 : 1); }
  var NEEDS = { 'CHEM 102': ['CHEM 101'], 'CHEM 321': ['CHEM 102'], 'CHEM 322': ['CHEM 321'], 'PHYS 105': ['MATH 114'], 'PHYS 106': ['PHYS 105'], 'BIOS 307': ['CHEM 322', 'BIOS 101', 'BIOS 102'], 'BIOS 303': ['BIOS 260'], 'BIOS 106': ['BIOS 105'], 'PSYC 210': ['PSYC 101'], 'NURS 400': ['NURS 399'] };
  function early(code, plan) {
    var at = plan.findIndex(function (l) { return l.indexOf(code) > -1; });
    return (NEEDS[code] || []).filter(function (n) { var j = plan.findIndex(function (l) { return l.indexOf(n) > -1; }); return j > -1 && j >= at; });
  }
  function credits(list) { return list.reduce(function (a, c) { return a + (COURSE[c] ? COURSE[c][1] : 0); }, 0); }
  function freeIn(list) { var cr = Math.max(credits(list), list.indexOf('+') > -1 ? 15 : 0); return 168 - cr * 3 - SLICE.reduce(function (a, p) { return a + hours(p[0]); }, 0); }
  function myPlan() {
    var tr = TRACKS[S.track] || TRACKS.med, out = [[], [], [], [], [], [], [], []], moved = (S.moved || {})[S.track] || {};
    tr.plan.forEach(function (t) { t[1].split(',').forEach(function (c) { out[c !== '+' && moved[c] !== undefined ? moved[c] : termOf(t[0])].push(c); }); });
    return out;
  }
  function move(code, to) { S.moved = S.moved || {}; S.moved[S.track] = S.moved[S.track] || {}; S.moved[S.track][code] = to; save(); view = Math.floor(to / 2) + 1; sky(); card(code); }
  function grow(cv, depth) { window.NOETUNI_GROW(cv, [S.like || [], S.good || [], read(FEARS, [])].map(function (l) { var o = {}; l.forEach(function (w) { o[w] = 1; }); return o; }), depth); }
  function noetuni() {
    mark('noetuni');
    var box = screen('You are <em>Noetuni</em>', 'Noetic and unique. This grew from your own choices.');
    box.classList.add('paths');
    var cv = el('canvas', '', { className: 'me' }); cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Your organism, grown from your picks');
    box.append(cv, el('p', 'Take it with you into your next four years.', { className: 'say' }), btn('Walk my four years →', function () { term = 0; if (S.track) journey(); else path(); }, 'go'), cal('📅 My calendar'));
    grow(cv, 2);
  }
  /* ---- the journey: eight semesters, one screen each. The creature matures and gathers a moon for every real experience. ---- */
  /* [question, thinking, [things to do], [moons gained]] */
  var MED = [
    ['Do I belong here?', 'Notice how you learn. Belonging grows from showing up.', ['Meet the pre-health advisor', 'Join one club', 'Start an hours log: date, place, what you saw'], ['Advisor']],
    ['What do I like doing for other people?', 'Pick one place and stay. Depth beats a long list.', ['Start volunteering, about 2 hours a week', 'Take one question to office hours', 'Summer: train for a patient-facing job'], ['Service']],
    ['Is medicine really for me?', 'Watch a real day. Notice the dull and hard parts too.', ['Shadow a doctor', 'Keep the same volunteer place', 'Write five lines after every visit'], ['Shadowing']],
    ['What question do I want to chase?', 'Curiosity becomes evidence. Patients become people.', ['Ask a professor about research', 'Get hands-on patient hours', 'Summer: organic lab and clinical work'], ['Clinical', 'Research']],
    ['Who can speak for me?', 'Letters come from people who have watched you work.', ['Let two science professors and one other know you well', 'Set an MCAT date and a weekly study plan', 'Lead something small'], ['Leadership', 'Letters']],
    ['Am I ready?', 'Test what you think you know. Readiness is a score and a story.', ['Take the MCAT', 'Draft your personal statement from your hours log', 'Early summer: send your application'], ['MCAT', 'Application']],
    ['Can I say why, out loud?', 'Answer with moments you lived, not slogans.', ['Return secondary essays quickly', 'Practice interviews', 'Keep your volunteer place'], ['Interviews']],
    ['Who do I bring with me?', 'A mature learner helps the next one.', ['Finish your classes well', 'Help a first-year student', 'Plan money, home and rest before medical school'], ['Mentor']]
  ];
  function swap(base, changes) { return base.map(function (s, i) { return changes[i] || s; }); }
  var PATHS = {
    med: MED,
    dent: swap(MED, { 2: ['Is dentistry really for me?', 'Watch a real day. Hands and patience matter here.', ['Shadow a local dentist', 'Keep your volunteer place', 'Practice fine hand work: draw, carve, sew'], ['Shadowing']], 4: ['Who can speak for me?', 'Letters come from people who have watched you work.', ['Ask professors and a dentist to know you well', 'Set a DAT date and a study plan', 'Lead something small'], ['Leadership', 'Letters']], 5: ['Am I ready?', 'Test what you think you know.', ['Take the DAT', 'Draft your personal statement', 'Early summer: send your application'], ['DAT', 'Application']], 7: ['Who do I bring with me?', 'A mature learner helps the next one.', ['Finish your classes well', 'Help a first-year student', 'Plan money and rest before dental school'], ['Mentor']] }),
    pa: swap(MED, { 2: ['Is this the team I want to be on?', 'A PA works beside a doctor. Watch how they decide together.', ['Shadow a physician assistant', 'Work patient-care hours as a CNA, EMT or phlebotomist', 'Keep a running count of hours'], ['Shadowing']], 4: ['Who can speak for me?', 'Letters come from people who have watched you work.', ['Ask professors and a PA to know you well', 'Check your hours: most programs want at least 500', 'Lead something small'], ['Leadership', 'Letters']], 5: ['Am I ready?', 'Check each program\u2019s courses, hours and tests.', ['List your programs and what each asks', 'Draft your personal statement', 'Apply when your hours and courses are in'], ['Application']], 7: ['Who do I bring with me?', 'A mature learner helps the next one.', ['Finish your classes well', 'Keep patient-care work', 'Plan money and rest before PA school'], ['Mentor']] }),
    pharm: swap(MED, { 2: ['Is pharmacy really for me?', 'Watch a pharmacist: people, safety and detail.', ['Shadow or work in a pharmacy', 'Keep your volunteer place', 'List five schools and the courses each wants'], ['Shadowing']], 5: ['Am I ready?', 'Match your courses to each school.', ['Check every school\u2019s requirements again', 'Draft your personal statement', 'Send your applications'], ['Application']], 7: ['Who do I bring with me?', 'A mature learner helps the next one.', ['Finish your classes well', 'Help a first-year student', 'Plan money and rest before pharmacy school'], ['Mentor']] }),
    nurs: [
      ['Do I belong here?', 'Notice how you learn. Nursing starts with steady habits.', ['Meet the nursing advisor: Tallent Hall, Room 180', 'Keep every pre-nursing grade at C or better', 'Start an hours log'], ['Advisor']],
      ['Can I keep this pace?', 'Science grades count toward admission.', ['Keep nursing and science GPA at 2.75 or higher', 'Volunteer in one place', 'Summer: train as a nursing assistant'], ['Service']],
      ['Why nursing, and not just health care?', 'The application asks for your story.', ['Take Medical Terminology: it is required. Ask the nursing advisor which course counts', 'Work or volunteer with patients', 'Apply to the nursing major: due January 2, 5 pm'], ['Clinical', 'Application']],
      ['Am I ready for the interview?', 'Admission is competitive and not automatic. Once admitted, get your CPR card before fall classes start.', ['Practice short interviews', 'Ask for references', 'Have a second plan and say it out loud'], ['Interviews']],
      ['Can I be trusted with a person?', 'Clinical work begins. Safety first, always.', ['Before the first day: CPR card for health professionals, and your health records', 'Ask when you are unsure', 'Sleep before clinical days'], ['Clinicals']],
      ['What do I see that others miss?', 'Assessment is noticing early.', ['Reflect after each clinical shift', 'Find a nurse mentor', 'Summer: work on a unit'], ['Mentor']],
      ['Which patients are mine to serve?', 'Community and population health widen the view.', ['Choose an area to explore', 'Lead part of a project', 'Start licensing exam practice'], ['Leadership']],
      ['Am I ready to be the nurse?', 'Transition into practice.', ['Finish clinicals well', 'Prepare for the licensing exam', 'Apply for your first job'], ['Licensing exam', 'First job']]
    ]
  };
  var CARE = ['Sleep is part of studying. Find one friend.', 'Rest is not a reward. Book it.', 'Say no to one thing this term.', 'Ask for help before you are behind.', 'Guard one day a week.', 'Eat, sleep and move during exam weeks.', 'Rejection is information, not a verdict.', 'Celebrate. You did this.'];
  var NAMEOF = ['Arriving', 'Reaching out', 'Looking closely', 'Digging in', 'Earning trust', 'Proving it', 'Speaking up', 'Becoming'];
  var term = 0;
  function seeded(text) { var h = 2166136261; for (var i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619); return function () { h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h >>> 0) % 1000) / 1000; }; }
  /* stage 1..8, 9 = graduation: one nucleus, then division, then arms, forks, a membrane, a second, orbiting moons and a crown */
  function mature(cv, stageNo, moons, lit) {
    var dpr = Math.min(devicePixelRatio || 1, 2), W = cv.clientWidth, H = cv.clientHeight, g = cv.getContext('2d'), start = performance.now(), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    cv.width = W * dpr; cv.height = H * dpr;
    var who = (S.like || []).concat(S.good || []).join('|') || 'noetuni', rnd = seeded(who), R = Math.min(W, H) / 2, HUE = ['#f2a93b', '#ff7a68', '#2ceaa3'];
    var arms = [0, 0, 3, 5, 7, 9, 11, 13, 14, 18][stageNo], deep = [0, 0, 0, 1, 1, 2, 2, 3, 3, 3][stageNo], len = R * [0, 0, .24, .27, .30, .32, .34, .36, .38, .40][stageNo], limbs = [], turn = rnd() * 6.28;
    (function () {
      for (var a = 0; a < arms; a++) (function limb(x, y, dir, l, d, colour, born) {
        var bend = (rnd() - .5) * 1.2, x2 = x + Math.cos(dir) * l, y2 = y + Math.sin(dir) * l;
        limbs.push({ x: x, y: y, qx: x + Math.cos(dir + bend) * l * .6, qy: y + Math.sin(dir + bend) * l * .6, x2: x2, y2: y2, c: colour, w: 1 + d * 1.6, born: born, tip: !d });
        if (d) for (var k = -1; k <= 1; k += 2) limb(x2, y2, dir + k * (.35 + rnd() * .4), l * .68, d - 1, colour, born + 1);
      })(0, 0, turn + a / arms * 6.283 + (rnd() - .5) * .25, len * (.85 + rnd() * .3), deep, HUE[a % 3], 0);
    })();
    function cell(x, y, r, now, phase) { NCELL.draw(g, { x: x, y: y, rx: r * 1.15, ry: r * 1.15, a: 1, dim: .9, c: stageNo === 9 ? '#ffd479' : '#2ceaa3' }, now / 1000 + phase); }
    (function frame(now) {
      if (!cv.isConnected) return;
      var age = still ? 99 : (now - start) / 330, t = still ? 0 : now;
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); g.translate(W / 2, H / 2); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
      for (var m = 1; m <= Math.floor((stageNo - 2) / 2); m++) { g.strokeStyle = HUE[m % 3]; g.globalAlpha = .35; g.lineWidth = 2; g.setLineDash([2, 7]); g.lineDashOffset = -t / 60 * m; g.beginPath(); g.arc(0, 0, R * (.34 + m * .16), 0, 6.283); g.stroke(); }
      g.setLineDash([]); g.globalAlpha = 1;
      g.save(); g.rotate(t / 24000);
      limbs.forEach(function (l) {
        var k = Math.min(1, Math.max(0, age - l.born)); if (!k) return;
        var ax = l.x + (l.qx - l.x) * k, ay = l.y + (l.qy - l.y) * k, bx = ax + (l.qx + (l.x2 - l.qx) * k - ax) * k, by = ay + (l.qy + (l.y2 - l.qy) * k - ay) * k;
        g.strokeStyle = l.c; g.shadowColor = l.c; g.shadowBlur = 10; g.lineWidth = l.w; g.beginPath(); g.moveTo(l.x, l.y); g.quadraticCurveTo(ax, ay, bx, by); g.stroke();
        if (l.tip && k === 1) { g.fillStyle = '#fff'; g.beginPath(); g.arc(l.x2, l.y2, 1.6 + stageNo * .18, 0, 6.283); g.fill(); }
      });
      g.restore(); g.shadowBlur = 0;
      var fig = stageNo < 9 && window.NFIG.has(stageNo);
      var core = R * [0, .56, .42, .36, .33, .31, .29, .28, .27, .26][stageNo];
      if (stageNo === 1) cell(0, 0, core, t, 0);
      else if (stageNo === 2) { var apart = core * (.75 + .12 * Math.sin(t / 900)); cell(-apart, 0, core, t, 1); cell(apart, 0, core, t, 4); }
      else cell(0, 0, fig ? R * .62 : core, t, 2);
      if (fig) {
        g.globalCompositeOperation = 'source-over';
        var shade = g.createRadialGradient(0, 0, 0, 0, 0, R * .66); shade.addColorStop(0, 'rgba(3,14,16,.9)'); shade.addColorStop(.75, 'rgba(3,14,16,.82)'); shade.addColorStop(1, 'rgba(3,14,16,0)');
        g.fillStyle = shade; g.beginPath(); g.arc(0, 0, R * .66, 0, 6.283); g.fill();
        window.NFIG.draw(g, stageNo, 0, 0, R * .6, t / 1000); g.globalCompositeOperation = 'lighter';
      }
      /* every experience becomes a moon with its own strand */
      g.globalCompositeOperation = 'source-over'; g.font = '600 12px "Segoe UI",sans-serif'; g.textAlign = 'center';
      moons.forEach(function (name, i) {
        var a = -1.5708 + i / moons.length * 6.283 + Math.sin(t / 3000 + i) * .06, x = Math.cos(a) * (W / 2 - 46), y = Math.sin(a) * (H / 2 - 24), on = lit[name];
        g.strokeStyle = on ? '#ffd479' : 'rgba(127,255,220,.5)'; g.lineWidth = on ? 2 : 1.2; g.setLineDash([2, 6]); g.lineDashOffset = -t / 70; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(x * .5 - y * .18, y * .5 + x * .18, x, y); g.stroke(); g.setLineDash([]);
        g.fillStyle = on ? '#ffd479' : '#7fffdc'; g.shadowColor = g.fillStyle; g.shadowBlur = 14; g.beginPath(); g.arc(x, y, on ? 8 : 6, 0, 6.283); g.fill(); g.shadowBlur = 0;
        g.lineWidth = 3; g.strokeStyle = '#07191b'; g.strokeText(name, x, y + 20); g.fillStyle = '#eafaf5'; g.fillText(name, x, y + 20);
      });
      if (!still) requestAnimationFrame(frame);
    })(start);
  }
  function moonsUpTo(k) { var p = PATHS[S.track] || MED, out = []; for (var i = 0; i <= k; i++) out = out.concat(p[i][3]); return out; }
  function litMoons() { var p = PATHS[S.track] || MED, did = (S.did || {})[S.track] || {}, out = {}; p.forEach(function (s, i) { if (s[2].some(function (_, j) { return did[i + '.' + j]; })) s[3].forEach(function (n) { out[n] = 1; }); }); return out; }
  function journey() {
    mark('journey');
    var tr = TRACKS[S.track] || TRACKS.med, s = (PATHS[S.track] || MED)[term], year = Math.floor(term / 2), season = term % 2 ? 'Spring' : 'Fall';
    var box = screen('Year ' + (year + 1) + ' ' + season + ': <em>' + NAMEOF[term] + '</em>', STAGE[year][0] + ' · ' + tr.name);
    box.classList.add('journey');
    var dots = el('div', '', { className: 'terms' });
    for (var i = 0; i < 8; i++) (function (i) { var b = btn(String(i + 1), function () { term = i; journey(); }); b.setAttribute('aria-label', 'Semester ' + (i + 1)); if (i === term) b.setAttribute('aria-current', 'step'); else if (i < term) b.className = 'past'; dots.append(b); })(i);
    var cv = el('canvas', '', { className: 'grown' }); cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Your organism in semester ' + (term + 1) + ', with ' + moonsUpTo(term).join(', '));
    var text = el('div', '', { className: 'think' }), ul = el('ul');
    text.append(el('h2', '“' + s[0] + '”'), el('p', s[1]));
    s[2].forEach(function (what, j) {
      var key = term + '.' + j, li = el('li'), l = el('label'), c = el('input', '', { type: 'checkbox', checked: !!(((S.did || {})[S.track] || {})[key]) });
      c.onchange = function () { S.did = S.did || {}; S.did[S.track] = S.did[S.track] || {}; if (c.checked) S.did[S.track][key] = 1; else delete S.did[S.track][key]; save(); mature(cv, term + 1, moonsUpTo(term), litMoons()); };
      l.append(c, el('span', what)); li.append(l);
      var to = window.NHELP.todo(what); if (to) li.append(el('a', '↗', { href: to, target: '_blank', rel: 'noopener', className: 'go-to', title: 'Where to go for this' }));
      ul.append(li);
    });
    var codes = myPlan()[term].filter(function (c) { return c !== '+'; });
    text.append(ul, el('p', 'Classes: ' + (codes.join(' · ') || 'general education and electives'), { className: 'codes' }), el('p', '♥ ' + CARE[term], { className: 'care' }));
    var row = el('div', '', { className: 'row' });
    row.append(btn('Change my plan', function () { view = year + 1; sky(); }), btn('My week', function () { openWeek(term); }),
      btn(term < 7 ? 'Next semester →' : 'Graduation 🎓', function () { if (term < 7) { term++; journey(); } else graduate(); }, 'go'));
    var stageBox = el('div', '', { className: 'stagebox' }); stageBox.append(cv, text);
    box.append(dots, stageBox, row, el('small', 'A possible path, not official advising.'));
    mature(cv, term + 1, moonsUpTo(term), litMoons());
  }
  var AFTER = { med: 'Next: medical school, if you are admitted.', pa: 'Next: PA school, if you are admitted.', dent: 'Next: dental school, if you are admitted.', nurs: 'Next: your licensing exam, then your first job as a nurse.', pharm: 'Next: pharmacy school, if you are admitted.' };
  function graduate() {
    mark('graduate');
    var tr = TRACKS[S.track] || TRACKS.med;
    var box = screen('Graduation <em>day</em>', 'Four years. The same you, grown.');
    box.classList.add('paths', 'grad');
    var cv = el('canvas', '', { className: 'grown crown' }); cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Your organism, fully grown');
    var ul = el('ul', '', { className: 'became' });
    STAGE.forEach(function (s, i) { var li = el('li'); li.append(el('b', 'Year ' + (i + 1) + ' · ' + s[0]), el('span', s[1])); ul.append(li); });
    var row = el('div', '', { className: 'row' }); row.append(btn('← Back to my years', function () { view = 4; sky(); }), cal('📅 My calendar'));
    box.append(cv, el('p', 'You are Noetuni.', { className: 'say big' }), ul, el('p', AFTER[S.track] || AFTER.med, { className: 'say' }), row, el('small', 'A possible ending, yours to reach. Your degree also needs general education, electives and its full credits: confirm with your advisor.'));
    mature(cv, 9, moonsUpTo(7), litMoons());
  }
  function ray(svg, a, b, colour) {
    var p = document.createElementNS(NS, 'path'), mx = (a[0] + b[0]) / 2 + (b[1] - a[1]) * .14, my = (a[1] + b[1]) / 2 - (b[0] - a[0]) * .14, d = 'M' + a + ' Q' + mx + ' ' + my + ' ' + b;
    ['glow', 'ray'].forEach(function (c) { var q = p.cloneNode(); q.setAttribute('d', d); q.setAttribute('class', c); q.style.stroke = colour; svg.append(q); });
  }
  function card(code) {
    var c = COURSE[code], old = document.getElementById('card'); if (old) old.remove();
    var at = myPlan().findIndex(function (l) { return l.indexOf(code) > -1; }), term = at % 2 ? 'Spring' : 'Fall', off = c[2] && c[2].indexOf(term) < 0;
    var d = el('div', '', { id: 'card' }); d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', code);
    d.append(el('h3', code + ' · ' + c[0]), el('p', c[1] + ' credits · offered ' + (c[2] || 'by permission') + (c[3] ? ' · needs: ' + c[3] : '')));
    var passed = btn(S.done[code] ? '✓ Passed (tap to undo)' : 'I passed this', function () { if (S.done[code]) delete S.done[code]; else S.done[code] = 1; save(); sky(); }, 'go');
    var shift = el('p', 'In your plan: Year ' + (Math.floor(at / 2) + 1) + ' ' + term + '. ' + (off ? 'Not offered in ' + term + ': move it again.' : 'Check what it needs first before you move it.'));
    var soon = early(code, myPlan()); if (soon.length) shift.textContent = 'Too early: ' + soon.join(' and ') + ' should come before it.';
    if (off || soon.length) shift.className = 'warn';
    var earlier = btn('← A term earlier', function () { move(code, at - 1); }), later = btn('A term later →', function () { move(code, at + 1); });
    earlier.disabled = at <= 0; later.disabled = at >= 7;
    var more = el('p', '', { className: 'links' }); more.innerHTML = window.NHELP.course(code);
    d.append(more, shift, earlier, later, el('br'), passed, btn('Close', function () { d.remove(); })); stage.append(d); passed.focus();
  }
  function star(code, x, y) {
    var c = code === '+' ? null : COURSE[code], b = btn('', c ? function () { card(code); } : null, 'star' + (S.done[code] ? ' done' : '') + (c ? '' : ' any'));
    var bad = c && early(code, myPlan()).length;
    var look = (c && SUBJECT[code.split(' ')[0]]) || ['book-open', '#9dbab2']; b.style.setProperty('--k', look[1]);
    b.append(ic(look[0]), el('b', (bad ? '⚠ ' : '') + (c ? code : '+')), el('span', c ? c[0] : 'Gen ed and electives'));
    if (bad) b.classList.add('early');
    if (c) grab(b, code);
    b.style.left = x + 'px'; b.style.top = y + 'px'; return b;
  }
  function cal(text) { return el('a', text, { href: 'https://uwpbios202-debug.github.io/101Labs/student/planner.html', className: 'cal' }); }
  /* drag a course onto the other term, or onto a year tab; a plain tap still opens its card */
  function grab(b, code) {
    b.onpointerdown = function (e) {
      var x = e.clientX, y = e.clientY, ghost = null;
      function moved(ev) {
        if (!ghost && Math.hypot(ev.clientX - x, ev.clientY - y) < 9) return;
        if (!ghost) { ghost = el('div', code, { className: 'ghost' }); document.body.append(ghost); }
        ghost.style.left = ev.clientX + 'px'; ghost.style.top = ev.clientY + 'px'; ev.preventDefault();
      }
      function done(ev) {
        removeEventListener('pointermove', moved); removeEventListener('pointerup', done); removeEventListener('pointercancel', done);
        if (!ghost) return;
        ghost.remove(); var t = document.elementFromPoint(ev.clientX, ev.clientY), drop = t && t.closest('[data-term]');
        b.onclick = null; setTimeout(function () { b.onclick = function () { card(code); }; }, 60);
        if (ev.type === 'pointerup' && drop) { S.moved = S.moved || {}; S.moved[S.track] = S.moved[S.track] || {}; S.moved[S.track][code] = +drop.dataset.term; save(); view = Math.floor(+drop.dataset.term / 2) + 1; sky(); }
      }
      addEventListener('pointermove', moved, { passive: false }); addEventListener('pointerup', done); addEventListener('pointercancel', done);
    };
  }
  function tabs(box) {
    var t = el('div', '', { className: 'tabs' });
    [1, 2, 3, 4, 'Whole sky', 'Fears'].forEach(function (v) { var b = btn(typeof v === 'number' ? 'Year ' + v : v, function () { view = v; sky(); }); b.setAttribute('aria-pressed', String(view === v)); if (typeof v === 'number') b.dataset.term = (v - 1) * 2; t.append(b); });
    t.append(btn('▶ My semesters', function () { journey(); }), btn('🎓 Graduation', graduate), btn('⚙ Path and week', path), cal('📅 My calendar')); box.append(t);
  }
  function sky() {
    mark('sky');
    var tr = TRACKS[S.track] || TRACKS.med, plan = myPlan();
    var box = screen(view === 'Fears' ? 'Each fear, <em>one move</em>' : view === 'Whole sky' ? 'Your <em>four years</em>' : 'Year ' + view + ': <em>' + STAGE[view - 1][0] + '</em>', view === 'Fears' ? 'Kept on this device only. Never sent anywhere.' : view === 'Whole sky' ? 'A possible plan. You can do it, and you can change it. ' + tr.note : STAGE[view - 1][1]);
    tabs(box);
    if (view === 'Fears') return fears(box);
    var field = el('div', '', { className: 'field' }); box.append(field);
    if (view === 'Whole sky') field.classList.add('all');
    var W = field.clientWidth, H = field.clientHeight;
    if (view === 'Whole sky') {
      var svg = document.createElementNS(NS, 'svg'), wide = W >= 700, pts = [];
      field.append(svg);
      for (var i = 0; i < 9; i++) pts.push(wide ? [W * (.06 + .88 * i / 8), H * (.5 + .3 * Math.sin(i * 1.25))] : [W * (.5 + .3 * Math.sin(i * 1.25)), H * (.05 + .9 * i / 8)]);
      for (i = 0; i < 8; i++) ray(svg, pts[i], pts[i + 1], '#2ceaa3');
      plan.forEach(function (list, k) {
        var codes = list.filter(function (c) { return c !== '+'; }), got = codes.filter(function (c) { return S.done[c]; }).length;
        var b = btn('', function () { view = Math.floor(k / 2) + 1; sky(); }, 'sun' + (got === codes.length && got ? ' done' : ''));
        b.append(el('b', (k % 2 ? 'Spring ' : 'Fall ') + (Math.floor(k / 2) + 1)), el('span', codes.join(' · ') || 'Open')); b.style.left = pts[k][0] + 'px'; b.style.top = pts[k][1] + 'px'; field.append(b);
      });
      var end = btn('🎓 ' + tr.end, graduate, 'sun goal'); end.style.left = pts[8][0] + 'px'; end.style.top = pts[8][1] + 'px'; field.append(end);
      return;
    }
    var y = view - 1, terms = [['Fall', plan[y * 2]], ['Spring', plan[y * 2 + 1]]];
    var orbits = terms.map(function (t) { var o = el('div', '', { className: 'orbit' }); o.style.minHeight = Math.max(340, Math.ceil(t[1].length / 2) * 118 + 60) + 'px'; field.append(o); return o; });
    terms.forEach(function (t, j) {
      orbits[j].dataset.term = y * 2 + j;
      var n = t[1].length, orbit = orbits[j], svg = document.createElementNS(NS, 'svg');
      NCELL.on(orbit, function (W, H) { return [{ x: W / 2, y: H * .47, rx: Math.min(W * .455, 350), ry: H * .41, c: t[0] === 'Fall' ? '#ffb13d' : '#2ceaa3', dim: .75 }]; });
      var w = orbit.clientWidth, h = orbit.clientHeight, cx = w / 2, cy = h / 2;
      orbit.append(svg);
      var spots = flank(n, w, h);
      spots.forEach(function (p, i) { ray(svg, [cx, cy], p, S.done[t[1][i]] ? '#ffd479' : t[0] === 'Fall' ? '#f2a93b' : '#2ceaa3'); });
      var cr = t[1].reduce(function (a, c) { return a + (COURSE[c] ? COURSE[c][1] : 0); }, 0);
      var k = y * 2 + j, sun = btn('', function () { openWeek(k); }, 'core ' + t[0]), grown = window.NFIG.has(k + 1);
      sun.setAttribute('aria-label', 'Open my ' + t[0] + ' week');
      if (grown) { sun.classList.add('fig'); var pic = el('canvas', '', { width: 300, height: 300 }); sun.append(pic); (function draw(ms) { if (ms && !pic.isConnected) return; var g = pic.getContext('2d'); g.clearRect(0, 0, 300, 300); window.NFIG.draw(g, k + 1, 150, 122, 124, (ms || 0) / 1000); requestAnimationFrame(draw); })(0); }
      sun.append(el('b', t[0]), el('span', cr + ' cr' + (t[1].indexOf('+') > -1 ? ' +' : '')), el('em', 'open my week'));
      var free = freeIn(t[1]), note = el('p', cr > 18 ? t[0] + ': ' + cr + ' credits is over 18. Move one.' : t[0] + ': about ' + free + ' hours free a week', { className: 'load' + (cr > 18 || free < 25 ? ' warn' : '') }); orbit.append(note);
      sun.style.left = cx + 'px'; sun.style.top = cy + 'px'; orbit.append(sun);
      spots.forEach(function (p, i) { orbit.append(star(t[1][i], p[0], p[1])); });
    });
    var life = el('div', '', { className: 'life' }), me = el('canvas', '', { className: 'grow' }); me.setAttribute('role', 'img'); me.setAttribute('aria-label', 'Your organism in year ' + view);
    life.append(el('p', 'A possible plan, yours to change. Drag a course to the other term, or tap it.', { className: 'possible' }), me);
    life.append(el('p', tr.extra[y]));
    if (S.week.team && y === 0) life.append(el('p', 'Team: tell your professors your game days in week one.'));
    if (S.track === 'nurs' && y === 0) life.append(el('p', 'Nursing advisor: Tallent Hall L-180.'));
    else if (y === 0) life.append(el('p', 'Pre-health advising: Dr. Bryan Lewis.'));
    life.append(el('small', 'A preview, not official advising. Confirm every course with your advisor.'));
    if ((S.moved || {})[S.track] && Object.keys(S.moved[S.track]).length) life.append(btn('Back to the suggested plan', function () { delete S.moved[S.track]; save(); sky(); }));
    life.append(btn(view < 4 ? 'On to year ' + (view + 1) + ' →' : 'Walk to graduation →', function () { if (view < 4) { view++; sky(); } else graduate(); }, 'go'));
    box.append(life); grow(me, view);
  }
  function fears(box) {
    var list = read(FEARS, []), wrap = el('div', '', { className: 'moves' });
    if (!list.length) wrap.append(el('p', 'No fears picked. That is fine.'));
    list.forEach(function (f) { var d = el('div'), go = el('p'); go.innerHTML = window.NHELP.fear(f); d.append(el('b', f), el('span', MOVE[f] || 'Tell one person this week.'), go); wrap.append(d); });
    if (list.length) wrap.append(btn('Forget my fears on this device', function () { try { localStorage.removeItem(FEARS); } catch (e) { /* storage is off */ } sky(); }));
    box.append(wrap);
  }
  window.NOETUNI = {
    move: function (f) { return MOVE[f]; },
    isOpen: function () { return open; },
    start: function (picks) {
      open = true; load();
      if (picks) { S.like = Object.keys(picks[0]); S.good = Object.keys(picks[1]); write(FEARS, Object.keys(picks[2])); save(); }
      term = 0; if (picks) noetuni(); else if (S.track) journey(); else path();
    }
  };
  addEventListener('resize', function () { if (open && stage.querySelector('.field')) sky(); else if (open && stage.querySelector('.stagebox')) journey(); });
})();
