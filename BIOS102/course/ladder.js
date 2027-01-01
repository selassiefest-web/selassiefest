/* Week 1's lesson: phylogeny, and Domain to Species by heart (Stephen, Dec 29, 2026). Learn it, predict and recite, stack it, which is wider.
   The human is the worked example; students may use the known sentences or write their own.
   Ladder({ host, saved: {best, mastered, stack, own: []}, keep(saved), miss(), only: 'recite' }) */
(function () {
  'use strict';
  var RANKS = ['Domain', 'Kingdom', 'Phylum', 'Class', 'Order', 'Family', 'Genus', 'Species'];
  var HUMAN = ['Eukarya', 'Animalia', 'Chordata', 'Mammalia', 'Primates', 'Hominidae', 'Homo', 'Homo sapiens'];
  var KNOWN = ['Dear King Philip Came Over For Good Soup.', 'Did King Philip Come Over For Good Spaghetti?', 'Do Keep Ponds Clean Or Frogs Get Sick.'];
  var TREE = '<svg viewBox="0 0 420 190" role="img" aria-label="Tree of the three domains. One common ancestor splits into Bacteria and a second branch, which then splits into Archaea and Eukarya." style="width:100%;height:auto">' +
    '<g fill="none" stroke="#1b4d3e" stroke-width="4"><path d="M10 115H80M80 35V150M80 35H290M80 150H180M180 110V170M180 110H290M180 170H290"/></g>' +
    '<g font-size="18" font-weight="700" fill="#000"><text x="298" y="41">Bacteria</text><text x="298" y="116">Archaea</text><text x="298" y="176">Eukarya (you)</text><text x="4" y="105" font-size="16">ancestor</text></g>' +
    '</svg>';
  // Campbell Biology, Figure 1.13: picture, domain, what it is
  var SHOTS = [['bacteria', 'Bacteria', 'Rod-shaped bacteria'], ['archaea', 'Archaea', 'Archaea'], ['plant', 'Eukarya', 'Kingdom Plantae'], ['fungus', 'Eukarya', 'Kingdom Fungi'], ['animal', 'Eukarya', 'Kingdom Animalia'], ['protist', 'Eukarya', 'Protists']];
  var CREDIT = '<small>Figure 1.13, Campbell Biology. © 2017 Pearson Education, Inc.</small>';
  function pic(name, alt) { return '<img src="/BIOS102/img/domains/' + name + '.jpg" alt="' + alt + '" loading="lazy">'; }

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function mix(list) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  window.Ladder = function (o) {
    var v = o.saved || {}, tab = o.only || 'learn', named = null, guess = null, result = null, typed = [], stack = null, pair = null, streak = 0;
    function status() { return v.mastered ? '✓ You have said all 8 from a blank page' + (v.sure ? '.' : '. Now do it again tomorrow.') : '★ Not yet yours: you need all 8, in order, from a blank page.'; }

    function italic(i) { return i > 5 ? '<i>' + HUMAN[i] + '</i>' : HUMAN[i]; }
    function mine() { var w = v.own || []; return RANKS.every(function (r, i) { return w[i]; }) ? RANKS.map(function (r, i) { return w[i]; }).join(' ') : ''; }
    function learn() {
      return '<div class="one"><h2>What is phylogeny?</h2><p><b>Phylogeny</b> is the evolutionary history of living things: who shares which ancestor.</p><p>Classification follows it.</p></div>' +
        '<div class="one"><h2>Why learn the order?</h2><p>Every lab from here on is filed on this ladder, from Domain to Species.</p><p>Know the order, and you know where each specimen belongs.</p></div>' +
        '<div class="one"><h2>You, a human, from widest to narrowest</h2><ol class="rungs">' + RANKS.map(function (r, i) {
          return '<li style="width:' + (100 - i * 6) + '%"><b>' + r + '</b><span>' + italic(i) + '</span></li>';
        }).join('') + '</ol></div>' +
        '<div class="one"><h2>How close are you to a frog?</h2><p>A frog matches you in Domain, Kingdom and Phylum, then parts at Class.</p><p><b>The more rungs two organisms share, the more recent their common ancestor.</b></p></div>' +
        '<div class="one"><h2>Sentences that hold the order</h2><ul>' + KNOWN.map(function (k) { return '<li>' + k + '</li>'; }).join('') + (mine() ? '<li><b>Yours:</b> ' + esc(mine()) + '</li>' : '') + '</ul>' +
        '</div><div class="one"><h2>The three domains</h2>' + TREE + '<p>Archaea share a more recent ancestor with you than with Bacteria. Bacteria and Archaea are both prokaryotes.</p></div>';
    }
    function domains() {
      if (!named) named = { order: mix(SHOTS.map(function (x, i) { return i; })), got: {}, note: {} };
      var left = SHOTS.length - Object.keys(named.got).length;
      if (!named.play) return '<figure class="threed">' + pic('all', 'The three domains: Bacteria, Archaea and Eukarya, with plants, fungi, animals and protists') + '<figcaption>' + CREDIT + '</figcaption></figure><p><button type="button" class="go" data-play>I have it: cover the figure and test me</button></p>';
      var now = named.order.filter(function (i) { return !named.got[i]; })[0];
      if (named.last !== undefined && !named.seen) now = named.last;
      return '<div class="one" data-part="domains"><h2>Which domain?</h2><p>' + (left ? left + ' to go.' : 'All named. Bacteria and Archaea look alike, both prokaryotes, yet they are two domains.') + '</p><div class="shots">' + (now === undefined ? [] : [now]).map(function (i) {
          var x = SHOTS[i], done = named.got[i];
          return '<figure>' + pic(x[0], 'A specimen to place in its domain') + (done ? '<figcaption><b>' + x[1] + '</b> · ' + x[2] + '</figcaption>' : '<p class="wpick">' + ['Bacteria', 'Archaea', 'Eukarya'].map(function (d) { return '<button type="button" data-shot="' + i + '" data-dom="' + d + '">' + d + '</button>'; }).join('') + '</p><p class="wsay" role="status">' + (named.note[i] || '') + '</p>') + '</figure>';
        }).join('') + '</div><p>' + (named.last !== undefined && !named.seen && left ? '<button type="button" class="go" data-nextshot>Next picture</button> ' : '') + '<button type="button" data-reshot>Look at the figure again</button></p>' + CREDIT + '</div>';
    }
    function own() {
      return '<p>Make your own: sillier is better. One word for each letter.</p><div class="own">' + RANKS.map(function (r, i) {
        var w = (v.own || [])[i] || '';
        return '<label><b>' + r.charAt(0) + '</b><input type="text" data-own="' + i + '" value="' + esc(w) + '" aria-label="Your word for ' + r + '" autocomplete="off"><span>' + r + ' · ' + italic(i) + '</span></label>';
      }).join('') + '</div><p class="key" role="status" id="yours">' + (mine() ? '“' + esc(mine()) + '” Say it three times, then test yourself.' : 'Fill all eight.') + '</p><p><button type="button" class="go" data-tab="recite">Test me from blank</button></p>';
    }
    function recite() {
      var h = '';
      if (guess === null) return '<p class="q">Before you try: how many of the 8 can you write, in order, right now?</p><p class="wpick">' + [0, 1, 2, 3, 4, 5, 6, 7, 8].map(function (i) { return '<button type="button" data-guess="' + i + '">' + i + '</button>'; }).join('') + '</p>';
      h += '<p>You predicted <b>' + guess + '</b>. Widest first. Say each one aloud as you type it.</p><form class="recite">' + RANKS.map(function (r, i) {
        var cls = result === null ? '' : typed[i] === r.toLowerCase() ? 'yes' : 'no';
        return '<label class="' + cls + '">' + (i + 1) + '. <input type="text" data-r="' + i + '" autocomplete="off" autocapitalize="off" spellcheck="false" value="' + esc(typed[i] || '') + '"' + (result === null ? '' : ' readonly') + '>' + (cls === 'no' ? ' <b>' + r + '</b>' : '') + '</label>';
      }).join('') + (result === null ? '<button class="go">Check</button>' : '') + '</form>';
      if (result !== null) {
        var judge = result === guess ? 'Your prediction was exact: you know what you know.' : guess > result ? 'You predicted ' + (guess - result) + ' more than you had. Reading it felt like knowing it. It is not yet.' : 'You had more than you thought. Say it once more and trust it.';
        h += '<div class="key" role="status"><b>' + result + ' of 8.</b> ' + judge + (result === 8 ? ' All 8 from blank.' : ' Read your reds aloud, then start from an empty page.') + '</div><p><button type="button" class="go" data-fresh>Empty page, again</button></p>';
      }
      return h;
    }
    function stacked() {
      if (!stack) stack = { list: RANKS, left: mix(RANKS), got: 0, slips: 0, from: 0 };
      var human = stack.list === HUMAN;
      if (stack.got === 8) return '<p class="q">Stacked in ' + stack.secs + ' seconds with ' + stack.slips + ' slip' + (stack.slips === 1 ? '' : 's') + '.' + (v.stack ? ' Best clean run: ' + v.stack + ' s.' : '') + '</p><p><button type="button" class="go" data-restack>Again, faster</button> <button type="button" data-human>' + (human ? 'Stack a human again' : 'Now stack a human: Eukarya to Homo sapiens') + '</button></p>';
      return '<p>' + (human ? 'Now the human. Tap' : 'Tap them') + ' from widest to narrowest. The clock starts at your first tap.</p><ol class="built">' + stack.list.slice(0, stack.got).map(function (r) { return '<li>' + r + '</li>'; }).join('') + '</ol><p class="wpick">' + stack.left.map(function (r) { return '<button type="button" data-stack="' + r + '">' + r + '</button>'; }).join('') + '</p><p class="wsay" role="status">' + (stack.note || '') + '</p>';
    }
    function wider() {
      if (!pair) { var two = mix(RANKS).slice(0, 2); pair = { two: two }; }
      return '<p class="q">Which one holds more kinds of organisms?</p><p class="wpick">' + pair.two.map(function (r) { return '<button type="button" data-wide="' + r + '">' + r + '</button>'; }).join('') + '</p><p class="wsay" role="status">' + (pair.note || '') + '</p><p>In a row without a miss: <b>' + streak + '</b> (get to 10).</p>';
    }
    function draw() {
      var tabs = [['learn', '1. Learn it'], ['domains', '2. Three domains'], ['own', '3. Your sentence'], ['recite', '4. Predict and recite'], ['stack', '5. Stack it'], ['wider', '6. Which is wider?']];
      // every part is drawn; deck.js shows one of them at a time
      var of = { learn: learn, domains: domains, own: own, recite: recite, stack: stacked, wider: wider };
      o.host.innerHTML = '<section class="ladder">' + (o.only ? '<div class="card one"><h2>Still yours? Domain to Species, one week on</h2>' + recite() + '</div>' : tabs.map(function (t) {
        return t[0] === 'learn' || (t[0] === 'domains' && named && named.play) ? of[t[0]]() : '<div class="one" data-part="' + t[0] + '"><h2>' + t[1].replace(/^\d+\. /, '') + '</h2>' + (t[0] === 'recite' ? '<p class="status"><b>' + status() + '</b></p>' : '') + of[t[0]]() + '</div>';
      }).join('')) + '</section>';
    }
    o.host.oninput = function (e) {
      var i = e.target.getAttribute('data-r'), k = e.target.getAttribute('data-own');
      if (i !== null) typed[+i] = e.target.value;
      if (k === null) return;
      var w = e.target.value.trim(), fits = !w || w.charAt(0).toUpperCase() === RANKS[+k].charAt(0);
      v.own = v.own || []; v.own[+k] = fits ? w : ''; o.keep(v);
      o.host.querySelector('#yours').textContent = !fits ? 'That word needs to start with ' + RANKS[+k].charAt(0) + '.' : mine() ? '“' + mine() + '” Say it three times, then test yourself.' : 'Fill all eight.';
    };
    o.host.onsubmit = function (e) {
      e.preventDefault();
      typed = RANKS.map(function (r, i) { return String(typed[i] || '').trim().toLowerCase(); });
      result = RANKS.filter(function (r, i) { return typed[i] === r.toLowerCase(); }).length;
      v.best = Math.max(v.best || 0, result);
      if (result === 8) { v.sure = v.mastered && v.mastered !== new Date().toDateString(); v.mastered = new Date().toDateString(); } else o.miss();
      o.keep(v); draw();
    };
    o.host.onclick = function (e) {
      var b = e.target.closest('button'); if (!b || (b.type === 'submit' && b.closest('form'))) return;
      var d = b.dataset;
      if (d.tab) { guess = result = null; typed = []; draw(); var part = o.host.querySelector('[data-part="' + d.tab + '"]'); if (window.Deck && part) window.Deck.to(part); return; }
      else if (d.shot !== undefined) {
        var shot = SHOTS[+d.shot];
        if (d.dom === shot[1]) { named.got[d.shot] = 1; named.last = +d.shot; named.seen = false; }
        else { named.note[d.shot] = shot[1] === 'Eukarya' ? 'Look at the size and the parts: these cells have nuclei.' : d.dom === 'Eukarya' ? 'No nucleus here: it is a prokaryote.' : 'The other prokaryote domain. Looks alone rarely separate them; learn this picture.'; o.miss(); }
      }
      else if (b.hasAttribute('data-reshot')) named = null;
      else if (b.hasAttribute('data-play')) named.play = true;
      else if (b.hasAttribute('data-nextshot')) named.seen = true;
      else if (d.guess !== undefined) guess = +d.guess;
      else if (b.hasAttribute('data-fresh')) { guess = result = null; typed = []; }
      else if (b.hasAttribute('data-restack')) stack = null;
      else if (b.hasAttribute('data-human')) stack = { list: HUMAN, left: mix(HUMAN), got: 0, slips: 0, from: 0 };
      else if (d.stack) {
        if (!stack.from) stack.from = Date.now();
        if (d.stack === stack.list[stack.got]) {
          stack.left.splice(stack.left.indexOf(d.stack), 1); stack.got++; stack.note = '';
          if (stack.got === 8) { stack.secs = Math.round((Date.now() - stack.from) / 100) / 10; if (stack.list === RANKS && !stack.slips && (!v.stack || stack.secs < v.stack)) { v.stack = stack.secs; o.keep(v); } }
        } else { stack.slips++; stack.note = d.stack + ' comes later. Say the line from the top again.'; }
      } else if (d.wide) {
        var right = pair.two.slice().sort(function (a, c) { return RANKS.indexOf(a) - RANKS.indexOf(c); })[0];
        if (d.wide === right) { streak++; pair = { two: mix(RANKS).slice(0, 2), note: streak >= 10 ? '10 in a row.' : 'Yes: ' + right + ' is wider.' }; }
        else { streak = 0; pair.note = 'Not this one. ' + right + ' is higher on the ladder, so it holds more.'; }
      } else return;
      draw();
    };
    draw();
  };
})();
