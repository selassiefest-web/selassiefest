/* BIOS102 navbar, laid out like BIOS101's shared/bios-nav.js, in BIOS102 colors. One slim row:
   home page:    BIOS102 · Week 1 … Week 11 · Review · Search · name · Instructor
   inside a week: ← BIOS102 · Week N · Pre-Lab · In-Lab · Post-Lab | that stage's numbered steps · Review · Search · name
   phone:        ← 102 · ‹ n/N step ▾ › · Search · ☰ */
(function () {
  window.WEEKS.sort(function (a, b) { return a.n - b.n; });
  var STAGE = { pre: ['Pre-Lab', '#8a3d1f'], in: ['In-Lab', '#1b4d3e'], post: ['Post-Lab', '#17241f'] };
  window.STAGES = STAGE;
  // the Monday of each lab week: weeks 1 to 10 match BIOS101's Labs 1 to 10, week 11 is the week after. Every new semester: change these.
  var DATES = { 1: '2027-02-01', 2: '2027-02-08', 3: '2027-02-15', 4: '2027-02-22', 5: '2027-03-01', 6: '2027-03-29', 7: '2027-04-05', 8: '2027-04-12', 9: '2027-04-19', 10: '2027-04-26', 11: '2027-05-03' };
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function span(n) {
    if (!DATES[n]) return null;
    var p = DATES[n].split('-'), a = new Date(p[0], p[1] - 1, +p[2]), f = new Date(p[0], p[1] - 1, +p[2] + 4), end = new Date(p[0], p[1] - 1, +p[2] + 6, 23, 59, 59), now = new Date();
    return { text: MON[a.getMonth()] + ' ' + a.getDate() + '–' + (f.getMonth() === a.getMonth() ? '' : MON[f.getMonth()] + ' ') + f.getDate(), now: now >= a && now <= end };
  }
  window.weekDates = function (n) { var s = span(n); return s ? s.text : ''; };
  window.WEEK_DATES = DATES;
  var BASE = '/BIOS102/', instructor = false;
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
  function at(w, s) { return BASE + 'lab.html?w=' + w + '&s=' + s; }
  function session() { try { var s = JSON.parse(localStorage.getItem('bios102_session') || 'null'); return s && s.sessionToken ? s : null; } catch (e) { return null; } }
  // a student's code for graded quizzes (code.html); not a sign-in
  function coded() { try { var a = JSON.parse(localStorage.getItem('bios102_anon') || 'null'); return !!(a && a.token && !(Date.parse(a.expiresAt) <= Date.now())); } catch (e) { return false; } }
  var SEARCH = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" aria-hidden="true"><circle cx="10" cy="10" r="6.5"/><path d="M15 15l6 6"/></svg>';
  var REVIEW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20 3v5h-5"/></svg>';

  function oldSignIn() { try { return !!localStorage.getItem('bios102_old_signin'); } catch (e) { return false; } }
  // every key the course keeps in this browser (this site shares its storage with other pages, so only these)
  var OURS = /^(bios102|ap_v1_|sd_v1_|rm_state_v1_|gs_state_v1_|sponge7:)/;
  function clearWork() {
    var wipe = function () {
      [localStorage, sessionStorage].forEach(function (store) {
        Object.keys(store).forEach(function (k) { if (OURS.test(k) || (store === sessionStorage && k.indexOf('deck:') === 0)) store.removeItem(k); });
      });
    };
    wipe();
    // some pages save again as they close
    window.addEventListener('pagehide', wipe);
    document.addEventListener('visibilitychange', wipe);
    try { indexedDB.deleteDatabase('bios102slides'); } catch (e) { /* no photo store */ }
    location.href = BASE;
  }
  // the confirm is part of the menu, not a browser dialog
  function askClear(panel, signedIn) {
    panel.innerHTML = '<div role="alertdialog" aria-label="Clear my work" style="padding:12px 14px;color:#17241f;font-size:16px;line-height:1.35;white-space:normal;text-align:left">' +
      '<p><b>Clear your work from this device?</b></p><p>This removes your notes, answers, plans, photos and quiz code from this browser. It cannot be undone.' +
      (signedIn ? ' Work already saved to your account stays there, and you will be logged out.' : '') + ' To keep a copy, use Take It With Me and My Slides first.</p>' +
      '<p style="margin-top:8px"><button type="button" data-yes style="min-height:44px;padding:0 14px;margin:0 8px 6px 0;border:1px solid #a24b28;border-radius:8px;background:#a24b28;color:#fff;font:700 16px system-ui,sans-serif">Yes, clear it</button>' +
      '<button type="button" data-no style="min-height:44px;padding:0 14px;border:1px solid #1b4d3e;border-radius:8px;background:#fff;color:#1b4d3e;font:700 16px system-ui,sans-serif">Keep my work</button></p></div>';
    panel.querySelector('[data-yes]').onclick = function (e) { e.stopPropagation(); clearWork(); };
    panel.querySelector('[data-no]').onclick = function (e) { e.stopPropagation(); window.drawNav.apply(null, last); };
    panel.onclick = function (e) { e.stopPropagation(); };
  }

  var last = [0, 'pre', [], -1];
  window.drawNav = function (week, stage, steps, cur) {
    last = [week || 0, stage, steps || [], cur === undefined ? -1 : cur];
    week = last[0]; steps = last[2]; cur = last[3];
    var nav = document.querySelector('nav.nav'), W = week && WEEKS[week - 1], review = stage === 'review', S = STAGE[stage];
    if (review) W = null;
    var onHome = !week && !stage, s = session(), open = !!window.BIOS102_OPEN;
    // a page opened from a week (a reading, a quiz) leads back to that week, not to the course home
    var from = null;
    if (!week && !onHome) try { var r = new URL(document.referrer), w = +r.searchParams.get('w'); if (r.origin === location.origin && /^\/BIOS102\/lab(\.html)?$/.test(r.pathname) && WEEKS[w - 1]) from = { href: r.pathname + r.search, n: w }; } catch (e) { /* opened directly */ }
    var h = '<div class="bar1">' + (from ? '<a class="home back" href="' + esc(from.href) + '">← Back to Week ' + from.n + '</a>' :
      '<a class="home" href="' + BASE + '" aria-label="BIOS102 home">' + (onHome ? 'BIOS102' : '← <span class="long">BIOS</span>102') + '</a>');
    if (W) {
      h += '<a class="wkname' + (S ? '' : ' now') + '" href="' + BASE + 'lab.html?w=' + week + '" title="' + esc(W.title) + '"><b>Week ' + week + '</b><small>' + (weekDates(week) || W.short) + '</small></a>' +
        Object.keys(STAGE).map(function (k) {
          return '<a class="stage' + (k === stage ? ' now' : '') + '" href="' + at(week, k) + '">' + STAGE[k][0].split('-')[0] + '<span class="x">-Lab</span></a>';
        }).join('') +
        (!S && week < WEEKS.length ? '<a class="wkname next" href="' + BASE + 'lab.html?w=' + (week + 1) + '"><b>Week ' + (week + 1) + ' →</b><small>' + (weekDates(week + 1) || WEEKS[week].short) + '</small></a>' : '') +
        '<div class="steps' + (S ? '' : ' none') + '" aria-label="Steps">' + steps.map(function (t, k) {
          return '<a class="step' + (k === cur ? ' now" aria-current="page' : t.done ? ' done' : '') + '" href="' + t.href + '" title="' + esc(t.label) + '" aria-label="Step ' + (k + 1) + ': ' + esc(t.label) + '"><span>' + (k + 1) + '</span><em>' + esc(t.label) + '</em></a>';
        }).join('') + '</div>';
    } else {
      h += '<div class="steps weeks">' + WEEKS.map(function (w) {
        var d = span(w.n);
        return '<a class="wk' + (d && d.now ? ' today' : '') + '" aria-label="Week ' + w.n + ': ' + esc(w.title) + '" href="' + BASE + 'lab.html?w=' + w.n + '" title="' + esc(w.title) + '"><b><span class="word">Week </span>' + w.n + '</b><small>' + (d ? d.text : w.short) + '</small></a>';
      }).join('') + '</div>';
    }
    // phone: previous, the current step with its list, next
    var t = steps[cur], p = steps[cur - 1], n = steps[cur + 1];
    // at the first and last step the arrows lead on to the stage (or week) before and after
    if (W) {
      var wk = function (w, s) { return WEEKS[w - 1] ? { href: s ? at(w, s) : BASE + 'lab.html?w=' + w, label: 'Week ' + w + (s ? ' ' + STAGE[s][0] : '') } : null; };
      if (!p) p = stage === 'in' ? wk(week, 'pre') : stage === 'post' ? wk(week, 'in') : S ? wk(week) : wk(week - 1);
      if (!n) n = stage === 'pre' ? wk(week, 'in') : stage === 'in' ? wk(week, 'post') : S ? wk(week + 1, 'pre') : wk(week + 1);
    }
    var arrow = function (x, sign, word) { return x ? '<a class="arrow" href="' + x.href + '" aria-label="' + word + ': ' + esc(x.label) + '">' + sign + '</a>' : '<span class="arrow off" aria-hidden="true">' + sign + '</span>'; };
    h += '<div class="pager">' + (W ? arrow(p, '‹', 'Previous') : '') +
      '<button type="button" class="cur" data-open="steps" aria-expanded="false">' + (W && t ? '<b>' + (cur + 1) + '/' + steps.length + '</b><em>' + esc(t.label) + '</em>' : '<em>' + (review ? 'Review' : W ? 'Week ' + week : 'Weeks') + '</em>') + '</button>' +
      (W ? arrow(n, '›', 'Next') : '') + '</div>';
    h += '<a class="review' + (review ? ' now' : '') + '" href="' + BASE + 'review.html" aria-label="Review">' + REVIEW + '<span>Review</span></a>' +
      '<a class="search" id="bios-search" href="' + BASE + 'search.html" aria-label="Search">' + SEARCH + '<span>Search</span></a>' +
      (s || open ? '<a class="acct tools" href="/neotuni/path.html">My Path</a>' : '') +
      (s ? '<a class="acct" href="' + BASE + 'my-grades.html" title="My grades">' + esc(String(s.displayName || s.email || 'Me').split(/[\s@,]+/)[0]) + '</a>' : '<a class="acct" href="' + BASE + 'code.html" title="Code for graded quizzes">' + (coded() ? 'Code ✓' : 'Code') + '</a>') +
      (instructor ? '<a class="acct inst" href="' + BASE + 'instructor.html">Instructor</a>' : '') +
      (s && !S ? '<a class="acct out" data-logout href="' + BASE + 'signin.html">Log out</a>' : '') +
      '<button type="button" class="burger" data-open="menu" aria-label="Menu" aria-expanded="false">☰</button></div>';
    // the lists a phone opens
    var rows = function (list, numbered, now) {
      return list.map(function (x, k) { return '<a class="prow' + (k === now ? ' now' : '') + '" href="' + x.href + '">' + (numbered ? '<span>' + (k + 1) + '</span>' : '') + '<i>' + esc(x.label) + '</i></a>'; }).join('');
    };
    var weekRows = rows(WEEKS.map(function (w) { return { href: BASE + 'lab.html?w=' + w.n, label: 'Week ' + w.n + ' · ' + w.title }; }), false, W ? week - 1 : -1);
    h += '<div class="panel" data-panel="steps">' + (W ? '<div class="ptabs">' + Object.keys(STAGE).map(function (k) { return '<a class="' + (k === stage ? 'now' : '') + '" href="' + at(week, k) + '">' + STAGE[k][0] + '</a>'; }).join('') + '</div>' + (S ? rows(steps, true, cur) : weekRows) : weekRows) + '</div>' +
      '<div class="panel" data-panel="menu"><a class="prow" href="' + BASE + '">BIOS102 home</a><a class="prow" href="' + BASE + 'review.html">Review</a><a class="prow" href="' + BASE + 'site-map.html">Site Map</a><a class="prow" href="' + BASE + 'plan.html">My Study Plan</a><a class="prow" href="' + BASE + 'map.html">My Biology Map</a><a class="prow" href="' + BASE + 'slides.html">My Slides</a><a class="prow" href="' + BASE + 'keep.html">Take It With Me</a>' + (s ? '' : '<a class="prow" href="' + BASE + 'code.html">Code for graded quizzes</a>' + (coded() ? '<a class="prow" data-forget href="' + BASE + 'code.html">Remove my code from this device</a>' : '') + '<a class="prow" href="' + BASE + 'signin.html">Instructor sign in</a>') + (s || open ? '<a class="prow" href="/neotuni/path.html">My Path: research and study</a>' : '') + (s ? '<a class="prow" href="' + BASE + 'my-grades.html">My grades</a>' : '') + (instructor ? '<a class="prow" href="' + BASE + 'instructor.html">Instructor</a>' : '') + (s ? '<a class="prow" data-logout href="' + BASE + 'signin.html">Log out</a>' : '') + (oldSignIn() ? '<a class="prow" data-old href="#">Forget this sign-in (it has run out)</a>' : '') + '<a class="prow" data-clear href="#">Clear my work from this device</a>' + weekRows + '</div>';
    nav.innerHTML = h;
    // the browser tab names what the bar has lit, and the phone's browser bar takes its color
    if (W && (S || /\/lab(\.html)?$/.test(location.pathname))) document.title = (S && steps[cur] ? steps[cur].label + ' · ' : '') + 'Week ' + week + (S ? ' ' + S[0] : '') + ' | BIOS102';
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = W && S ? S[1] : '#1b4d3e';
    nav.style.setProperty('--stage', W && S ? S[1] : '#1b4d3e');
    nav.className = 'nav' + (W ? ' inweek s-' + stage : ' wks') + (week === 1 && stage === 'pre' ? ' circles' : '');   // Week 1 Pre-Lab: numbered circles, as in BIOS101
    nav.querySelectorAll('[data-logout]').forEach(function (out) {
      out.onclick = function (e) {
        e.preventDefault();
        if (window.BIOS && window.BIOS.logout) return window.BIOS.logout(out.getAttribute('href'));
        Object.keys(localStorage).forEach(function (k) { if (k.indexOf('bios102own.') === 0) localStorage.removeItem(k); });
        localStorage.removeItem('bios102_anon');
        localStorage.removeItem('bios102_session'); location.href = out.getAttribute('href');
      };
    });
    nav.querySelectorAll('[data-forget]').forEach(function (out) {
      out.onclick = function (e) { e.preventDefault(); localStorage.removeItem('bios102_anon'); window.drawNav.apply(null, last); };
    });
    nav.querySelectorAll('[data-old]').forEach(function (a) {
      a.onclick = function (e) { e.preventDefault(); e.stopPropagation(); localStorage.removeItem('bios102_old_signin'); localStorage.removeItem('bios102sync'); a.textContent = 'Sign-in forgotten'; a.onclick = function (x) { x.preventDefault(); }; };
    });
    nav.querySelectorAll('[data-clear]').forEach(function (a) {
      a.onclick = function (e) { e.preventDefault(); e.stopPropagation(); askClear(a.closest('.panel'), !!s); };
    });
    nav.querySelectorAll('[data-open]').forEach(function (b) {
      b.onclick = function (e) {
        e.stopPropagation();
        var panel = nav.querySelector('[data-panel="' + b.dataset.open + '"]'), open = !panel.classList.contains('open');
        nav.querySelectorAll('.panel').forEach(function (x) { x.classList.remove('open'); });
        nav.querySelectorAll('[data-open]').forEach(function (x) { x.setAttribute('aria-expanded', 'false'); });
        panel.classList.toggle('open', open); b.setAttribute('aria-expanded', String(open));
      };
    });
    fit();
  };
  // too many steps for the row: numbers only (the current one keeps its name), and the current one stays in view
  // steps are always shown by name: number and name, then names alone, then one button that names the current step
  if (!document.querySelector('link[href*="family=Inter"]')) {   // BIOS101's bar font
    var font = document.createElement('link'); font.rel = 'stylesheet';
    font.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap'; document.head.appendChild(font);
  }
  if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', function () { fit(); });
  function fit() {
    var row = document.querySelector('.nav .steps');
    if (!row) return;
    var nav = row.closest('.nav'), over = function () { return row.scrollWidth > row.clientWidth + 1; };
    row.classList.remove('names', 'tight');
    nav.classList.remove('pg', 'snug');
    // the weeks stay in one row with their names and dates: tighten first, then swipe sideways, as BIOS101 does
    nav.classList.remove('fit0', 'fit1', 'fit2');
    if (row.classList.contains('weeks')) {
      if (over()) nav.classList.add('fit0');
      if (over()) nav.classList.add('fit1');
      if (over() && nav.querySelector('.inst')) nav.classList.add('fit2');   // an instructor's own grades link makes room
      var cur = row.querySelector('.today');
      if (cur) { var c = cur.getBoundingClientRect(), r = row.getBoundingClientRect(); row.scrollLeft += c.left - r.left - (r.width - c.width) / 2; }
      var edges = function () {
        row.classList.toggle('more-l', row.scrollLeft > 2);
        row.classList.toggle('more-r', row.scrollLeft + row.clientWidth < row.scrollWidth - 2);
      };
      row.onscroll = edges; edges(); return;
    }
    if (over()) row.classList.add('names');
    if (over()) nav.classList.add('snug');
    if (over()) nav.classList.add('pg');
    // still too wide for the window: the ☰ menu already holds these links
    var bar = nav.querySelector('.bar1');
    nav.classList.remove('menuonly');
    if (bar.scrollWidth > bar.clientWidth + 1) nav.classList.add('snug');
    var cur = nav.querySelector('.pager .cur');
    var crushed = nav.classList.contains('pg') && cur && cur.clientWidth && cur.clientWidth < 110;   // no room left for the step's name
    if (crushed || bar.scrollWidth > bar.clientWidth + 1) nav.classList.add('menuonly');
  }
  window.addEventListener('resize', fit);
  if (document.fonts) document.fonts.ready.then(fit);
  document.addEventListener('click', function (e) { if (!e.target.closest('.panel')) document.querySelectorAll('.nav .panel.open').forEach(function (x) { x.classList.remove('open'); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') document.querySelectorAll('.nav .panel.open').forEach(function (x) { x.classList.remove('open'); }); });

  // an instructor's account also gets the Instructor link (the server decides)
  var s = session();
  if (s) {
    var load = function (src) { return new Promise(function (ok, no) { var x = document.createElement('script'); x.src = src; x.onload = ok; x.onerror = no; document.head.appendChild(x); }); };
    // many pages load the client themselves: a second copy throws, so wait and load it only if it is missing
    new Promise(function (ok) { if (document.readyState === 'complete') ok(); else window.addEventListener('load', ok); })
      .then(function () { return window.sfSupabase || load('/assets/js/supabase-client.js'); })
      .then(function () { return window.sfSupabase.bios102GradesIsInstructor(s.sessionToken); })
      .then(function (yes) { if (yes) { instructor = true; window.drawNav.apply(null, last); } })
      .catch(function () { /* server unreachable: the link stays on the dashboard */ });
  }
})();
