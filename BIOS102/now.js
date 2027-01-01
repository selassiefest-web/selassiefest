/* My Path: the "This week" card. One main action and at most two more, from the saved next step (bios102v2.log .next)
   and window.MyPath.items(). "Not for me" on a list item hides it for 30 days (bios102v2.log .hidden). */
(function () {
  'use strict';
  var box = document.getElementById('nowCard');
  if (!box) return;
  var KEY = 'bios102v2.log';
  // rough time to do or make a start on each step; an estimate, shown as "about"
  var TIME = {
    adviser: '15 minutes to ask for a meeting', gpa: '10 minutes', faculty: '15 minutes to write to one person',
    record: '20 minutes', story: '20 minutes', summer: '30 minutes to compare programs',
    clin: '30 minutes to find a place and ask', shadow: '15 minutes to send one request', service: '30 minutes to find one and ask',
    prereq: '30 minutes to list your courses', test: '20 minutes', hands: '20 minutes', early: '15 minutes to read it',
    see: '15 minutes to send one request', hours: '30 minutes to find a place and ask', lab: '15 minutes to write to one person',
    notebook: '10 minutes', poster: '30 minutes to draft an outline', mentor: '15 minutes to list names', two: '15 minutes to ask one person'
  };
  var more = false, match = null, course = [];

  function stored(k) { try { var v = JSON.parse(localStorage.getItem(k)); return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function iso(d) { return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); }
  function today() { return iso(new Date()); }
  function plus(day, n) { var d = new Date(day + 'T12:00:00'); d.setDate(d.getDate() + n); return iso(d); }
  function short(day) { return new Date(day + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); }
  function date(s) { return /^\d{4}-\d\d-\d\d$/.test(s || '') ? s : ''; }
  function time(step) { return 'about ' + (TIME[step] || '20 minutes'); }
  function href(x) {
    var l = x.link || (x.step ? '/BIOS102/step.html?s=' + encodeURIComponent(x.step) : '');
    return /^(\/|#|https?:)/i.test(l) ? l : '/BIOS102/path.html';
  }

  // everything worth doing, best first
  function pick(items) {
    var log = stored(KEY), hidden = log.hidden || {}, next = log.next || {}, t = today(), soon = plus(t, 30);
    var year = +(stored('bios102v2.goal').year || 1);
    var late = [], due = [], slip = [], fresh = [], mine = null, same = null;
    if (next.text) {
      mine = { next: true, text: next.text, due: date(next.by), link: '#nextCard', time: 'about 15 minutes to make a start' };
    }
    items.forEach(function (x) {
      if (!x || !x.text) return;
      // the saved step may also be on the list: show it once, with the list's link
      if (mine && x.text.trim() === mine.text.trim()) { same = x; return; }
      if (x.state === 'done' || x.state === 'said' || (hidden[x.id] || '') > t) return;
      var a = { id: x.id, text: x.text, due: date(x.due), link: href(x), time: x.time || time(x.step), year: +x.year || 1 };
      if (a.due && a.due < t) { a.why = 'You had set ' + short(a.due) + '. This week works too.'; late.push(a); }
      else if (a.due && a.due <= soon) { a.why = 'Due ' + short(a.due) + '.'; due.push(a); }
      else if (x.state === 'slipping') { a.why = 'A habit with a gap lately. A small restart counts.'; slip.push(a); }
      else if ((x.state === 'new' || x.state === 'open') && a.year <= year) { a.why = x.why || 'Next on your list, not started yet.'; fresh.push(a); }
    });
    var by = function (a, b) { return a.due.localeCompare(b.due); };
    match = same;
    if (mine) {
      if (same) { mine.link = href(same); mine.time = time(same.step); }
      if (mine.due && mine.due < t) { mine.why = 'Your saved next step. You had set ' + short(mine.due) + '; this week works too.'; late.unshift(mine); }
      else if (mine.due && mine.due <= soon) { mine.why = 'Your saved next step, due ' + short(mine.due) + '.'; due.unshift(mine); }
      else { mine.why = 'The next step you saved' + (mine.due ? ', due ' + short(mine.due) : '') + '.'; fresh.unshift(mine); }
    }
    due.sort(by); // the sort is stable, so the saved step stays first on a shared date
    // the saved step is the first overdue action; the rest go oldest first
    var head = late.length && late[0].next ? [late.shift()] : [];
    late = head.concat(late.sort(by));
    fresh.sort(function (a, b) { return (b.next ? 1 : 0) - (a.next ? 1 : 0) || a.year - b.year; });
    return { behind: late.length > 0, list: late.concat(due, slip, fresh) };
  }

  function row(a, i) {
    return '<li' + (i ? '' : ' class="main"') + '><p><b>' + esc(a.text) + '</b></p><p class="why">' + esc(a.why) + ' <span>Takes ' + esc(a.time) + '.</span></p>' +
      '<div class="links noprint"><a href="' + esc(a.link) + '" aria-label="Start: ' + esc(a.text) + '">Start ›</a>' +
      (a.next ? '<button type="button" data-do="done">Done</button><button type="button" data-do="move">Move 7 days</button>' + (a.due ? '<button type="button" data-do="ics">Add to calendar</button>' : '') + '<button type="button" data-do="drop">Not for me</button>'
        : '<button type="button" data-do="hide" data-id="' + esc(a.id) + '" aria-label="Not for me: ' + esc(a.text) + '">Not for me</button>') + '</div></li>';
  }

  // what "Not for me" put away, each with a way back
  function away(items) {
    var log = stored(KEY), hidden = log.hidden || {}, gone = log.dropped || {}, t = today(), out = [];
    var line = function (text, name, attrs) { return '<li><p class="why">' + esc(text) + '</p><div class="links noprint"><button type="button" ' + attrs + ' aria-label="Undo: ' + esc(name) + '">Undo</button></div></li>'; };
    var did = log.undo || {};
    if (did.text && !(log.next || {}).text) out.push(line('Marked done: ' + did.text, did.text, 'data-do="undone"'));
    if (gone.text && !(log.next || {}).text) out.push(line('Removed your next step: ' + gone.text, gone.text, 'data-do="restore"'));
    items.forEach(function (x) { if ((hidden[x.id] || '') > t) out.push(line('Hidden until ' + short(hidden[x.id]) + ': ' + x.text, x.text, 'data-do="unhide" data-id="' + esc(x.id) + '"')); });
    return out.length ? '<ul class="away noprint">' + out.join('') + '</ul>' : '';
  }

  // the one thing the student's 4-year plan needs next (courses.js)
  function fromPlan(d) {
    var link = '/BIOS102/courses.html?s=mine', one = function (id, text, why, time) { return [{ id: 'plan.' + id, text: text, why: why, time: time, link: link, state: 'new', year: 1 }]; };
    if (!d) return one('start', 'Start my own 4-year course plan.', 'Begin from the student most like you.', 'about 20 minutes');
    if (d.unsure) return one('true', 'Make the finished semesters in my 4-year plan true.', 'Everything after them depends on this.', 'about 10 minutes');
    if (d.check.stop.length) return one('fix', 'Fix my 4-year plan.', d.check.stop[0], 'about 10 minutes');
    if (d.check.gap.length) return one('add', 'Add what my 4-year plan is missing.', 'Next: ' + d.check.gap[0][0] + '.', 'about 15 minutes');
    return [];
  }
  function plan() { if (window.CoursePlan && window.CoursePlan.my) window.CoursePlan.my(function (d) { course = stored('bios102v2.goal').goal === 'sci' && !d ? [] : fromPlan(d); draw(); }); }

  function draw() {
    var items;
    try { items = window.MyPath.items(); } catch (e) { return; }
    if (!items || !items.forEach) return;
    items = course.concat(items);
    var p = pick(items), single = p.behind || !!window.One && window.One.on(), list = p.list.slice(0, single && !more ? 1 : 2);
    box.innerHTML = '<div class="card"><h3>This week</h3>' + (list.length
      ? '<ul>' + list.map(row).join('') + '</ul>' + (single && !more && p.list.length > 1 ? '<div class="links noprint"><button type="button" data-do="more">Show more</button></div>' : '')
      : '<p>Nothing needs doing this week.</p>') + away(items) + '</div>';
    // the saved step is on this card, so "My next step" below does not repeat it
    var card = document.getElementById('nextCard');
    if (card) card.classList.toggle('inweek', list.some(function (a) { return a.next; }));
  }

  // the card was rebuilt: keep a keyboard user on it
  function refocus() { focus('li a, li button'); }
  function focus(sel) { var f = box.querySelector(sel); if (f) f.focus(); }

  // always a fresh read before a write, so nothing saved elsewhere on the page is lost
  function change(fn, next) {
    var log = stored(KEY);
    if (fn(log) === false) return;
    localStorage.setItem(KEY, JSON.stringify(log));
    if (next) window.dispatchEvent(new Event('mypath-next'));
    window.dispatchEvent(new Event('bios-log'));
    draw();
  }
  // emptied, not deleted: sync.js merges two copies key by key and would bring a deleted one back
  function clear(log) { log.next = { text: '', by: '' }; }

  box.onclick = function (e) {
    var what = e.target.getAttribute('data-do'), id = e.target.getAttribute('data-id');
    if (!what) return;
    if (what === 'more') { more = true; draw(); refocus(); return; }
    if (what === 'ics') { var s = stored(KEY).next || {}; if (window.ICS) window.ICS.download(s.text, s.by); return; }
    if (what === 'hide' || what === 'unhide') {
      // emptied, not deleted, so sync.js does not bring an old date back
      change(function (log) { log.hidden = log.hidden || {}; log.hidden[id] = what === 'hide' ? plus(today(), 30) : ''; });
      if (what === 'hide') focus('[data-do="unhide"][data-id="' + id + '"]'); else refocus();
      return;
    }
    var line = match;
    change(function (log) {
      var n = log.next;
      if (what === 'restore') {
        if (!log.dropped || !log.dropped.text) return false;
        log.next = log.dropped; log.dropped = { text: '', by: '' };
        return;
      }
      if (what === 'undone') {
        var u = log.undo;
        if (!u || !u.text) return false;
        log.next = { text: u.text, by: u.by || '' };
        // marked removed, not deleted, so sync.js does not bring it back
        if ((log.entries || {})[u.entry]) log.entries[u.entry] = { del: 1 };
        if (u.tick && window.MyPath.untick) window.MyPath.untick(u.tick);
        log.undo = { text: '' };
        return;
      }
      if (!n || !n.text) return false;
      if (what === 'done') {
        var entry = { date: today(), kind: 'other', hours: '', what: 'Done: ' + n.text, done: 1 };
        // a tick is taken back by Undo only if Done made it
        var tick = line && line.kind !== 'ongoing' && line.state !== 'done' && line.state !== 'said' ? line.id : '';
        // the step is also a line on the list: tick it, or log it under that line
        if (line && window.MyPath.done) { entry.kind = window.MyPath.done(line.id); entry.step = line.step; }
        log.entries = log.entries || {};
        var key = Date.now().toString(36);
        log.entries[key] = entry;
        log.undo = { text: n.text, by: n.by || '', entry: key, tick: tick };
        clear(log);
      } else if (what === 'move') {
        var from = date(n.by);
        n.by = plus(from > today() ? from : today(), 7);
      } else { log.dropped = { text: n.text, by: n.by || '' }; clear(log); }
    }, true);
    if (what === 'drop') focus('[data-do="restore"]'); else if (what === 'done') focus('[data-do="undone"]'); else refocus();
  };

  var css = document.createElement('style');
  css.textContent = '#nowCard{margin-top:8px}#nowCard:empty{display:none}#nowCard .card{border:2px solid #1b4d3e}' +
    '#nowCard ul{margin-bottom:8px}#nowCard li{border-top:1px solid #ece3d0;padding:5px 0}#nowCard li:first-child{border:0}' +
    '#nowCard li.main>p>b{font-size:1.1rem}#nowCard .why{color:#5b6b62;margin:2px 0 4px}#nowCard .card .links{margin-top:0}#nowCard li .links{margin-bottom:0}#nowCard li{overflow-wrap:anywhere}' +
    '@media screen{body:not([data-one]) #nextCard.inweek #nextShow>p,body:not([data-one]) #nextCard.inweek #nextShow>.cal{display:none}body:not([data-one]) #nextCard.inweek #nextShow::before{content:"Shown above, under This week.";display:block;margin-bottom:4px}}';
  document.head.appendChild(css);
  window.addEventListener('mypath-draw', draw);
  window.addEventListener('bios-log', draw);
  window.addEventListener('one', draw);
  document.addEventListener('DOMContentLoaded', plan);
  window.addEventListener('pageshow', function (e) { if (e.persisted) plan(); });
  draw();
})();
