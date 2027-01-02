// Microscope Mastery, Concept 1. The formula in color, and the Application Question:
// word formula, numbers plugged in, then a button that calculates. Uses showModule, learningState, updateChip, updateProgress of the page.
(function () {
  var $ = function (id) { return document.getElementById(id); };

  // ---- Back and Next on one line, at the end of every step ----
  document.querySelectorAll('#microscope-mastery-app .module, #field-diameter-mastery-app .fd-card').forEach(function (step) {
    var kids = Array.from(step.children), foot = kids.find(function (e) { return e.id === 'ap-ends'; });
    var next = kids.find(function (e) { return /^fd-btn-to-/.test(e.id); }) || kids.filter(function (e) { return e.matches('.btn, .fd-btn'); }).pop();
    if (!foot) {
      foot = document.createElement('div');
      if (next) { step.insertBefore(foot, next); foot.appendChild(next); } else step.appendChild(foot);
    }
    foot.classList.add('foot');
    var back = document.createElement('button');
    back.type = 'button'; back.className = 'btn btn-outline to-all'; back.innerHTML = '← <span class="long">Back to </span>All Modules'; back.setAttribute('aria-label', 'Back to All Modules');
    back.onclick = function () { location.href = '/BIOS102/microscope/'; };
    foot.insertBefore(back, foot.firstChild);
  });
  ['microscope-mastery-app', 'field-diameter-mastery-app'].forEach(function (id) { $(id).lastElementChild.classList.add('back-row'); });

  // ---- the answers of every question are mixed at each visit; the right one gets every letter equally often ----
  function mix(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  var decks = {};
  document.querySelectorAll('#microscope-mastery-app .question-box').forEach(function (box) {
    var all = Array.from(box.querySelectorAll('.option')), n = all.length;
    if (n < 2) return;
    var text = all.map(function (o) { return o.textContent.trim().replace(/^[A-D]\)\s*/, '').replace(/\s+/g, ' '); });
    var longest = Math.max.apply(null, text.map(function (t) { return t.length; }));
    if (longest <= 16) box.classList.add('short');
    if (longest <= 5 && n === 4) box.classList.add('tiny');
    if (n === 3) box.classList.add('three');
    var right = all.findIndex(function (o) { return /\btrue\b/.test(o.getAttribute('onclick')); });
    if (!decks[n] || !decks[n].length) decks[n] = mix(all.map(function (o, i) { return i; }));
    var place = decks[n].pop(), order = mix(all.map(function (o, i) { return i; }).filter(function (i) { return i !== right; }));
    order.splice(place, 0, right);
    var end = all[n - 1].nextSibling;
    order.forEach(function (i, k) { all[i].textContent = 'ABCD'[k] + ') ' + text[i]; box.insertBefore(all[i], end); });
  });

  // ---- total magnification = ocular x objective, one lens at a time ----
  var timers = [];
  function lens(n, glow) {
    var ob = $('mfOb'), tot = $('mfTot');
    ob.className = 't ob l' + n; ob.querySelector('b').textContent = n + 'x';
    tot.querySelector('b').textContent = 10 * n + 'x';
    document.querySelectorAll('.lens-pick button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.lens === String(n)); });
    if (glow) { tot.classList.remove('in', 'glow'); void tot.offsetWidth; tot.classList.add('glow'); }
  }
  document.querySelectorAll('.lens-pick button').forEach(function (b) {
    b.onclick = function () { timers.forEach(clearTimeout); lens(+b.dataset.lens, true); };
  });
  // plays once when the lesson opens: the words come in, then the 4x lens turns to the 10x lens, and it stops
  var played = false;
  new MutationObserver(function () {
    if (played || !$('module-magnification').classList.contains('active')) return;
    played = true;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) timers.push(setTimeout(function () { lens(10, true); }, 3600));
  }).observe($('module-magnification'), { attributes: true, attributeFilter: ['class'] });

  // the slider opens the way to the Application Question
  $('magSlider').addEventListener('input', function () {
    var b = $('btn-apply'); b.disabled = false; b.textContent = 'Next: Application Question →';
  });
  $('btn-apply').onclick = function () { showModule('application'); };

  // ---- the cells. Sizes are typical ones, in mm; the student's own cells will differ ----
  var CELLS = [
    { id: 'cheek', name: 'Cheek', what: 'a cheek cell', size: 0.05, dim: 'wide', lens: 40, img: 'cheek-cells.jpg', alt: 'Stained human cheek cells' },
    { id: 'carrot', name: 'Carrot', what: 'a carrot cell', size: 0.08, dim: 'wide', lens: 10, img: 'carrot-2.jpg', alt: 'Carrot cells with orange chromoplasts' },
    { id: 'onion', name: 'Onion', what: 'an onion cell', size: 0.25, dim: 'long', lens: 4, draw: true, alt: 'Drawing of onion cells, long boxes side by side, each with a nucleus' },
    { id: 'paramecium', name: 'Paramecium', what: 'a <i>Paramecium</i>', size: 0.2, dim: 'long', lens: 10, img: 'paramecium.png', alt: 'A Paramecium with cilia all around it' }
  ];
  var S = {}, cur = null;
  CELLS.forEach(function (c) { S[c.id] = { step: 1, v: ['', '', '', ''], miss: 0, first: '', say: ['', '', ''] }; });

  function onion(alt) {
    var h = '<svg class="pic" viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice" role="img" aria-label="' + alt + '"><rect width="400" height="220" fill="#f3e6f0"/>';
    for (var r = 0; r < 4; r++) for (var k = -1; k < 3; k++) {
      var x = k * 170 + (r % 2) * 85, y = r * 55;
      h += '<rect x="' + x + '" y="' + y + '" width="170" height="55" rx="7" fill="#fbf4fa" stroke="#8a5a86" stroke-width="3"/><ellipse cx="' + (x + 125) + '" cy="' + (y + 36) + '" rx="11" ry="8" fill="#a0528f"/>';
    }
    return h + '</svg>';
  }
  function num(s) { s = s.replace(/\s|mm|[x×]$/gi, '').replace(',', '.'); return /^\d*\.?\d+$/.test(s) ? +s : NaN; }
  // which part of the formula did the student write? The order does not matter: it is a multiplication
  function part(s) {
    s = s.trim().toLowerCase();
    if (/^as$|actual|real|true/.test(s)) return 'act';
    if (/^t\.?m\.?$|mag/.test(s) && !/objective|ocular|eyepiece/.test(s)) return 'tot';
    return /(ocular|eyepiece).*objective|objective.*(ocular|eyepiece)/.test(s) ? 'tot' : '';
  }

  function face(example) { $('ap-example').hidden = !example; ['ap-picks', 'ap-work', 'ap-again'].forEach(function (k) { $(k).hidden = example; }); }
  function show(id) {
    if (cur) keep();
    cur = CELLS.find(function (c) { return c.id === id; });
    face(false); draw();
  }
  function keep() { ['w1', 'w2', 'n1', 'n2'].forEach(function (k, i) { if ($(k)) S[cur.id].v[i] = $(k).value; }); }
  function picks() {
    $('ap-picks').innerHTML = '<b>Pick a cell:</b>' + CELLS.map(function (c) {
      return '<button type="button" data-cell="' + c.id + '" aria-pressed="' + (c === cur) + '"' + (S[c.id].step > 3 ? ' class="done"' : '') + '>' + c.name + '</button>';
    }).join('');
    $('ap-picks').querySelectorAll('button').forEach(function (b) { b.onclick = function () { show(b.dataset.cell); }; });
  }
  function draw() {
    var c = cur, s = S[c.id], a = s.first, b = a === 'act' ? 'tot' : 'act', total = 10 * c.lens;
    picks();
    function box(n, title, inner) {
      return '<form class="ap-step ' + (s.step === n ? 'now' : s.step > n ? 'ok' : '') + '" data-n="' + n + '"><h3><span>' + n + '</span>' + title + '</h3>' + inner +
        '<div role="status">' + (s.say[n - 1] ? '<p class="ap-say' + (s.step > n ? ' yes' : '') + '">' + s.say[n - 1] + '</p>' : '') + '</div></form>';
    }
    function inp(id, i, cls, label, n) {
      return '<input id="' + id + '" class="' + cls + (s.step > n ? ' ' + (i % 2 ? b : a) : '') + '" type="text" autocomplete="off" autocapitalize="off" spellcheck="false"' + (n === 2 ? ' inputmode="decimal"' : '') +
        ' aria-label="' + label + '" value="' + s.v[i].replace(/&/g, '&amp;').replace(/"/g, '&quot;') + '"' + (s.step === n ? '' : ' disabled') + '>';
    }
    var app = '<span class="t app">Size it appears</span><span class="op">=</span>', done = s.step > 3;
    $('ap-work').innerHTML = '<div class="two"><div><p class="ask"><b>You are looking at ' + c.what + '. It is about ' + c.size + ' mm ' + c.dim + '. The ocular is 10x and you use the ' + c.lens + 'x lens. How ' + c.dim + ' does it appear?</b></p>' +
      (c.draw ? onion(c.alt) + '<p style="margin:0">A drawing, not a photo.</p>' : '<img class="pic" src="' + c.img + '" alt="' + c.alt + '">') + '</div><div class="steps">' +
      box(1, 'Write the word formula', '<div class="mf">' + app + inp('w1', 0, 'w', 'Word formula, first part', 1) + '<span class="op">×</span>' + inp('w2', 1, 'w', 'Word formula, second part', 1) + (s.step === 1 ? '<button type="submit">Check formula</button>' : '') + '</div>') +
      box(2, 'Plug in the numbers', '<div class="mf">' + app + inp('n1', 2, 'n', 'First number', 2) + '<span class="op">×</span>' + inp('n2', 3, 'n', 'Second number', 2) + (s.step > 2 ? '' : '<button type="submit"' + (s.step < 2 ? ' disabled' : '') + '>Check numbers</button>') + '</div>') +
      box(3, 'Calculate', '<div class="mf">' + (done ? '<span class="t app glow"><span>Size it appears</span><b>' + +(c.size * total).toPrecision(6) + ' mm</b></span>' : '<button type="submit"' + (s.step < 3 ? ' disabled' : '') + '>Calculate</button>') + '</div>') +
      '</div></div>';
    $('ap-work').querySelectorAll('form').forEach(function (f) { f.onsubmit = function (e) { e.preventDefault(); go(+f.dataset.n); }; });
  }
  function go(n) {
    var c = cur, s = S[c.id], total = 10 * c.lens;
    if (n !== s.step) return;
    keep();
    function no(t) { s.miss++; s.say[n - 1] = t; draw(); var e = $(n === 1 ? 'w1' : 'n1'); if (e) e.focus(); }
    function yes(t) { s.miss = 0; s.say[n - 1] = t; s.step++; draw(); var e = s.step === 2 ? $('n1') : s.step === 3 ? $('ap-work').querySelector('[data-n="3"] button') : null; if (e) e.focus(); }
    if (n === 1) {
      var p = part(s.v[0]), q = part(s.v[1]);
      if (!s.v[0].trim() || !s.v[1].trim()) return no('Fill in both boxes.');
      if (!p || !q || p === q) return no(s.miss ? 'Size it appears = <b>Actual size × Total magnification</b>. Write it in the boxes.' : '<b>Not yet.</b> One box is how big the cell really is. The other is how many times larger the microscope makes it look.');
      s.first = p;
      return yes('<b>Yes.</b> Now put a number in place of each word.');
    }
    if (n === 2) {
      var x = num(s.v[2]), y = num(s.v[3]), act = s.first === 'act' ? x : y, tot = s.first === 'act' ? y : x;
      if (isNaN(x) || isNaN(y)) return no('Type a number in both boxes.');
      if (act === total && tot === c.size) return no('<b>Right numbers, wrong places.</b> Put each number under its own word.');
      if (act !== c.size) return no('<b>Check the actual size.</b> Read the question again: how ' + c.dim + ' is the cell really?');
      if (tot === c.lens) return no('<b>' + c.lens + ' is only the objective lens.</b> Total magnification = Ocular × Objective = 10 × ' + c.lens + '.');
      if (tot !== total) return no('<b>Check the total magnification.</b> Ocular × Objective = 10 × ' + c.lens + '.');
      return yes('<b>Yes.</b> Now press Calculate.');
    }
    learningState.questionsAnswered.mag2 = true;
    $('btn-mag').disabled = false; $('btn-mag').textContent = 'Continue to Resolution →';
    if (learningState.questionsAnswered.mag1) updateChip('magnification');
    updateProgress();
    yes(c.size + ' mm × ' + total + ' = <b>' + +(c.size * total).toPrecision(6) + ' mm</b>. It appears ' + total + ' times larger than it really is.');
  }
  $('ap-start').onclick = function () { show(cur ? cur.id : 'cheek'); $('w1').focus({ preventScroll: true }); };
  $('ap-again').onclick = function () { if (cur) keep(); face(true); };
})();
