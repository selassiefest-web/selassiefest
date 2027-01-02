/* One week, one stage: pre (words, then questions), in (sketch stations), post (review questions).
   review.html: the cards that are due again, from every week. One action per screen. Progress stays in this browser. */
(function () {
  'use strict';
  function signedIn() { try { return !!JSON.parse(localStorage.getItem('bios102_session')).sessionToken; } catch (e) { return false; } }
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

  // ---- cards ----
  function cardsFor(w, s) {
    var X = WEEKS[w - 1];
    var k = 0; // a question added later carries its own id (x[2]), so saved progress stays on its question
    if (s === 'pre') return X.words.map(function (x, i) { return { w: w, id: 'w' + i, word: x[0], clue: x[1] }; }).concat(X.pre.map(function (x, i) { return { w: w, id: x[2] || 'p' + k++, q: x[0], a: x[1] }; }));
    return X.post.map(function (x) { return { w: w, id: x[2] || 'r' + k++, q: x[0], a: x[1] }; });
  }
  function isDue(c) { var S = store(c.w), d = S.done[c.id]; return !!S.again[c.id] || (!!d && (d.due || 0) <= Date.now()); }
  function got(c) {
    var S = store(c.w), d = S.done[c.id], box = d && d.box !== undefined ? Math.min(d.box + 1, DAYS.length - 1) : 0;
    S.done[c.id] = { box: box, due: Date.now() + DAYS[box] * DAY }; delete S.again[c.id]; save(c.w);
  }
  function missed(c) { var S = store(c.w); delete S.done[c.id]; S.again[c.id] = 1; save(c.w); }

  function benchCards(w) {
    var out = [], B = (window.BENCH || {})[w] || {};
    Object.keys(B).forEach(function (code) {
      B[code].forEach(function (s) { if (s.type === 'ask' && s.key) out.push({ w: w, id: 'b.' + code + '.' + s.id, q: s.q, a: [].concat(s.key).join(' ') }); });
    });
    return out;
  }
  // a specimen the student has sketched and compared comes back as its picture, without its name
  function photoCards(w) {
    var P = (window.PHOTOS || {})[w] || {};
    return WEEKS[w - 1].stations.filter(function (s) { return P[s.code]; }).map(function (s) { return { w: w, id: 's.' + s.code, photo: P[s.code], q: 'What is this specimen? Name one feature that helped you identify it.', a: s.name }; });
  }
  // Review mixes the weeks, so look-alikes are not met one lab at a time
  var cards = REVIEW ? mix(WEEKS.reduce(function (a, x) { return a.concat(cardsFor(x.n, 'pre'), cardsFor(x.n, 'post'), benchCards(x.n), photoCards(x.n)); }, []).filter(isDue))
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
  // the course's seven quizzes: week -> mock quiz page
  var MOCK = { 1: 1, 2: 2, 4: 3, 5: 4, 7: 5, 9: 6, 10: 7 };
  function stepsOf(s) {
    var S = store(n), all = function (list) { return list.every(function (c) { return !!S.done[c.id]; }); };
    var been = function (key) { return !!(S.visit || {})[key]; };
    var list = s === 'pre' ? [
      { key: 'preStart', label: 'Start Here', href: url(n, 'pre', '&at=start'), auto: been('preStart') },
      { key: 'preLesson', label: 'Lesson', href: url(n, 'pre', '&at=lesson'), auto: been('preLesson') },
      { key: 'preSpec', label: 'Specimens', href: url(n, 'pre', '&at=specimens'), auto: been('preSpec') },
      { key: 'pre0', label: 'Words', href: url(n, 'pre', '&at=words'), auto: all(cardsFor(n, 'pre').slice(0, W.words.length)) },
      { key: 'pre1', label: 'Questions', href: url(n, 'pre', '&at=questions'), auto: all(cardsFor(n, 'pre').slice(W.words.length)) }
    ] : s === 'post' ? [
      { key: 'postRebuild', label: 'Rebuild It', href: url(n, 'post', '&at=rebuild'), auto: been('postRebuild') },
      { key: 'postIdea', label: 'Big Idea', href: url(n, 'post', '&at=idea'), auto: been('postIdea') },
      { key: 'post0', label: 'Questions', href: url(n, 'post', '&at=questions'), auto: all(cardsFor(n, 'post')) },
      { key: 'postSheet', label: 'My Sheet', href: url(n, 'post', '&at=sheet'), auto: been('postSheet') },
      { key: 'postStudy', label: 'Study', href: url(n, 'post', '&at=study'), auto: been('postStudy') }
    ].concat((window.SHEETS || {})[n] ? [{ key: 'postWork', label: 'Worksheet', href: url(n, 'post', '&at=worksheet'), auto: been('postWork') }] : []).concat((window.TEACH || {})[n] ? [{ key: 'postTeach', label: 'Teach me', href: url(n, 'post', '&at=teach'), auto: been('postTeach') }] : []).concat(n === 2 ? [{ key: 'postTable', label: 'Organism table', href: '/BIOS102/organisms.html?w=2' }] : []).concat(MOCK[n] ? [{ key: 'postMock', label: 'Mock quiz', href: '/BIOS102/mock-quiz-' + MOCK[n] + '.html' }] : [])
      : STEPS[n].map(function (g) { return { label: g[0], codes: g[1], href: stationUrl(byCode(g[1][0])), auto: g[1].every(stationDone) }; });
    // Week 1 only: the online activities before Lab 1, the method first and the rest around the lesson
    if (s === 'pre' && n === 1) {
      var extra = window.PRELAB1.map(function (a) { return { key: a.key, label: a.label, href: a.href || url(1, 'pre', '&at=' + a.at), auto: been(a.key) }; });
      list.splice(1, 0, extra[0]); list.splice.apply(list, [3, 0].concat(extra.slice(1)));
    }
    return list.map(function (t, k) { t.key = t.key || s + k; t.done = S.tick[t.key] === undefined ? t.auto : !!S.tick[t.key]; return t; });
  }
  function navSteps() {
    var list = stepsOf(stage), key = stage === 'post' ? 'post0' : at >= W.words.length ? 'pre1' : 'pre0';
    drawNav(n, stage, list, list.map(function (t) { return t.key; }).indexOf(key));
  }
  // the step after this one in Post-Lab; after the last one, next week's Pre-Lab
  function afterPost(key) {
    var list = stepsOf('post'), t = list[list.map(function (x) { return x.key; }).indexOf(key) + 1];
    return t ? link(t.href, 'Next: ' + t.label) : n < WEEKS.length ? link(url(n + 1, 'pre'), 'Next: Week ' + (n + 1) + ' Pre-Lab') : link('/BIOS102/', 'All weeks');
  }
  function count() { return '<b>' + cards.filter(learned).length + ' of ' + cards.length + (REVIEW ? ' reviewed' : ' learned') + '</b>'; }
  // one strip under the card: what the week is about, and the way forward
  function about(c) {
    if (REVIEW) return c ? '<aside class="card about"><span>From Week ' + c.w + ' · ' + esc(WEEKS[c.w - 1].title) + '</span>' + count() + '</aside>' : '';
    return '<aside class="card about">' + (stage === 'pre' ? '<div class="goals"><b>Goals:</b> ' + W.goals.map(esc).join(' ') + ' <i>Manual pages ' + W.pages + '.</i></div>' : '<div class="goals">Answer from memory first, then compare with the key. <i>Manual pages ' + W.pages + '.</i></div>') +
      '<div class="acts">' + (stage === 'pre' ? link(url(n, 'in'), 'Go to In-Lab') : afterPost('post0')) +
      (cards.length > 1 ? '<button type="button" id="skip">Skip card</button>' : '') + '<button type="button" id="again">Start over</button>' + count() + '</div></aside>';
  }
  function finished() {
    if (REVIEW) return '<p class="q">' + (cards.length ? 'Review done. These come back later, further apart each time.' : 'Nothing is due yet. Cards you learn come back here the next day.') + '</p><div class="line">' + link('/BIOS102/', 'All weeks') + '</div>';
    return '<p class="q">All ' + cards.length + ' learned. They come back under Review tomorrow.</p><div class="line">' +
      (stage === 'pre' ? link(url(n, 'in'), 'Start In-Lab') : afterPost('post0')) + '</div>';
  }
  function cardScreen(go) {
    at = go === undefined ? nextOpen(at) : go;
    var c = cards[at], body, led = c && c.q && !c.a && !c.photo ? guideFor(c.q, true) : null; // the manual prints no answer: the student builds it
    if (!c) body = finished();
    else if (c.word) body = '<div class="ask"><div><p>Which word means this?</p><p class="q">' + esc(c.clue) + '</p></div><div><form class="line"><input type="text" id="ans" aria-label="Your word" autocomplete="off" spellcheck="false" placeholder="Type the word"><button class="go">Check</button></form><div id="fb" aria-live="polite"></div></div></div>';
    else body = '<div class="ask">' + (c.photo ? '<div class="refpics"><figure><img src="/BIOS102/course/img/' + c.photo.f + '" alt="Specimen to name"><figcaption>' + esc(c.photo.by) + ', ' + esc(c.photo.lic) + '</figcaption></figure><p class="q">' + esc(c.q) + '</p></div>' : '<p class="q">' + esc(c.q) + '</p>') + '<div><textarea id="ans" aria-label="Your answer" placeholder="Say it in your own words. A wrong try still helps."></textarea>' + (led ? led.open : '') + '<div class="line"><span>' + (led ? 'My answer is written. I am:' : 'Show the key. I was:') + '</span><button type="button" data-sure="1">Sure</button><button type="button" data-sure="0">Not sure</button></div><div id="fb" aria-live="polite"></div></div></div>';
    if (REVIEW) drawNav(0, 'review'); else navSteps();
    app.innerHTML = '<div class="w101"><div class="top"><h1>' + (REVIEW ? 'Review' : (stage === 'pre' && at >= 0 && at < W.words.length ? 'Words' : 'Questions') + ' <em>· ' + STAGES[stage][0] + ', Week ' + n + '</em>') + '</h1></div></div><section class="card">' + body + '</section>' + about(c);
    if ($('#skip')) $('#skip').onclick = function () { var next = nextOpen(at < 0 ? 0 : at); cardScreen(next < 0 ? (at + 1) % cards.length : next); };
    if ($('#again')) $('#again').onclick = function () { cards.forEach(function (x) { var S = store(x.w); delete S.done[x.id]; S.tick = {}; save(x.w); }); cardScreen(0); };
    function pass() { seen[c.w + c.id] = 1; got(c); }
    // the screen marks it. v: judge()'s verdict, or null when there is nothing to mark against
    function mark(shown, v, sure) {
      $('#fb').innerHTML = (v ? judgeWords(v, sure) : '') + '<div class="key">' + shown + '</div><div class="line">' + (!v || v.ok ? '<button type="button" class="go" id="got">Next</button>' : '<button type="button" class="go" id="prove">Cover the key and show me</button><button type="button" id="redo">Ask me again later</button>') + '</div>';
      if (v && !v.ok) { missed(c); c.tries = (c.tries || 0) + 1; }
      // right only after seeing the key: done for now, and it still comes back in Review
      if ($('#got')) $('#got').onclick = function () { if (c.tries) { seen[c.w + c.id] = 1; c.tries = 0; } else pass(); cardScreen(); };
      if ($('#prove')) $('#prove').onclick = function () { $('#fb').innerHTML = ''; $('#ans').value = ''; $('#ans').focus(); };
      if ($('#redo')) $('#redo').onclick = function () { cardScreen(nextOpen(at)); };
    }
    // what is typed for a Post-Lab question is kept, and shows in My Sheet
    if (c && c.q && stage === 'post' && $('#ans')) {
      var kept = store(c.w).val, slot = 'a.' + c.id;
      if (kept[slot]) $('#ans').insertAdjacentHTML('afterend', '<details><summary>My last answer</summary><p>' + esc(kept[slot]) + '</p></details>');
      $('#ans').oninput = function () { if (this.value.trim()) { kept[slot] = this.value; save(c.w); } };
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
      } else { $('#fb').innerHTML = '<p class="note">Not that word. Check the clue and try again, or skip it for now.</p>'; $('#ans').focus(); }
    };
    all('[data-sure]', function (b) {
      b.onclick = function () {
        var bad = tryProblem($('#ans').value, c.q, tryTopic(0));
        if (bad) { $('#fb').innerHTML = tryHelp(bad, c.q, c.w, keyPage(c.a)); $('#ans').focus(); return; }
        var typed = $('#ans').value, card = c;
        openKey(c.a || '', typed).then(function (answer) {
        if (card !== cards[at] || !$('#ans')) return;
        var shown = (b.dataset.sure === '1' || led ? '' : '<span class="note">You were not sure: read this twice.</span><br>') + (c.photo ? '<b>' + esc(answer) + '</b><br><small>' + esc(c.photo.what) + ', <a href="' + esc(c.photo.url) + '" target="_blank" rel="noopener">' + esc(c.photo.src || 'Wikimedia Commons') + '</a></small>' : c.a ? '<b>Answer key:</b> ' + esc([].concat(answer).join(' ')) : led.check);
        if (led || !c.a) { mark('<p>This one has no printed answer, so the screen cannot mark it. Check it against this:</p>' + shown, null); return; }
        var v = judge(typed, answer, c.q);
        if (v.copied) { $('#fb').innerHTML = '<p class="note">That is copied from the key. Say it your own way, or ask me again later.</p>'; return; }
        mark(shown, v, b.dataset.sure === '1');
        }, function (e) { if ($('#fb')) $('#fb').innerHTML = '<p class="note" role="status">' + esc(e.message) + '</p>'; });
      };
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
      // the student works it out first; the answer shows once both are given
      var mine = store(n).val['c' + i] || {}, no = c > t[2], counts = v.join();
      if (mine.v !== counts) mine = { v: counts }; // a corrected count is a new problem: ask again
      if (mine.x === undefined || mine.x === '' || mine.no === undefined) {
        out.innerHTML = 'Work it out: find the expected number, then χ².<br><label>My χ² <input type="number" step="0.01" min="0" data-chi="' + i + '" value="' + esc(mine.x || '') + '"></label> Compare with ' + t[2] + ', then: <button type="button" data-chino="1">Reject the null</button> <button type="button" data-chino="0">Fail to reject the null</button><br><span class="say" role="status"></span>';
        var box = out.querySelector('[data-chi]');
        box.oninput = function () { mine.x = box.value; store(n).val['c' + i] = mine; save(n); };
        [].forEach.call(out.querySelectorAll('[data-chino]'), function (b) {
          b.onclick = function () {
            if (!box.value) { out.querySelector('.say').textContent = 'Type your χ² first.'; return; }
            mine.x = box.value; mine.no = +b.dataset.chino; store(n).val['c' + i] = mine; save(n); chi();
          };
        });
        return;
      }
      out.innerHTML = (Math.abs(+mine.x - c) < 0.05 && !mine.no === !no ? '<b>Yours matches.</b> ' : '<b>Check yours.</b> You had χ² = ' + esc(mine.x) + ' and chose to ' + (mine.no ? 'reject' : 'fail to reject') + ' the null. ') + 'Expected ' + +e.toFixed(2) + ' each. χ² = <b>' + c.toFixed(2) + '</b>. ' + (no ? 'Greater than ' + t[2] + ': reject the null hypothesis.' : 'Not greater than ' + t[2] + ': fail to reject the null hypothesis.');
    });
  }
  function drawn(code) { var x = store(n).st[code]; return !!(x && ((x.pad && x.pad.items && x.pad.items.length) || (x.paper && x.paper.on))); }
  function benchSteps(code) { return ((window.BENCH || {})[n] || {})[code]; }
  function stationDone(code) { var x = store(n).st[code]; return benchSteps(code) ? !!(x && x.flow && x.flow.finished) : drawn(code); }
  function sketchable() { return W.stations.filter(function (x) { return !x.noDraw; }); }
  function stepIndex(i) { var code = W.stations[i].code; return Math.max(STEPS[n].map(function (g) { return g[1].indexOf(code) >= 0; }).indexOf(true), 0); }
  function navStations(i) { drawNav(n, 'in', stepsOf('in'), stepIndex(i)); }
  function onward(i) {
    return i < W.stations.length - 1 ? link(stationUrl(i + 1), 'Next: ' + esc(W.stations[i + 1].name)) : link(url(n, 'post'), 'Go to Post-Lab');
  }
  function station(i) {
    var S = store(n), s = W.stations[i], d = S.st[s.code] = S.st[s.code] || {}, p = ((window.PHOTOS || {})[n] || {})[s.code], flow = benchSteps(s.code);
    S.at = i; save(n);
    d.seen = d.seen || [];
    // a checkpoint station gets its coach step just before the last one
    var cp = (window.CHECKPOINTS || {})[n + ':' + s.code];
    if (flow && cp) { flow = flow.slice(); flow.splice(flow.length - 1, 0, { type: 'coach', id: 'coach' }); }
    navStations(i);
    var foot = '<div class="line">' + (i ? '<a class="btn" href="' + stationUrl(i - 1) + '">Back: ' + esc(W.stations[i - 1].name) + '</a>' : '') + onward(i) + '</div>';
    var more = !flow && stepIndex(i) === STEPS[n].length - 1 ? extras() : '';
    if (!flow) {
      app.innerHTML = '<div id="benchhost"></div>' + more;
      drawBench(i, $('#benchhost'), '<h2>' + esc(s.name) + '</h2><p>' + esc(s.how) + '</p>', foot);
    } else {
      // a station with nothing to draw (the models) has no drawing step, so its picture sits under the steps
      var look = s.noDraw && p ? '<div class="w101"><details class="card refpics"><summary>🔬 Show the picture</summary>' + figures(p, s) + '</details></div>' : '';
      app.innerHTML = '<div class="w101"><div class="top"><h1>' + esc(s.name) + ' <em>· In-Lab, Week ' + n + '</em></h1></div></div>' + (cp && cp.cut ? '<p class="wsay">Dissection is done live in the lab with your instructor. Do not cut unless your instructor is with you.</p>' : '') + '<div id="flow"></div>' + look + more;
      window.LabFlow({ host: $('#flow'), steps: flow, state: d.flow = d.flow || {}, save: function () { save(n); }, next: onward(i),
        draw: function (el) { drawBench(i, el, '', '', true); }, must: function (el) { must('in', el); },
        coach: function (el) { window.CoachStep(el, { week: n, code: s.code, keep: function (v) { if (d.coached !== v) { d.coached = v; save(n); } } }); },
        coached: function () { return d.coached; },
        compared: function (ok) { (ok ? got : missed)({ w: n, id: 's.' + s.code }); },
        // something is on the pad, or tapped off as drawn on paper
        tried: function () { var p = d.pad || {}, pp = d.paper || {}; return !!(p.base || (p.items || []).length || (pp.ticks || []).some(Boolean) || pp.photo); },
        pictures: function () { return p ? '<div class="refpics">' + figures(p, s) + '</div>' : ''; },
        aim: s.noDraw || !s.labels.length ? '' : 'find, sketch and label: ' + s.labels.join(', ') + '.',
        chi: function (el) { window.ChiSteps(el, { tests: W.chi, val: S.val, save: function () { save(n); } }); },
        // a step that names a Post-Lab card (r5, p2) sends that card back; any other step sends its own
        miss: function (id) { missed({ w: n, id: /^[wpr]\d+$/.test(id) ? id : 'b.' + s.code + '.' + id }); }, finish: function () { navStations(i); } });
    }
    // safety lines show at the bench, on the step they apply to (the words are in the week's content)
    if (W.safety && W.safety.at === s.code) app.insertAdjacentHTML('afterbegin', '<div class="w101"><section class="safe" aria-label="Safety"><b>Before you start</b><ul>' + W.safety.say.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></section></div>');
    all('[data-val]', function (c) { c.oninput = function () { S.val[c.dataset.val] = c.value; save(n); chi(); }; });
    chi();
  }
  // a station's picture, and any further views of the same specimen (p.more)
  function shots(p) { return p ? [p].concat(p.more || []) : []; }
  function figures(p, s) {
    return shots(p).map(function (x) {
      return '<figure><img src="/BIOS102/course/img/' + x.f + '" alt="Reference picture: ' + esc(s.name) + '"><figcaption>' + esc(x.what) + ' · ' + esc(x.by) + ', ' + esc(x.lic) + (x.url ? ', <a href="' + esc(x.url) + '" target="_blank" rel="noopener">' + esc(x.src || 'Wikimedia Commons') + '</a>' : '') + '</figcaption></figure>';
    }).join('');
  }
  // the pad beside its tools, as big as the screen allows (BIOS101); the picture comes up on a button (Stephen, Dec 29, 2026)
  // closed: in a step-by-step station the picture waits until the sketch is made
  function drawBench(i, host, head, foot, closed) {
    var s = W.stations[i], d = store(n).st[s.code], p = closed ? null : ((window.PHOTOS || {})[n] || {})[s.code];
    host.innerHTML = '<section class="card bench">' + head +
      (p ? '<p><button type="button" class="btn" id="showpic" aria-haspopup="dialog">🔬 Show the picture</button></p>' : '') +
      '<div class="drawticks"><p><b>Label these.</b> Tick each one when it is on your drawing.</p><ul class="tick labels">' + s.labels.map(function (l, k) {
        return '<li><label><input type="checkbox" data-tick="' + k + '"' + (d.seen[k] ? ' checked' : '') + '>' + esc(l) + '</label></li>';
      }).join('') + '</ul></div><ul class="paperlist" hidden></ul><div id="pad"></div>' + foot +
      (p ? '<dialog class="picbox" aria-label="Reference picture">' + figures(p, s) + '<form method="dialog"><button class="btn">Close</button></form></dialog>' : '') +
      '</section>';
    if (p) $('#showpic').onclick = function () { $('.picbox').showModal(); };
    all('[data-tick]', function (c) { c.onchange = function () { d.seen[+c.dataset.tick] = c.checked; save(n); }; });
    var box = $('#pad'), list = $('.paperlist');
    var pad = SketchPad(box, { colors: s.pal, onChange: function () { if (pad) { d.pad = pad.data(); save(n); navStations(i); } } });
    if (d.pad) pad.load(d.pad);
    // the student's own photo under the drawing; the original is kept in My Slides, on this device
    LabPhoto(box, pad, s.name, function (file, say) {
      Slides.add(n, file, s.name).then(function () { say('Your photo is in. The original is kept on this device, in My Slides.'); }, function (e) { say(e.message); });
    });
    list.innerHTML = s.labels.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('');
    PaperSketch({ pad: [box], list: list, only: true, get: function () { return d.paper; }, set: function (v) { d.paper = v; save(n); navStations(i); } });
    SketchPad.beside($('.bench'), box);
  }

  // ---- the other Pre-Lab and Post-Lab steps (BIOS101's site map), built from this week's own data ----
  function seenStep(key) { var S = store(n); S.visit = S.visit || {}; if (!S.visit[key]) { S.visit[key] = 1; save(n); } }
  function photo(s) { return ((window.PHOTOS || {})[n] || {})[s.code]; }
  function credit(p) { return '<small>' + esc(p.by) + ', ' + esc(p.lic) + (p.url ? ', <a href="' + esc(p.url) + '" target="_blank" rel="noopener">' + esc(p.src || 'Wikimedia Commons') + '</a>' : '') + '</small>'; }
  function img(p, alt) { return '<img src="/BIOS102/course/img/' + p.f + '" alt="' + esc(alt) + '">'; }
  function mix(list) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  // one step screen: the bar with this step lit, a title, the content, and the way to the next step
  function screen(s, key, title, body, next) {
    var steps = stepsOf(s), k = steps.map(function (t) { return t.key; }).indexOf(key);
    drawNav(n, s, steps, k);
    app.innerHTML = '<div class="w101"><div class="top"><h1>' + title + ' <em>· Week ' + n + '</em></h1>' + next + '</div>' + body + '</div>';
  }
  // Start Here: nothing to just read. Rate each goal, tap each word, open each specimen.
  function startTaps() {
    var S = store(n), rate = ['Not yet', 'A little', 'Yes'];
    var box = function (h, inner, whole) { return '<section class="tile"' + (whole ? ' data-atom' : '') + '><h2>' + h + '</h2>' + inner + '</section>'; };
    screen('pre', 'preStart', 'Start Here', '<p class="pages">' + esc(W.title) + '. Lab manual pages ' + W.pages + '.</p><div class="tiles">' +
      box('Can you do this yet? Tap one', W.goals.map(function (g, i) {
        return '<div class="ask1"><p class="q">' + esc(g) + '</p><p class="wpick">' + rate.map(function (r, k) { return '<button type="button" data-rate="' + i + '" data-k="' + k + '" aria-pressed="' + (S.val['goal' + i] === k) + '">' + r + '</button>'; }).join(' ') + '</p></div>';
      }).join('')) +
      box('Words: guess, then tap', '<div class="peeks">' + W.words.map(function (w) { return '<details class="peek"><summary>' + esc(w[0]) + '</summary><p>' + esc(w[1]) + '</p></details>'; }).join('') + '</div>', true) +
      box('What you will do in lab', stepsOf('in').map(function (t) { return '<p><a class="btn" href="' + t.href + '">' + esc(t.label) + '</a></p>'; }).join('')) +
      '</div><style>.peeks{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));column-gap:14px;align-items:start}.peek summary{min-height:44px;display:flex;align-items:center;cursor:pointer;font-weight:700;border-bottom:1px solid #e3d9c8}[data-rate]{min-height:44px}[data-rate][aria-pressed=true]{background:#1b4d3e;color:#fff}</style>',
      n === 1 ? link(url(1, 'pre', '&at=method'), 'Next: Method') : link(url(n, 'pre', '&at=lesson'), 'Next: Lesson'));
    all('[data-rate]', function (b) {
      b.onclick = function () {
        S.val['goal' + b.dataset.rate] = +b.dataset.k; save(n);
        all('[data-rate="' + b.dataset.rate + '"]', function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      };
    });
  }
  function startScreen() {
    seenStep('preStart');
    startTaps();
  }
  function specimenScreen() {
    seenStep('preSpec');
    screen('pre', 'preSpec', 'Specimens', '<p class="pages">Look at each one before lab: its name and the parts you will label.</p><div class="tiles">' + sketchable().map(function (s) {
      var p = photo(s);
      return '<section class="tile spec" data-atom>' + '<h2><a href="' + url(n, 'in', '&at=' + encodeURIComponent(s.code)) + '">' + esc(s.name) + '</a></h2><div class="pics">' + shots(p).map(function (x) { return '<div>' + img(x, s.name) + credit(x) + '</div>'; }).join('') + '</div><p class="lbl"><b>Label:</b></p><ul class="lbl">' + s.labels.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul></section>';
    }).join('') + '</div>', link(url(n, 'pre', '&at=words'), 'Next: Words'));
  }
  // pick the right name for each item; all right ticks the step
  function matching(key, title, intro, items, next) {
    var names = items.map(function (x) { return x.name; });
    names = mix(names.filter(function (v, i) { return names.indexOf(v) === i; }));
    screen('post', key, title, '<p class="pages">' + intro + '</p><div class="tiles">' + mix(items).map(function (x, i) {
      var shot = x.html.indexOf('<img') >= 0; // a photo goes on the left, its name box on the right
      return '<section class="tile' + (shot ? ' namecard' : '') + '">' + (shot ? '<div class="pic">' + x.html + '</div><div class="ans">' : x.html) + '<select data-ok="' + esc(x.ok.join('|')) + '" aria-label="Name of item ' + (i + 1) + '"><option value="">Choose the name</option>' + names.map(function (v) { return '<option>' + esc(v) + '</option>'; }).join('') + '</select><p class="mark" aria-live="polite"></p>' + (shot ? '</div>' : '') + '</section>';
    }).join('') + '</div><p class="tally"><b id="score" aria-live="polite"></b></p>', next);
    var mark = function () {
      var right = 0, list = app.querySelectorAll('select');
      list.forEach(function (sel) {
        var ok = sel.value && sel.dataset.ok.split('|').indexOf(sel.value) >= 0;
        if (ok) right++;
        sel.nextElementSibling.textContent = !sel.value ? '' : ok ? 'Yes.' : 'Not this one. Try again.';
      });
      $('#score').textContent = right + ' of ' + list.length + ' right';
      if (right === list.length) seenStep(key);
    };
    all('select', function (x) { x.onchange = mark; });
  }
  function rebuildScreen() {
    var items = sketchable().map(function (s) {
      var same = W.stations.filter(function (x) { return x.labels.join('|') === s.labels.join('|'); });
      return { name: s.name, ok: same.map(function (x) { return x.name; }), html: '<p>' + s.labels.map(esc).join(' · ') + '</p>' };
    });
    matching('postRebuild', 'Rebuild It', 'Each box lists the parts you labeled on one specimen. Name the specimen from memory.', items, link(url(n, 'post', '&at=idea'), 'Next: Big Idea'));
  }
  function studyScreen() {
    var items = W.stations.filter(photo).map(function (s, i) { return { name: s.name, ok: [s.name], html: img(photo(s), 'Specimen photo ' + (i + 1)) + credit(photo(s)) }; });
    matching('postStudy', 'Study', 'Name each specimen from its photo.', items, '<a class="btn" href="/BIOS102/review.html">Review all my cards</a>' + afterPost('postStudy'));
  }
  function benchAnswers(s) {
    var flow = benchSteps(s.code), d = store(n).st[s.code], A = d && d.flow && d.flow.ans;
    if (!flow || !A) return '';
    return flow.map(function (x) {
      if (x.type === 'ask' && A[x.id]) return '<p><b>' + esc(x.head) + '</b><br>' + esc(A[x.id]) + '</p>';
      if (x.type !== 'table') return '';
      var rows = x.rows.map(function (r, a) {
        var vals = x.cols.map(function (c, b) { return A[x.id + '.' + a + '-' + b] || ''; });
        return vals.join('') ? '<li>' + esc(r) + ': ' + x.cols.map(function (c, b) { return vals[b] ? esc(c) + ' = ' + esc(vals[b]) : ''; }).filter(Boolean).join('; ') + '</li>' : '';
      }).join('');
      return rows ? '<p><b>' + esc(x.head) + '</b></p><ul>' + rows + '</ul>' : '';
    }).join('');
  }
  // before against after: the ratings, the guesses that were wrong, the answers that were sure and wrong
  function lookBack(S) {
    var rate = ['Not yet', 'A little', 'Yes'], wrong = [], sure = [];
    W.stations.forEach(function (s) {
      var f = (S.st[s.code] || {}).flow, B = benchSteps(s.code) || [];
      if (!f || !f.ans) return;
      B.forEach(function (x) {
        if (x.type === 'cmp' && f.ans[x.id] === 1) B.forEach(function (g) { if (g.id === x.of) wrong.push(s.name + ': ' + g.q.replace('Before you look: ', '') + (f.ans[g.id] === undefined ? '' : ' You guessed: ' + g.opts[f.ans[g.id]])); });
        if (x.type === 'ask' && (f.sure || {})[x.id] === 2 && (f.had || {})[x.id] === 0) sure.push(s.name + ': ' + x.q);
      });
    });
    var list = function (head, l, none) { return '<div class="ask1"><p class="q">' + head + '</p>' + (l.length ? '<ul>' + l.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' : '<p>' + none + '</p>') + '</div>'; };
    var box = function (id, label) { return '<div class="ask1"><p><label>' + label + '<textarea data-val="' + id + '">' + esc(S.val[id] || '') + '</textarea></label></p></div>'; };
    return '<section class="tile" id="lookback" style="grid-column:1/-1"><h2>Look back: what changed?</h2>' + list('You were sure, and the key did not match', sure, 'None so far. Answers you felt sure of and missed will show here.') + list('In lab, these surprised you', wrong, 'None so far.') + W.goals.map(function (g, i) {
      var was = S.val['goal' + i];
      return '<div class="ask1"><p class="q">' + esc(g) + (was === undefined ? '' : ' <small>Before lab you said: <b>' + rate[was] + '</b></small>') + '</p>' + picks('data-now', i, rate, S.val['now' + i]) + '</div>';
    }).join('') +
      box('why', 'What do you understand now that you did not before? What did you see that changed it?') + box('explain', 'Pick one thing you missed or are unsure of. Explain it from memory, without looking.') + '</section>';
  }
  function myAnswers(S) {
    var k = 0, P = W.post.map(function (x) { var id = x[2] || 'r' + k++; return S.val['a.' + id] ? '<p><b>' + esc(x[0]) + '</b><br>' + esc(S.val['a.' + id]) + '</p>' : ''; }), c = P.filter(Boolean).length;
    return '<section class="tile" id="myanswers" style="grid-column:1/-1"><h2>My review answers</h2>' + P.join('') + '<p class="pages">' + c + ' of ' + P.length + ' answered. <a href="' + url(n, 'post', '&at=questions') + '">Go to the questions</a></p></section>';
  }
  // a week's experiment journey keeps its answers on this device only; My Sheet shows them, and nothing is sent
  function journey() {
    var j = { 10: ['bios102isopods', 'isopods.html', 'Where Would You Hide?'] }[n], d;
    if (!j) return '';
    try { d = JSON.parse(localStorage.getItem(j[0])); } catch (e) { d = null; }
    var parts = (d && d.sheet) || [], link = '<a href="/BIOS102/' + j[1] + '">' + (parts.length ? 'Open it again' : 'Start it') + '</a>';
    if (!parts.length) return '<section class="tile" style="grid-column:1/-1"><h2>' + j[2] + '</h2><p class="pages">Nothing written yet. ' + link + '</p></section>';
    return parts.map(function (p, k) {
      return '<section class="tile"><h2>' + esc(p.h) + '</h2><p>' + p.lines.map(esc).join('<br>') + '</p>' + (k ? '' : '<p class="pages">From ' + j[2] + ', on this device only. ' + link + '</p>') + '</section>';
    }).join('');
  }
  function sheetScreen() {
    seenStep('postSheet');
    var S = store(n);
    screen('post', 'postSheet', 'My Sheet', '<div class="tiles">' + lookBack(S) + W.stations.map(function (s) {
      var d = S.st[s.code] || {}, seen = d.seen || [], ticked = s.labels.filter(function (l, k) { return seen[k]; });
      if (s.noDraw) { var said = benchAnswers(s); return said ? '<section class="tile"><h2>' + esc(s.name) + '</h2>' + said + '</section>' : ''; }
      return '<section class="tile"><h2>' + esc(s.name) + '</h2><div class="shot" data-code="' + esc(s.code) + '">' +
        (drawn(s.code) || (d.pad && d.pad.base) ? (d.paper && d.paper.on ? '<p>Drawn on paper.</p>' : '') : '<p><a href="' + url(n, 'in', '&at=' + encodeURIComponent(s.code)) + '">Not drawn yet: sketch it</a></p>') +
        '</div><p>' + ticked.length + ' of ' + s.labels.length + ' labels ticked' + (ticked.length ? ': ' + ticked.map(esc).join(', ') : '') + '</p>' + benchAnswers(s) + '</section>';
    }).join('') + journey() + myAnswers(S) + '<section class="tile" style="grid-column:1/-1"><h2>Keep a copy</h2><p class="pages">Your sketches, label ticks and answers from this device. <button type="button" id="print">Print or save as PDF</button></p></section></div>', link(url(n, 'post', '&at=study'), 'Next: Study'));
    wire();
    taps('data-now', function (i, k) { S.val['now' + i] = k; save(n); });
    $('#print').onclick = function () { window.print(); };
    all('.shot', function (el) {
      var d = S.st[el.dataset.code];
      if (!(d && d.pad && (d.pad.base || (d.pad.items || []).length))) return;
      var s = W.stations[byCode(el.dataset.code)], pad = SketchPad(document.createElement('div'), { colors: s.pal });
      pad.load(d.pad);
      pad.ready().then(function () { var i = new Image(); i.alt = 'Your sketch of ' + s.name; i.src = pad.picture(); el.insertBefore(i, el.firstChild); });
    });
  }

  function tile(head, inner) { return '<section class="tile">' + (head ? '<h2>' + head + '</h2>' : '') + inner + '</section>'; }
  // Week 1's heterocyst check: asked before, at the microscope, after, and again in Week 2. A miss goes into Review.
  function must(where, host) {
    var S = store(1); S.must = S.must || {};
    window.MustKnow({ host: host, where: where, saved: S.must[where], keep: function (v) { S.must[where] = v; save(1); }, wrong: function () { missed({ w: 1, id: 'r6' }); } });
  }
  function mustHost(where) {
    var host = document.createElement('div'); host.id = 'mustbox'; app.appendChild(host); must(where, host);
  }
  function wordsScreen() {
    var list = cards.slice(0, W.words.length);
    var done = list.every(function (c) { return !!store(c.w).done[c.id]; });
    screen('pre', 'pre0', 'Words', '<div id="words"></div>', done ? link(url(n, 'pre', '&at=questions'), 'Next: Questions') : '');
    window.WordStudy({ host: $('#words'), cards: list, done: function (c) { return !!store(c.w).done[c.id]; }, got: got, missed: missed, next: link(url(n, 'pre', '&at=questions'), 'Next: Questions') });
    if (n === 1) mustHost('pre');
  }
  // Domain to Species: the Week 1 lesson, and asked again in Week 2. A miss goes into Review.
  function ladder(only) {
    var host = document.createElement('div'); app.appendChild(host);
    window.Ladder({ host: host, only: only, saved: store(1).ladder, keep: function (v) { store(1).ladder = v; save(1); }, miss: function () { missed({ w: 1, id: 'p0' }); } });
  }
  function lessonTiles() {
    return '<div class="tiles">' + LESSONS[n].map(function (x) {
      return tile(esc(x[0]), '<ul>' + x[2].map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul><p class="pages">' + (x[3] || 'Manual pages ' + x[1]) + '</p>');
    }).join('') + '</div>';
  }
  function lessonScreen() {
    seenStep('preLesson');
    if (n === 1) { screen('pre', 'preLesson', 'Phylogeny', '', link(url(n, 'pre', '&at=trees'), 'Next: Trees')); ladder(); app.insertAdjacentHTML('beforeend', '<div class="w101">' + lessonTiles() + '</div>'); return; }
    screen('pre', 'preLesson', 'Lesson', '<div class="tiles">' + LESSONS[n].map(function (x) {
      return tile(esc(x[0]), '<ul>' + x[2].map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul><p class="pages">' + (x[3] || 'Manual pages ' + x[1]) + '</p>');
    }).join('') + '</div>', link(url(n, 'pre', '&at=specimens'), 'Next: Specimens'));
  }
  // Week 1's online activities (prelab1.js): read or watch, then answer from memory. All keys opened ticks the step.
  function activity(i) {
    var list = window.PRELAB1, a = list[i];
    if (a.href) return location.replace(a.href);
    var next = a.at === 'method' ? link(url(1, 'pre', '&at=lesson'), 'Next: Lesson') : i < list.length - 1 ? link(url(1, 'pre', '&at=' + list[i + 1].at), 'Next: ' + list[i + 1].label) : link(url(1, 'pre', '&at=specimens'), 'Next: Specimens');
    var tiles = (a.tiles || []).map(function (t) { return tile(t[0], t[1]); }).join('') + (a.asks ? tile('From memory', a.asks.map(function (q) { return recall(q[0], q[1], q[2]); }).join('')) : '');
    // a step with a quiz: one question on the screen, the reference folded away under it
    screen('pre', a.key, a.title, '<p class="pages">' + a.lead + '</p>' + (a.parts ? '<div data-atom><div id="vq"></div>' + (tiles ? '<details><summary><b>Look it up</b></summary><div class="tiles">' + tiles + '</div></details>' : '') + '</div>' : '<div class="tiles">' + tiles + '</div>'), next);
    if (a.parts) return window.VideoQuiz({ host: $('#vq'), parts: a.parts, saved: (store(1).vq || {})[a.key],
      keep: function (v) { var S = store(1); S.vq = S.vq || {}; S.vq[a.key] = v; save(1); }, done: function () { seenStep(a.key); } });
    wire(function () { if (!app.querySelector('[data-key-of][hidden]')) seenStep(a.key); });
  }
  // a box for the student's own words, kept on this device; the key shows only after they try
  function recall(id, question, key) {
    return '<div class="ask1"><p class="q">' + esc(question) + '</p><textarea data-val="' + id + '" aria-label="' + esc(question) + '">' + esc(store(n).val[id] || '') + '</textarea><p><button type="button" data-show="' + id + '">Compare with the key</button></p><p class="key" data-key-of="' + id + '" data-k="' + esc(key) + '" hidden></p></div>';
  }
  function wire(onShow) {
    var S = store(n);
    all('[data-val]', function (c) { c.oninput = function () { S.val[c.dataset.val] = c.value; save(n); }; });
    all('[data-show]', function (b) {
      b.onclick = function () {
        var id = b.dataset.show, box = $('[data-val="' + id + '"]');
        var keyBox = $('[data-key-of="' + id + '"]'), note = keyBox.parentNode.querySelector('.note');
        var bad = tryProblem(box.value, box.getAttribute('aria-label'), tryTopic(0));
        if (bad) { if (!note) { note = document.createElement('div'); note.className = 'note'; keyBox.parentNode.insertBefore(note, keyBox); } note.innerHTML = tryHelp(bad, box.getAttribute('aria-label'), n, keyPage(keyBox.dataset.k)); keyBox.hidden = true; box.focus(); return; }
        if (note) note.innerHTML = '';
        openKey(keyBox.dataset.k, box.value).then(function (answer) {
        keyBox.textContent = [].concat(answer).join(' ');
        var mk = keyBox.parentNode.querySelector('.mark2');
        if (!mk) { mk = document.createElement('div'); mk.className = 'mark2'; keyBox.parentNode.insertBefore(mk, keyBox); }
        var v = judge(box.value, keyBox.textContent, box.getAttribute('aria-label'));
        if (v.copied) { keyBox.hidden = true; mk.innerHTML = '<p class="note">That is copied from the key. Say it your own way.</p>'; return; }
        mk.innerHTML = judgeWords(v) + (v.ok ? '' : '<p><button type="button" data-prove>Cover the key and show me</button></p>');
        if (!v.ok) { box.dataset.tried = '1'; mk.querySelector('[data-prove]').onclick = function () { keyBox.hidden = true; mk.innerHTML = ''; box.value = ''; box.oninput(); box.focus(); }; }
        keyBox.hidden = false;
        if (onShow) onShow();
        }, function (e) {
          var say = keyBox.parentNode.querySelector('.note');
          if (!say) { say = document.createElement('div'); say.className = 'note'; keyBox.parentNode.insertBefore(say, keyBox); }
          say.textContent = e.message;
        });
      };
    });
  }
  // a row of choices, one of them on; done(row, choice) runs at each tap
  function picks(attr, i, names, on) {
    return '<p class="wpick">' + names.map(function (t, k) { return '<button type="button" ' + attr + '="' + i + '" data-k="' + k + '" aria-pressed="' + (on === k) + '"' + (on === k ? ' class="go"' : '') + '>' + esc(t) + '</button>'; }).join(' ') + '</p>';
  }
  function taps(attr, done) {
    all('[' + attr + ']', function (b) {
      b.onclick = function () {
        all('[' + attr + '="' + b.getAttribute(attr) + '"]', function (x) { x.setAttribute('aria-pressed', String(x === b)); x.classList.toggle('go', x === b); });
        done(+b.getAttribute(attr), +b.dataset.k);
      };
    });
  }
  function ideaScreen() {
    var I = IDEA[n], next = 0, order = mix(I.steps || []), right = {};
    screen('post', 'postIdea', 'Big Idea', '<p class="q">' + esc(I.say) + '</p><div class="tiles">' +
      (I.sort ? tile('Sort it: which one?', mix(I.sort.list.map(function (x, i) { return i; })).map(function (i) {
        return '<div class="ask1"><p class="q">' + esc(I.sort.list[i]) + '</p>' + picks('data-item', i, I.sort.names) + '<p class="hint" data-sorted="' + i + '" aria-live="polite"></p></div>';
      }).join('') + '<p hidden id="sorted"></p><p class="pages">Lab manual p. ' + I.sort.page + '</p>') : tile('Rebuild it: tap in order', '<p>' + order.map(function (t) { return '<button type="button" data-step="' + esc(t) + '">' + esc(t) + '</button> '; }).join('') + '</p><ol id="built"></ol><p id="order" aria-live="polite"></p>')) +
      tile('Explain it', recall('idea-why', I.why[0], I.why[1]) + (I.why[2] ? recall('idea-why2', I.why[2], I.why[3]) : '')) + tile('Use it', recall('idea-use', I.use[0], I.use[1]) + (I.use[2] ? recall('idea-use2', I.use[2], I.use[3]) : '')) + '</div>',
      link(url(n, 'post', '&at=questions'), 'Next: Questions'));
    // which group, and the order, are in the database: fetched at the first tap
    var picked = {};
    taps('data-item', function (i, k) {
      picked[i] = k;
      var line = $('[data-sorted="' + i + '"]');
      openKey(I.sort.key, 'tapped').then(function (K) {
        if (picked[i] !== k) return;
        right[i] = k === K.which[i];
        line.textContent = (right[i] ? 'Yes. ' : 'Not that one. Think again, then change it. ') + I.sort.list.filter(function (x, j) { return right[j]; }).length + ' of ' + I.sort.list.length + ' right.';
      }, function (e) { line.textContent = e.message; });
    });
    all('[data-step]', function (b) {
      b.onclick = function () {
        openKey(I.stepsKey, 'tapped').then(function (K) {
          if (b.disabled) return;
          if (b.dataset.step !== K.order[next]) { $('#order').textContent = 'Not that one yet.'; return; }
          var li = document.createElement('li'); li.textContent = b.dataset.step; $('#built').appendChild(li);
          b.disabled = true; next++; $('#order').textContent = next === I.steps.length ? 'All in order.' : 'Yes.';
        }, function (e) { $('#order').textContent = e.message; });
      };
    });
    wire(function () { if (!app.querySelector('[data-key-of][hidden]')) seenStep('postIdea'); });
  }
  // the copy that is handed in: what the student wrote, then the lab data behind it (My Sheet shows the same data)
  function writeUp() {
    var S = store(n), val = function (v, id) { return String(v[id] === undefined ? '' : v[id]); };
    var sections = SHEETS[n].map(function (p, i) { return { head: p[0], fields: p[2].map(function (label, j) { return [label, val(S.val, 'ws' + i + '-' + j)]; }) }; });
    var data = [];
    if (n === 3) {
      var first = store(1).val, said = ['My hypothesis', 'I predicted for constant light', 'I predicted for no light'].map(function (t, i) { return first['ws0-' + i] ? t + ': ' + first['ws0-' + i] : ''; }).filter(Boolean);
      if (said.length) data.push({ head: 'What I predicted in Week 1', lines: said });
    }
    if (W.table) data.push({ head: W.table.title, table: [['Light'].concat(W.table.cols)].concat(W.table.rows.map(function (r, i) { return [r].concat(W.table.cols.map(function (c, j) { return val(S.val, 't' + i + '-' + j); })); })) });
    (W.chi || []).forEach(function (t, i) {
      var counts = t[1].map(function (name, j) { return name + ': ' + (val(S.val, 'x' + i + '-' + j) || '(empty)'); }), mine = S.val['c' + i] || {};
      if (t[1].some(function (name, j) { return val(S.val, 'x' + i + '-' + j); })) data.push({ head: 'Chi-square: ' + t[0], lines: counts.concat(mine.x ? ['My χ²: ' + mine.x + (mine.no === undefined ? '' : mine.no ? ', reject the null' : ', fail to reject the null')] : []) });
    });
    W.stations.forEach(function (s) {
      var box = document.createElement('div');
      box.innerHTML = benchAnswers(s).replace(/<br>/g, ': ');
      var lines = Array.prototype.map.call(box.querySelectorAll('p, li'), function (e) { return e.textContent; });
      if (lines.length) data.push({ head: s.name, lines: lines });
    });
    return { week: n, sections: sections.concat(data) };
  }
  // Teach me something (Stephen): if you can teach it, you know it. One idea, in the student's own words,
  // then how they see it, a check against the course material, and a second try. The words stay on this device.
  function teachScreen() {
    var ideas = window.TEACH[n], key = 'bios102teach.' + n, T;
    try { T = JSON.parse(localStorage.getItem(key)) || {}; } catch (e) { T = {}; }
    function keep() { try { localStorage.setItem(key, JSON.stringify(T)); } catch (e) { /* storage full: the words stay on the screen */ } seenStep('postTeach'); }
    function picked() { return ideas[T.idea] || null; }
    function buttons(list, now, name) { return '<p class="wpick">' + list.map(function (x, k) { return '<button type="button" data-' + name + '="' + k + '" aria-pressed="' + (now === k) + '">' + esc(x) + '</button>'; }).join(' ') + '</p>'; }
    function tile(h, inner) { return '<section class="tile" data-atom style="grid-column:1/-1"><h2>' + h + '</h2>' + inner + '</section>'; }
    function write(id, label) { return '<textarea data-teach="' + id + '" rows="6" style="width:100%;box-sizing:border-box;font:inherit;padding:8px" aria-label="' + label + '">' + esc(T[id] || '') + '</textarea>'; }
    var chosen = '<p><b data-chosen></b></p>';
    screen('post', 'postTeach', 'Teach me something', '<div class="tiles">' +
      tile('Pick one idea', buttons(ideas.map(function (x) { return x.t; }), T.idea, 'idea')) +
      tile('Teach me something', chosen + '<p data-ask></p>' + write('first', 'Your explanation')) +
      tile('How do you see it?', chosen + '<p>Could you teach it right now?</p>' + buttons(['Not yet', 'With my notes', 'Without anything'], T.sure, 'how')) +
      tile('Check yourself', chosen + '<p><a class="btn" data-check href="#">Open the course material</a></p><p>What did you leave out or get wrong?</p>' + write('gap', 'What you left out or got wrong')) +
      tile('Teach it again', chosen + '<p><small>Your first try:</small></p><p data-first style="white-space:pre-wrap"></p>' + write('again', 'Your second explanation') +
        '<p>In lab, teach it to your group or to me. Nothing is graded or sent. Your words stay on this device.</p>') +
      '</div>', afterPost('postTeach'));
    function show() {
      var x = picked();
      all('[data-chosen]', function (c) { c.textContent = x ? x.t : 'Pick an idea first.'; });
      all('[data-ask]', function (c) { c.textContent = 'Close everything. ' + ((x && x.ask) || 'Explain it in your own words, as if I have never heard of it.'); });
      all('[data-check]', function (c) { c.hidden = !x; if (x) c.setAttribute('href', x.href); });
      all('[data-first]', function (c) { c.textContent = T.first || 'Nothing written yet.'; });
      all('[data-idea]', function (b) { b.setAttribute('aria-pressed', T.idea === +b.dataset.idea); });
      all('[data-how]', function (b) { b.setAttribute('aria-pressed', T.sure === +b.dataset.how); });
    }
    all('[data-idea]', function (b) { b.onclick = function () { T.idea = +b.dataset.idea; keep(); show(); }; });
    all('[data-how]', function (b) { b.onclick = function () { T.sure = +b.dataset.how; keep(); show(); }; });
    all('[data-teach]', function (c) { c.oninput = function () { T[c.dataset.teach] = c.value; keep(); show(); }; });
    show();
  }
  function worksheetScreen() {
    var S = store(n);
    var field = function (id, label) { return '<input type="text" data-val="' + id + '" value="' + esc(S.val[id] || '') + '" aria-label="' + esc(label) + '">'; };
    screen('post', 'postWork', 'Worksheet', '<p class="pages">' + (signedIn() ? 'Saved to your account as you type.' : 'Saved on this device as you type.') + ' <button type="button" id="print">Print or save as PDF</button></p><div class="tiles">' + (n === 3 ? tile('What you predicted in Week 1', ['My hypothesis', 'I predicted for constant light', 'I predicted for no light'].map(function (t, i) { var v = store(1).val['ws0-' + i]; return v ? '<p><b>' + t + '</b><br>' + esc(v) + '</p>' : ''; }).join('') || '<p>Nothing saved. <a href="' + url(1, 'post', '&at=worksheet') + '">Open the Week 1 worksheet</a></p>') : '') + SHEETS[n].map(function (p, i) {
      var h = p[1] ? '<p class="pages">' + esc(p[1]) + '</p>' : '';
      h += p[2].map(function (label, j) { var id = 'ws' + i + '-' + j; return '<p><label>' + esc(label) + '<textarea data-val="' + id + '">' + esc(S.val[id] || '') + '</textarea></label></p>'; }).join('');
      if (p[3]) h += '<div class="tblwrap"><table><tr><th></th>' + p[3][0].map(function (c) { return '<th>' + esc(c) + '</th>'; }).join('') + '</tr>' + p[3][1].map(function (r, a) {
        return '<tr><th>' + esc(r) + '</th>' + p[3][0].map(function (c, b) { return '<td>' + field('ws' + i + '-' + a + '-' + b, r + ', ' + c) + '</td>'; }).join('') + '</tr>';
      }).join('') + '</table></div>';
      return tile(esc(p[0]), h);
    }).join('') + '<section class="tile" data-atom style="grid-column:1/-1"><h2>' + (signedIn() ? 'Hand it in' : ((window.TEACH || {})[n] ? 'Your copy' : 'Be ready to talk in lab')) + '</h2><div id="handin"></div></section></div>', afterPost('postWork'));
    wire();
    window.HandIn({ host: $('#handin'), week: n, collect: writeUp });
    all('[data-val]', function (c) { c.addEventListener('input', function () { seenStep('postWork'); }); });
    $('#print').onclick = function () { window.print(); };
  }

  // ---- the week page: Pre-Lab, In-Lab and Post-Lab, each a list of named steps to tick ----
  var undo = [];
  // the week's quizzes, lessons and tools (they were only on the old dashboard); most ask for a sign-in
  function practice(w) {
    var more = {
      1: [['microscope/', 'Microscope'], ['safety-walkthrough.html', 'Lab safety walkthrough'], ['ready-aim-light.html', 'Ready, Aim, Light!']],
      2: [['mock-quiz-2.html', 'Mock Quiz 2']],
      3: [['mock-quiz-2.html', 'Mock Quiz 2'], ['pilobolus.html', 'Pilobolus data sheet'], ['ready-aim-light.html', 'Ready, Aim, Light!']],
      4: [['mock-quiz-3.html', 'Mock Quiz 3'], ['morphemes-ex4.html', 'Word parts']],
      5: [['homosporous-heterosporous.html', 'Homosporous vs. heterosporous']],
      6: [['study-guide.html', 'Exam 1 study guide'], ['mock-exam.html', 'Exam 1 mock'], ['live.html', 'Live presentation'], ['exercise.html?exam=1', 'Exam 1 review table'], ['game.html?exam=1', 'Exam 1 practice quiz'], ['swipe.html?exam=1', 'Exam 1 photo swipe']],
      7: [['porifera-cnidaria.html', 'Sponges vs. Stingers'], ['follow-the-sperm.html', 'Follow the Sperm'], ['cnidaria-video-quiz.html', 'Cnidaria video'], ['mock-exam-2.html', 'Exam 2 mock'], ['exam-3-study-guide.html', 'Exam 3 study guide']],
      8:[['mock-exam-2.html', 'Exam 2 mock'], ['worm-lab-makeup.html', 'Worm lab make-up'], ['files/BIOS102_Mock_Lab_Exam_2_Practice.pdf', 'Exam 2 mock (printable)'], ['exercise.html?exam=2', 'Exam 2 review table'], ['game.html?exam=2', 'Exam 2 practice quiz'], ['swipe.html?exam=2', 'Exam 2 photo swipe'], ['exam-3-study-guide.html', 'Exam 3 study guide']],
      9: [['exam-3-study-guide.html', 'Exam 3 study guide'], ['mock-exam-3.html', 'Exam 3 mock']],
      10: [['isopods.html', 'Where Would You Hide?'], ['exam-3-study-guide.html', 'Exam 3 study guide'], ['mock-exam-3.html', 'Exam 3 mock']],
      11: [['exam-3-study-guide.html', 'Exam 3 study guide'], ['mock-exam-3.html', 'Exam 3 mock'], ['exercise.html?exam=3', 'Exam 3 review table'], ['game.html?exam=3', 'Exam 3 practice quiz'], ['swipe.html?exam=3', 'Exam 3 photo swipe']]
    };
    var list = [['game.html?ex=' + w, 'Practice quiz'], ['swipe.html?ex=' + w, 'Photo swipe'], ['exercise.html?ex=' + w, 'Comparison table']].concat(more[w] || []);
    var watch = (window.VIDEOS || {})[w] || [];
    return (watch.length ? '<section class="card more"><h2>Videos and readings</h2><p>' + watch.map(function (x) { return '<a class="btn" href="' + esc(x[0]) + '"' + (x[0].charAt(0) === '/' ? '' : ' target="_blank" rel="noopener"') + '>' + esc(x[1]) + '</a>'; }).join('') + '</p></section>' : '') +
      '<section class="card more"><h2>More practice</h2><p>' + list.map(function (x) { return '<a class="btn" href="/BIOS102/' + x[0] + '">' + x[1] + '</a>'; }).join('') + '</p></section>';
  }

  // laid out like a BIOS101 lab overview: title, three step lists, then the objectives. No filler photos.
  // only: one stage's list (its button in the top bar); without it, the whole week
  function weekScreen(only) {
    var S = store(n), next = false;
    var col = function (s, title, verb) {
      return '<section class="sc" style="--c:' + Math.max(1, Math.min(3, Math.ceil(stepsOf(s).length / 3))) + '"><h2>' + title + ' <span>· ' + verb + '</span></h2><ol>' + stepsOf(s).map(function (t, k) {
        var isNext = !t.done && !next; if (isNext) next = true;
        return '<li' + (isNext ? ' class="next"' : '') + '><a href="' + t.href + '"><span>' + (k + 1) + '</span><i>' + esc(t.label) + '</i>' + (isNext ? '<b>Next</b>' : '') + '</a>' +
          '<label><input type="checkbox" data-key="' + t.key + '"' + (t.done ? ' checked' : '') + ' aria-label="Done: ' + esc(t.label) + '"></label></li>';
      }).join('') + '</ol></section>';
    };
    if (only) {
      var C = { pre: ['Pre-Lab', 'Prime'], 'in': ['In-Lab', 'Perform'], post: ['Post-Lab', 'Reflect'] }[only];
      drawNav(n, only);
      app.innerHTML = '<div class="w101 wk one"><header class="wkhero"><div class="in"><div class="top"><h1>Week ' + n + ' · <em>' + C[0] + '</em></h1></div><div class="stages">' + col(only, C[0], C[1]) + '</div></div></header></div>';
      all('[data-key]', function (c) { c.onchange = function () { S.tick[c.dataset.key] = c.checked ? 1 : 0; save(n); weekScreen(only); }; });
      return;
    }
    drawNav(n, 'week');
    app.innerHTML = '<div class="w101 wk"><header class="wkhero"><div class="in"><div class="top"><h1>Week ' + n + ' · <em>' + esc(W.title) + '</em></h1><button type="button" id="dark">◐<span> Dark mode</span></button><button type="button" id="undo"' + (undo.length ? '' : ' disabled') + '>↶ Undo</button><button type="button" id="clear">Clear my ticks</button></div>' +
      '<div class="stages">' + col('pre', 'Pre-Lab', 'Prime') + col('in', 'In-Lab', 'Perform') + col('post', 'Post-Lab', 'Reflect') + '</div></div></header><div class="in low">' +
      '<h3>Your Objectives This Week <small>· Lab manual pages ' + W.pages + '</small></h3><div class="obj">' + W.goals.map(function (g) { return '<p>' + esc(g) + '</p>'; }).join('') + '</div>' + practice(n) + '</div></div>';
    $('#dark').onclick = function () { var d = document.documentElement.toggleAttribute('data-wkdark'); try { localStorage.setItem('bios102_theme', d ? 'dark' : 'light'); } catch (e) { /* private window */ } };
    try { document.documentElement.toggleAttribute('data-wkdark', localStorage.getItem('bios102_theme') === 'dark'); } catch (e) { /* private window */ }
    var change = function (fn) { undo.push(JSON.stringify(S.tick)); fn(); save(n); weekScreen(); };
    all('[data-key]', function (c) { c.onchange = function () { change(function () { S.tick[c.dataset.key] = c.checked ? 1 : 0; }); }; });
    $('#clear').onclick = function () { change(function () { ['pre', 'in', 'post'].forEach(function (s) { stepsOf(s).forEach(function (t) { S.tick[t.key] = 0; }); }); }); };
    $('#undo').onclick = function () { S.tick = JSON.parse(undo.pop()); save(n); weekScreen(); };
  }


  if (stage === 'week') weekScreen();
  else if (!REVIEW && !q.get('at')) weekScreen(stage);
  else if (stage === 'in') {
    var asked = byCode(q.get('at'));
    station(asked >= 0 ? asked : Math.min(Math.max(+store(n).at || 0, 0), W.stations.length - 1));
  } else if (REVIEW) cardScreen();
  else if (stage === 'pre') {
    var which = q.get('at'), extra = n === 1 ? window.PRELAB1.map(function (a) { return a.at; }).indexOf(which) : -1;
    if (extra >= 0) activity(extra);
    else if (which === 'words') wordsScreen();
    else if (which === 'questions') {
      var from = W.words.length;
      var open = cards.slice(from).map(function (c, i) { return learned(c) ? -1 : from + i; }).filter(function (i) { return i >= 0; })[0];
      cardScreen(open === undefined ? from : open);
    } else (which === 'specimens' ? specimenScreen : which === 'lesson' ? lessonScreen : startScreen)();
    if (n === 2 && which === 'start') { mustHost('later'); ladder('recite'); }
  } else ({ questions: function () { cardScreen(); }, sheet: sheetScreen, study: studyScreen, idea: ideaScreen, think: ideaScreen, worksheet: window.SHEETS[n] ? worksheetScreen : rebuildScreen, teach: (window.TEACH || {})[n] ? teachScreen : rebuildScreen }[q.get('at')] || rebuildScreen)();
  if (n === 1 && stage === 'post' && q.get('at') === 'rebuild') mustHost('post');
})();
