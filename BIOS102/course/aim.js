/* The Pilobolus investigation, one screen at a time: observe, hypothesis, design, perform, results, conclusion,
   questions. Words: 03_Fungi/content/aim.js. The questions are the Week 3 cards in 03_Fungi/content/week.js.
   Everything the student types stays on this device, under the key "bios102aim". */
(function () {
  'use strict';
  var M = window.AIM.manual, app = document.getElementById('app'), KEY = 'bios102aim', S, timer = null;
  try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { S = {}; }
  S.v = S.v || {}; S.seen = S.seen || {};
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* private window: the words stay on the screen */ } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function rich(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/_([^_]+)_/g, '<i>$1</i>'); }
  function val(id) { return S.v[id] === undefined ? '' : S.v[id]; }
  function all(s, fn) { app.querySelectorAll(s).forEach(fn); }

  // ---- building blocks. "man" is the lab manual's words; everything else is a prompt and looks different ----
  function man(page, inner) { return '<blockquote class="man">' + inner + '<cite>Lab manual, p. ' + page + '</cite></blockquote>'; }
  function para(x) { return man(x.p, [].concat(x.t).map(function (t) { return '<p>' + rich(t) + '</p>'; }).join('')); }
  function write(id, label, rows, hint) {
    return '<label class="write"><span>' + label + '</span><textarea data-v="' + id + '" rows="' + (rows || 3) + '"' + (hint ? ' placeholder="' + esc(hint) + '"' : '') + '>' + esc(val(id)) + '</textarea></label>';
  }
  function quoteMine(id, label) { return '<p class="mine"><span>' + label + '</span>' + (val(id) ? esc(val(id)) : '<em>Nothing written yet.</em>') + '</p>'; }
  function tick(id, label) { return '<label class="tk"><input type="checkbox" data-c="' + id + '"' + (S.v[id] ? ' checked' : '') + '><span>' + label + '</span></label>'; }
  function two(a, b) { return '<div class="cols"><div>' + a + '</div><div>' + b + '</div></div>'; }
  function done(id) { return tick('done.' + id, 'Done'); }

  // ---- original drawings ----
  // one stalk: base x,y; lean in degrees; black cap unless it has fired
  function stalk(x, y, h, lean, cap, cls) {
    return '<g transform="rotate(' + lean + ' ' + x + ' ' + y + ')"><g class="' + (cls || '') + '" style="transform-origin:' + x + 'px ' + y + 'px">' +
      '<ellipse cx="' + x + '" cy="' + (y - 4) + '" rx="9" ry="7" fill="#e8c27a"/>' +
      '<path d="M' + (x - 3) + ' ' + (y - 6) + ' C' + (x - 5) + ' ' + (y - h * .45) + ' ' + (x - 1) + ' ' + (y - h * .6) + ' ' + (x - 2.5) + ' ' + (y - h + 30) + ' L' + (x + 2.5) + ' ' + (y - h + 30) + ' C' + (x + 4) + ' ' + (y - h * .6) + ' ' + (x + 1) + ' ' + (y - h * .45) + ' ' + (x + 4) + ' ' + (y - 6) + 'Z" fill="url(#stem)" stroke="#d9b25f" stroke-width=".8"/>' +
      '<ellipse cx="' + x + '" cy="' + (y - h + 31) + '" rx="5" ry="4" fill="#f08a1d"/>' +
      '<path d="M' + x + ' ' + (y - h + 30) + ' C' + (x - 20) + ' ' + (y - h + 20) + ' ' + (x - 18) + ' ' + (y - h - 4) + ' ' + x + ' ' + (y - h - 5) + ' C' + (x + 18) + ' ' + (y - h - 4) + ' ' + (x + 20) + ' ' + (y - h + 20) + ' ' + x + ' ' + (y - h + 30) + 'Z" fill="url(#bulb)" stroke="#d9b25f" stroke-width="1"/>' +
      (cap ? '<path class="cap" d="M' + (x - 13) + ' ' + (y - h - 1) + ' C' + (x - 12) + ' ' + (y - h - 19) + ' ' + (x + 12) + ' ' + (y - h - 19) + ' ' + (x + 13) + ' ' + (y - h - 1) + ' C' + (x + 5) + ' ' + (y - h - 7) + ' ' + (x - 5) + ' ' + (y - h - 7) + ' ' + (x - 13) + ' ' + (y - h - 1) + 'Z" fill="#14100e" stroke="#c9b8a6" stroke-width="1.5"/>' : '') +
      '<circle cx="' + (x - 6) + '" cy="' + (y - h * .55) + '" r="2.6" fill="#cfeaf5" opacity=".9"/><circle cx="' + (x + 5) + '" cy="' + (y - h * .34) + '" r="2" fill="#cfeaf5" opacity=".9"/>' +
      '<circle cx="' + (x - 7) + '" cy="' + (y - h + 12) + '" r="2.2" fill="#eaf7fc" opacity=".9"/></g></g>';
  }
  var DEFS = '<defs><linearGradient id="stem" x1="0" x2="1"><stop offset="0" stop-color="#f7e3ad"/><stop offset=".5" stop-color="#fffbe9"/><stop offset="1" stop-color="#e6c471"/></linearGradient>' +
    '<radialGradient id="bulb" cx=".35" cy=".35" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#fbeab6"/><stop offset="1" stop-color="#e9bd5c"/></radialGradient>' +
    '<radialGradient id="lamp"><stop offset="0" stop-color="#fff7cf"/><stop offset=".25" stop-color="#ffd95e" stop-opacity=".75"/><stop offset="1" stop-color="#ffd95e" stop-opacity="0"/></radialGradient></defs>';
  function cannon() {
    var pellets = [[70, 318, 40], [135, 326, 52], [215, 320, 44], [282, 330, 34]].map(function (p) {
      return '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="' + p[2] + '" ry="' + p[2] * .55 + '" fill="#4a3222"/><ellipse cx="' + (p[0] - p[2] * .25) + '" cy="' + (p[1] - p[2] * .2) + '" rx="' + p[2] * .4 + '" ry="' + p[2] * .18 + '" fill="#6b4a31"/>';
    }).join('');
    var shots = [['M272 132 C350 30 470 20 566 66', 0], ['M326 194 C390 90 490 70 570 96', 1.4], ['M155 194 C240 10 450 -10 562 48', 2.8]].map(function (s) {
      return '<g opacity="0"><circle r="9" fill="#14100e" stroke="#e6d6c4" stroke-width="1.5"/><circle r="3" cx="-3" cy="-3" fill="#5a4b43"/><animateMotion dur="4.2s" begin="' + s[1] + 's" repeatCount="indefinite" calcMode="linear" keyPoints="0;1;1" keyTimes="0;0.28;1" path="' + s[0] + '"/><animate attributeName="opacity" dur="4.2s" begin="' + s[1] + 's" repeatCount="indefinite" values="0;1;1;0;0" keyTimes="0;0.02;0.75;0.85;1"/></g>';
    }).join('');
    return '<svg class="art cannon" viewBox="0 0 640 360" role="img" aria-label="Illustration: stalks leaning toward a lamp and firing their black caps at it">' + DEFS +
      '<rect width="640" height="360" rx="14" fill="#0f241d"/><circle cx="590" cy="70" r="200" fill="url(#lamp)"><animate attributeName="r" values="190;215;190" dur="4s" repeatCount="indefinite"/></circle>' +
      '<circle cx="592" cy="68" r="30" fill="#fff4c2"/><path d="M0 330 Q320 300 640 336 V360 H0Z" fill="#23392c"/>' + pellets +
      '<path d="M40 312 q40 -18 70 -6 t70 2 t60 -8 t70 14" stroke="#efe6c8" stroke-width="2" fill="none" opacity=".7"/>' +
      stalk(104, 308, 112, 24, true, 'sway') + stalk(168, 312, 196, 30, true, 'sway s2') + stalk(240, 304, 128, 38, true, 'sway s3') + stalk(52, 316, 74, 18, true, 'sway s2') +
      '<g transform="translate(298 308) scale(.9)"><ellipse rx="14" ry="12" cy="-10" fill="#f0a531"/><ellipse rx="5" ry="4" cx="-4" cy="-14" fill="#ffd079"/></g>' + shots + '</svg>';
  }
  function diagram() {
    var L = M.parts;
    function lab(x, y, text, x2, y2, anchor) { return '<path d="M' + x2 + ' ' + y2 + ' L' + x + ' ' + (y - 5) + '" stroke="#17241f" stroke-width="1.5" fill="none"/><text x="' + (anchor ? x - 4 : x + 4) + '" y="' + y + '" text-anchor="' + (anchor || 'start') + '">' + text + '</text>'; }
    return '<svg class="art parts" viewBox="0 0 520 420" role="img" aria-label="Drawing of one sporangiophore with its parts labelled: ' + esc(L.join(', ')) + '">' + DEFS +
      '<rect width="520" height="420" rx="14" fill="#fff"/><path d="M140 392 q40 -16 66 -2 q30 14 60 -4 t66 10 M150 404 q40 8 80 -6" stroke="#9c7a3c" stroke-width="5" fill="none" stroke-linecap="round"/>' +
      '<g transform="translate(230 390) scale(1.55) translate(-230 -390)">' + stalk(230, 390, 210, 0, true) + '</g>' +
      lab(330, 40, L[0], 250, 44) + lab(330, 154, L[1], 240, 112) + lab(92, 196, L[2], 220, 210, 'end') + lab(92, 196, '', 226, 278, 'end') +
      '<path d="M372 104 h14 v286 h-14" stroke="#17241f" stroke-width="1.5" fill="none"/><text x="392" y="252">' + L[3] + '</text>' + lab(106, 372, L[4], 160, 386, 'end') + '</svg>';
  }
  // two dishes: what is in them at this step
  function dishes(o) {
    function dish(x, name, cube, foil) {
      return '<g transform="translate(' + x + ' 0)"><ellipse cx="120" cy="126" rx="108" ry="46" fill="#dcebe2" stroke="#6f8f80" stroke-width="3"/><ellipse cx="120" cy="120" rx="96" ry="38" fill="#f3ead0"/>' +
        '<ellipse cx="138" cy="122" rx="17" ry="11" fill="#4a3222"/><ellipse cx="163" cy="112" rx="13" ry="9" fill="#5b3f2b"/>' +
        (cube ? '<g><path d="M86 106 l18 -8 18 8 -18 8Z" fill="#f7e9b8"/><path d="M86 106 v17 l18 9 v-18Z" fill="#dcc27a"/><path d="M122 106 v17 l-18 9 v-18Z" fill="#c9ad63"/><circle cx="96" cy="124" r="3.5" fill="#14100e"/></g>' : '') +
        (foil ? '<path d="M8 124 L22 88 L70 70 L128 66 L190 76 L230 100 L234 132 L212 160 L150 176 L82 174 L30 156Z" fill="#b9c0c4" stroke="#7d868b" stroke-width="3"/><path d="M22 88 L82 108 L70 70 M82 108 L30 156 M82 108 L150 92 L128 66 M150 92 L230 100 M150 92 L150 176 M82 108 L150 176" stroke="#e8ecee" stroke-width="2" fill="none"/>' : '') +
        '<text x="120" y="204" text-anchor="middle">' + name + '</text></g>';
    }
    return '<svg class="art dishes" viewBox="0 0 500 214" role="img" aria-label="Drawing of the two dishes: ' + esc(M.dishes.join(' and ')) + '">' + DEFS +
      (o.lamp ? '<circle cx="120" cy="26" r="90" fill="url(#lamp)"/><rect x="64" y="14" width="112" height="16" rx="8" fill="#fff4c2" stroke="#d9a62c" stroke-width="2"/>' : '') +
      dish(0, M.dishes[0], o.a, false) + dish(258, M.dishes[1], o.b, o.foil) + '</svg>';
  }

  // ---- the two dishes' counts ----
  var COL = ['sq', 'dev', 'done', 'shot'];
  function counter(k) {
    return '<div class="count">' + M.dishes.map(function (d, i) {
      var id = 'n.' + i + '.' + COL[k];
      return '<div class="dish d' + i + '"><b>' + d + '</b><div><button type="button" data-step="-1" data-for="' + id + '" aria-label="One less, ' + d + '">−</button><input type="number" min="0" inputmode="numeric" data-v="' + id + '" value="' + esc(val(id)) + '" aria-label="' + M.columns[k] + ', ' + d + '"><button type="button" class="go" data-step="1" data-for="' + id + '" aria-label="One more, ' + d + '">+</button></div></div>';
    }).join('') + '</div>';
  }
  var clock = '<div class="clock" role="timer"><b id="left">30:00</b><button type="button" id="start">Start 30 minutes</button></div>';
  function graph() {
    var any = false;
    var panels = M.columns.map(function (name, k) {
      var v = [0, 1].map(function (i) { var x = val('n.' + i + '.' + COL[k]); return x === '' ? null : Math.max(0, +x || 0); });
      var max = Math.max(v[0] || 0, v[1] || 0, 1);
      if (v[0] !== null || v[1] !== null) any = true;
      return '<figure><figcaption>' + name + '</figcaption><div class="gbars">' + v.map(function (n, i) {
        return '<div class="gbar d' + i + '"><span>' + (n === null ? '?' : n) + '</span><i style="height:' + (n === null ? 0 : Math.round(n / max * 100)) + '%"></i></div>';
      }).join('') + '</div></figure>';
    }).join('');
    return any ? '<p class="legend">' + M.dishes.map(function (d, i) { return '<span class="d' + i + '"><i></i>' + d + '</span>'; }).join('') + '</p><div class="graph">' + panels + '</div><p class="small">Each graph has its own scale: read the numbers.</p>'
      : '<p>No numbers yet. <a href="?at=squares">Go to your counts</a></p>';
  }
  function table() {
    return '<div class="tblwrap"><table><tr><th>Light conditions</th>' + M.columns.map(function (c) { return '<th>' + c + '</th>'; }).join('') + '</tr>' + M.dishes.map(function (d, i) {
      return '<tr><th>' + d + '</th>' + COL.map(function (c, k) { var id = 'n.' + i + '.' + c; return '<td data-label="' + esc(M.columns[k]) + '"><input type="number" min="0" data-v="' + id + '" value="' + esc(val(id)) + '" aria-label="' + M.columns[k] + ', ' + d + '"></td>'; }).join('') + '</tr>';
    }).join('') + '</table></div>';
  }
  function supported(i) {
    var id = 'sup.' + i;
    return '<div class="judge"><p class="mine"><span>My prediction: ' + M.dishes[i] + '</span>' + (val('pred.' + i) ? esc(val('pred.' + i)) : '<em>Nothing written yet.</em> <a href="?at=predict">Write it</a>') + '</p><p>' +
      ['Supported', 'Not supported', 'Cannot tell yet'].map(function (t) { return '<button type="button" data-pick="' + id + '" data-val="' + t + '" aria-pressed="' + (val(id) === t) + '">' + t + '</button>'; }).join(' ') + '</p></div>';
  }

  // ---- to Canvas, and a backup. Only the student's own words and numbers; the files are made on this device ----
  var OUT = { hypothesis: 'Pilobolus hypothesis and predictions', writeup: 'Pilobolus Lab Write-Up' };
  function blocks(kind) {
    var out = [{ bold: OUT[kind] }];
    function say(head, pairs) {
      out.push('', { bold: head });
      pairs.forEach(function (p) { out.push((p[0] ? p[0] + ': ' : '') + (String(val(p[1])).trim() || '(not written yet)')); });
    }
    say('Question', [['', 'question']]);
    say('Hypothesis', [['If', 'h.if'], ['then', 'h.then'], ['because', 'h.because']]);
    say('Predictions', [[M.dishes[0] + ' (control)', 'pred.0'], [M.dishes[1], 'pred.1']]);
    if (kind === 'hypothesis') return out;
    say('Design', [['What changes', 'd.change'], ['What is measured', 'd.measure'], ['What stays the same', 'd.same']]);
    out.push('', { bold: 'Results (my group)' }, { table: [['Light conditions'].concat(M.columns)].concat(M.dishes.map(function (d, i) { return [d].concat(COL.map(function (c) { return String(val('n.' + i + '.' + c)); })); })) });
    say('Other observations', [[M.dishes[0], 'o.0'], [M.dishes[1], 'o.1']]);
    say('Biggest difference', [['', 'r.see']]);
    say('Was each prediction supported?', [[M.dishes[0], 'sup.0'], [M.dishes[1], 'sup.1'], ['The numbers that decided it', 'e.why']]);
    say('Biological reasons for the results', [['', 'w.bio']]);
    say('What I would change next time', [['', 'e.change']]);
    say('Reference', [['', 'w.ref']]);
    return out;
  }
  function plain(list) { return list.map(function (b) { return typeof b === 'string' ? b : b.table ? b.table.map(function (r) { return r.join('\t'); }).join('\n') : b.bold.toUpperCase(); }).join('\n'); }
  function canvas(kind) {
    return two('<label class="write"><span>Your text</span><textarea readonly rows="12" data-export="' + kind + '">' + esc(plain(blocks(kind))) + '</textarea></label>',
      '<p><b>Paste it:</b> copy, open the assignment in Canvas, and paste each answer into its box.</p><p><button type="button" class="go" data-copy>Copy all of it</button></p>' +
      '<p><b>Or upload it:</b> if the assignment takes a file, download it and attach it in Canvas.</p><p><button type="button" class="go" data-docx>Download Word file</button> <button type="button" data-txt>Download plain text</button></p>' +
      '<p><b>Back up:</b> keep this file. It puts your work back on any device.</p><p><button type="button" data-backup>Save a backup</button> <label class="btn">Restore a backup<input type="file" accept=".json,application/json" data-restore hidden></label></p>' +
      '<p data-told role="status"></p><p class="small">After you submit, open your submission in Canvas and check that it all arrived.</p>');
  }
  function told(t) { var el = app.querySelector('[data-told]'); if (el) el.textContent = t; }
  app.addEventListener('click', function (e) {
    var area = app.querySelector('[data-export]');
    if (!area) return;
    var kind = area.dataset.export, name = 'bios102-pilobolus-' + kind;
    if (e.target.closest('[data-copy]')) window.PageFile.copy(area, function (ok) { told(ok ? 'Copied. Paste it into Canvas.' : 'Could not copy. Select the text and copy it yourself.'); });
    else if (e.target.closest('[data-docx]')) { window.PageFile.give(window.PageFile.docx(blocks(kind)), name + '.docx'); told('Word file saved to your Downloads folder.'); }
    else if (e.target.closest('[data-txt]')) { window.PageFile.text(plain(blocks(kind)), name + '.txt'); told('Text file saved to your Downloads folder.'); }
    else if (e.target.closest('[data-backup]')) { window.PageFile.text(JSON.stringify({ bios102aim: 1, v: S.v }), 'bios102-pilobolus-backup.json', 'application/json'); told('Backup saved to your Downloads folder.'); }
  });
  app.addEventListener('change', function (e) {
    var box = e.target.closest('[data-restore]'), file = box && box.files[0];
    if (!file) return;
    file.text().then(function (t) {
      var got = JSON.parse(t), n = 0;
      if (!got || got.bios102aim !== 1 || !got.v) throw new Error('not a backup');
      Object.keys(got.v).forEach(function (k) {
        var x = got.v[k];
        // an empty box in the backup never wipes something written here
        if ((typeof x === 'string' || typeof x === 'number') && x !== '') { S.v[k] = x; n++; }
      });
      save(); draw(); told('Restored ' + n + (n === 1 ? ' answer.' : ' answers.'));
    }).catch(function () { told('That is not a backup from this page.'); });
  });

  // ---- the questions: Week 3's own cards; the key opens only after a real try ----
  var W = window.WEEKS.filter(function (w) { return w.n === 3; })[0];
  var ASK = ['What variable do you test', 'In which direction do you predict', 'Why would Pilobolus', 'How do you set up', 'How do you measure growth', 'Describe how Pilobolus']
    .map(function (start) { return W.pre.concat(W.post).filter(function (q) { return q[0].indexOf(start) === 0; })[0]; }).filter(Boolean);

  // ---- the screens, in order. [id, stage, title, body, wide] ----
  var STAGE = ['Observe', 'Hypothesis', 'Design', 'Perform', 'Results', 'Conclusion', 'Questions'];
  var photo = ((window.PHOTOS || {})[3] || {}).II;
  var P = [
    ['start', -1, '', function () {
      return '<div class="landing">' + cannon() + '<p class="small">Original illustration, not to scale.</p><h1>Ready, Aim, Light!</h1><p>An investigation in two lab periods, with <i>Pilobolus</i>.</p><p><a class="btn go" href="?at=notice">Start observing</a>' + (S.at && S.at !== 'start' ? ' <a class="btn" href="?at=' + esc(S.at) + '">Carry on where I was</a>' : '') + '</p></div>';
    }],
    ['notice', 0, 'Look closely', function () {
      var pic = photo ? '<figure><img src="/BIOS102/course/img/' + photo.f + '" alt="' + esc(photo.what) + '"><figcaption>' + esc(photo.what) + ' · ' + esc(photo.by) + ', ' + esc(photo.lic) + ', <a href="' + esc(photo.url) + '" target="_blank" rel="noopener">Wikimedia Commons</a></figcaption></figure>' : cannon();
      return two(pic, write('notice', 'What do you notice? List everything you can see.', 8));
    }],
    ['wonder', 0, 'Watch it', function () { return two(cannon() + '<p class="small">Original illustration, not to scale.</p>', write('wonder', 'What do you wonder? Write your questions.', 8)); }],
    ['background', 1, 'Before you predict', function () { var w = M.worksheet; return man(w.p, '<p><b>' + w.head + '</b></p><p><b>' + w.due.join('<br>') + '</b></p><p>' + rich(w.t) + '</p>'); }],
    ['question', 1, 'Choose one wondering', function () { return two(quoteMine('wonder', 'What you wondered'), write('question', 'Rewrite one of them as a question an experiment could answer.', 4)); }],
    ['hypothesis', 1, 'Make it testable', function () {
      return quoteMine('question', 'Your question') + write('h.if', 'If … (your possible explanation is right)', 2) + write('h.then', 'then … (what you should see)', 2) + write('h.because', 'because …', 2);
    }],
    ['predict', 1, 'Predict each dish', function () { return '<p>Say what you expect to count in each one.</p>' + two(write('pred.0', 'My prediction: ' + M.dishes[0] + ' (control)', 6), write('pred.1', 'My prediction: ' + M.dishes[1] + ' (foil)', 6)); }],
    ['send', 1, 'Take your predictions to Canvas', function () { return canvas('hypothesis'); }],
    ['variable', 2, 'What is being tested', function () { return para(M.intro) + para(M.variable); }],
    ['design', 2, 'Your design', function () { return write('d.change', 'What changes between the dishes?', 2) + write('d.measure', 'What will you measure?', 3) + write('d.same', 'What stays the same?', 3); }],
    ['group', 2, 'Materials: your group', function () { return man(M.groupHead.p, '<p><b>' + M.groupHead.t + '</b></p>' + M.group.map(function (x, i) { return tick('g.' + i, rich(x)); }).join('')); }],
    ['class', 2, 'Materials: the class', function () { return man(M.classHead.p, '<p><b>' + M.classHead.t + '</b></p>' + M.perClass.map(function (x, i) { return tick('c.' + i, rich(x)); }).join('')); }],
    ['methods', 2, 'The two dishes', function () { return dishes({ a: true, b: true, foil: true, lamp: true }) + para(M.methods); }]
  ];
  // the first lab period: one bench step per screen
  var ART = [{}, {}, { a: true }, { a: true, b: true, foil: true }, { a: true, b: true, foil: true }, { a: true, b: true, foil: true }, { a: true, b: true, foil: true, lamp: true }];
  M.first.steps.forEach(function (t, i) {
    P.push(['set' + (i + 1), 3, 'Set up: step ' + (i + 1) + ' of ' + M.first.steps.length, function () {
      return dishes(ART[i]) + man(M.first.p, '<p class="period">' + M.first.head + '</p><p><b>' + (i + 1) + '.</b> ' + rich(t) + '</p>') + done('set' + (i + 1));
    }]);
  });
  function second(page, t, n) { return man(page, '<p class="period">' + M.secondHead.t + '</p><p>' + (n ? '<b>' + n + '.</b> ' : '') + rich(t) + '</p>'); }
  P.push(
    ['parts', 3, 'Know the parts first', function () { return two(diagram() + '<p class="small">Our drawing of the manual’s figure, p. 37.</p>', man(37, '<p><b>' + rich(M.partsCaption.t) + '</b></p>' + M.partsNote.t.map(function (t) { return '<p>' + rich(t) + '</p>'; }).join(''))); }],
    ['mycelium', 3, 'Find the mycelium', function () { return clock + second(36, M.mycelium.t, 1) + done('mycelium'); }],
    ['howto', 3, 'What to count', function () { return clock + man(39, M.sheetIntro.t.concat(M.how.t).map(function (t) { return '<p>' + rich(t) + '</p>'; }).join('')); }],
    ['squares', 3, 'Count the squares', function () { return clock + second(37, M.squares.t, 2) + counter(0); }],
    ['developing', 3, 'Developing stalks', function () { return clock + second(37, M.developing.t, 3) + counter(1); }],
    ['sporangia', 3, 'Stalks with sporangia', function () { return clock + second(37, M.sporangia.t, 4) + counter(2); }],
    ['lids', 3, 'Check the lids', function () { return clock + second(37, M.lids.t, 5) + counter(3); }],
    ['other', 3, 'Other observations', function () { return man(39, '<p>' + rich(M.how.t[3]) + '</p>') + two(write('o.0', M.dishes[0], 5), write('o.1', M.dishes[1], 5)); }],
    ['clean', 3, 'Clean up', function () { return second(37, M.clean.t, 6) + done('clean'); }],
    ['dispose', 3, 'Dispose', function () { return second(37, M.dispose.t, 7) + done('dispose'); }],
    ['board', 3, 'Class data', function () { return second(37, M.board.t, 8) + table() + '<p><a class="btn" href="/BIOS102/pilobolus.html">Open the class data sheet (Table 2)</a></p>'; }],
    ['table', 4, 'Your numbers (Table 1)', function () { return '<p>Check them against your notes. Change any that are wrong.</p>' + table() + quoteMine('o.0', 'Other observations, ' + M.dishes[0]) + quoteMine('o.1', 'Other observations, ' + M.dishes[1]); }],
    ['graph', 4, 'Your graph', function () { return graph() + write('r.see', 'What is the biggest difference between the dishes?', 2); }],
    ['supported', 5, 'Was it supported?', function () { return '<p>Your hypothesis: ' + (val('h.if') ? 'If ' + esc(val('h.if')) + ', then ' + esc(val('h.then')) + ', because ' + esc(val('h.because')) : '<a href="?at=hypothesis">write it first</a>') + '</p>' + supported(0) + supported(1); }],
    ['change', 5, 'Evidence and next time', function () { return write('e.why', 'Which numbers made you decide?', 4) + write('e.change', 'What would you change next time, and why?', 4); }],
    ['reasons', 5, 'Reasons and sources', function () { return '<p>Your write-up notes ask for a biological reason for each result, with a source.</p>' + write('w.bio', 'Biological reasons for each result', 6) + write('w.ref', 'Reference', 3); }],
    ['writeup', 5, 'The write-up', function () { var w = M.writeup; return man(w.p, '<p><b>' + rich(w.head) + '</b></p><p><b>' + w.due.join('<br>') + '</b></p><p>' + rich(w.t) + '</p>'); }],
    ['canvas', 5, 'Take your write-up to Canvas', function () { return canvas('writeup'); }]
  );
  ASK.forEach(function (q, i) {
    P.push(['q' + (i + 1), 6, 'Question ' + (i + 1) + ' of ' + ASK.length, function () {
      return '<p class="small">A course question. The lab manual prints no questions for this experiment.</p><p class="q">' + esc(q[0]) + '</p>' + write('q.' + i, 'Your answer', 5) + '<p><button type="button" class="go" id="key" data-i="' + i + '">Compare with the key</button></p><div id="fb" aria-live="polite"></div>';
    }]);
  });
  function find(id) { for (var i = 0; i < P.length; i++) if (P[i][0] === id) return i; return 0; }
  var at = find(new URLSearchParams(location.search).get('at'));

  function draw() {
    var x = P[at], id = x[0], stage = x[1];
    S.seen[id] = 1; if (at) S.at = id; save();
    // the dishes are set up in the Week 1 lab, and counted in the Week 3 lab
    window.drawNav(stage < 0 ? 3 : stage < 3 || /^set/.test(id) ? 1 : 3, 'in', STAGE.map(function (name, k) {
      var mine = P.filter(function (p) { return p[1] === k; });
      return { label: name, href: '?at=' + mine[0][0], done: mine.every(function (p) { return S.seen[p[0]]; }) };
    }), stage);
    var body = x[3](), mine = P.filter(function (p) { return p[1] === stage; });
    app.innerHTML = '<div class="aim' + (stage < 0 ? ' first' : '') + '">' + (stage < 0 ? '' : '<header><p class="where">' + STAGE[stage] + ' · ' + (mine.indexOf(x) + 1) + ' of ' + mine.length + '</p><h1>' + x[2] + '</h1></header>') +
      '<section class="card">' + body + '</section>' + (stage < 0 ? '' : '<nav class="pager2" aria-label="Screens"><a class="btn" href="?at=' + P[at - 1][0] + '">‹ Back</a>' +
      (at < P.length - 1 ? '<a class="btn go" href="?at=' + P[at + 1][0] + '">Next ›</a>' : '<a class="btn go" href="/BIOS102/lab.html?w=3">Back to Week 3</a>') + '</nav>') + '</div>';
    wire();
    window.scrollTo(0, 0);
  }
  function tickClock() {
    var out = document.getElementById('left');
    if (!out) return;
    var left = S.t0 ? Math.max(0, 1800 - Math.floor((Date.now() - S.t0) / 1000)) : 1800;
    out.textContent = Math.floor(left / 60) + ':' + ('0' + left % 60).slice(-2);
    document.getElementById('start').textContent = S.t0 ? 'Restart' : 'Start 30 minutes';
    out.parentNode.classList.toggle('over', !left);
  }
  function wire() {
    all('[data-v]', function (c) { c.oninput = function () { S.v[c.dataset.v] = c.value; save(); }; });
    all('[data-c]', function (c) { c.onchange = function () { S.v[c.dataset.c] = c.checked ? 1 : 0; save(); }; });
    all('[data-step]', function (b) {
      b.onclick = function () {
        var id = b.dataset.for, n = Math.max(0, (+val(id) || 0) + +b.dataset.step);
        S.v[id] = String(n); save(); app.querySelector('[data-v="' + id + '"]').value = n;
      };
    });
    all('[data-pick]', function (b) {
      b.onclick = function () {
        S.v[b.dataset.pick] = b.dataset.val; save();
        all('[data-pick="' + b.dataset.pick + '"]', function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      };
    });
    var start = document.getElementById('start');
    if (start) start.onclick = function () { S.t0 = Date.now(); save(); tickClock(); };
    tickClock();
    if (!timer) timer = setInterval(tickClock, 1000);
    var key = document.getElementById('key');
    if (key) key.onclick = function () {
      var i = +key.dataset.i, q = ASK[i], box = app.querySelector('textarea'), fb = document.getElementById('fb'), typed = box.value, here = at;
      var bad = window.tryProblem(typed, q[0], window.tryTopic(0));
      if (bad) { fb.innerHTML = window.tryHelp(bad, q[0], 3, window.keyPage(q[1])); box.focus(); return; }
      window.openKey(q[1], typed).then(function (answer) {
        if (here !== at) return;
        var k = [].concat(answer).join(' '), v = window.judge(typed, k, q[0]);
        fb.innerHTML = v.copied ? '<p class="note">That is copied from the key. Say it your own way.</p>' : window.judgeWords(v) + '<p class="keytext"><b>Answer key:</b> ' + esc(k) + '</p>';
      }, function (e) { if (here === at) fb.innerHTML = '<p class="note">' + esc(e.message) + '</p>'; });
    };
  }
  // Back, Next and the numbered steps change the screen without loading the page again
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
    var m = a.getAttribute('href').match(/^\?at=([\w]+)$/);
    if (!m) return;
    e.preventDefault(); at = find(m[1]); history.pushState(null, '', '?at=' + P[at][0]); draw();
  });
  addEventListener('popstate', function () { at = find(new URLSearchParams(location.search).get('at')); draw(); });
  draw();
})();
