/* The isopod experiment journey, one screen at a time. Words: 10_Arthropods/content/isopod-journey.js.
   Everything the student types stays on this device, in localStorage "bios102isopods". Chi-square is course/chisq.js. */
(function () {
  'use strict';
  var D = window.ISOPODS, M = D.man, T = D.tests, app = document.getElementById('app'), KEY = 'bios102isopods';
  var S;
  try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { S = {}; }
  S.v = S.v || {}; S.chi = S.chi || {}; S.timers = S.timers || {}; S.seen = S.seen || {};
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* private window: kept until the page closes */ } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function val(k) { return S.v[k] || ''; }

  // ---------- the pieces of a screen ----------
  // the manual's words, marked as such
  function man(m, extra) { return '<figure class="man"><blockquote>' + esc(m[1]) + (extra || '') + '</blockquote><figcaption>Lab manual p. ' + m[0] + '</figcaption></figure>'; }
  function list(a) { return '<ul>' + a.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>'; }
  // anything of ours, set apart from the manual
  function help(html) { return '<div class="help"><p class="tag">Course helper (not from the manual)</p>' + html + '</div>'; }
  function box(key, label, hint) { return '<label class="ans"><span>' + esc(label) + '</span><textarea data-v="' + key + '"' + (hint ? ' placeholder="' + esc(hint) + '"' : '') + '>' + esc(val(key)) + '</textarea></label>'; }
  function two(a, b) { return '<div class="two"><div>' + a + '</div><div>' + b + '</div></div>'; }
  function said(label, key) { return '<p class="yours"><b>' + esc(label) + '</b> ' + (val(key) ? esc(val(key)) : '<i>not written yet</i>') + '</p>'; }

  // ---------- drawings ----------
  // one isopod, head to the right, drawn around 0,0
  function bug() {
    var legs = '', plates = '', i;
    for (i = 0; i < 7; i++) {
      var x = -11 + i * 3.9, reach = i < 2 ? 3 : i > 4 ? -3 : 0;
      legs += '<g class="leg l' + (i % 2) + '"><path d="M' + x + ' -6 q' + (reach / 2) + ' -5 ' + reach + ' -8"/><path d="M' + x + ' 6 q' + (reach / 2) + ' 5 ' + reach + ' 8"/></g>';
    }
    for (i = 0; i < 7; i++) {
      var px = -12 + i * 4, h = [8, 9, 9.6, 9.8, 9.6, 9, 8][i];
      plates += '<path class="plate" d="M' + px + ' ' + -h + ' Q' + (px + 7.5) + ' 0 ' + px + ' ' + h + ' L' + (px + 4.2) + ' ' + (h - .4) + ' Q' + (px + 10.5) + ' 0 ' + (px + 4.2) + ' ' + -(h - .4) + ' Z"/>';
    }
    return legs + '<g class="tail"><path d="M-12 -7 Q-22 -4 -21 0 Q-22 4 -12 7 Z"/><path d="M-16 -5 V5 M-18.5 -4 V4" class="seam"/><path d="M-20 -2 L-25 -3.5 M-20 2 L-25 3.5" class="fine"/></g>' + plates +
      '<path class="head" d="M16 -7 Q24 -5 24 0 Q24 5 16 7 Q20 0 16 -7 Z"/><circle cx="20" cy="-4" r="1.2" class="eye"/><circle cx="20" cy="4" r="1.2" class="eye"/>' +
      '<path class="feeler" d="M22 -3 L28 -9 L35 -10"/><path class="feeler" d="M22 3 L28 9 L35 10"/><path class="shine" d="M-9 -4 Q3 -7 15 -3"/>';
  }
  var SPOTS = [[200, 60], [318, 170], [200, 280], [82, 170]];
  // the choice tray from above. labels: one per side chamber, '' for none, null to leave that chamber out
  function tray(labels, o) {
    o = o || {};
    var h = '<svg class="tray" viewBox="0 0 400 340" role="img" aria-label="' + esc(o.alt || 'A choice tray seen from above: a center chamber joined to side chambers') + '"' + (o.two ? ' data-two' : '') + '>';
    var i;
    for (i = 0; i < 4; i++) if (labels[i] !== null) h += '<path class="way" d="M200 170 L' + SPOTS[i][0] + ' ' + SPOTS[i][1] + '"/>';
    if (!o.two) h += '<circle class="dish" cx="200" cy="170" r="66"/>';
    for (i = 0; i < 4; i++) {
      if (labels[i] === null) continue;
      h += '<circle class="dish ' + ((o.cls || [])[i] || '') + '" cx="' + SPOTS[i][0] + '" cy="' + SPOTS[i][1] + '" r="' + (o.two ? 70 : 54) + '"/>';
    }
    if (o.tape !== undefined) {
      var p = SPOTS[o.tape], x = (200 + p[0]) / 2 + (p[0] - 200) * .04, y = (170 + p[1]) / 2 + (p[1] - 170) * .04;
      h += '<g transform="translate(' + x + ' ' + y + ') rotate(' + (o.tape % 2 ? 90 : 0) + ')"><rect class="tape" x="-26" y="-7" width="52" height="14" rx="2"/></g>';
    }
    h += '<g class="bugs"></g>';
    labels.forEach(function (t, i) {
      if (!t) return;
      var w = t.length * 7.6 + 14;
      h += '<g transform="translate(' + SPOTS[i][0] + ' ' + (SPOTS[i][1] + (i === 0 ? -34 : 34)) + ')"><rect class="tagbg" x="' + -w / 2 + '" y="-11" width="' + w + '" height="22" rx="11"/><text y="5">' + esc(t) + '</text></g>';
    });
    return h + '</svg>';
  }
  function testTray(t) {
    if (t.id === 'hab') return tray(t.cats, { cls: ['sand', 'bark', 'moss', 'pine'], alt: 'Tray with sand, bark mulch, moss and pine shavings in the four side chambers' });
    if (t.id === 'ph') return tray(t.cats.concat(['tape']), { tape: 3, cls: ['water', 'juice', 'ammo', 'off'], alt: 'Tray with water, grapefruit juice and ammonia in three side chambers and tape in front of the fourth' });
    return tray([null, 'Visible light', null, 'No light'], { two: true, cls: ['', 'lit', '', 'dim'], alt: 'Two chamber tray: no light on one side, visible light on the other' });
  }

  // ---------- walking isopods: a picture, not data ----------
  var walking = 0;
  function walk(svg, count, open) {
    var two = svg.hasAttribute('data-two'), layer = svg.querySelector('.bugs'), NS = 'http://www.w3.org/2000/svg', list = [], run = ++walking, still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    function near(c, r) { var a = Math.random() * 6.283, d = Math.sqrt(Math.random()) * r; return [c[0] + Math.cos(a) * d, c[1] + Math.sin(a) * d]; }
    function trip(b) {
      // every chamber in turn, so the picture favors none of them
      var c = open[b.k++ % open.length];
      b.path = [near(SPOTS[c], 32), near(SPOTS[c], 32), SPOTS[c], [200, 170], near([200, 170], two ? 8 : 40)];
      b.path.unshift(SPOTS[c]);
    }
    for (var i = 0; i < count; i++) {
      var g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'iso'); g.innerHTML = '<g transform="scale(.82)">' + bug() + '</g>';
      layer.appendChild(g);
      var start = near(i < open.length || two ? SPOTS[open[i % open.length]] : [200, 170], 34);
      var b = { g: g, x: start[0], y: start[1], a: Math.random() * 6.283, k: i, path: [two ? near(SPOTS[open[i % open.length]], 32) : near([200, 170], 40)], v: 20 + Math.random() * 14, wait: Math.random() * 1.5 };
      list.push(b); place(b);
    }
    function place(b) { b.g.setAttribute('transform', 'translate(' + b.x.toFixed(1) + ' ' + b.y.toFixed(1) + ') rotate(' + (b.a * 57.3).toFixed(1) + ')'); }
    if (still) return;
    var last = null;
    requestAnimationFrame(function step(now) {
      if (run !== walking || !svg.isConnected) return;
      var dt = last === null ? 0 : Math.min((now - last) / 1000, .05); last = now;
      list.forEach(function (b) {
        if (b.wait > 0) { b.wait -= dt; b.g.classList.add('rest'); return; }
        b.g.classList.remove('rest');
        if (!b.path.length) trip(b);
        var to = b.path[0], dx = to[0] - b.x, dy = to[1] - b.y, d = Math.hypot(dx, dy);
        if (d < 5) { b.path.shift(); if (Math.random() < .25) b.wait = .4 + Math.random() * 1.4; return; }
        var turn = Math.atan2(dy, dx) - b.a; turn = Math.atan2(Math.sin(turn), Math.cos(turn));
        b.a += turn * Math.min(1, dt * 6);
        var pace = b.v * dt * (Math.abs(turn) > 1.2 ? .25 : 1);
        b.x += dx / d * pace; b.y += dy / d * pace;
        place(b);
      });
      requestAnimationFrame(step);
    });
  }

  // ---------- graphs of the student's own numbers ----------
  function counts(t, who) {
    var ti = T.indexOf(t);
    return t.cats.map(function (c, j) { var v = who === 'class' ? S.chi['x' + ti + '-' + j] : S.v['g.' + t.id + '.' + j]; return /^\d+$/.test(String(v)) ? +v : null; });
  }
  function graph(t, who, small) {
    var n = counts(t, who);
    if (n.some(function (x) { return x === null; })) return '<p class="none">' + (who === 'class' ? 'No class counts yet for this test. Add them on the chi-square screen.' : 'No counts yet for this test. Type them on its “Record” screen.') + '</p>';
    var total = n.reduce(function (a, b) { return a + b; }, 0), E = total / n.length, top = Math.max.apply(null, n.concat([E, 1]));
    var W = 400, H = small ? 250 : 300, base = H - 40, tall = base - 34, each = (W - 40) / n.length;
    var h = '<svg class="graph" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(t.name + ' test, ' + (who === 'class' ? 'class data' : 'our group') + ': ' + t.cats.map(function (c, j) { return c + ' ' + n[j]; }).join(', ')) + '">' +
      '<text class="head" x="8" y="18">' + esc(t.name) + ': ' + (who === 'class' ? 'class data' : 'our group') + ' (' + total + ' isopods)</text>';
    n.forEach(function (x, j) {
      var bh = tall * x / top, cx = 20 + each * j + each / 2, bw = Math.min(60, each - 18);
      h += '<rect class="b" x="' + (cx - bw / 2) + '" y="' + (base - bh) + '" width="' + bw + '" height="' + bh + '" rx="3"/><text class="num" x="' + cx + '" y="' + (base - bh - 5) + '">' + x + '</text><text class="lab" x="' + cx + '" y="' + (base + 18) + '">' + esc(t.cats[j]) + '</text>';
    });
    h += '<path class="axis" d="M14 ' + base + ' H' + (W - 8) + '"/>';
    if (who === 'class' && total) { var y = base - tall * E / top; h += '<path class="exp" d="M14 ' + y + ' H' + (W - 8) + '"/><text class="explab" x="' + (W - 8) + '" y="' + (H - 4) + '">- - - expected: ' + +E.toFixed(2) + ' each</text>'; }
    return h + '</svg>';
  }

  // ---------- the screens ----------
  var screens = [];
  function screen(stage, id, title, html, wire) { screens.push({ stage: stage, id: id, title: title, html: html, wire: wire }); }
  var STAGES = ['Start', 'Observe', 'Hypothesis', 'Design', 'Do it', 'Results', 'Conclusion', 'Questions'];

  screen(0, 'start', '', function () {
    return '<div class="land"><div><p class="kicker">Week 10 · Animal behavior lab · manual pages 123–131</p><h1>Where Would You Hide?</h1><p class="sub">Three preference tests with isopods: habitat, pH and light.</p>' +
      '<p><button type="button" class="go big" data-to="1">' + (S.at ? 'Start from the beginning' : 'Begin') + '</button>' + (S.at ? ' <button type="button" class="big" data-to="' + S.at + '">Carry on where I was</button>' : '') + '</p></div>' +
      '<figure>' + tray(['', '', '', ''], { cls: ['sand', 'bark', 'moss', 'pine'], alt: 'Drawing of isopods walking between the chambers of a choice tray' }) + '<figcaption>A drawing of the tray. It is not data.</figcaption></figure></div>';
  }, function () { walk(app.querySelector('.tray'), 11, [0, 1, 2, 3]); });

  // observation
  var PHOTO = '<figure class="photo"><img src="/BIOS102/course/img/10-ii-0.jpg" alt="Oniscus asellus, a woodlouse, seen from above on wood beside moss"><figcaption>Oniscus asellus, a woodlouse. Photo: “Please report references to kulac gmx.at .”, <a href="https://commons.wikimedia.org/wiki/File:Oniscus_asellus_Furlbachtal01.jpg">CC BY-SA 3.0</a></figcaption></figure>';
  screen(1, 'meet', 'Meet your test animal', function () { return two(man(M.intro), PHOTO); });
  screen(1, 'notice', 'Look closely', function () {
    return two(PHOTO, help('<p>Look at an isopod, in the photo or on your bench, for one whole minute. Write only what you can see.</p>') + box('notice', 'I notice…'));
  });
  screen(1, 'wonder', 'What do you wonder?', function () {
    return two(PHOTO, said('You noticed:', 'notice') + help('<p>Turn what you saw into questions about where an isopod would go. Write two or three.</p>') + box('wonder', 'I wonder…'));
  });

  // hypothesis
  screen(2, 'think', 'Before you predict', function () {
    return two(man(M.think) + man(M.experts), said('You wondered:', 'wonder') + help('<p>Pick the wondering you most want to answer. It can become a prediction in one of the three tests.</p>') + box('pick', 'The wondering I picked'));
  });
  screen(2, 'null', 'The null hypothesis', function () { return two(man(M.nullh), man(M.chiSoon)); });
  T.forEach(function (t) {
    screen(2, 'h-' + t.id, t.title, function () {
      return two('<figure class="man"><blockquote>' + esc(t.title) + '</blockquote><figcaption>Lab manual p. ' + t.page + '</figcaption></figure>' + said('Your wondering:', 'pick') + testTray(t),
        box('h0.' + t.id, 'Null Hypothesis (H0):') + box('h1.' + t.id, 'Hypothesis (H1):') + box('pr.' + t.id, 'Prediction:') + help('<p>A prediction can be tested if you can picture the count that would show you were wrong.</p>'));
    }, function () { walk(app.querySelector('.tray'), 6, openOf(t)); });
  });
  function openOf(t) { return t.id === 'hab' ? [0, 1, 2, 3] : t.id === 'ph' ? [0, 1, 2] : [1, 3]; }

  // design
  screen(3, 'materials', 'Materials', function () {
    return two('<figure class="man"><blockquote>' + esc(M.materialsHead[1]) + list(M.materials) + '</blockquote><figcaption>Lab manual p. 123</figcaption></figure>',
      '<figure class="man"><blockquote>' + esc(M.otherHead[1]) + '<div class="cols">' + list(M.other) + '</div></blockquote><figcaption>Lab manual p. 123</figcaption></figure>');
  });
  screen(3, 'variables', 'Variables and methods', function () {
    return two('<figure class="man"><blockquote>' + esc(M.variables[1]) + list(M.variableList) + '</blockquote><figcaption>Lab manual p. 123</figcaption></figure>',
      '<figure class="man"><blockquote>' + esc(M.every[1]) + list(T.map(function (t) { return t.method[0]; })) + '</blockquote><figcaption>Lab manual p. 124</figcaption></figure>');
  });
  function method(t) { return '<figure class="man"><blockquote>' + t.method.map(esc).join('<br>') + '</blockquote><figcaption>Lab manual p. 124</figcaption></figure>'; }
  T.forEach(function (t) {
    screen(3, 'd-' + t.id, t.name + ' test: design', function () {
      return two(method(t) + testTray(t),
        box('iv.' + t.id, 'What is the independent variable?') + box('dv.' + t.id, 'What is the dependent variable?') + help('<p>Independent: what changes from chamber to chamber. Dependent: what you measure.</p>') + box('same.' + t.id, 'What stays the same? (course helper)', 'Everything you will not change'));
    });
  });

  // do it
  function timer(id, minutes, name) {
    return '<div class="timer" data-timer="' + id + '" data-min="' + minutes + '"><p class="clock" role="timer">' + minutes + ':00</p><p><button type="button" class="go" data-start>Start ' + esc(name) + '</button> <button type="button" data-reset>Reset</button></p><p class="rang" role="status"></p></div>';
  }
  var ticking = 0;
  function timers() {
    clearInterval(ticking);
    var boxes = [].slice.call(app.querySelectorAll('.timer'));
    if (!boxes.length) return;
    function draw() {
      boxes.forEach(function (b) {
        var end = S.timers[b.dataset.timer], left = end ? Math.max(0, Math.ceil((end - Date.now()) / 1000)) : b.dataset.min * 60;
        b.querySelector('.clock').textContent = Math.floor(left / 60) + ':' + ('0' + left % 60).slice(-2);
        b.classList.toggle('done', !!end && !left);
        b.querySelector('.rang').textContent = end && !left ? 'Time is up.' : '';
        b.querySelector('[data-start]').disabled = !!end;
      });
    }
    boxes.forEach(function (b) {
      b.querySelector('[data-start]').onclick = function () { S.timers[b.dataset.timer] = Date.now() + b.dataset.min * 60000; save(); draw(); };
      b.querySelector('[data-reset]').onclick = function () { delete S.timers[b.dataset.timer]; save(); draw(); };
    });
    draw(); ticking = setInterval(draw, 500);
  }
  function recordForm(t) {
    return '<div class="sheet"><p><b>' + esc(t.title.replace(' Preference', ' preference')) + ' (to be pooled as class data for Chi-Square test)</b></p><p>Number of Isopods (your Group), Observed #</p>' +
      t.rows.map(function (r, j) {
        var ph = t.ph && t.ph.indexOf(j) > -1 ? '<span class="ph">pH = <input type="text" inputmode="decimal" autocomplete="off" data-v="ph.' + j + '" value="' + esc(val('ph.' + j)) + '" aria-label="pH of ' + esc(r) + '"></span>' : '';
        return '<label class="row"><span>' + esc(r) + '</span>' + ph + '<input type="text" inputmode="numeric" autocomplete="off" data-v="g.' + t.id + '.' + j + '" value="' + esc(val('g.' + t.id + '.' + j)) + '" aria-label="Isopods in ' + esc(r) + '"></label>';
      }).join('') + '<p class="row total"><span>TOTAL</span><b data-total="' + t.id + '"></b></p><p class="mpage">Lab manual p. ' + t.sheet + '</p></div>';
  }
  function totals() {
    app.querySelectorAll('[data-total]').forEach(function (e) {
      var t = T.filter(function (x) { return x.id === e.dataset.total; })[0], n = counts(t, 'group');
      var sum = n.reduce(function (a, b) { return a + (b || 0); }, 0);
      e.textContent = n.some(function (x) { return x !== null; }) ? sum : '';
    });
  }
  T.forEach(function (t, i) {
    var of = t.name + ' test (' + (i + 1) + ' of 3) · ';
    screen(4, 'load-' + t.id, of + 'Load', function () { return two(method(t) + man(M.load), testTray(t)); });
    screen(4, 'move-' + t.id, of + 'Move the isopods', function () { return two(man(M.move) + man(M.cover), testTray(t)); }, function () { walk(app.querySelector('.tray'), 8, openOf(t)); var b = app.querySelectorAll('.tray .iso'); b.forEach(function (g, k) { var x = t.id === 'light' ? (k % 2 ? 296 : 60) + (k % 3) * 20 : 178 + (k % 3) * 22; g.setAttribute('transform', 'translate(' + x + ' ' + (150 + Math.floor(k / 3) * 20) + ') rotate(' + k * 70 + ')'); }); walking++; });
    screen(4, 'dark-' + t.id, of + 'Two minutes dark', function () { return two(man(M.dark), timer('dark-' + t.id, 2, '2 minutes')); });
    screen(4, 'run-' + t.id, of + 'Run 15 minutes', function () { return two(man(M.run) + man(M.quiet), timer('run-' + t.id, 15, '15 minutes')); });
    screen(4, 'count-' + t.id, of + 'Record', function () { return two(man(M.record) + testTray(t), recordForm(t)); }, totals);
    screen(4, 'rest-' + t.id, of + 'Rest', function () { return two(man(M.rest), timer('rest-' + t.id, 5, '5 minutes')); });
  });
  screen(4, 'after', 'After the three tests', function () {
    return two(man(M.own) + help('<p><a href="/BIOS102/lab.html?w=10&amp;s=in&amp;at=II">Record your own test on the In-Lab isopod page</a></p>'), man(M.finished));
  });

  // results
  T.forEach(function (t) {
    screen(5, 'r-' + t.id, t.name + ': your group', function () {
      return two(graph(t, 'group'), said('Your prediction:', 'pr.' + t.id) + help('<p>Which bar is tallest? Is that what you predicted?</p>') + box('see.' + t.id, 'In my graph I see…'));
    });
  });
  screen(5, 'chi', 'Chi-square on the class data', function () {
    return '<div class="chiwrap"><div class="flow" id="chi"></div><button type="button" hidden></button></div>';
  }, function () { window.ChiSteps(app.querySelector('#chi'), { tests: T.map(function (t) { return [t.name, t.cats, t.table]; }), val: S.chi, save: save }); });
  screen(5, 'class', 'Class data, graphed', function () {
    return '<div class="three">' + T.map(function (t) { return '<div>' + graph(t, 'class', true) + '</div>'; }).join('') + '</div><figure class="man"><blockquote>' + T.map(function (t) { return esc(t.name + ': ' + t.note); }).join('<br>') + '</blockquote><figcaption>Lab manual pp. 127–128</figcaption></figure>';
  });

  // conclusion
  function result(t) {
    var c = S.chi['c' + T.indexOf(t)];
    if (!c || c.v !== counts(t, 'class').join()) return '<p class="yours"><b>Chi-square:</b> <i>not finished yet</i></p>';
    return '<p class="yours"><b>Chi-square:</b> χ² = ' + esc(c.x) + ', table value ' + t.table.toFixed(2) + '. You chose to ' + (c.no ? 'reject' : 'fail to reject') + ' H0.</p>';
  }
  T.forEach(function (t) {
    screen(6, 'c-' + t.id, t.name + ': conclusion', function () {
      var picks = ['Supported', 'Not supported', 'I cannot tell yet'];
      return two(said('H1:', 'h1.' + t.id) + said('Prediction:', 'pr.' + t.id) + result(t) + graph(t, counts(t, 'class')[0] === null ? 'group' : 'class'),
        '<p><b>Was your hypothesis supported?</b></p><p class="wpick">' + picks.map(function (p) { return '<button type="button" data-pick="' + t.id + '" data-is="' + p + '" aria-pressed="' + (val('sup.' + t.id) === p) + '">' + p + '</button>'; }).join('') + '</p>' +
        box('why.' + t.id, 'What in the numbers makes you say so?') + box('change.' + t.id, 'What would you change next time?'));
    });
  });
  screen(6, 'writeup', 'The write-up', function () {
    return two(man(M.writeup), help('<p>Your work stays on this device. Download it to have it beside you when you write.</p><p><button type="button" class="go" data-download>Download my work</button></p><p data-saved role="status"></p>'));
  });

  // questions: the manual's own, answers only after a real try
  var QS = [];
  T.forEach(function (t) {
    QS.push({ id: 'q.iv.' + t.id, t: t, q: 'What is the independent variable?', key: t.iv, page: t.page });
    QS.push({ id: 'q.dv.' + t.id, t: t, q: 'What is the dependent variable?', key: t.dv, page: t.page });
  });
  T.forEach(function (t) { QS.push({ id: 'q.df.' + t.id, t: t, q: M.table[1], page: t.sheet, df: true }); });
  function real(q, a) { return q.df ? (a.match(/\d+(\.\d+)?/g) || []).length >= 2 : a.trim().split(/\s+/).length >= 3; }
  QS.forEach(function (q, i) {
    screen(7, q.id, 'Question ' + (i + 1) + ' of ' + QS.length + ' · ' + q.t.name, function () {
      return two('<figure class="man"><blockquote>' + esc(q.t.title) + '<br>' + esc(q.q) + '</blockquote><figcaption>Lab manual p. ' + q.page + '</figcaption></figure>' + testTray(q.t),
        box(q.id, 'My answer', q.df ? 'Two numbers: df and the table value' : 'A whole sentence') + '<p><button type="button" class="go" data-show>Show the answer</button></p><div data-answer role="status"></div>');
    }, function () {
      var out = app.querySelector('[data-answer]'), button = app.querySelector('[data-show]');
      function reveal() {
        var a = val(q.id);
        if (!real(q, a)) { out.innerHTML = '<p class="need">' + (q.df ? 'Try first: write both numbers.' : 'Try first: write at least three words.') + '</p>'; return; }
        if (q.df) {
          out.innerHTML = '<div class="key"><p>df = ' + q.t.cats.length + ' − 1 = ' + (q.t.cats.length - 1) + '. Table value at p = 0.05: ' + q.t.table.toFixed(2) + ' (lab manual p. 130).</p></div>';
          return;
        }
        if (!q.key) { out.innerHTML = '<div class="key"><p><b>Check yours against the manual.</b></p></div>' + man([125, M.think[1].slice(M.think[1].indexOf('The independent variable'))]); return; }
        out.innerHTML = '<p>Opening the answer…</p>';
        window.openKey(q.key, a).then(function (key) {
          out.innerHTML = '<div class="key"><p><b>One good answer</b></p>' + [].concat(key).map(function (k) { return '<p>' + esc(k) + '</p>'; }).join('') + '</div>';
        }, function (e) { out.innerHTML = '<p class="need">' + esc(e.message) + '</p>' + (e.needCode ? '<p><a href="/BIOS102/code.html?back=/BIOS102/isopods.html">Get a code</a></p>' : ''); });
      }
      button.onclick = reveal;
    });
  });

  function download() {
    var out = ['Where Would You Hide? BIOS102 Week 10', 'Downloaded ' + new Date().toLocaleString(), '', 'I noticed: ' + val('notice'), 'I wondered: ' + val('wonder')];
    T.forEach(function (t, i) {
      out.push('', t.title);
      [['H0', 'h0.'], ['H1', 'h1.'], ['Prediction', 'pr.'], ['Independent variable', 'iv.'], ['Dependent variable', 'dv.'], ['Kept the same', 'same.']].forEach(function (f) { out.push(f[0] + ': ' + val(f[1] + t.id)); });
      out.push('Our group: ' + t.cats.map(function (c, j) { return c + ' ' + val('g.' + t.id + '.' + j); }).join(', '));
      out.push('Class: ' + t.cats.map(function (c, j) { return c + ' ' + (S.chi['x' + i + '-' + j] || ''); }).join(', '));
      var c = S.chi['c' + i];
      if (c) out.push('Chi-square ' + c.x + ', ' + (c.no ? 'reject' : 'fail to reject') + ' H0');
      [['I see', 'see.'], ['Supported?', 'sup.'], ['Why', 'why.'], ['Change next time', 'change.']].forEach(function (f) { out.push(f[0] + ': ' + val(f[1] + t.id)); });
    });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([out.join('\r\n')], { type: 'text/plain' }));
    a.download = 'bios102-isopods.txt';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
  }

  // ---------- moving through ----------
  var at = 0;
  function find(id) { for (var i = 0; i < screens.length; i++) if (screens[i].id === id) return i; return 0; }
  function draw() {
    var s = screens[at];
    walking++; clearInterval(ticking);
    var stages = at ? '<p class="stages" role="group" aria-label="Stages">' + STAGES.slice(1).map(function (n, k) {
      var first = screens.map(function (x) { return x.stage; }).indexOf(k + 1);
      return '<button type="button" data-to="' + first + '"' + (s.stage === k + 1 ? ' aria-current="step"' : '') + '><b>' + (k + 1) + '</b> <span>' + n + '</span></button>';
    }).join('') + '</p>' : '';
    var mine = screens.filter(function (x) { return x.stage === s.stage; });
    app.innerHTML = stages + (s.title ? '<h2 tabindex="-1">' + esc(s.title) + '</h2>' : '') + '<div class="scr">' + s.html() + '</div>' +
      (at ? '<div class="foot"><button type="button" data-to="' + (at - 1) + '">‹ Back</button><span>' + STAGES[s.stage] + ' ' + (mine.indexOf(s) + 1) + ' of ' + mine.length + '</span>' +
        (at < screens.length - 1 ? '<button type="button" class="go" data-to="' + (at + 1) + '">Next ›</button>' : '<a class="btn go" href="/BIOS102/lab.html?w=10">Week 10 ›</a>') + '</div>' : '');
    if (s.wire) s.wire();
    timers();
  }
  function go(i, push) {
    at = Math.max(0, Math.min(i, screens.length - 1));
    if (at) { S.at = at; save(); }
    var hash = at ? '#' + screens[at].id : location.pathname;
    if (push) history.pushState(null, '', hash);
    draw();
    window.scrollTo(0, 0);
    var h = app.querySelector('h2');
    if (h && push) h.focus({ preventScroll: true });
  }
  app.addEventListener('click', function (e) {
    var b = e.target.closest('[data-to]');
    if (b) return go(+b.dataset.to, true);
    var p = e.target.closest('[data-pick]');
    if (p) { S.v['sup.' + p.dataset.pick] = p.dataset.is; save(); p.parentElement.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === p); }); return; }
    if (e.target.closest('[data-download]')) { download(); app.querySelector('[data-saved]').textContent = 'Saved to your Downloads folder.'; }
  });
  app.addEventListener('input', function (e) {
    var f = e.target.closest('[data-v]');
    if (!f) return;
    S.v[f.dataset.v] = f.value.trim() === '' ? '' : f.value;
    save(); totals();
  });
  function fromHash() { at = location.hash ? find(location.hash.slice(1)) : 0; draw(); }
  window.addEventListener('popstate', fromHash);
  fromHash();
})();
