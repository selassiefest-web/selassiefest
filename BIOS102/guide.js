/* My Path: the eight guided steps, one per screen. The student does this before meeting the adviser, and takes
   the result as one page (summary.html). Kept in bios102v2.plan, so sync.js carries it with the account.
   Career facts here were checked on their source pages Dec 31, 2026. */
(function () {
  'use strict';
  var box = document.getElementById('guide');
  if (!box) return;
  var KEY = 'bios102v2.plan', whole = false;
  var GOALS = { md: 'Doctor (MD or DO)', dent: 'Dentist', pharm: 'Pharmacist', pa: 'Physician Assistant', sci: 'Basic science researcher', unsure: 'Not sure yet' };
  var UWP = 'https://www.uwp.edu/learn/programs/';
  // the UW–Parkside page that lists the adviser's address; the address itself is not kept here
  var ADVISER = { md: UWP + 'premedicine/', dent: UWP + 'dental/', pharm: UWP + 'pharmacy.cfm', unsure: UWP + 'premedicine/' };
  var AAMC = 'https://students-residents.aamc.org/';
  // one card a term: [word, what it is, what to do now, where it comes from, page, later (from year 3)]
  var TERM = {
    mddo: ['MD and DO', 'Two degrees for physicians. UW–Parkside has a path for each: pre-medicine (MD) and pre-osteopathic (DO). DOs describe their training as a whole-person approach, and are about 11% of US physicians.', 'Just learn both names for now.', 'American Osteopathic Association', 'https://osteopathic.org/what-is-osteopathic-medicine/what-is-a-do/', '', 'UW–Parkside pre-medicine', UWP + 'premedicine/'],
    medcourses: ['Prerequisites (courses you must finish first)', 'At UW–Parkside, most medical schools want a year each of: General Biology (BIOS 101, 102), General Chemistry (CHEM 101, 102), Organic Chemistry (CHEM 321 to 323) and Physics (PHYS 105, 106). The same list has Biochemistry (BIOS 307), Psychology (PSYC 101) and Sociology (SOCA 101).', 'Put these into your course plan. Chemistry comes in a chain, so start it early.', 'UW–Parkside pre-medicine', UWP + 'premedicine/'],
    mcat: ['MCAT (the medical school entrance test)', 'A computer test with four multiple-choice sections. Plan on about 7 and a half hours in your seat. It draws on your science courses, and also biochemistry, psychology and sociology.', 'Nothing to book yet. Learn the courses well: that is your preparation.', 'AAMC', AAMC + 'whats-mcat-exam/publication-chapters/whats-mcat-exam', 'Pick your test date and set weekly study hours.'],
    clinical: ['Clinical experience (time around patients)', 'For example hospice volunteer, nursing assistant, emergency medical technician, scribe, or caring for an ill family member. Schools look for depth and a long commitment, not many places.', 'Choose one you can keep for a semester or more.', 'AAMC', AAMC + 'aspiring-docs-fact-sheets-get-experience/five-ways-gain-experience-without-shadowing'],
    dcourses: ['Prerequisites (courses you must finish first)', 'Dental schools usually want at least a year each of biology, general chemistry, organic chemistry and physics. You do not have to be a science major.', 'Put them into your course plan, and check each school you like.', 'ADEA', 'https://www.adea.org/GoDental/health-professions-advisors/preparing-to-apply/application-timeline'],
    dat: ['DAT (the dental school entrance test)', 'Four parts: natural sciences, perceptual ability (seeing shapes and angles), reading comprehension and number reasoning. The ADA says to take it in spring of junior year or the summer right after.', 'Nothing to book yet. Do the courses first.', 'American Dental Association', 'https://www.ada.org/en/education-careers/dental-admission-test', 'Book it, and leave time for a second try: 60 days must pass between tries.'],
    early: ['Early pharmacy route', 'For Biological Sciences majors: apply to Rosalind Franklin’s Pharm.D. after year 2 and, if accepted, start after year 3.', 'Ask now. Its courses are set from the first year.', 'UW–Parkside pre-pharmacy', UWP + 'pharmacy.cfm', 'The early application comes after year 2. If that has passed, plan the regular route and ask your adviser.'],
    pcat: ['PCAT (an old pharmacy test)', 'It was retired on January 10, 2024. You do not take it.', 'Spend that time on your courses. Check what each school asks for.', 'PharmCAS', 'https://www.pharmcas.org/application-instructions/standardized-tests'],
    hours: ['Patient care hours', 'Time, often paid, caring for patients directly. Programs differ a lot: one lists 160 hours, another 1,000.', 'Start counting early, and write each shift down the same week.', 'PAEA: UNC–Chapel Hill', 'https://paeaonline.org/program/university-of-north-carolina-chapel-hill', '', 'PAEA: Augusta University', 'https://paeaonline.org/program/augusta-university'],
    patest: ['PA-CAT, CASPer and GRE (entrance tests)', 'Some physician assistant programs ask for one or more of these. Some ask for none.', 'Write down which test each program you like asks for.', 'PAEA: Augusta University', 'https://paeaonline.org/program/augusta-university', '', 'PAEA: UNC–Chapel Hill', 'https://paeaonline.org/program/university-of-north-carolina-chapel-hill']
  };
  var ROUTES = {
    md: ['mddo'],
    dent: ['Apply to dental school after the required courses and the entrance test.'],
    pharm: ['early', 'Regular route: apply to a pharmacy school once its required courses are done.'],
    pa: ['Physician assistant programs differ a lot. Compare at least three.'],
    sci: ['Graduate school, or a research job first.'],
    unsure: ['Talk with people in two health or science careers before you choose.']
  };
  var ASKS = {
    md: ['medcourses', 'clinical', 'mcat'],
    dent: ['dcourses', 'dat'],
    pharm: ['pcat', 'early'],
    pa: ['hours', 'patest'],
    sci: ['Research you took part in, and people who saw you do it.'],
    unsure: ['Nothing yet. Pick a career in step 1 to see what it asks.']
  };
  // a line of plain text, or a term card that opens with a tap
  function term(x, open) {
    var t = TERM[x];
    if (!t) return '<p>' + esc(x) + '</p>';
    var later = +(load('bios102v2.goal').year || 1) >= 3 && t[5];
    return '<details' + (open ? ' open' : '') + '><summary>' + esc(t[0]) + '</summary><p>' + esc(t[1]) + '</p><p><b>You, now:</b> ' + esc(later || t[2]) + '</p>' +
      '<p class="small">From ' + outside(t[3], t[4]) + (t[6] ? ' and ' + outside(t[6], t[7]) : '') + ' · checked Dec 31, 2026</p></details>';
  }
  var TITLES = ['What draws you?', 'What are the routes?', 'What does each one ask?', 'Where are you now?',
    'Short term: this month and this term', 'Medium term: this year and next', 'Long term: getting in', 'Take it to your adviser'];
  var FIELDS = {
    4: [['s1', 'One main thing to do first', 'For example: get to one office hour'], ['s2', 'One more, only if there is time', 'You can leave this empty']],
    5: [['m1', 'Courses and experiences for this year and next', 'What you will keep doing'], ['m2', 'Summers', 'Work, research, or rest']],
    6: [['l1', 'Test and letters: when', 'If your goal needs them'], ['l2', 'The year you will apply', 'Your best guess is fine'], ['l3', 'If the first choice does not work out', 'Your backup route']],
    7: [['q1', 'Question 1 for your adviser', 'Something no web page answered'], ['q2', 'Question 2', 'Optional'], ['q3', 'Question 3', 'Optional']]
  };

  function load(k) { try { var v = JSON.parse(localStorage.getItem(k)); return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; } }
  function el(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function keep(k, v) { var p = load(KEY); p[k] = v; localStorage.setItem(KEY, JSON.stringify(p)); }
  function goal() { return load('bios102v2.goal').goal || ''; }
  // sets the choice through the boxes in the top bar, so the checklist and the four years follow
  function pick(id, value) { var s = el(id); s.value = value; s.dispatchEvent(new Event('change')); }
  function outside(text, url) { return '<a href="' + url + '" target="_blank" rel="noopener">' + esc(text) + '</a>'; }
  function goals() { var p = load(KEY), a = [goal() || 'unsure']; if (p.goal2 && p.goal2 !== a[0]) a.push(p.goal2); return a; }

  // the same sum as "My week": hours left after class, study, sleep, job, family and meals
  function free() {
    var w = load('bios102v2.week'), n = function (k) { return +w[k] || 0; };
    if (!w.credits || !w.sleep) return null;
    return Math.round(168 - 3 * n('credits') - 7 * n('sleep') - n('job') - n('other') - 7 * (w.care === undefined ? 2 : n('care')));
  }

  function mail(p) {
    var g = goal() || 'unsure', lines = ['Greetings,', '', 'I am a UW-Parkside student and I have drafted a plan and can bring it on one page. Could we meet for 20 minutes to check it?', '', 'Goal: ' + GOALS[g]];
    if (p.goal2) lines.push('Also considering: ' + GOALS[p.goal2]);
    [['This term', p.s1], ['This year and next', p.m1], ['Applying', p.l2], ['Backup', p.l3]].forEach(function (x) { if (x[1]) lines.push(x[0] + ': ' + x[1]); });
    var q = [p.q1, p.q2, p.q3].filter(Boolean);
    if (q.length) lines.push('', 'My questions:', q.join('\r\n'));
    lines.push('', 'Thank you,');
    return 'mailto:?subject=' + encodeURIComponent('20 minutes to check my plan') + '&body=' + encodeURIComponent(lines.join('\r\n'));
  }

  function body(n, p) {
    var g = goal(), out = '';
    if (n === 0) {
      out = '<p>Pick the one that pulls at you most. You can change it any time.</p><div class="links" role="group" aria-label="Career">' + Object.keys(GOALS).map(function (k) {
        return '<button type="button" data-goal="' + k + '" aria-pressed="' + (k === g) + '">' + GOALS[k] + '</button>';
      }).join('') + '</div><label>Compare it with (optional)<select data-k="goal2"><option value="">nothing yet</option>' + Object.keys(GOALS).filter(function (k) { return k !== g && k !== 'unsure'; }).map(function (k) {
        return '<option value="' + k + '"' + (p.goal2 === k ? ' selected' : '') + '>' + GOALS[k] + '</option>';
      }).join('') + '</select></label>';
    } else if (n === 1 || n === 2) {
      out = (n === 2 ? '<p>Tap a word to see what it means. You do not have to learn them all today.</p>' : '') + goals().map(function (k, g) {
        return '<h4>' + GOALS[k] + '</h4>' + (n === 1 ? ROUTES : ASKS)[k].map(function (x, i) { return term(x, !g && !i); }).join('');
      }).join('');
      if (n === 1 && goals().indexOf('pharm') >= 0 && +(load('bios102v2.goal').year || 1) < 3) out += '<p class="now"><b>Do not wait on this one.</b> The early pharmacy route has courses that start right away. ' +
        'Ask your adviser now: ' + outside('find the address', ADVISER.pharm) + '</p>';
      if (n === 2 && goals().indexOf('md') >= 0) out += '<p><a href="/BIOS102/courses.html">See how five different students get there in four years, then build my own</a></p>';
      if (n === 2 && ['md', 'dent', 'pharm', 'pa'].indexOf(g) >= 0) out += '<p><a href="/BIOS102/step.html?s=prereq">List my courses</a></p>';
    } else if (n === 3) {
      var left = free(), gpa = (load('bios102v2.kit').gpa || {}).f, mine = gpa && gpa.sofarG;
      out = '<p>Open each one, then come back. Skip what you do not have yet.</p><ul>' +
        '<li><a href="/BIOS102/courses.html?s=mine">My courses: finished and planned</a><span id="guideCourses"></span></li>' +
        '<li><a href="/BIOS102/week.html">My real free time</a>' + (left === null ? '' : left < 0 ? ' · <b>over full by ' + -left + ' hours a week</b>' : ' · <b>' + left + ' hours left a week</b>') + '</li>' +
        '<li><a href="/BIOS102/step.html?s=gpa">My grades</a>' + (mine ? ' · <b>' + esc(mine) + '</b>' : '') + '</li>' +
        '<li><a href="/BIOS102/step.html?s=record">Hours and experiences I already have</a></li></ul>' +
        (left !== null && left < 5 ? '<p class="now">There is little or no room. Plan to drop something before you add anything. Sleep and class come first.</p>' : '');
    } else {
      out = (n === 4 ? '<p>Keep it small. One main thing a week.</p>' : n === 5 ? '<p id="guideCourses"><a href="/BIOS102/courses.html?s=mine">Build my 4-year course plan</a>, then write the rest here.</p>' : n === 7 ? '<p>Your adviser has many students. Bring one page and ask only what you could not find.</p>' : '') +
        FIELDS[n].map(function (f) { return '<label>' + f[1] + '<input type="text" maxlength="200" data-k="' + f[0] + '" value="' + esc(p[f[0]]) + '" placeholder="' + esc(f[2]) + '"></label>'; }).join('');
      if (n === 7) out += '<div class="links"><a href="/BIOS102/summary.html">Open my one page</a><a id="guideMail" href="' + esc(mail(p)) + '">Email my adviser</a></div>' +
        '<p>Add your adviser’s address to the email.' + (ADVISER[g || 'unsure'] ? ' ' + outside('Find the address', ADVISER[g || 'unsure']) : '') + '</p>';
    }
    return out;
  }

  function draw(focus) {
    var p = load(KEY), n = Math.min(Math.max(+p.step || 0, 0), 7), done = !!p.done;
    document.body.classList.toggle('guiding', !done && !whole);
    if (done && !whole) {
      box.innerHTML = '<div class="card"><h3 id="guideTitle" tabindex="-1">My goals and next steps</h3><p>' + (p.s1 ? 'This term: <b>' + esc(p.s1) + '</b>' : 'Your plan is saved.') + '</p><div class="links noprint"><button type="button" data-do="edit">Change my answers</button><a href="/BIOS102/summary.html">My one page</a></div></div>';
      if (focus) el('guideTitle').focus();
      return;
    }
    if (!done && whole) {
      box.innerHTML = '<div class="card"><h3>My goals and next steps</h3><div class="links noprint"><button type="button" data-do="back-in">Back to step ' + (n + 1) + ' of 8</button></div></div>';
      return;
    }
    box.innerHTML = '<div class="card"><h3 id="guideTitle" tabindex="-1">Step ' + (n + 1) + ' of 8 · ' + TITLES[n] + '</h3><p class="small">Saves as you go. Stopping partway is fine.</p>' +
      '<div class="gbody">' + body(n, p) + '</div><div class="links noprint">' + (n ? '<button type="button" data-do="prev">‹ Back</button>' : '') +
      '<button type="button" class="go" data-do="next">' + (n === 7 ? 'Finish' : 'Next ›') + '</button></div>' +
      '<p class="small noprint"><a href="/BIOS102/help.html">Stuck or anxious? Start here</a> · <button type="button" class="plain" data-do="whole">See my whole path</button> · <a href="/BIOS102/">BIOS102 home</a></p></div>';
    if (focus) el('guideTitle').focus();
    if (n === 3 || n === 5) fromPlan(n);
  }

  // what the 4-year plan already says, so the student does not write it twice
  function fromPlan(n) {
    if (window.CoursePlan) window.CoursePlan.my(function (d) {
      var at = el('guideCourses');
      if (!d || !at || (+load(KEY).step || 0) !== n) return;
      if (n === 3) { at.innerHTML = d.unsure ? ' · make the finished semesters true first' : ' · <b>' + d.had + ' credits finished</b>'; return; }
      at.innerHTML = '<b>Courses in my plan.</b> ' + d.terms.filter(function (t) { return !t.done; }).slice(0, 3).map(function (t) { return '<b>' + t.name + ':</b> ' + t.ids.join(', ') + '. '; }).join('') + '<a href="/BIOS102/courses.html?s=mine">Change them</a>';
    });
  }

  function finish() {
    var p = load(KEY), log = load('bios102v2.log');
    keep('done', 1);
    // the first short-term action becomes the next step, unless the student already has one
    // a step the guide made earlier follows the plan; one the student wrote is left alone
    var now = (log.next || {}).text;
    // unchanged since last time: keep its moved date, and do not bring back one already done
    if (p.s1 && p.s1 !== p.made && (!now || now === p.made)) {
      keep('made', p.s1);
      var d = new Date(Date.now() + 7 * 864e5);
      log.next = { text: p.s1, by: new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10) };
      localStorage.setItem('bios102v2.log', JSON.stringify(log));
      window.dispatchEvent(new Event('mypath-next'));
    }
  }

  box.addEventListener('click', function (e) {
    var t = e.target.closest('button,a');
    if (!t) return;
    var g = t.getAttribute('data-goal'), what = t.getAttribute('data-do'), n = +load(KEY).step || 0;
    if (t.id === 'guideMail') t.href = mail(load(KEY));
    if (g) { pick('goal', g); draw(); var b = box.querySelector('[data-goal="' + g + '"]'); if (b) b.focus(); return; }
    if (!what) return;
    if (what === 'next') {
      if (n === 0 && !goal()) pick('goal', 'unsure');
      if (n >= 7) finish(); else keep('step', n + 1);
    }
    if (what === 'prev') keep('step', Math.max(n - 1, 0));
    if (what === 'whole') whole = true;
    if (what === 'back-in') whole = false;
    if (what === 'edit') { keep('done', 0); keep('step', 0); }
    draw(what === 'next' || what === 'prev' || what === 'edit');
  });
  function typed(e) { var k = e.target.getAttribute('data-k'); if (k) keep(k, e.target.value); }
  box.addEventListener('input', typed);
  box.addEventListener('change', typed);

  var css = document.createElement('style');
  css.textContent = '#guide{margin-top:6px}#guide .card{box-sizing:border-box;border:2px solid #1b4d3e;max-width:640px!important;width:min(640px,100%)!important}#guide label{display:flex;flex-direction:column;font-weight:700;margin-top:8px}' +
    '#guide input,#guide select{font-weight:400}#guide ::placeholder{color:#5b6b62!important;font-style:italic;opacity:1!important}#guide .gbody>p,#guide details{margin:6px 10px}#guide details{border:1px solid #d8ccb4;border-radius:8px;padding:2px 10px}#guide summary{cursor:pointer;font-weight:700;min-height:44px;display:flex;align-items:center}#guide details p{margin:4px 0}' +
    '#guide ul{list-style:disc;padding-left:18px}#guide li{padding:2px 0}#guide h4{margin:8px 10px 2px}#guide .small{font-size:1rem;color:#4b5a52}#guide .links{margin-top:8px}' +
    '#guide .links [aria-pressed="true"],#guide .links .go{background:#1b4d3e;color:#fffcf6}#guide .plain{border:0;background:none;text-decoration:underline;padding:0}' +
    '#guide .now{border:2px solid #a24b28;border-radius:8px;padding:6px 8px}' +
    'body.guiding .bar>label,body.guiding .bar>a:not(#planChip):not(#examChip),body.guiding .bar>small,body.guiding main>.sec:not(#fyHead),body.guiding #road,body.guiding #nowCard,body.guiding .board,body.guiding main>.noprint,body.guiding nav{display:none!important}';
  document.head.appendChild(css);
  // a step page, another tab or the account may have changed something
  window.addEventListener('pageshow', function () { draw(); });
  window.addEventListener('storage', function () { if (!box.contains(document.activeElement) && !box.querySelector('details[open]')) draw(); });
  draw();
})();
