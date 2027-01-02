/* One day at a time: Monday to Sunday, Pomodoro rounds and spaced recall, easy to take in.
   Classes and study blocks come from /BIOS102/week-plan.js; job, travel, family, team and sleep from "Your real week". */
(function () {
  'use strict';
  var NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], ORDER = [1, 2, 3, 4, 5, 6, 0];
  var LOOK = { sleep: ['moon', '#8fa7d6'], meal: ['bowl-food', '#ffb13d'], rest: ['mug-hot', '#ffd479'], 'class': ['chalkboard-user', '#7fd4ff'], focus: ['stopwatch', '#ff5f7e'], review: ['brain', '#c58bff'], recall: ['rotate-left', '#c58bff'],
    job: ['briefcase', '#f2a93b'], team: ['person-running', '#c58bff'], travel: ['car-side', '#7fd4ff'], family: ['house-user', '#ff9a6b'], 'catch': ['list-check', '#2ceaa3'], free: ['leaf', '#2ceaa3'] };
  var timer = null;

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  function icon(kind) { var l = LOOK[kind] || LOOK.free, s = el('span', 'ic'), i = el('i', 'fa-solid fa-' + l[0]); i.setAttribute('aria-hidden', 'true'); s.style.setProperty('--k', l[1]); s.append(i); return s; }
  function clock(m) { m = ((m % 1440) + 1440) % 1440; var h = Math.floor(m / 60); return (h % 12 || 12) + ':' + ('0' + m % 60).slice(-2) + (h < 12 ? ' am' : ' pm'); }

  /* the whole week as [{d, s, e, kind, text, id}] */
  function build(codes, courses, w) {
    var items = codes.map(function (c) { return { id: c, short: c, c: courses[c] ? courses[c][1] : 3 }; });
    var busy = [], name = {};
    function add(d, s, mins, kind, text) { mins = Math.round(mins / 5) * 5; if (mins < 15) return s; busy.push({ d: d, s: s, e: s + mins }); name[d + '-' + s] = [kind, text]; return s + mins; }
    var job = +w.job || 0, team = w.team ? +w.play || 0 : 0, travel = +w.travel || 0, fam = +w.family || 0;
    [1, 2, 3, 4, 5].forEach(function (d) {
      if (travel) add(d, 420, travel * 6, 'travel', 'Travel to campus');
      var t = 900;
      if (team) t = add(d, t, Math.min(180, team * 12), 'team', 'Team');
      if (job) t = add(d, Math.max(t, 1020), Math.min(300, job * 12), 'job', 'Job');
      if (travel) add(d, Math.max(t, 990), travel * 6, 'travel', 'Travel home');
    });
    if (job > 25) add(6, 540, (job - 25) * 60, 'job', 'Job');
    if (fam) ORDER.forEach(function (d) { var s = 1200; while (busy.some(function (b) { return b.d === d && s < b.e && s + fam * 60 / 7 > b.s; }) && s < 1320) s += 30; add(d, s, fam * 60 / 7, 'family', 'Family'); });
    var rows = window.WeekPlan.rows(items, {}, busy), r = window.WeekPlan.plan(items, rows, busy, 0, false);
    var all = r.all.map(function (x) {
      if (x.kind !== 'busy') return x;
      var n = name[x.d + '-' + x.s] || ['family', 'Busy'];
      return { d: x.d, s: x.s, e: x.e, kind: n[0], text: n[1] };
    });
    function free(d, s, e) { return !all.some(function (x) { return x.d === d && s < x.e && e > x.s; }); }
    function put(d, from, to, len, kind, text, id) { for (var s = from; s + len <= to; s += 15) if (free(d, s, s + len)) { all.push({ d: d, s: s, e: s + len, kind: kind, text: text, id: id }); return; } }
    /* spaced recall: what met yesterday, three days ago and a week ago comes back today */
    ORDER.forEach(function (d) {
      var back = [];
      [[1, 'yesterday'], [3, '3 days ago'], [0, 'last week']].forEach(function (g) {
        var on = (d + 7 - g[0]) % 7;
        rows.forEach(function (row) { if (row.part === 'class' && row.days.indexOf(on) >= 0 && !back.some(function (b) { return b[0] === row.name; })) back.push([row.name, g[1]]); });
      });
      if (back.length) put(d, 450, 1320, 30, 'recall', 'From memory: ' + back.map(function (b) { return b[0]; }).join(', '));
    });
    /* meals, sleep */
    var sleep = Math.round((+w.sleep || 8) * 60 / 15) * 15, up = 390;
    ORDER.forEach(function (d) {
      put(d, 390, 600, 30, 'meal', 'Breakfast');
      if (d === 0 || d === 6) put(d, 720, 870, 30, 'meal', 'Lunch');
      put(d, 1050, 1260, 45, 'meal', 'Dinner');
      all.push({ d: d, s: up - 5, e: up, kind: 'rest', text: 'Wake up: light, water, move' });
      all.push({ d: d, s: Math.max(1260, 1440 + up - sleep), e: 1440 + up, kind: 'sleep', text: 'Sleep ' + Math.round(sleep / 6) / 10 + ' hours' });
    });
    all.forEach(function (x) { if (x.kind === 'rest' && x.text === 'Lunch') x.kind = 'meal'; });
    all.sort(function (a, b) { return a.d - b.d || a.s - b.s; });
    return all;
  }

  /* one Pomodoro: 25 minutes, no pause. Stop early and it does not count. */
  function pomodoro(what, how) {
    var old = document.getElementById('pomo'); if (old) old.remove();
    clearInterval(timer);
    var box = el('div'); box.id = 'pomo'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Pomodoro timer');
    var face = el('div', 'face'), big = el('b', '', '25:00'), say = el('p', '', how), go = el('button', 'go', 'Start 25 minutes'), shut = el('button', '', 'Close');
    go.type = shut.type = 'button'; face.append(big);
    box.append(el('h3', '', what), face, say, go, shut); document.body.append(box);
    var phase = 'work', rounds = 0, end = 0, cellColor = '#ff5f7e';
    window.NCELL.on(face, function (W, H) { var left = end ? Math.max(0, end - Date.now()) / ((phase === 'work' ? 25 : 5) * 60000) : 1; var r = Math.min(W, H) * (.24 + .18 * (1 - left)); return [{ x: W / 2, y: H / 2, rx: r, ry: r, c: cellColor, dim: .7 }]; });
    function beep() { try { var a = new AudioContext(), o = a.createOscillator(), g = a.createGain(); o.connect(g); g.connect(a.destination); o.frequency.value = 660; g.gain.setValueAtTime(.25, a.currentTime); g.gain.exponentialRampToValueAtTime(.001, a.currentTime + 1.2); o.start(); o.stop(a.currentTime + 1.2); } catch (e) { /* no sound */ } }
    function tick() {
      if (!box.isConnected) { clearInterval(timer); return; }
      var left = Math.max(0, Math.round((end - Date.now()) / 1000));
      big.textContent = Math.floor(left / 60) + ':' + ('0' + left % 60).slice(-2);
      if (left) return;
      clearInterval(timer); end = 0; beep(); go.disabled = false;
      if (phase === 'work') { rounds++; phase = 'break'; var long = rounds % 4 === 0; cellColor = '#2ceaa3'; say.textContent = long ? 'Four done. Take 15 to 30 minutes away from the desk.' : 'It rang. Stand up, drink water, phone away.'; go.textContent = 'Start 5 minute break'; big.textContent = '5:00'; }
      else { phase = 'work'; cellColor = '#ff5f7e'; say.textContent = rounds + ' done. ' + how; go.textContent = 'Start 25 minutes'; big.textContent = '25:00'; }
    }
    go.onclick = function () {
      if (end) { clearInterval(timer); end = 0; phase = 'work'; cellColor = '#ff5f7e'; big.textContent = '25:00'; go.textContent = 'Start 25 minutes'; say.textContent = 'Stopped, so that round does not count. Start a fresh one when ready.'; return; }
      end = Date.now() + (phase === 'work' ? 25 : 5) * 60000; go.textContent = 'Stop'; timer = setInterval(tick, 500); tick();
    };
    shut.onclick = function () { clearInterval(timer); box.remove(); };
    go.focus();
  }

  /* o: {box, codes, courses, week, day, pick(d)} */
  function render(o) {
    var all = build(o.codes, o.courses, o.week), d = o.day, list = all.filter(function (x) { return x.d === d; });
    var tabs = el('div', 'days');
    ORDER.forEach(function (n) { var b = el('button', '', NAMES[n].slice(0, 3)); b.type = 'button'; b.setAttribute('aria-pressed', String(n === d)); b.onclick = function () { o.pick(n); }; tabs.append(b); });
    var today = new Date().getDay() === d, mins = new Date().getHours() * 60 + new Date().getMinutes();
    var at = today ? list.findIndex(function (x) { return x.e > mins; }) : list.findIndex(function (x) { return x.kind === 'class' || x.kind === 'focus' || x.kind === 'recall' || x.kind === 'job'; });
    if (at < 0) at = 0;
    var lead = el('div', 'nownext');
    [[today && list[at] && list[at].s <= mins ? 'Now' : 'First', list[at]], ['Then', list[at + 1]]].forEach(function (p) {
      if (!p[1]) return;
      var c = el('div', 'big ' + p[1].kind); c.append(icon(p[1].kind), el('small', '', p[0] + ' · ' + clock(p[1].s)), el('b', '', p[1].text)); lead.append(c);
    });
    var flow = el('ol', 'flow');
    list.forEach(function (x, i) {
      var tap = x.kind === 'focus' || x.kind === 'review' || x.kind === 'recall';
      var li = el('li', x.kind + (i === at ? ' now' : '')), b = el(tap ? 'button' : 'div', 'slot');
      li.style.setProperty('--k', (LOOK[x.kind] || LOOK.free)[1]);
      var body = el('span', 'txt'); body.append(el('small', '', clock(x.s) + ' – ' + clock(x.e)), el('b', '', x.text + (x.kind === 'class' ? ' (sample time)' : '')));
      if (x.kind === 'focus') { var t = el('span', 'toms'); for (var k = 0; k < 3; k++) t.append(el('i')); body.append(t, el('em', '', '3 rounds of 25 · tap to start')); }
      if (x.kind === 'review') body.append(el('em', '', 'Same day: notes closed, draw or say it · tap'));
      if (x.kind === 'recall') body.append(el('em', '', 'Draw it, check, star what you missed · tap'));
      if (tap) { b.type = 'button'; b.onclick = function () { pomodoro(x.text, x.kind === 'focus' ? 'Hardest part first. Write stray thoughts on paper and keep going.' : 'Close the notes. Draw or say it. Then check and mark what you missed.'); }; }
      b.append(icon(x.kind), body); li.append(b); flow.append(li);
    });
    o.box.append(tabs, lead, flow);
    o.box.append(el('small', 'note', 'A sample week: class times are made up until you have your schedule. Job, travel, family and sleep hours come from "Your real week".'));
  }

  window.NDAY = { render: render, build: build, names: NAMES, close: function () { clearInterval(timer); var p = document.getElementById('pomo'); if (p) p.remove(); } };
})();
