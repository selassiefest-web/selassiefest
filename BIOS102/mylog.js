/* My Path: the next step agreed with an adviser, a dated log of experience.
   Kept in bios102v2.log (entries by id, so copies from two devices merge instead of replacing each other). */
(function () {
  'use strict';
  var KEY = 'bios102v2.log';
  var KINDS = { advice: 'Advice I was given', clinical: 'Clinical or patient care', shadow: 'Shadowing', research: 'Research', service: 'Community service', work: 'Work or leadership', other: 'Other' };
  function read() { try { var v = JSON.parse(localStorage.getItem(KEY)); return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; } }
  // now.js writes the same key, so read again before drawing or changing anything
  var S;
  function fresh() { S = read(); S.entries = S.entries || {}; }
  function save() { localStorage.setItem(KEY, JSON.stringify(S)); window.dispatchEvent(new Event('bios-log')); }
  function el(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function today() { var d = new Date(); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); }

  function nice(iso) { return new Date(iso + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); }
  // a saved step is shown once; the form comes back with Change
  function edit(on) { el('nextForm').hidden = !on; el('nextShow').hidden = on; }

  var typing = false;
  function draw() {
    fresh();
    var next = S.next || {}, late = next.by && next.by < today();
    el('nextShow').innerHTML = next.text ? '<p><b>' + esc(next.text) + '</b></p>' +
      (next.by ? '<p>' + (late ? 'You had set ' : 'Due ') + esc(nice(next.by)) + '</p>' : '') +
      (next.by ? '<button type="button" class="noprint cal">Add to calendar</button> ' : '') + '<button type="button" class="noprint">Change</button>' : '';
    // a step being typed is not wiped by a redraw
    if (!typing) { edit(!next.text); el('nextText').value = next.text || ''; el('nextBy').value = next.by || ''; }
    var list = Object.keys(S.entries).map(function (k) { var e = S.entries[k]; e.id = k; return e; }).filter(function (e) { return !e.del; })
      .sort(function (a, b) { return String(b.date).localeCompare(a.date) || String(b.id).localeCompare(a.id); });
    var hours = {};
    list.forEach(function (e) { if (+e.hours > 0) hours[e.kind] = (hours[e.kind] || 0) + +e.hours; });
    el('totals').innerHTML = Object.keys(hours).length ? Object.keys(hours).map(function (k) { return '<span class="chip">' + esc(KINDS[k]) + ': <b>' + Math.round(hours[k] * 10) / 10 + ' h</b></span>'; }).join('') : '<span>No hours logged yet.</span>';
    el('entries').innerHTML = list.map(function (e) {
      return '<li><b>' + esc(e.date) + '</b> · ' + esc(KINDS[e.kind] || e.kind) + (+e.hours > 0 ? ' · ' + esc(e.hours) + ' h' : '') + (e.who ? ' · with ' + esc(e.who) : '') +
        '<br>' + esc(e.what) + ' <button type="button" class="noprint" data-del="' + esc(e.id) + '" aria-label="Remove entry ' + esc(e.date) + ': ' + esc(String(e.what).slice(0, 60)) + '">Remove</button></li>';
    }).join('');
  }

  el('kind').innerHTML = Object.keys(KINDS).map(function (k) { return '<option value="' + k + '">' + KINDS[k] + '</option>'; }).join('');
  el('date').value = today();
  el('nextForm').oninput = function () { var n = S.next || {}; typing = el('nextText').value !== (n.text || '') || el('nextBy').value !== (n.by || ''); };
  el('nextForm').onsubmit = function (e) { e.preventDefault(); typing = false; fresh(); S.next = { text: el('nextText').value.trim(), by: el('nextBy').value }; save(); window.dispatchEvent(new Event('mypath-next')); };
  el('nextShow').onclick = function (e) {
    if (e.target.tagName !== 'BUTTON') return;
    if (e.target.classList.contains('cal')) { fresh(); if (window.ICS) window.ICS.download(S.next.text, S.next.by); return; }
    edit(true); el('nextText').focus();
  };
  el('logForm').onsubmit = function (e) {
    e.preventDefault();
    var what = el('what').value.trim();
    if (!what) return;
    fresh();
    S.entries[Date.now().toString(36)] = { date: el('date').value || today(), kind: el('kind').value, hours: el('hours').value, who: el('who').value.trim(), what: what };
    save(); el('what').value = ''; el('hours').value = ''; el('who').value = ''; draw();
  };
  el('entries').onclick = function (e) {
    var id = e.target.getAttribute('data-del');
    if (id && window.confirm('Remove this entry?')) {
      fresh(); S.entries[id] = { del: 1 }; save(); draw();
      (el('entries').querySelector('[data-del]') || el('what')).focus();
    }
  };
  // the saved step changed (here or on the This week card)
  window.addEventListener('mypath-next', draw);
  window.addEventListener('pageshow', draw);
  window.addEventListener('storage', draw);
  draw();
})();
