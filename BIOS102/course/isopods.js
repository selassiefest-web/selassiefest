/* The isopod experiment journey, one screen at a time. Words: 10_Arthropods/content/isopod-journey.js.
   Everything the student types stays on this device, in localStorage "bios102isopods". Chi-square is course/chisq.js. */
(function () {
  'use strict';
  var D = window.ISOPODS, M = D.man, T = D.tests, app = document.getElementById('app'), KEY = 'bios102isopods';
  var S;
  try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { S = {}; }
  S.v = S.v || {}; S.chi = S.chi || {}; S.timers = S.timers || {}; S.seen = S.seen || {};
  function save() { try { S.sheet = sheet(); localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* private window: kept until the page closes */ } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function val(k) { return S.v[k] || ''; }

  // the student's own test: up to four choices, whatever they named them
  function own() {
    var idx = [0, 1, 2, 3].filter(function (j) { return val('own.name' + j).trim() || val('g.own.' + j); });
    if (!idx.length) idx = [0, 1];
    return { id: 'own', name: 'Own test', idx: idx, cats: idx.map(function (j) { return val('own.name' + j).trim() || 'Choice ' + (j + 1); }) };
  }
  var FIELDS = [['Null hypothesis', 'h0.'], ['Hypothesis', 'h1.'], ['Prediction', 'pr.'], ['Independent variable', 'iv.'], ['Dependent variable', 'dv.'], ['Kept the same', 'same.']];
  var AFTER = [['In my graph I see', 'see.'], ['Supported?', 'sup.'], ['Why', 'why.'], ['Change next time', 'change.']];
  // "label: answer" lines for the fields that have something in them
  function said_(fields, id) { return fields.filter(function (f) { return String(val(f[1] + id)).trim(); }).map(function (f) { return f[0] + ': ' + val(f[1] + id); }); }
  function countLine(label, t, who) {
    var n = counts(t, who);
    return n.some(function (x) { return x !== null; }) ? [label + ': ' + t.cats.map(function (c, j) { return c + ' ' + (n[j] === null ? '-' : n[j]); }).join(', ')] : [];
  }
  function chiLine(t) {
    var i = T.indexOf(t), c = S.chi['c' + i];
    if (!c || c.v !== counts(t, 'class').join()) return [];
    return ['χ² = ' + c.x + ', table value ' + t.table.toFixed(2) + ', df = ' + (t.cats.length - 1) + ', p = 0.05: ' + (c.no ? 'reject' : 'accept (fail to reject)') + ' the null hypothesis'];
  }
  function sheet() {
    var out = [{ h: 'Observation', lines: said_([['I noticed', 'notice'], ['I wondered', 'wonder'], ['The wondering I picked', 'pick']], '') }];
    T.forEach(function (t) { out.push({ h: t.title, lines: said_(FIELDS, t.id).concat(countLine('Our group', t, 'group'), countLine('Class', t, 'class'), chiLine(t), said_(AFTER, t.id)) }); });
    out.push({ h: 'Investigation 4: my own test', lines: said_([['What I tested', 'own.desc']], '').concat(said_(FIELDS.slice(1), 'own'), countLine('Our group', own(), 'group'), said_(AFTER, 'own')) });
    return out.filter(function (x) { return x.lines.length; });
  }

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
    if (t.id === 'own') { var l = [0, 1, 2, 3].map(function (j) { return val('own.name' + j).trim().slice(0, 16) || ('Choice ' + (j + 1)); }); return tray(l, { alt: 'Tray with your own choices in the side chambers' }); }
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
    return t.cats.map(function (c, j) { var v = who === 'class' ? S.chi['x' + ti + '-' + j] : S.v['g.' + t.id + '.' + (t.idx ? t.idx[j] : j)]; return /^\d+$/.test(String(v)) ? +v : null; });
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
    return '<div class="land"><div><p class="kicker">Week 10 · Animal behavior lab · manual pages 123–131</p><h1>Where Would You Hide?</h1><p class="sub">Preference tests with isopods: habitat, pH, light and one of your own.</p>' +
      '<p><button type="button" class="go big" data-to="1">' + (find(S.at) ? 'Start from the beginning' : 'Begin') + '</button>' + (find(S.at) ? ' <button type="button" class="big" data-to="' + find(S.at) + '">Carry on where I was</button>' : '') + '</p></div>' +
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
  function openOf(t) { return t.id === 'hab' || t.id === 'own' ? [0, 1, 2, 3] : t.id === 'ph' ? [0, 1, 2] : [1, 3]; }

  var OWN4 = '<figure class="man"><blockquote>' + esc(M.own4[1]) + '<br>' + esc(M.ownDesc[1]) + '<br>' + esc(M.ownNoNull[1]) + '</blockquote><figcaption>Lab manual p. 126</figcaption></figure>';
  screen(2, 'h-own', 'Investigation 4: your own test', function () {
    return two(man(M.own) + OWN4, box('own.desc', M.ownDesc[1]) + box('h1.own', 'Hypothesis:') + box('pr.own', 'Prediction:'));
  });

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

  screen(3, 'd-own', 'Your own test: design', function () {
    var names = [0, 1, 2, 3].map(function (j) { return '<label class="row"><span>Choice ' + (j + 1) + '</span><input type="text" maxlength="40" autocomplete="off" data-v="own.name' + j + '" value="' + esc(val('own.name' + j)) + '" aria-label="What goes in chamber ' + (j + 1) + '"></label>'; }).join('');
    return two(OWN4 + '<div class="sheet"><p><b>What goes in each side chamber?</b> (leave extras empty)</p>' + names + '</div>',
      box('iv.own', 'What is the independent variable?') + box('dv.own', 'What is the dependent variable?') + box('same.own', 'What stays the same? (course helper)'));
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
      var t = e.dataset.total === 'own' ? own() : T.filter(function (x) { return x.id === e.dataset.total; })[0], n = counts(t, 'group');
      var sum = n.reduce(function (a, b) { return a + (b || 0); }, 0);
      e.textContent = n.some(function (x) { return x !== null; }) ? sum : '';
    });
  }
  T.forEach(function (t, i) {
    var of = t.name + ' test (' + (i + 1) + ' of 3) · ';
    screen(4, 'load-' + t.id, of + 'Load', function () { return two(method(t) + man(M.guidelines) + man(M.load), testTray(t)); });
    screen(4, 'move-' + t.id, of + 'Move the isopods', function () { return two(man(M.move) + man(M.cover), testTray(t)); }, function () { walk(app.querySelector('.tray'), 8, openOf(t)); var b = app.querySelectorAll('.tray .iso'); b.forEach(function (g, k) { var x = t.id === 'light' ? (k % 2 ? 296 : 60) + (k % 3) * 20 : 178 + (k % 3) * 22; g.setAttribute('transform', 'translate(' + x + ' ' + (150 + Math.floor(k / 3) * 20) + ') rotate(' + k * 70 + ')'); }); walking++; });
    screen(4, 'dark-' + t.id, of + 'Two minutes dark', function () { return two(man(M.dark), timer('dark-' + t.id, 2, '2 minutes')); });
    screen(4, 'run-' + t.id, of + 'Run 15 minutes', function () { return two(man(M.run) + man(M.quiet), timer('run-' + t.id, 15, '15 minutes')); });
    screen(4, 'count-' + t.id, of + 'Record', function () { return two(man(M.record) + testTray(t), recordForm(t)); }, totals);
    screen(4, 'rest-' + t.id, of + 'Rest', function () { return two(man(M.rest), timer('rest-' + t.id, 5, '5 minutes')); });
  });
  screen(4, 'load-own', 'Your own test · Load and move', function () {
    return two(man(M.own) + man(M.load) + man(M.move) + man(M.cover), testTray(own()));
  });
  screen(4, 'dark-own', 'Your own test · Two minutes dark', function () { return two(man(M.dark), timer('dark-own', 2, '2 minutes')); });
  screen(4, 'run-own', 'Your own test · Run 15 minutes', function () { return two(man(M.run) + man(M.quiet), timer('run-own', 15, '15 minutes')); });
  screen(4, 'count-own', 'Your own test · Record', function () {
    var rows = [0, 1, 2, 3].map(function (j) { return '<label class="row"><span>' + esc(val('own.name' + j) || 'Choice ' + (j + 1)) + '</span><input type="text" inputmode="numeric" autocomplete="off" data-v="g.own.' + j + '" value="' + esc(val('g.own.' + j)) + '" aria-label="Isopods in choice ' + (j + 1) + '"></label>'; }).join('');
    return two(man(M.record) + man(M.ownSheet), '<div class="sheet"><p>Number of Isopods (your Group), Observed #</p>' + rows + '<p class="row total"><span>TOTAL</span><b data-total="own"></b></p><p class="mpage">Lab manual p. 128</p></div>');
  }, totals);
  screen(4, 'after', 'When you are finished', function () {
    return two(man(M.finished), help('<p>The same tests are also on the <a href="/BIOS102/lab.html?w=10&amp;s=in&amp;at=II">In-Lab isopod page</a>.</p>'));
  });

  // results
  T.forEach(function (t) {
    screen(5, 'r-' + t.id, t.name + ': your group', function () {
      return two(graph(t, 'group'), said('Your prediction:', 'pr.' + t.id) + help('<p>Which bar is tallest? Is that what you predicted?</p>') + box('see.' + t.id, 'In my graph I see…'));
    });
  });
  screen(5, 'r-own', 'Your own test: results', function () {
    return two(graph(own(), 'group'), said('Your prediction:', 'pr.own') + man(M.ownSheet) + box('see.own', 'In my results I see…'));
  });
  function grid(rows) { return '<div class="tblwrap"><table>' + rows.map(function (r, i) { return '<tr>' + r.map(function (c, j) { var h = !i || !j ? 'th' : 'td'; return '<' + h + '>' + esc(c) + '</' + h + '>'; }).join('') + '</tr>'; }).join('') + '</table></div>'; }
  D.guide.forEach(function (g) {
    screen(5, 'g-' + g.id, g.title, function () {
      return '<figure class="man wide"><blockquote>' + g.text.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + (g.table ? grid(g.table) : '') + (g.after || []).map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + '</blockquote><figcaption>Lab manual p. ' + g.page + '</figcaption></figure>';
    });
  });
  screen(5, 'chi', 'Chi-square on the class data', function () {
    return '<div class="chiwrap"><div class="flow" id="chi"></div><button type="button" hidden></button></div>';
  }, function () { window.ChiSteps(app.querySelector('#chi'), { tests: T.map(function (t) { return [t.name, t.cats, t.table]; }), val: S.chi, save: save }); });
  // teach it: why "accept" and "fail to reject" are said for the same result
  screen(5, 'accept', '“Accept” or “fail to reject”?', function () {
    return two(man(M.acceptRule), help('<p>Both words mean χ² came out below the table value. “Accept” can sound like you showed there is no preference. You did not: you only failed to show one. That is why statisticians say <b>“fail to reject”</b>.</p><p>Think of a verdict of “not guilty”: the evidence was not enough. It is not proof of innocence.</p>'));
  });
  screen(5, 'accept-why', 'Same split, more isopods', function () {
    var t = function (a, b, x, no) { return '<div class="sheet"><p><b>' + (a + b) + ' isopods: ' + a + ' and ' + b + '</b></p><p>Expected ' + (a + b) / 2 + ' each. χ² = ' + x + '. Table value (df 1) = 3.84.</p><p><b>' + no + '</b></p></div>'; };
    return two(t(9, 6, '0.6', 'Fail to reject (the manual: accept)') + t(90, 60, '6.0', 'Reject'), help('<p>Made-up numbers. Both groups split 60 to 40. With 15 isopods the test cannot tell that from chance. With 150 it can.</p><p>So a small χ² does not prove “no preference”. There may be one that too few isopods could not show.</p><p>In your write-up you can put both: “we accept (fail to reject) H0”.</p>'));
  });
  var CHECK = [['The isopods have no preference.', 'Not quite. The test did not show that. A preference may be there that these counts could not show.'], ['These counts do not show a preference.', 'Yes. That is all a χ² below the table value says.'], ['We proved the null hypothesis.', 'No. A test never proves a hypothesis.']];
  screen(5, 'accept-check', 'Check yourself', function () {
    return two(help('<p><b>Your χ² is below the table value. Which sentence is safe to write?</b></p><p class="wpick">' + CHECK.map(function (c, k) { return '<button type="button" data-check-accept="' + k + '">' + c[0] + '</button>'; }).join('') + '</p><p data-said role="status"></p>'), box('teach.accept', 'Now teach it: why is “not rejected” different from “proved”?'));
  }, function () {
    app.querySelectorAll('[data-check-accept]').forEach(function (b) { b.onclick = function () { app.querySelector('[data-said]').textContent = CHECK[+b.dataset.checkAccept][1]; app.querySelectorAll('[data-check-accept]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); }; });
  });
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
  screen(6, 'c-own', 'Your own test: conclusion', function () {
    var picks = ['Supported', 'Not supported', 'I cannot tell yet'];
    return two(said('Hypothesis:', 'h1.own') + said('Prediction:', 'pr.own') + graph(own(), 'group'),
      '<p><b>Was your hypothesis supported?</b></p><p class="wpick">' + picks.map(function (p) { return '<button type="button" data-pick="own" data-is="' + p + '" aria-pressed="' + (val('sup.own') === p) + '">' + p + '</button>'; }).join('') + '</p>' +
      box('why.own', 'Summarize your results in words') + box('change.own', 'What would you do differently?'));
  });
  screen(6, 'reasons', 'Reasons and sources', function () {
    return two(help('<p>Your write-up notes ask for a biological reason for each result, with a source. Write them here, in your own words.</p>'), box('bio', 'Biological reasons for each result') + box('ref', 'Reference'));
  });
  screen(6, 'writeup', 'The write-up', function () {
    return two(man(M.writeup), help('<p>Next screen: your answers, ready for Canvas. Read them over and turn your notes into your own sentences.</p>'));
  });
  screen(6, 'canvas', 'Take it to Canvas', function () {
    return two('<label class="ans"><span>Your text (you can edit it here)</span><textarea class="export" data-export>' + esc(doc()) + '</textarea></label>',
      help('<p><b>Way 1, paste:</b> press Copy, open the assignment in Canvas, and paste into the text box.</p><p><button type="button" class="go" data-copy>Copy all of it</button></p>' +
        '<p><b>Way 2, upload:</b> download the file, then use the upload option in Canvas.</p><p><button type="button" class="go" data-docx>Download Word file</button> <button type="button" data-txt>Download plain text</button></p>' +
        '<p data-saved role="status"></p><p>After submitting, open your submission in Canvas and check that it all arrived.</p>'));
  });

  // the student's own words, under the headings of the write-up notes; their Worksheet page entries come first
  function doc() {
    var sheetVal = {};
    try { sheetVal = (JSON.parse(localStorage.getItem('bios102v2.w10')) || {}).val || {}; } catch (e) { sheetVal = {}; }
    var out = ['Animal Behavior Lab Write-Up: Isopods'];
    var four = T.concat([own()]);
    function part(head, j, lines) {
      var mine = String(sheetVal['ws0-' + j] || '').trim();
      out.push('', head);
      if (mine) out.push(mine);
      lines.forEach(function (l) { out.push(l); });
      if (!mine && !lines.length) out.push('(not written yet)');
    }
    function each(fn) { var l = []; four.forEach(function (t) { var x = fn(t); if (x.length) l = l.concat([(t.id === 'own' ? 'My own test' : t.name + ' test') + ':'], x.map(function (y) { return '  ' + y; })); }); return l; }
    part('Introduction', 0, said_([['I noticed', 'notice'], ['I wondered', 'wonder']], '').concat(each(function (t) { return said_(FIELDS.slice(0, 3), t.id); })));
    part('Methods', 1, said_([['My own test', 'own.desc']], '').concat(each(function (t) { return said_(FIELDS.slice(3), t.id); })));
    part('Results', 2, each(function (t) { return countLine('Our group', t, 'group').concat(t.id === 'own' ? [] : countLine('Class', t, 'class')); }));
    part('Discussion', 3, each(function (t) { return said_(AFTER, t.id); }));
    part('Chi-square', 4, each(function (t) { return t.id === 'own' ? [] : chiLine(t); }));
    part('Biological reasons for each result, with a source', 5, said_([['Reasons', 'bio']], ''));
    part('My own test: what happened, and what I would do differently', 6, said_([['What happened', 'why.own'], ['Differently', 'change.own']], ''));
    part('Reference', 7, val('ref').trim() ? [val('ref')] : []);
    return out.join('\n');
  }
  function give(blob, name) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
  }
  // a real .docx is a zip of three small XML files, stored without compression
  function crc(b) { var c, i, k, x = -1; for (i = 0; i < b.length; i++) { c = (x ^ b[i]) & 255; for (k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; x = (x >>> 8) ^ c; } return (x ^ -1) >>> 0; }
  function zip(files) {
    var enc = new TextEncoder(), parts = [], dir = [], off = 0;
    function bytes(list) { var out = []; list.forEach(function (p) { for (var i = 0; i < p[1]; i++) out.push((p[0] >>> (8 * i)) & 255); }); return new Uint8Array(out); }
    files.forEach(function (f) {
      var name = enc.encode(f[0]), data = enc.encode(f[1]), sum = crc(data);
      var head = bytes([[0x04034b50, 4], [20, 2], [0, 2], [0, 2], [0, 2], [0x21, 2], [sum, 4], [data.length, 4], [data.length, 4], [name.length, 2], [0, 2]]);
      dir.push(bytes([[0x02014b50, 4], [20, 2], [20, 2], [0, 2], [0, 2], [0, 2], [0x21, 2], [sum, 4], [data.length, 4], [data.length, 4], [name.length, 2], [0, 2], [0, 2], [0, 2], [0, 2], [0, 4], [off, 4]]), name);
      parts.push(head, name, data); off += head.length + name.length + data.length;
    });
    var size = dir.reduce(function (a, d) { return a + d.length; }, 0);
    return new Blob(parts.concat(dir, [bytes([[0x06054b50, 4], [0, 2], [0, 2], [files.length, 2], [files.length, 2], [size, 4], [off, 4], [0, 2]])]), { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
  }
  var HEADS = /^(Animal Behavior Lab Write-Up: Isopods|Introduction|Methods|Results|Discussion|Chi-square|Biological reasons for each result, with a source|My own test: what happened, and what I would do differently|Reference)$/;
  function docx(text) {
    var x = function (t) { return t.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
    var body = text.split(/\r?\n/).map(function (l) { return '<w:p><w:r>' + (HEADS.test(l) ? '<w:rPr><w:b/></w:rPr>' : '') + '<w:t xml:space="preserve">' + x(l) + '</w:t></w:r></w:p>'; }).join('');
    var X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
    return zip([
      ['[Content_Types].xml', X + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>'],
      ['_rels/.rels', X + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'],
      ['word/document.xml', X + '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>' + body + '</w:body></w:document>']
    ]);
  }
  function copy(area, done) {
    function old() { area.focus(); area.select(); done(document.execCommand('copy')); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(area.value).then(function () { done(true); }, old); else old();
  }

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
    if (at) { S.at = screens[at].id; save(); }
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
    var area = app.querySelector('[data-export]'), told = function (t) { app.querySelector('[data-saved]').textContent = t; };
    if (e.target.closest('[data-copy]')) return copy(area, function (ok) { told(ok ? 'Copied. Paste it into Canvas.' : 'Could not copy. Select the text and copy it yourself.'); });
    if (e.target.closest('[data-docx]')) { give(docx(area.value), 'bios102-isopod-writeup.docx'); return told('Word file saved to your Downloads folder.'); }
    if (e.target.closest('[data-txt]')) { give(new Blob([area.value.replace(/\r?\n/g, '\r\n')], { type: 'text/plain' }), 'bios102-isopod-writeup.txt'); return told('Text file saved to your Downloads folder.'); }
  });
  app.addEventListener('input', function (e) {
    var f = e.target.closest('[data-v]');
    if (!f) return;
    S.v[f.dataset.v] = f.value.trim() === '' ? '' : f.value;
    save(); totals();
  });
  function fromHash() { at = location.hash ? find(location.hash.slice(1)) : 0; draw(); }
  window.addEventListener('popstate', fromHash);
  if (Object.keys(S.v).length) save();
  fromHash();
})();
