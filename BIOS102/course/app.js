/* One week, one stage: pre (words, then questions), in (sketch stations), post (review questions).
   review.html: the cards that are due again, from every week. One action per screen. Progress stays in this browser. */
(function () {
  'use strict';
  var q = new URLSearchParams(location.search), REVIEW = !!window.REVIEW;
  var n = Math.min(Math.max(parseInt(q.get('w'), 10) || 1, 1), WEEKS.length), stage = REVIEW ? 'review' : STAGES[q.get('s')] ? q.get('s') : 'week';
  var W = WEEKS[n - 1], app = document.getElementById('app'), stores = {}, warned = false, DAY = 864e5, DAYS = [1, 3, 7, 14, 30];
  function store(w) {
    if (stores[w]) return stores[w];
    var S;
    try { S = JSON.parse(localStorage.getItem('bios102v2.w' + w)) || {}; } catch (e) { S = {}; }
    S.done = S.done || {}; S.again = S.again || {}; S.tick = S.tick || {}; S.st = S.st || {}; S.val = S.val || {};
    return (stores[w] = S);
  }
  function save(w) {
    try { localStorage.setItem('bios102v2.w' + w, JSON.stringify(store(w))); }
    catch (e) { if (!warned) { warned = true; alert('This browser cannot save your work (storage is full or blocked).'); } }
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function $(s) { return app.querySelector(s); }
  function all(s, fn) { app.querySelectorAll(s).forEach(fn); }
  function norm(s) { return String(s).toLowerCase().replace(/[^a-z]/g, ''); }
  function url(w, s, extra) { return '/BIOS102/lab.html?w=' + w + '&s=' + s + (extra || ''); }
  function link(href, label) { return '<a class="btn go" href="' + href + '">' + label + '</a>'; }
  document.title = REVIEW ? 'Review | BIOS102' : 'Week ' + n + (stage === 'week' ? '' : ' ' + STAGES[stage][0]) + ' | BIOS102';

  // specimen photos fill whatever room a screen has left (part/of: which share of the week's photos)
  function gallery(w, part, of, max) {
    var P = (window.PHOTOS || {})[w] || {}, list = WEEKS[w - 1].stations.filter(function (s) { return P[s.code]; }).map(function (s) { return { s: s, p: P[s.code] }; });
    var mine = list.filter(function (x, i) { return i % of === part; });
    if (!mine.length) mine = list.slice(0, 1);
    return '<div class="fill">' + mine.slice(0, max || 9).map(function (x) {
      return '<figure><img src="/BIOS102/course/img/' + x.p.f + '" alt="' + esc(x.s.name) + '"><figcaption>' + esc(x.s.name) + ' · <a href="' + esc(x.p.url) + '" target="_blank" rel="noopener">' + esc(x.p.by) + ', ' + esc(x.p.lic) + '</a></figcaption></figure>';
    }).join('') + '</div>';
  }

  // ---- cards ----
  function cardsFor(w, s) {
    var X = WEEKS[w - 1];
    if (s === 'pre') return X.words.map(function (x, i) { return { w: w, id: 'w' + i, word: x[0], clue: x[1] }; }).concat(X.pre.map(function (x, i) { return { w: w, id: 'p' + i, q: x[0], a: x[1] }; }));
    return X.post.map(function (x, i) { return { w: w, id: 'r' + i, q: x[0], a: x[1] }; });
  }
  function isDue(c) { var S = store(c.w), d = S.done[c.id]; return !!S.again[c.id] || (!!d && (d.due || 0) <= Date.now()); }
  function got(c) {
    var S = store(c.w), d = S.done[c.id], box = d && d.box !== undefined ? Math.min(d.box + 1, DAYS.length - 1) : 0;
    S.done[c.id] = { box: box, due: Date.now() + DAYS[box] * DAY }; delete S.again[c.id]; save(c.w);
  }
  function missed(c) { var S = store(c.w); delete S.done[c.id]; S.again[c.id] = 1; save(c.w); }

  var cards = REVIEW ? WEEKS.reduce(function (a, x) { return a.concat(cardsFor(x.n, 'pre'), cardsFor(x.n, 'post')); }, []).filter(isDue)
    : stage === 'pre' || stage === 'post' ? cardsFor(n, stage) : [];
  var seen = {}, at = -1;
  function learned(c) { return REVIEW ? !!seen[c.w + c.id] : !!store(c.w).done[c.id]; }
  function nextOpen(from) {
    for (var k = 1; k <= cards.length; k++) { var j = (from + k) % cards.length; if (!learned(cards[j])) return j; }
    return -1;
  }
  // ---- the named steps of a week: the same list for the week page and the navbar ----
  function byCode(code) { return W.stations.map(function (x) { return x.code; }).indexOf(code); }
  function stationUrl(j) { return url(n, 'in', '&at=' + encodeURIComponent(W.stations[j].code)); }
  function stepsOf(s) {
    var S = store(n), all = function (list) { return list.every(function (c) { return !!S.done[c.id]; }); };
    var list = s === 'pre' ? [
      { label: 'Words', href: url(n, 'pre', '&at=words'), auto: all(cardsFor(n, 'pre').slice(0, W.words.length)) },
      { label: 'Questions', href: url(n, 'pre', '&at=questions'), auto: all(cardsFor(n, 'pre').slice(W.words.length)) }
    ] : s === 'post' ? [{ label: 'Review questions', href: url(n, 'post'), auto: all(cardsFor(n, 'post')) }]
      : STEPS[n].map(function (g) { return { label: g[0], codes: g[1], href: stationUrl(byCode(g[1][0])), auto: g[1].every(drawn) }; });
    return list.map(function (t, k) { t.key = s + k; t.done = S.tick[t.key] === undefined ? t.auto : !!S.tick[t.key]; return t; });
  }
  function navSteps() { drawNav(n, stage, stepsOf(stage), stage === 'pre' && at >= W.words.length ? 1 : 0); }
  function count() { return '<b>' + cards.filter(learned).length + ' of ' + cards.length + (REVIEW ? ' reviewed' : ' learned') + '</b>'; }
  // one strip under the card: what the week is about, and the way forward
  function about(c) {
    if (REVIEW) return c ? '<aside class="card about"><span>From Week ' + c.w + ' · ' + esc(WEEKS[c.w - 1].title) + '</span>' + count() + '</aside>' : '';
    return '<aside class="card about">' + (stage === 'pre' ? '<div class="goals"><b>Goals:</b> ' + W.goals.map(esc).join(' ') + ' <i>Manual pages ' + W.pages + '.</i></div>' : '<div class="goals">Answer from memory first, then compare with the key. <i>Manual pages ' + W.pages + '.</i></div>') +
      '<div class="acts">' + (stage === 'pre' ? link(url(n, 'in'), 'Go to In-Lab') : n < WEEKS.length ? link(url(n + 1, 'pre'), 'Week ' + (n + 1) + ' Pre-Lab') : link('/BIOS102/', 'All weeks')) +
      (cards.length > 1 ? '<button type="button" id="skip">Skip card</button>' : '') + '<button type="button" id="again">Start over</button>' + count() + '</div></aside>';
  }
  function finished() {
    if (REVIEW) return '<p class="q">' + (cards.length ? 'Review done. These come back later, further apart each time.' : 'Nothing is due yet. Cards you learn come back here the next day.') + '</p><div class="line">' + link('/BIOS102/', 'All weeks') + '</div>';
    return '<p class="q">All ' + cards.length + ' learned. They come back under Review tomorrow.</p><div class="line">' +
      (stage === 'pre' ? link(url(n, 'in'), 'Start In-Lab') : n < WEEKS.length ? link(url(n + 1, 'pre'), 'Week ' + (n + 1) + ' Pre-Lab') : link('/BIOS102/', 'All weeks')) + '</div>';
  }
  function cardScreen(go) {
    at = go === undefined ? nextOpen(at) : go;
    var c = cards[at], body;
    if (!c) body = finished();
    else if (c.word) body = '<div class="ask"><div><p>Which word means this?</p><p class="q">' + esc(c.clue) + '</p></div><div><form class="line"><input type="text" id="ans" aria-label="Your word" autocomplete="off" spellcheck="false" placeholder="Type the word"><button class="go">Check</button></form><div id="fb" aria-live="polite"></div></div></div>';
    else body = '<div class="ask"><p class="q">' + esc(c.q) + '</p><div><textarea id="ans" aria-label="Your answer" placeholder="Say it in your own words. A wrong try still helps."></textarea><div class="line"><span>Show the key. I was:</span><button type="button" data-sure="1">Sure</button><button type="button" data-sure="0">Not sure</button></div><div id="fb" aria-live="polite"></div></div></div>';
    if (REVIEW) drawNav(0, 'review'); else navSteps();
    app.innerHTML = '<section class="card">' + body + '</section>' + about(c) + gallery(c ? c.w : n, 0, 1, 6);
    if ($('#skip')) $('#skip').onclick = function () { var next = nextOpen(at < 0 ? 0 : at); cardScreen(next < 0 ? (at + 1) % cards.length : next); };
    if ($('#again')) $('#again').onclick = function () { cards.forEach(function (x) { var S = store(x.w); delete S.done[x.id]; S.tick = {}; save(x.w); }); cardScreen(0); };
    function pass() { seen[c.w + c.id] = 1; got(c); }
    function rate(verdict) {
      $('#fb').innerHTML = '<div class="key">' + verdict + '</div><div class="line"><button type="button" class="go" id="got">I had it</button><button type="button" id="redo">Ask me again later</button></div>';
      $('#got').onclick = function () { pass(); cardScreen(); };
      $('#redo').onclick = function () { missed(c); cardScreen(nextOpen(at)); };
    }
    var f = $('form');
    if (f) f.onsubmit = function (e) {
      e.preventDefault();
      var typed = $('#ans').value.trim();
      if (!typed) return;
      var t = norm(typed), w = norm(c.word);
      if (t === w || t + 's' === w || t === w + 's') {
        pass();
        $('#fb').innerHTML = '<div class="key"><b>Yes: ' + esc(c.word) + '.</b></div><div class="line"><button type="button" class="go" id="got">Next</button></div>';
        $('#got').onclick = function () { cardScreen(); }; $('#got').focus();
      } else rate('The word is <b>' + esc(c.word) + '</b>. You typed “' + esc(typed) + '”. Check the spelling.');
    };
    all('[data-sure]', function (b) {
      b.onclick = function () { rate((b.dataset.sure === '1' ? '' : '<span class="note">You were not sure: read this twice.</span><br>') + '<b>Answer key:</b> ' + esc(c.a)); };
    });
  }

  // ---- in-lab: one sketch station per screen; the navbar numbers are the stations ----
  function extras() {
    var S = store(n), h = '';
    if (W.table) h += '<section class="card wide"><h2>' + W.table.title + '</h2><div class="tblwrap"><table><tr><th>Light</th>' + W.table.cols.map(function (c) { return '<th>' + c + '</th>'; }).join('') + '</tr>' +
      W.table.rows.map(function (r, i) { return '<tr><th>' + r + '</th>' + W.table.cols.map(function (c, j) { var id = 't' + i + '-' + j; return '<td><input type="text" data-val="' + id + '" value="' + esc(S.val[id] || '') + '" aria-label="' + r + ', ' + c + '"></td>'; }).join('') + '</tr>'; }).join('') + '</table></div></section>';
    if (W.chi) h += '<section class="card wide"><h2>Chi-square</h2><p>Type the class counts. Expected = total ÷ number of choices.</p><div class="grid chi">' + W.chi.map(function (t, i) {
      return '<div><h3>' + t[0] + ' (table value ' + t[2] + ')</h3>' + t[1].map(function (name, j) { var id = 'x' + i + '-' + j; return '<label class="line"><span>' + name + '</span><input type="number" min="0" data-val="' + id + '" value="' + esc(S.val[id] || '') + '"></label>'; }).join('') + '<p class="key" id="chi' + i + '"></p></div>';
    }).join('') + '</div></section>';
    return h;
  }
  function chi() {
    (W.chi || []).forEach(function (t, i) {
      var v = t[1].map(function (x, j) { return store(n).val['x' + i + '-' + j]; }), out = $('#chi' + i);
      if (!out) return;
      if (v.some(function (x) { return x === undefined || x === '' || +x < 0; })) { out.textContent = 'Fill every box.'; return; }
      var total = v.reduce(function (a, x) { return a + +x; }, 0), e = total / v.length;
      if (!e) { out.textContent = 'The total is zero.'; return; }
      var c = v.reduce(function (a, x) { return a + (x - e) * (x - e) / e; }, 0);
      out.innerHTML = 'Expected ' + +e.toFixed(2) + ' each. χ² = <b>' + c.toFixed(2) + '</b>. ' + (c > t[2] ? 'Greater than ' + t[2] + ': reject the null hypothesis.' : 'Not greater than ' + t[2] + ': keep the null hypothesis.');
    });
  }
  function drawn(code) { var x = store(n).st[code]; return !!(x && ((x.pad && x.pad.items && x.pad.items.length) || (x.paper && x.paper.on))); }
  function stepIndex(i) { var code = W.stations[i].code; return Math.max(STEPS[n].map(function (g) { return g[1].indexOf(code) >= 0; }).indexOf(true), 0); }
  function navStations(i) { drawNav(n, 'in', stepsOf('in'), stepIndex(i)); }
  function station(i) {
    var S = store(n), s = W.stations[i], d = S.st[s.code] = S.st[s.code] || {}, p = ((window.PHOTOS || {})[n] || {})[s.code];
    S.at = i; save(n);
    d.seen = d.seen || [];
    navStations(i);
    app.innerHTML = '<div class="two"><div class="stack"><section class="card"><h2>' + esc(s.name) + '</h2><p>' + esc(s.how) + '</p>' +
      '<div class="line">' + (i ? '<a class="btn" href="' + stationUrl(i - 1) + '">Back: ' + esc(W.stations[i - 1].name) + '</a>' : '') +
      (i < W.stations.length - 1 ? link(stationUrl(i + 1), 'Next: ' + esc(W.stations[i + 1].name)) : link(url(n, 'post'), 'Go to Post-Lab')) + '</div></section>' +
      (p ? '<figure class="card"><img src="/BIOS102/course/img/' + p.f + '" alt="Reference photo: ' + esc(s.name) + '"><figcaption>' + esc(p.what) + ' · ' + esc(p.by) + ', ' + esc(p.lic) + ', <a href="' + esc(p.url) + '" target="_blank" rel="noopener">Wikimedia Commons</a></figcaption></figure>' : gallery(n, 0, 1, 3)) +
      '<section class="card"><h3>Label these</h3><p>Tick each one when it is on your drawing.</p><ul class="tick labels">' + s.labels.map(function (l, k) {
        return '<li><label><input type="checkbox" data-tick="' + k + '"' + (d.seen[k] ? ' checked' : '') + '>' + esc(l) + '</label></li>';
      }).join('') + '</ul></section></div><section class="card"><h3>Your sketch</h3><ul hidden></ul><div id="pad"></div></section></div>' + (stepIndex(i) === STEPS[n].length - 1 ? extras() : '');
    all('[data-tick]', function (c) { c.onchange = function () { d.seen[+c.dataset.tick] = c.checked; save(n); }; });
    all('[data-val]', function (c) { c.oninput = function () { S.val[c.dataset.val] = c.value; save(n); chi(); }; });
    chi();
    var box = $('#pad'), list = box.previousElementSibling;
    var pad = SketchPad(box, { colors: s.pal, onChange: function () { if (pad) { d.pad = pad.data(); save(n); navStations(i); } } });
    if (d.pad) pad.load(d.pad);
    list.innerHTML = s.labels.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('');
    PaperSketch({ pad: [box], list: list, only: true, get: function () { return d.paper; }, set: function (v) { d.paper = v; save(n); navStations(i); } });
  }

  // ---- the week page: Pre-Lab, In-Lab and Post-Lab, each a list of named steps to tick ----
  var undo = [];
  // the week's quizzes, lessons and tools (they were only on the old dashboard); most ask for a sign-in
  function practice(w) {
    var more = {
      2: [['mock-quiz-2.html', 'Mock Quiz 2']],
      3: [['mock-quiz-2.html', 'Mock Quiz 2'], ['pilobolus.html', 'Pilobolus data sheet']],
      4: [['mock-quiz-3.html', 'Mock Quiz 3'], ['morphemes-ex4.html', 'Word parts']],
      5: [['homosporous-heterosporous.html', 'Homosporous vs. heterosporous']],
      6: [['study-guide.html', 'Exam 1 study guide'], ['mock-exam.html', 'Exam 1 mock'], ['live.html', 'Live presentation']],
      7: [['porifera-cnidaria.html', 'Sponges vs. Stingers'], ['follow-the-sperm.html', 'Follow the Sperm'], ['cnidaria-video-quiz.html', 'Cnidaria video'], ['mock-exam-2.html', 'Exam 2 mock']],
      8: [['mock-exam-2.html', 'Exam 2 mock'], ['worm-lab-makeup.html', 'Worm lab make-up']],
      9: [['exam-3-study-guide.html', 'Exam 3 study guide']],
      10: [['exam-3-study-guide.html', 'Exam 3 study guide']],
      11: [['exam-3-study-guide.html', 'Exam 3 study guide']]
    };
    var list = [['game.html?ex=' + w, 'Practice quiz'], ['swipe.html?ex=' + w, 'Photo swipe'], ['exercise.html?ex=' + w, 'Comparison table']].concat(more[w] || []);
    return '<section class="card more"><h2>More practice</h2><p>' + list.map(function (x) { return '<a class="btn" href="/BIOS102/' + x[0] + '">' + x[1] + '</a>'; }).join('') + '</p></section>';
  }

  function weekScreen() {
    var S = store(n), next = false;
    var objectives = '<section class="card objectives"><h2>Your objectives this week</h2><ul>' + W.goals.map(function (g) { return '<li>' + esc(g) + '</li>'; }).join('') + '</ul><p>Lab manual pages ' + W.pages + '.</p></section>';
    var col = function (s, title, verb) {
      return '<div class="col"><section class="card"><h2><b>' + title + '</b> · ' + verb + '</h2><ol>' + stepsOf(s).map(function (t, k) {
        var isNext = !t.done && !next; if (isNext) next = true;
        return '<li' + (isNext ? ' class="next"' : '') + '><a href="' + t.href + '"><span>' + (k + 1) + '</span><i>' + esc(t.label) + '</i>' + (isNext ? '<em>Next</em>' : '') + '</a>' +
          '<label><input type="checkbox" data-key="' + t.key + '"' + (t.done ? ' checked' : '') + ' aria-label="Done: ' + esc(t.label) + '"></label></li>';
      }).join('') + '</ol></section>' + (s === 'pre' ? objectives : '') + (s === 'post' ? practice(n) : '') + gallery(n, s === 'pre' ? 0 : s === 'in' ? 1 : 2, 3) + '</div>';
    };
    drawNav(n, 'week');
    app.innerHTML = '<div class="wkhead"><h1>Week ' + n + ' · ' + esc(W.title) + '</h1>' + (weekDates(n) ? '<b>' + weekDates(n) + '</b>' : '') + '<button type="button" id="undo"' + (undo.length ? '' : ' disabled') + '>Undo</button><button type="button" id="clear">Clear my ticks</button></div>' +
      '<div class="wkcards">' + col('pre', 'Pre-Lab', 'Prime') + col('in', 'In-Lab', 'Perform') + col('post', 'Post-Lab', 'Reflect') + '</div>';
    var change = function (fn) { undo.push(JSON.stringify(S.tick)); fn(); save(n); weekScreen(); };
    all('[data-key]', function (c) { c.onchange = function () { change(function () { S.tick[c.dataset.key] = c.checked ? 1 : 0; }); }; });
    $('#clear').onclick = function () { change(function () { ['pre', 'in', 'post'].forEach(function (s) { stepsOf(s).forEach(function (t) { S.tick[t.key] = 0; }); }); }); };
    $('#undo').onclick = function () { S.tick = JSON.parse(undo.pop()); save(n); weekScreen(); };
  }

  if (stage === 'week') weekScreen();
  else if (stage === 'in') {
    var asked = byCode(q.get('at'));
    station(asked >= 0 ? asked : Math.min(Math.max(+store(n).at || 0, 0), W.stations.length - 1));
  } else if (stage === 'pre' && q.get('at')) {
    var from = q.get('at') === 'questions' ? W.words.length : 0;
    var open = cards.slice(from).map(function (c, i) { return learned(c) ? -1 : from + i; }).filter(function (i) { return i >= 0; })[0];
    cardScreen(open === undefined ? from : open);
  } else cardScreen();
})();
