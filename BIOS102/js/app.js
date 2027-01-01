// BIOS102 shared app logic: session handling + the characteristics table
// builder. Loaded after /assets/js/supabase-client.js and BIOS102/js/data.js.
// No build step (site convention) -- plain script, attached to window.BIOS.
window.BIOS = (() => {
  const SESSION_KEY = 'bios102_session';

  function getSession() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function setSession(session) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  }

  function clearSession() {
    localStorage.removeItem(SESSION_KEY);
  }

  // Redirects to login if there's no session; returns it otherwise. Call at
  // the top of any page that requires a logged-in student. A session is
  // { sessionToken, email, displayName } -- sessionToken is what actually
  // gets sent to Supabase (see bios102LoadStudentTables/bios102SaveStudentTable);
  // email/displayName here are only for display, never trusted as identity.
  function requireSession() {
    const session = getSession();
    if (!session || !session.sessionToken) {
      window.location.href = '/BIOS102/signin.html';
      return null;
    }
    // A page-restricted student (session.allowedPages, set at sign-in) may only
    // open those pages; anything else sends them to the first one.
    const allowed = session.allowedPages;
    if (Array.isArray(allowed) && allowed.length && allowed.indexOf(window.location.pathname) < 0) {
      window.location.href = allowed[0];
      return null;
    }
    return session;
  }

  function mountTopbar(session) {
    const el = document.getElementById('topbar');
    if (!el) return;
    const home = Array.isArray(session.allowedPages) && session.allowedPages.length
      ? session.allowedPages[0] : '/BIOS102/';
    el.innerHTML = `
      <div class="brand">
        <a href="${home}" style="color:inherit;text-decoration:none;">
          BIOS102 <span>Lab Companion</span>
        </a>
        <small>Diversity of Life</small>
      </div>
      <div class="session-info">
        <a href="/BIOS102/">Weekly course</a>
        <span>${escapeHtml(session.displayName || session.email)}</span>
        <button id="bios-logout-btn" type="button">Log out</button>
      </div>
    `;
    const btn = document.getElementById('bios-logout-btn');
    if (btn) {
      btn.addEventListener('click', () => logout('/BIOS102/signin.html'));
    }
  }

  // A backup file is untrusted: ids and similar fields are put into the page's markup, so they may
  // not carry quotes or tags, and no value may be a script link.
  function cleanBackup(v, key, depth) {
    depth = depth || 0;
    if (depth > 20) return null;
    if (typeof v === 'string') {
      if (/^[\s\u0000-\u001f]*(javascript|data|vbscript):/i.test(v)) return '';
      return /(^id$|Id$|^ids$|^status$|^kind$|^type$|^key$|Key$|^cat$|^tier$)/.test(key || '') ? v.replace(/[<>"'`&]/g, '') : v;
    }
    if (Array.isArray(v)) return v.map((x) => cleanBackup(x, key, depth + 1));
    if (v && typeof v === 'object') {
      const out = {};
      Object.keys(v).forEach((k) => {
        if (k === '__proto__' || k === 'constructor' || k === 'prototype' || /[<>"'`]/.test(k)) return;
        out[k] = cleanBackup(v[k], k, depth + 1);
      });
      return out;
    }
    return v;
  }

  // Logging out on a shared computer: offer to remove the plans saved only in this browser.
  // Never removed without a yes, because for some of them this is the only copy.
  function logout(dest) {
    const s = getSession();
    const email = s && s.email;
    const keys = email ? ['ap_v1_', 'sd_v1_', 'rm_state_v1_', 'gs_state_v1_'].map((p) => p + email).filter((k) => localStorage.getItem(k) !== null) : [];
    if (keys.length && window.confirm('Also remove your saved plans from this computer?\n\nOK: remove them (for a shared computer; save a backup file first if you want to keep them).\nCancel: keep them here.')) {
      const wipe = () => keys.forEach((k) => localStorage.removeItem(k));
      wipe();
      window.addEventListener('pagehide', wipe);
      document.addEventListener('visibilitychange', wipe);
    }
    Object.keys(localStorage).filter((k) => k.indexOf('bios102own.') === 0).forEach((k) => localStorage.removeItem(k));
    clearSession();
    localStorage.removeItem('bios102_anon');   // a student's quiz code must not stay on a shared computer either
    window.location.href = dest || '/BIOS102/signin.html';
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str).replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    }[c]));
  }

  function humanizeKey(key) {
    return key
      .replace(/([A-Z])/g, ' $1')
      .replace(/^./, (c) => c.toUpperCase())
      .trim();
  }

  function getExercises() {
    return (window.BIOS102_DATA && window.BIOS102_DATA.exercises) || [];
  }

  function getExercise(number) {
    return getExercises().find((e) => e.number === Number(number));
  }

  // Exam "master tables" span a range of exercise numbers rather than one
  // chapter -- used for exam review, spanning whatever's actually in
  // data.js within that range (so a manual renumbering, like the real
  // manual's missing Exercise 11, is handled automatically rather than by
  // hardcoding an exercise list here). storageId is an exercise_number
  // sentinel, safely out of range of any real exercise (1-12ish), reused
  // as-is with the existing bios102_student_tables save/load RPCs --
  // no schema change needed for master tables.
  const EXAM_RANGES = [
    { number: 1, label: 'Exam 1 Master Table', range: [1, 6], storageId: 9001 },
    { number: 2, label: 'Exam 2 Master Table', range: [7, 8], storageId: 9002 },
    { number: 3, label: 'Exam 3 Master Table', range: [7, 999], storageId: 9003 },
  ];

  function getExamRanges() {
    return EXAM_RANGES;
  }

  function getExamRange(number) {
    return EXAM_RANGES.find((e) => e.number === Number(number)) || null;
  }

  function getExercisesForExam(number) {
    const exam = getExamRange(number);
    if (!exam) return [];
    return getExercises().filter((e) => e.number >= exam.range[0] && e.number <= exam.range[1]);
  }

  // Every distinct characteristic key present across an exercise's
  // organisms, in first-seen order -- this drives the column picker.
  function collectCharacteristicKeys(exercise) {
    const seen = [];
    const set = new Set();
    (exercise.organisms || []).forEach((org) => {
      Object.keys(org.characteristics || {}).forEach((k) => {
        if (!set.has(k)) {
          set.add(k);
          seen.push(k);
        }
      });
    });
    return seen;
  }

  function formatValue(v) {
    if (v === true) return 'Yes';
    if (v === false) return 'No';
    if (v === undefined || v === null) return '';
    return String(v);
  }

  // Keys whose values are full hand-written sentences (not a controlled
  // vocabulary), so two organisms almost never phrase them identically
  // even when the underlying trait is basically the same. Measured across
  // every exercise's full organism roster: these two came back "everyone's
  // highlighted" (a tie, i.e. zero signal) 100% of the time, which is pure
  // noise rather than a useful comparison -- so they're excluded from the
  // "highlight what differs" scan in exercise.html, even though they still
  // display normally as columns.
  const NON_COMPARABLE_KEYS = new Set(['distinguishingFeatures', 'reproductiveStructures']);

  function isComparableKey(key) {
    return !NON_COMPARABLE_KEYS.has(key);
  }

  // Facts worth a prominent callout on an exercise's own page, not just a
  // quiet meta line -- currently just the one, confirmed by checking
  // cellType across every organism in data.js: Exercise 1's Oscillatoria
  // and Anabaena are the ONLY 2 prokaryotic organisms studied all semester
  // (all 60 others, Exercises 2-12, are eukaryotic).
  const EXERCISE_CALLOUTS = {
    1: 'Oscillatoria and Anabaena are the <strong>only 2 prokaryotic organisms you study all semester</strong> &mdash; everything from Exercise 2 onward is eukaryotic. This is your one hands-on shot at what "no membrane-bound nucleus" actually looks like before the rest of the course assumes you already have it down.',
  };

  function getExerciseCallout(number) {
    return EXERCISE_CALLOUTS[Number(number)] || null;
  }

  // Optional thematic sub-grouping within one exercise's reference-organism
  // list (see Exercise 2's organismGroups in data.js) -- lets an
  // information-dense exercise present its organisms as a few narrated
  // chunks instead of one flat list, which is what the "why these go
  // together" note is for. Returns null for the (default) ungrouped case so
  // callers can fall back to a flat list; organisms with no matching group
  // (or when organismGroups is absent) are otherwise silently dropped, so
  // this only changes behavior for exercises that opt in.
  function getGroupedOrganisms(exercise) {
    const groups = exercise && exercise.organismGroups;
    if (!groups || !groups.length) return null;
    return groups.map((g) => ({
      ...g,
      organisms: (exercise.organisms || []).filter((o) => o.group === g.id),
    }));
  }

  // ---- Letter-grade scale: one list for grades.html and my-grades.html ----
  // The source of truth is the bios102_grade_scale table (supabase/bios102-grade-scale.sql).
  // DEFAULT_SCALE is only the fallback used if that read fails, so a grade is never blank.
  const DEFAULT_SCALE = [
    { letter: 'A', min: 92 }, { letter: 'A-', min: 90 }, { letter: 'B+', min: 88 }, { letter: 'B', min: 82 },
    { letter: 'B-', min: 80 }, { letter: 'C+', min: 78 }, { letter: 'C', min: 72 }, { letter: 'C-', min: 70 },
    { letter: 'D+', min: 68 }, { letter: 'D', min: 62 }, { letter: 'D-', min: 60 }, { letter: 'F', min: 0 },
  ];
  let gradeScale = DEFAULT_SCALE.slice();

  function cleanScale(list) {
    if (!Array.isArray(list) || list.length < 2) return null;
    const out = list.map((s) => ({ letter: String(s.letter), min: Number(s.min) }));
    if (out.some((s) => !/^[A-Z][+-]?$/.test(s.letter) || !isFinite(s.min) || s.min < 0 || s.min > 100)) return null;
    out.sort((a, b) => b.min - a.min);
    return out[out.length - 1].min === 0 ? out : null;   // the lowest step must start at 0
  }
  async function loadGradeScale(sessionToken) {
    try {
      const got = cleanScale(await window.sfSupabase.bios102GradeScaleGet(sessionToken));
      if (got) gradeScale = got;
    } catch (e) { /* keep the fallback */ }
    return gradeScale;
  }
  function getGradeScale() { return gradeScale.slice(); }
  function setGradeScaleLocal(list) { const c = cleanScale(list); if (c) gradeScale = c; return gradeScale; }
  // Scores come out of divisions, so 92 can arrive as 91.99999999999999; settle that before comparing.
  function settle(p) { return Math.round(p * 1e6) / 1e6; }
  function bandOf(p) {
    p = settle(p);
    for (let i = 0; i < gradeScale.length; i++) if (p >= gradeScale[i].min) return gradeScale[i].letter;
    return gradeScale[gradeScale.length - 1].letter;
  }
  // A percent to show next to its letter. Normally d decimals, but never a rounded number that
  // crosses a cutoff (91.96 must not read "92.0%" beside "A-"): add decimals, then truncate.
  function fmtGrade(p, d) {
    if (typeof p !== 'number' || !isFinite(p)) return '-';
    d = d == null ? 1 : d;
    const band = bandOf(p);
    for (let k = d; k <= 4; k++) { const s = p.toFixed(k); if (bandOf(parseFloat(s)) === band) return s; }
    return (Math.floor(settle(p) * 1e4) / 1e4).toFixed(4);
  }
  // A typed number held inside [lo, hi]; null when it is not a usable number at all.
  function clampNum(v, lo, hi) {
    const n = typeof v === 'number' ? v : parseFloat(v);
    if (!isFinite(n)) return null;
    return Math.max(lo, Math.min(hi, n));
  }
  function scaleText() { return gradeScale.map((s) => s.letter + ' ' + s.min).join(', '); }

  // Point totals worked out from the student's own scores (data.items + exam1..3), so a score typed in the gradebook
  // is reflected everywhere at once. Same meaning as the
  // stored data.cv: cd/cp = points graded/earned so far, fd = points in the whole course (excused items leave it),
  // fp = points earned. An excused exam stays in fd; the pages subtract it themselves (see autoExcused).
  // Extra credit scored by instructors on the gradebook page (lab manual, 0 to 5). It is added to the points earned
  // (cp, fp) and never to the points possible (cd, fd), so a blank cannot lower a grade.
  const EXTRA = { key: 'ec_lab_manual', label: 'Lab manual (extra credit)', max: 5, group: 'Extra credit', extra: true };
  function extraOf(d) {
    const v = d ? d[EXTRA.key] : null;
    return typeof v === 'number' && isFinite(v) ? Math.max(0, Math.min(EXTRA.max, v)) : 0;
  }
  // Lowest quiz dropped (the Canvas rule), for every gradebook after Fall 2026. Fall 2026 was graded and finalized with
  // all seven quizzes counted, so it is listed here and never changes. A page names its gradebook with setGradebook;
  // until it does, or if the name is missing, nothing is dropped.
  const ALL_QUIZZES_COUNT = ['BIOS 102 L082 - Fall 2026'];
  let quizDrop = false;
  function setGradebook(name) { const n = String(name || '').trim(); quizDrop = !!n && ALL_QUIZZES_COUNT.indexOf(n) < 0; }
  function dropsQuiz() { return quizDrop; }
  // The one quiz that does not count: a quiz with no score yet, otherwise the lowest percent. An excused quiz is already
  // out of the course, and a student's only quiz is never dropped. Returns the item itself, or null.
  function droppedQuiz(d) {
    if (!quizDrop || !d || !Array.isArray(d.items)) return null;
    const qs = d.items.filter((it) => it.g === 'quizzes' && !it.x && it.p > 0);
    if (qs.length < 2) return null;
    const rank = (it) => (typeof it.s === 'number' && isFinite(it.s) ? it.s / it.p : -1);
    return qs.reduce((low, it) => (rank(it) < rank(low) ? it : low));
  }
  // Points the drop takes out of the whole course, given the full list of its items.
  function dropPoints(items) {
    const ps = quizDrop ? (items || []).filter((it) => (it.gk || it.g) === 'quizzes' && it.p > 0).map((it) => it.p) : [];
    return ps.length > 1 ? Math.min.apply(null, ps) : 0;
  }
  // What-if totals: change(item) returns a replacement item, or nothing to keep it. The drop is worked out again.
  function cvWith(d, change) {
    return cvFromData(Object.assign({}, d, { items: d.items.map((it, i) => change(it, i) || it) }));
  }
  function cvFromData(d) {
    const t = baseTotals(d), e = extraOf(d);
    if (!t) return null;
    return Object.assign({}, t, { cp: Math.round((t.cp + e) * 10000) / 10000, fp: Math.round((t.fp + e) * 10000) / 10000, extra: e });
  }
  // Totals without extra credit: from the item list when there is one, otherwise the totals saved at import.
  function baseTotals(d) {
    const items = d && Array.isArray(d.items) ? d.items : null;
    if (!items || !items.length) return (d && d.cv) || null;
    const ok = (v) => typeof v === 'number' && isFinite(v);
    const g = {};
    ['assignments', 'participation', 'labs', 'quizzes', 'exams'].forEach((k) => { g[k] = { cp: 0, cd: 0, fp: 0, fd: 0 }; });
    const drop = droppedQuiz(d);
    items.forEach((it) => {
      const x = g[it.g];
      if (!x || it.x || it === drop) return;
      x.fd += it.p;
      if (ok(it.s)) { x.cp += it.s; x.cd += it.p; x.fp += it.s; }
    });
    [['exam1', 120], ['exam2', 50], ['exam3', 120]].forEach((e) => {
      g.exams.fd += e[1];
      if (ok(d[e[0]])) { g.exams.cp += d[e[0]]; g.exams.cd += e[1]; g.exams.fp += d[e[0]]; }
    });
    const r4 = (n) => Math.round(n * 10000) / 10000;
    const t = { cp: 0, cd: 0, fp: 0, fd: 0, g: {} };
    Object.keys(g).forEach((k) => {
      ['cp', 'cd', 'fp', 'fd'].forEach((m) => { t[m] += g[k][m]; });
      t.g[k] = { cp: r4(g[k].cp), cd: r4(g[k].cd), fp: r4(g[k].fp), fd: r4(g[k].fd) };
    });
    ['cp', 'cd', 'fp', 'fd'].forEach((m) => { t[m] = r4(t[m]); });
    return t;
  }

  return {
    cvFromData, EXTRA, setGradebook, dropsQuiz, droppedQuiz, dropPoints, cvWith,
    loadGradeScale, getGradeScale, setGradeScaleLocal, bandOf, fmtGrade, clampNum, scaleText,
    getSession, setSession, clearSession, requireSession, mountTopbar, cleanBackup, logout,
    escapeHtml, humanizeKey, getExercises, getExercise,
    getExamRanges, getExamRange, getExercisesForExam, isComparableKey, getExerciseCallout,
    collectCharacteristicKeys, formatValue, getGroupedOrganisms,
  };
})();
