/* A week in any semester of the 4-year schedule: classes, review right after class, focus blocks, catch-up and rest.
   Class hours a week are from catalog.uwp.edu (read Dec 31, 2026). Days and times are samples until the student types
   the real ones, because times come out only when a term's schedule is posted. Kept in bios102v2.courses (times, notes). */
(function (root) {
  'use strict';
  var DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  // [lecture and discussion hours a week, lab hours a week]; anything not listed is counted as one lecture hour a credit
  var HOURS = { 'MATH 111': [5, 0], 'MATH 114': [5, 0], 'BIOS 101': [3, 3], 'BIOS 102': [3, 3], 'CHEM 101': [4, 3], 'CHEM 102': [4, 0], 'CHEM 104': [0, 3], 'BIOS 210': [3, 3], 'BIOS 260': [3, 3], 'CHEM 321': [4, 0], 'CHEM 322': [4, 0], 'CHEM 323': [0, 4],
    'PHYS 105': [4, 3], 'PHYS 106': [4, 3], 'BIOS 300': [3, 3], 'BIOS 303': [3, 3], 'BIOS 341': [3, 2], 'BIOS 435': [0, 4], 'BIOS 301': [4, 0], 'BIOS 311': [3, 3] };
  // sample only: these often fit online
  var ONLINE = { 'PSYC 101': 1, 'SOCA 101': 1, 'BIOS 494': 1, 'BIOS 499': 1 };
  // published by the Registrar; other terms are not posted yet
  var DATES = { S2027: { first: '2027-01-27', last: '2027-05-10', off: ['2027-03-22', '2027-03-28'], finals: ['2027-05-11', '2027-05-14'] } };
  var INK = ['#8c2f2b', '#1b5e46', '#7a4b00', '#1f4f8f', '#5b3a8c', '#0b5c6b', '#8a2d5f', '#4b5320'];

  function hit(list, d, s, e) { return list.some(function (x) { return x.d === d && s < x.e && e > x.s; }); }

  // classes with sample times, no two at once; saved: the student's own times by course part
  function meetings(items, saved, busy) {
    var taken = (busy || []).slice(), rows = [];
    function row(x, part, days, s, e) { rows.push({ id: x.id, part: part, name: x.short, days: days, s: s, e: e, online: !days.length, own: false }); days.forEach(function (d) { taken.push({ d: d, s: s, e: e }); }); }
    items.forEach(function (x) {
      ['class', 'lab'].forEach(function (part) {
        var v = (saved || {})[x.id + '-' + part]; if (!v) return;
        var days = v.online ? [] : [1, 2, 3, 4, 5, 6, 0].filter(function (d) { return v.d && v.d[d]; });
        row(x, part, v.s < v.e ? days : [], v.s, v.e); rows[rows.length - 1].own = true;
      });
    });
    var todo = [];
    items.forEach(function (x) {
      var h = HOURS[x.id] || [Math.min(5, x.c), 0];
      if (h[0]) todo.push([x, 'class', h[0]]);
      if (h[1]) todo.push([x, 'lab', h[1]]);
    });
    todo.filter(function (t) { return !(saved || {})[t[0].id + '-' + t[1]]; }).sort(function (a, b) { return (a[1] === 'lab') - (b[1] === 'lab') || b[2] - a[2]; }).forEach(function (t) {
      var x = t[0], h = t[2], tries = [], days;
      if (ONLINE[x.id]) return row(x, t[1], [], 0, 0);
      if (t[1] === 'lab') [840, 480, 1020].forEach(function (s) { [2, 4, 3, 1, 5].forEach(function (d) { tries.push([[d], s, s + h * 60 - 10]); }); });
      else {
        days = h >= 5 ? [1, 2, 3, 4, 5] : h === 4 ? [1, 2, 3, 4] : h === 3 ? [1, 3, 5] : h === 2 ? [2, 4] : [3];
        [660, 600, 540, 720, 780, 480].forEach(function (s) { tries.push([days, s, s + (h === 4 ? 53 : 50)]); });
        if (h === 3) [570, 480, 750, 660].forEach(function (s) { tries.push([[2, 4], s, s + 75]); });
        if (h === 3) [900, 960].forEach(function (s) { tries.push([[1, 3, 5], s, s + 50]); });
      }
      var ok = tries.filter(function (y) { return y[0].every(function (d) { return !hit(taken, d, y[1], y[2]); }); })[0];
      if (ok) row(x, t[1], ok[0], ok[1], ok[2]); else row(x, t[1], [], 0, 0);
    });
    return rows;
  }

  // the whole week: [{d, s, e, kind, id, text}] in time order. busy: work or family times
  function plan(items, rows, busy, n, first) {
    var all = [], need = {}, credits = 0, got = 0;
    rows.forEach(function (r) { r.days.forEach(function (d) { all.push({ d: d, s: r.s, e: r.e, kind: 'class', id: r.id, text: r.name + (r.part === 'lab' ? ' lab' : '') }); }); });
    (busy || []).forEach(function (b) { all.push({ d: b.d, s: b.s, e: b.e, kind: 'busy', text: 'Work, family or travel' }); });
    items.forEach(function (x) { credits += x.c; need[x.id] = x.c * 120; });
    function add(d, s, e, kind, id, text) { all.push({ d: d, s: s, e: e, kind: kind, id: id, text: text }); if (id) need[id] -= e - s; if (kind === 'focus' || kind === 'review') got += e - s; }
    function free(d, s, e) { return !hit(all, d, s, e); }
    function name(id) { return items.filter(function (x) { return x.id === id; })[0].short; }
    function has(d, id, lab) { return all.some(function (x) { return x.d === d && x.id === id && x.kind === 'class' && (!lab || / lab$/.test(x.text)); }); }
    // a break in the middle of the day comes before any studying
    [1, 2, 3, 4, 5].forEach(function (d) { [720, 750, 690, 780, 810].some(function (s) { if (!free(d, s, s + 30)) return false; all.push({ d: d, s: s, e: s + 30, kind: 'rest', text: 'Lunch' }); return true; }); });
    // half an hour of recall right after a lecture, or the next free half hour that day
    [1, 2, 3, 4, 5].forEach(function (d) {
      all.filter(function (x) { return x.d === d && x.kind === 'class' && !/ lab$/.test(x.text); }).sort(function (a, b) { return a.s - b.s; }).slice(0, 2).forEach(function (x) {
        for (var s = Math.ceil(x.e / 30) * 30; s <= x.e + 120; s += 30) if (free(d, s, s + 30)) { add(d, s, s + 30, 'review', x.id, 'Review ' + name(x.id) + ' from today'); return; }
      });
    });
    var turn = n || 0;
    function focus(d, from, to, part) {
      for (var s = from; s + 90 <= to; s += 30) if (free(d, s, s + 90)) {
        var next = (d + 1) % 7, before = (d + 6) % 7, best = null, top = -1e9;
        items.forEach(function (x, i) {
          var v = need[x.id] / (x.c * 120);
          if (has(next, x.id, 1)) v += 0.35;
          if (has(d, x.id, 1) && s > 720 || has(before, x.id, 1)) v += 0.2;
          if (all.some(function (y) { return y.d === d && y.kind === 'focus' && y.id === x.id; })) v -= 0.6;
          // equal claims take turns from week to week
          v += ((i + turn) % items.length) * 0.02;
          if (v > top) { top = v; best = x; }
        });
        if (!best) return;
        add(d, s, s + 90, 'focus', best.id, best.short + ': ' + (first ? 'read the syllabus, set up notes, read ahead' : has(next, best.id, 1) ? 'get ready for tomorrow’s lab' : has(d, best.id, 1) && s > 720 ? 'write up today’s lab' : has(before, best.id, 1) ? 'finish the lab write-up' : has(next, best.id) && s < 720 ? 'read ahead and set up' : 'practice problems and notes'));
        return;
      }
    }
    // labs come first, so the blocks around them are filled first
    [2, 4, 3, 1, 5].forEach(function (d) { focus(d, 540, 720); focus(d, 810, 1200); });
    focus(0, 540, 720); focus(0, 660, 780); focus(6, 600, 780);
    [[6, 810, 870, 'catch', 'Catch up on anything that slipped'], [6, 900, 1080, 'rest', 'Rest and fun. No school work'], [0, 1020, 1050, 'catch', 'Look at the week ahead']].forEach(function (x) { if (free(x[0], x[1], x[2])) all.push({ d: x[0], s: x[1], e: x[2], kind: x[3], text: x[4] }); });
    all.sort(function (a, b) { return a.d - b.d || a.s - b.s; });
    return { all: all, credits: credits, study: got / 60 };
  }

  function day(iso, add) { var d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() + (add || 0)); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); }
  // the Sunday of each week, from the first class to the last final
  function weeks(key) {
    var t = DATES[key], out = [], s;
    if (!t) return [];
    for (s = day(t.first, -new Date(t.first + 'T12:00:00').getDay()); s <= t.finals[1]; s = day(s, 7)) out.push(s);
    return out;
  }
  function state(key, iso) {
    var t = DATES[key];
    if (iso < t.first) return 'before';
    if (iso >= t.off[0] && iso <= t.off[1]) return 'break';
    if (iso >= t.finals[0]) return iso <= t.finals[1] ? 'finals' : 'after';
    return iso > t.last ? 'after' : '';
  }

  var api = { meetings: meetings, plan: plan, weeks: weeks, state: state, hours: HOURS };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  root.WeekPlan = api;

  var box, P, key = null, wk = 0;
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function clock(m) { var h = Math.floor(m / 60); return (h % 12 || 12) + ':' + pad(m % 60) + (h < 12 ? ' am' : ' pm'); }
  function hhmm(m) { return pad(Math.floor(m / 60)) + ':' + pad(m % 60); }
  function mins(t) { var m = /^(\d\d):(\d\d)/.exec(t || ''); return m ? +m[1] * 60 + +m[2] : 0; }
  function nice(iso) { return new Date(iso + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); }
  // during the term, open on this week
  function now(k) { var d = new Date(), t = new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10), w = weeks(k), i = w.length - 1; while (i > 0 && w[i] > t) i--; return i > 0 && day(w[i], 6) < t ? 0 : Math.max(i, 0); }
  function put(v, path, value) { var o = v; path.slice(0, -1).forEach(function (k) { o = o[k] = o[k] && typeof o[k] === 'object' ? o[k] : {}; }); o[path[path.length - 1]] = value; }

  function steps(x, note, id, st) {
    var three = x.kind === 'focus';
    return '<ol>' + (three ? ['25 min: the hardest part first', st && st.move ? '5 min: walk, stairs or one song' : '5 min: stand up, drink water', '25 min: keep going', '5 min: break, phone away', '25 min: check it and tidy up', '5 min: write down the next step'] :
      ['10 min: write what you remember, notes closed', '15 min: check your notes and fill the gaps', '5 min: write down what you still do not get']).map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ol>' +
      (st ? '' : '<label>My plan for this block<input type="text" maxlength="160" data-note="' + id + '" value="' + root.CoursePlan.esc(note || '') + '"></label>');
  }

  function draw(p) {
    if (arguments.length) P = p;
    box = box || document.getElementById('week');
    if (!box) return;
    if (!P) { box.innerHTML = ''; return; }
    var esc = root.CoursePlan.esc, keep = P.terms.filter(function (t) { return t.key === key; })[0] || P.terms[0];
    if (!keep) { box.innerHTML = ''; return; }
    if (keep.key !== key) { key = keep.key; wk = now(key); }
    var st = P.student, v = st ? {} : root.CoursePlan.load(), saved = (v.times || {})[key] || {}, notes = (v.notes || {})[key] || {};
    var items = root.CoursePlan.lines(keep);
    var rows, b = saved.busy, busy = [];
    if (b && mins(b.s) < mins(b.e)) [0, 1, 2, 3, 4, 5, 6].forEach(function (d) { if (b.d && b.d[d]) busy.push({ d: d, s: mins(b.s), e: mins(b.e) }); });
    (st && st.busy || []).forEach(function (x) { busy.push({ d: x[0], s: x[1], e: x[2] }); });
    rows = api.rows(items, saved, busy);
    var list = weeks(key), sun = list[wk], r = plan(items, rows, busy, wk, !!sun && wk === 0), ink = {};
    items.forEach(function (x, i) { ink[x.id] = INK[i % INK.length]; });
    var clash = r.all.filter(function (x, i) { return (x.kind === 'class' || x.kind === 'busy') && r.all.some(function (y, j) { return j > i && (y.kind === 'class' || y.kind === 'busy') && y.d === x.d && y.s < x.e && y.e > x.s; }); });
    var openTimes = box.querySelector('#times') && box.querySelector('#times').open;
    var html = '<h2>' + (st ? st.name + '’s week' : 'My week') + ' in ' + keep.name + '</h2>' + (st ? '<p>' + esc(st.study) + '</p>' : '') + (key.charAt(0) === 'M' ? '<p>A summer session can be shorter and fuller than this. Check its dates.</p>' : '') + '<div class="tabs noprint" role="group" aria-label="Semester">' + P.terms.map(function (t) { return '<button type="button" data-term="' + t.key + '" aria-pressed="' + (t.key === key) + '">' + t.name + '</button>'; }).join('') + '</div>';
    if (sun) html += '<div class="tabs"><button type="button" class="noprint" data-go="-1"' + (wk ? '' : ' disabled') + '>‹ Week before</button><b>Week ' + (wk + 1) + ' · ' + nice(sun) + ' to ' + nice(day(sun, 6)) + '</b><button type="button" class="noprint" data-go="1"' + (wk < list.length - 1 ? '' : ' disabled') + '>Next week ›</button></div>';
    else html += '<p>One typical week. The Registrar has not posted dates for this term yet.</p>';
    var some = rows.some(function (x) { return !x.own; });
    html += '<p>' + (some ? '<b>Class times marked “sample” are made up</b> to show how the week fits. ' + (st ? 'In your own plan you put in the real ones. ' : 'Put in your real ones below when the schedule is posted. ') : '') + 'Studying placed: about ' + Math.round(r.study) + ' hours. The usual guide for ' + r.credits + ' credits is ' + 2 * r.credits + ', so use catch-up time, and more in exam weeks. Tap a study block for its steps.</p>';
    if (clash.length) html += '<p class="warn"><b>Two things overlap:</b> ' + clash.map(function (x) { return esc(x.text) + ' on ' + DAYS[x.d]; }).join(', ') + '. Check the times below.</p>';
    var web = rows.filter(function (x) { return x.online; });
    if (web.length) html += '<p><b>No set class time in this sample:</b> ' + web.map(function (x) { return esc(x.name + (x.part === 'lab' ? ' lab' : '')); }).join(', ') + '. Study blocks cover them.</p>';
    html += '<div class="wkgrid">' + DAYS.map(function (dn, d) {
      var iso = sun ? day(sun, d) : '', st = sun ? state(key, iso) : '', body;
      if (st) body = '<p>' + { before: 'Classes have not started.', 'break': '<b>Spring break.</b> No classes. Enjoy it.', finals: '<b>Final exams.</b> Your exam times are on the Registrar’s page.', after: 'Done for the term.' }[st] + '</p>';
      else body = r.all.filter(function (x) { return x.d === d; }).map(function (x) {
        var time = clock(x.s) + ' to ' + clock(x.e), id = d + '-' + x.s + '-' + (x.id || '');
        if (x.kind === 'class') { var m = rows.filter(function (y) { return y.id === x.id && (y.part === 'lab') === / lab$/.test(x.text); })[0]; return '<div class="slot cls" style="background:' + ink[x.id] + ';border-color:' + ink[x.id] + '">' + time + '<br>' + esc(x.text) + (m.own ? '' : ' (sample)') + '</div>'; }
        if (x.kind === 'focus' || x.kind === 'review') return '<details class="slot" style="border-color:' + ink[x.id] + '"><summary><b>' + time + '</b><br>' + (x.kind === 'focus' ? '🍅 ' : '🧠 ') + esc(x.text) + (notes[id] ? '<br><i>' + esc(notes[id]) + '</i>' : '') + '</summary>' + steps(x, notes[id], id, st) + '</details>';
        return '<div class="slot"><b>' + time + '</b><br>' + esc(x.text) + '</div>';
      }).join('') || '<p>Free.</p>';
      return '<section class="card"><h4>' + dn + (iso ? ' ' + nice(iso) : '') + '</h4>' + body + '</section>';
    }).join('') + '</div><p>🍅 is 90 minutes of focus: 25 on, 5 off, three times. 🧠 is 30 minutes of remembering, right after class.</p>';
    if (!st) html += '<details class="card noprint" id="times"' + (openTimes ? ' open' : '') + '><summary>Put in my real class and work times</summary><div class="times">' + rows.map(function (x) { return times(x.id + '-' + x.part, x.name + (x.part === 'lab' ? ' lab' : ''), x.days, x.s, x.e, x.online, x.own); }).join('') +
      times('busy', 'Work, family or travel', [0, 1, 2, 3, 4, 5, 6].filter(function (d) { return b && b.d && b.d[d]; }), b ? mins(b.s) : 0, b ? mins(b.e) : 0, null, !!b) + '</div></details>';
    box.innerHTML = html;
  }
  // saved times are "HH:MM"; the planner works in minutes
  api.rows = function (items, saved, busy) {
    var m = {};
    Object.keys(saved).forEach(function (k) { if (k !== 'busy' && saved[k] && typeof saved[k] === 'object') m[k] = { d: saved[k].d, s: mins(saved[k].s), e: mins(saved[k].e), online: saved[k].online }; });
    return meetings(items, m, busy);
  };
  function times(id, name, days, s, e, online, own) {
    return '<fieldset data-row="' + id + '"><legend>' + root.CoursePlan.esc(name) + (own || online === null ? '' : ' (sample)') + '</legend>' + [1, 2, 3, 4, 5, 6, 0].map(function (d) { return '<label><input type="checkbox" data-d="' + d + '"' + (days.indexOf(d) >= 0 ? ' checked' : '') + '>' + DAYS[d] + '</label>'; }).join('') +
      '<label>from <input type="time" data-t="s" value="' + (e ? hhmm(s) : '') + '"></label><label>to <input type="time" data-t="e" value="' + (e ? hhmm(e) : '') + '"></label>' + (online === null ? '' : '<label><input type="checkbox" data-online' + (online ? ' checked' : '') + '>Online, no set time</label>') + '</fieldset>';
  }

  api.draw = draw;
  api.show = function (k) { key = k; wk = now(k); draw(); var h = box.querySelector('h2'); h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); box.scrollIntoView(); };

  document.addEventListener('DOMContentLoaded', function () {
    box = document.getElementById('week');
    if (!box) return;
    box.addEventListener('click', function (e) {
      var t = e.target.getAttribute('data-term'), g = e.target.getAttribute('data-go');
      if (t) { key = t; wk = now(t); draw(); box.querySelector('[data-term="' + t + '"]').focus(); }
      if (g) { wk += +g; draw(); var n = box.querySelector('[data-go="' + g + '"]'); (n.disabled ? box.querySelector('[data-go]:not([disabled])') : n).focus(); }
    });
    box.addEventListener('change', function (e) {
      var v = root.CoursePlan.load(), note = e.target.getAttribute('data-note'), f = e.target.closest('[data-row]');
      if (note) { put(v, ['notes', key, note], e.target.value); root.CoursePlan.save(v); return; }
      if (!f) return;
      var id = f.getAttribute('data-row'), d = {}, on = f.querySelector('[data-online]'), s = f.querySelector('[data-t=s]').value, end = f.querySelector('[data-t=e]').value;
      Array.prototype.forEach.call(f.querySelectorAll('[data-d]'), function (x) { d[x.getAttribute('data-d')] = x.checked ? 1 : 0; });
      // picking a day or a time means it is not online any more
      var web = on && on.checked && e.target === on;
      if (on && !web) on.checked = false;
      put(v, ['times', key, id], { d: d, s: s, e: end, online: web ? 1 : 0 });
      root.CoursePlan.save(v);
      // wait until days and both times are in before the week is drawn again
      var any = Object.keys(d).some(function (k) { return d[k]; });
      if (!web && !(any && s && end && s < end) && !(id === 'busy' && !any)) return;
      var which = e.target.hasAttribute('data-online') ? '[data-online]' : e.target.hasAttribute('data-d') ? '[data-d="' + e.target.getAttribute('data-d') + '"]' : '[data-t=' + e.target.getAttribute('data-t') + ']';
      draw();
      var again = box.querySelector('[data-row="' + id + '"] ' + which); if (again) again.focus();
    });
  });
})(typeof window !== 'undefined' ? window : this);
