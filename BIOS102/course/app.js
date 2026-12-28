/* One week, one stage: pre (words, then questions), in (sketch stations), post (review questions).
   One action per screen. Progress stays in this browser. */
(function () {
  'use strict';
  var q = new URLSearchParams(location.search);
  var n = Math.min(Math.max(parseInt(q.get('w'), 10) || 1, 1), WEEKS.length), stage = STAGES[q.get('s')] ? q.get('s') : 'pre';
  var W = WEEKS[n - 1], app = document.getElementById('app'), KEY = 'bios102v2.w' + n, S;
  try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { S = {}; }
  S.done = S.done || {}; S.st = S.st || {}; S.val = S.val || {};
  var warned = false;
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); }
    catch (e) { if (!warned) { warned = true; alert('This browser cannot save your work (storage is full or blocked).'); } }
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function $(s) { return app.querySelector(s); }
  function all(s, fn) { app.querySelectorAll(s).forEach(fn); }
  function norm(s) { return String(s).toLowerCase().replace(/[^a-z]/g, ''); }
  function link(s, label, week) { return '<a class="btn go" href="/BIOS102/lab.html?w=' + (week || n) + '&s=' + s + '">' + label + '</a>'; }
  drawNav(n, stage);
  document.title = 'Week ' + n + ' ' + STAGES[stage][0] + ' | BIOS102';

  // ---- pre and post: a queue of cards ----
  var cards = stage === 'pre'
    ? W.words.map(function (x, i) { return { id: 'w' + i, word: x[0], clue: x[1] }; }).concat(W.pre.map(function (x, i) { return { id: 'p' + i, q: x[0], a: x[1] }; }))
    : W.post.map(function (x, i) { return { id: 'r' + i, q: x[0], a: x[1] }; });
  var at = -1;
  function nextOpen(from) {
    for (var k = 1; k <= cards.length; k++) { var j = (from + k) % cards.length; if (!S.done[cards[j].id]) return j; }
    return -1;
  }
  function dots() {
    return '<div class="dots" aria-label="Cards">' + cards.map(function (c, i) {
      return '<button type="button" data-go="' + i + '" class="' + (S.done[c.id] ? 'done' : '') + '"' + (i === at ? ' aria-current="step"' : '') + '>' + (S.done[c.id] ? '✓' : i + 1) + '</button>';
    }).join('') + '</div>';
  }
  function side() {
    var learned = cards.filter(function (c) { return S.done[c.id]; }).length;
    return '<aside class="card"><h2>' + (stage === 'pre' ? 'Before lab' : 'After lab') + '</h2><p><b>' + learned + ' of ' + cards.length + '</b> learned · manual pages ' + W.pages + '</p>' +
      (stage === 'pre' ? '<h3>Goals</h3><ul class="list">' + W.goals.map(function (g) { return '<li>' + esc(g) + '</li>'; }).join('') + '</ul>' : '<p>Answer from memory first, then compare with the key.</p>') +
      '<div class="line">' + (stage === 'pre' ? link('in', 'Go to In-Lab') : n < WEEKS.length ? link('pre', 'Week ' + (n + 1) + ' Pre-Lab', n + 1) : '<a class="btn go" href="/BIOS102/">All weeks</a>') + '<button type="button" id="again">Start over</button></div></aside>';
  }
  function cardScreen(go) {
    at = go === undefined ? nextOpen(at) : go;
    var c = cards[at], body;
    if (at < 0) body = '<p class="q">All ' + cards.length + ' learned. Come back tomorrow and do them again from memory.</p><div class="line">' +
      (stage === 'pre' ? link('in', 'Start In-Lab') : n < WEEKS.length ? link('pre', 'Week ' + (n + 1) + ' Pre-Lab', n + 1) : '<a class="btn go" href="/BIOS102/">All weeks</a>') + '</div>';
    else if (c.word) body = '<p>Which word means this?</p><p class="q">' + esc(c.clue) + '</p><form class="line"><input type="text" id="ans" aria-label="Your word" autocomplete="off" spellcheck="false" placeholder="Type the word"><button class="go">Check</button></form><div id="fb" aria-live="polite"></div>';
    else body = '<p class="q">' + esc(c.q) + '</p><textarea id="ans" aria-label="Your answer" placeholder="Say it in your own words. A wrong try still helps."></textarea><div class="line"><span>Show the key. I was:</span><button type="button" data-sure="1">Sure</button><button type="button" data-sure="0">Not sure</button></div><div id="fb" aria-live="polite"></div>';
    app.innerHTML = dots() + '<div class="two even"><section class="card">' + body + '</section>' + side() + '</div>';
    all('[data-go]', function (b) { b.onclick = function () { cardScreen(+b.dataset.go); }; });
    $('#again').onclick = function () { cards.forEach(function (x) { delete S.done[x.id]; }); save(); cardScreen(0); };
    function rate(verdict) {
      $('#fb').innerHTML = '<div class="key">' + verdict + '</div><div class="line"><button type="button" class="go" id="got">I had it</button><button type="button" id="redo">Ask me again later</button></div>';
      $('#got').onclick = function () { S.done[c.id] = 1; save(); cardScreen(); };
      $('#redo').onclick = function () { delete S.done[c.id]; save(); cardScreen(); };
    }
    var f = $('form');
    if (f) f.onsubmit = function (e) {
      e.preventDefault();
      var typed = $('#ans').value.trim();
      if (!typed) return;
      var t = norm(typed), w = norm(c.word);
      if (t === w || t + 's' === w || t === w + 's') {
        S.done[c.id] = 1; save();
        $('#fb').innerHTML = '<div class="key"><b>Yes: ' + esc(c.word) + '.</b></div><div class="line"><button type="button" class="go" id="got">Next</button></div>';
        $('#got').onclick = function () { cardScreen(); }; $('#got').focus();
      } else rate('The word is <b>' + esc(c.word) + '</b>. You typed “' + esc(typed) + '”. Check the spelling.');
    };
    all('[data-sure]', function (b) {
      b.onclick = function () { rate((b.dataset.sure === '1' ? '' : '<span class="note">You were not sure: read this twice.</span><br>') + '<b>Answer key:</b> ' + esc(c.a)); };
    });
  }

  // ---- in-lab: sketch stations ----
  function extras() {
    var h = '';
    if (W.table) h += '<section class="card wide"><h2>' + W.table.title + '</h2><div class="tblwrap"><table><tr><th>Light</th>' + W.table.cols.map(function (c) { return '<th>' + c + '</th>'; }).join('') + '</tr>' +
      W.table.rows.map(function (r, i) { return '<tr><th>' + r + '</th>' + W.table.cols.map(function (c, j) { var id = 't' + i + '-' + j; return '<td><input type="text" data-val="' + id + '" value="' + esc(S.val[id] || '') + '" aria-label="' + r + ', ' + c + '"></td>'; }).join('') + '</tr>'; }).join('') + '</table></div></section>';
    if (W.chi) h += '<section class="card wide"><h2>Chi-square</h2><p>Type the class counts. Expected = total ÷ number of choices.</p><div class="grid">' + W.chi.map(function (t, i) {
      return '<div><h3>' + t[0] + ' (table value ' + t[2] + ')</h3>' + t[1].map(function (name, j) { var id = 'x' + i + '-' + j; return '<label class="line"><span style="flex:0 0 9em">' + name + '</span><input type="number" min="0" data-val="' + id + '" value="' + esc(S.val[id] || '') + '"></label>'; }).join('') + '<p class="key" id="chi' + i + '"></p></div>';
    }).join('') + '</div></section>';
    return h;
  }
  function chi() {
    (W.chi || []).forEach(function (t, i) {
      var v = t[1].map(function (x, j) { return S.val['x' + i + '-' + j]; }), out = $('#chi' + i);
      if (v.some(function (x) { return x === undefined || x === '' || +x < 0; })) { out.textContent = 'Fill every box.'; return; }
      var total = v.reduce(function (a, x) { return a + +x; }, 0), e = total / v.length;
      if (!e) { out.textContent = 'The total is zero.'; return; }
      var c = v.reduce(function (a, x) { return a + (x - e) * (x - e) / e; }, 0);
      out.innerHTML = 'Expected ' + +e.toFixed(2) + ' each. χ² = <b>' + c.toFixed(2) + '</b>. ' + (c > t[2] ? 'Greater than ' + t[2] + ': reject the null hypothesis.' : 'Not greater than ' + t[2] + ': keep the null hypothesis.');
    });
  }
  function drawn(code) { var x = S.st[code]; return x && ((x.pad && x.pad.items && x.pad.items.length) || (x.paper && x.paper.on)); }
  function station(i) {
    S.at = i; save();
    var s = W.stations[i], d = S.st[s.code] = S.st[s.code] || {}, p = ((window.PHOTOS || {})[n] || {})[s.code];
    d.seen = d.seen || [];
    app.innerHTML = '<div class="dots" aria-label="Stations">' + W.stations.map(function (x, j) {
      return '<button type="button" data-go="' + j + '" class="' + (drawn(x.code) ? 'done' : '') + '"' + (j === i ? ' aria-current="step"' : '') + ' title="' + esc(x.name) + '">' + esc(x.code) + '</button>';
    }).join('') + '</div><div class="two"><div class="stack"><section class="card"><h2>' + esc(s.code) + ' · ' + esc(s.name) + '</h2><p>' + esc(s.how) + '</p>' +
      '<div class="line"><button type="button" data-go="' + (i - 1) + '"' + (i ? '' : ' disabled') + '>Back</button>' +
      (i < W.stations.length - 1 ? '<button type="button" class="go" data-go="' + (i + 1) + '">Next station</button>' : link('post', 'Go to Post-Lab')) + '</div></section>' +
      (p ? '<figure class="card"><img src="/BIOS102/course/img/' + p.f + '" alt="Reference photo: ' + esc(s.name) + '"><figcaption>' + esc(p.what) + ' · ' + esc(p.by) + ', ' + esc(p.lic) + ', <a href="' + esc(p.url) + '" target="_blank" rel="noopener">Wikimedia Commons</a></figcaption></figure>' : '') +
      '<section class="card"><h3>Label these</h3><p>Tick each one when it is on your drawing.</p><ul class="tick">' + s.labels.map(function (l, k) {
        return '<li><label><input type="checkbox" data-tick="' + k + '"' + (d.seen[k] ? ' checked' : '') + '>' + esc(l) + '</label></li>';
      }).join('') + '</ul></section></div><section class="card"><h3>Your sketch</h3><ul hidden></ul><div id="pad"></div></section></div>' + extras();
    all('[data-go]', function (b) { b.onclick = function () { station(+b.dataset.go); scrollTo(0, 0); }; });
    all('[data-tick]', function (c) { c.onchange = function () { d.seen[+c.dataset.tick] = c.checked; save(); }; });
    all('[data-val]', function (c) { c.oninput = function () { S.val[c.dataset.val] = c.value; save(); chi(); }; });
    chi();
    var box = $('#pad'), list = box.previousElementSibling;
    var pad = SketchPad(box, { colors: s.pal, onChange: function () { if (pad) { d.pad = pad.data(); save(); } } });
    if (d.pad) pad.load(d.pad);
    list.innerHTML = s.labels.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('');
    PaperSketch({ pad: [box], list: list, only: true, get: function () { return d.paper; }, set: function (v) { d.paper = v; save(); } });
  }
  // a search result can name the station: lab.html?w=N&s=in&at=CODE
  var asked = W.stations.map(function (x) { return x.code; }).indexOf(q.get('at'));
  if (stage === 'in') station(asked >= 0 ? asked : Math.min(Math.max(+S.at || 0, 0), W.stations.length - 1)); else cardScreen();
})();
