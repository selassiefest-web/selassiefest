/* One In-Lab station, one action per screen (BIOS101's bench pattern).
   Data: window.BENCH[week][station code] = [steps] (bench-1.js). Step types:
     guess {id, q, opts}            say how sure; saved, never marked
     cmp   {of}                     the guess again: did it match?
     act   {head, say, page, btn}   one thing to do, in the manual's words (list: tick each first)
     draw  {say, page}              the sketch pad; the picture opens only after there is a drawing, to compare
     ask   {id, head, q, page, key, keyFrom, card, open}   write, say how sure, then compare (open: an observation, no right answer)
           with check: [[idea, pattern, hint]] the typed words are read: ideas found, a hint for each one missing, another try, then the key.
           trap: [[pattern, what to rethink]]; src: [label, url]. The patterns only look for words, so the student has the last say.
     must  {}                       the heterocyst check
     coach {}                       ask for the coach (coach.js)
     timer {head, times: [[name, minutes]]}   countdowns that keep running if the page is reloaded
     look  {say}                    what is still unsure
   LabFlow({ host, steps, state, save(), draw(el), tried(), pictures(), aim, must(el), miss(card), finish(), next }) */
(function () {
  'use strict';
  var SURE = ['Guessing', 'I think so', 'Sure'];
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  window.LabFlow = function (o) {
    var steps = o.steps, S = o.state;
    S.done = S.done || {}; S.ans = S.ans || {}; S.sure = S.sure || {}; S.had = S.had || {}; S.tick = S.tick || {}; S.cmp = S.cmp || {}; S.look = S.look || {};
    var at = Math.min(Math.max(S.at || 0, 0), steps.length - 1);
    function id(k) { return steps[k].id || steps[k].type + k; }
    function quote(say, page) {
      return [].concat(say || []).map(function (t) { return '<blockquote class="manual">' + esc(t) + '</blockquote>'; }).join('') + (page ? '<p class="mpage">Lab manual p. ' + page + '</p>' : '');
    }
    function choices(list, attr, on) {
      return '<p class="wpick">' + list.map(function (t, k) { return '<button type="button" ' + attr + '="' + k + '" aria-pressed="' + (on === k) + '">' + esc(t) + '</button>'; }).join('') + '</p>';
    }
    function go(k) { at = Math.min(Math.max(k, 0), steps.length - 1); S.at = at; o.save(); show(); window.scrollTo(0, 0); }
    function pass() { S.done[id(at)] = 1; if (at === steps.length - 1) { S.finished = 1; o.save(); o.finish(); show(); } else go(at + 1); }

    // ---- typed answers that are read (x.check). S.look[step] = { n: tries, text: what was read, first: right first time, open: key shown } ----
    // the ideas and word patterns are in the database (x.check is a marker): undefined until they are fetched
    function spec(x) {
      var k = keyNow(x.check);
      return k && { check: k.c.map(function (c) { return [c[0], new RegExp(c[1], c[2]), c[3]]; }), trap: (k.t || []).map(function (t) { return [new RegExp(t[0], t[1]), t[2]]; }) };
    }
    function read(K, text) {
      var has = K.check.map(function (c) { return c[1].test(text); });
      var traps = K.trap.filter(function (t) { return t[0].test(text); });
      return { has: has, traps: traps, all: has.every(Boolean) && !traps.length };
    }
    function look(x, key) {
      var L = S.look[key] = S.look[key] || { n: 0 };
      L.n++; L.text = String(S.ans[key] || ''); var ok = read(spec(x), L.text).all;
      if (L.n === 1) L.first = ok ? 1 : 0;
      if (ok) reveal(x, key, 1); else o.save();
    }
    function reveal(x, key, had) {
      var L = S.look[key]; L.open = 1; S.had[key] = had;
      if (!L.first) o.miss(x.card || x.id);
      o.save();
    }
    function checked(x, key) {
      var L = S.look[key], open = L && L.open, sure = S.sure[key];
      var h = '<p class="q">' + esc(x.q) + '</p><textarea data-ans aria-label="Your answer" placeholder="Write it in your own words first."' + (open ? ' readonly' : '') + '>' + esc(S.ans[key] || '') + '</textarea>';
      if (!L || sure === undefined) return h + '<p>How sure are you? Your answer is checked next.</p>' + choices(SURE, 'data-conf') + '<div class="hint say" role="status"></div>';
      var chk = spec(x);
      if (!chk) return h + '<div class="hint say" role="status" data-loadkey>Opening the key…</div>';
      var r = read(chk, L.text);
      h += '<div class="key" role="status"><p><b>What the checker found in your words</b></p><ul>' + chk.check.map(function (c, k) {
        return '<li>' + (r.has[k] ? '✓ ' + esc(c[0]) : '○ ' + esc(c[0]) + (open ? ' (not found)' : '. <b>Hint:</b> ' + esc(c[2]))) + '</li>';
      }).join('') + r.traps.map(function (t) { return '<li>⚠ ' + esc(t[1]) + '</li>'; }).join('') + '</ul></div>';
      if (!open) return h + '<p>Change or add to your answer, then check it again.</p><p><button type="button" class="go" data-recheck>Check again</button> <button type="button" data-reveal>Show me the answer</button></p><div class="hint say" role="status"></div>';
      var had = S.had[key];
      var say = L.first ? (sure === 2 ? 'You were sure, and your words had it.' : 'Your words had it. You knew more than you thought.')
        : had ? 'You got there after ' + (L.n > 1 ? 'a hint' : 'comparing') + '. ' + (sure === 2 ? 'You were sure at first, so this is one to remember.' : 'It comes back in Review.')
        : sure === 2 ? 'You were sure, and something was missing. This is the one to remember. It comes back in Review.' : 'Good to find out now. It comes back in Review.';
      var K = keyNow(x.key); // the key is a marker in the file: show what the database sent, or fetch it first
      return h + (K === undefined ? '<div class="hint say" role="status" data-loadkey>Opening the key…</div>' : '<div class="key"><p><b>One good answer</b></p>' + [].concat(K).map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('') + (x.src ? '<p class="mpage">Source: <a href="' + esc(x.src[1]) + '" target="_blank" rel="noopener">' + esc(x.src[0]) + '</a></p>' : '') + '</div>') + '<p class="wsay">' + say + '</p>' +
        '<p>Cover the answer. Say it out loud once, with the reason.</p><p><button type="button" class="go" data-did>I said it: next</button>' + (had ? '' : ' <button type="button" data-prove>Cover the key and show me</button>') + '</p>';
    }

    // "I am not sure" already says how sure: no second question
    function unsure(x, k) { return /not sure/i.test(x.opts[k]); }
    function body(x) {
      var key = id(at);
      if (x.type === 'ask' && x.check) return checked(x, key);
      if (x.type === 'guess') return '<p class="q">' + esc(x.q) + '</p>' + choices(x.opts, 'data-guess', S.ans[key]) + (S.ans[key] === undefined || unsure(x, S.ans[key]) ? '<p class="hint">A wrong guess helps too. You check it at the end.</p>' : '<p>How sure are you?</p>' + choices(SURE, 'data-gsure', S.sure[key]));
      if (x.type === 'cmp') {
        var g = steps.map(function (s, k) { return id(k); }).indexOf(x.of), was = S.ans[x.of];
        return '<p>Before you looked, you were asked:</p><p class="q">' + esc(steps[g].q) + '</p><p>' + (was === undefined ? 'You did not guess.' : 'You guessed: <b>' + esc(steps[g].opts[was]) + '</b>' + (S.sure[x.of] === undefined ? '' : ' (' + ['guessing', 'I thought so', 'sure'][S.sure[x.of]] + ')')) + '</p><p>' + (was === undefined ? 'Now that you have looked, can you answer it?' : 'Did it match what you saw?') + '</p>' + choices(was === undefined ? ['Yes, I saw the answer', 'What I saw surprised me', 'I could not tell'] : ['It matched', 'It surprised me', 'I could not tell'], 'data-cmp', S.ans[key]);
      }
      if (x.type === 'act') return quote(x.say, x.page) + (x.list ? '<ul class="tick">' + x.list.map(function (t, k) { return '<li><label><input type="checkbox" data-have="' + k + '"' + (S.tick[key + '.' + k] ? ' checked' : '') + '>' + esc(t) + '</label></li>'; }).join('') + '</ul>' : '') + '<p><button type="button" class="go" data-did>' + esc(x.btn || 'Done') + '</button></p>';
      if (x.type === 'draw') {
        if (!S.cmp[key]) return quote(x.say, x.page) + '<div id="drawhost"></div><p><button type="button" class="go" data-compare>My sketch is labeled: compare it</button></p><div class="hint say" role="status"></div>';
        return quote(x.say, x.page) + '<div id="drawhost"></div><p class="q">Now compare. Find each labeled part on the picture and on your drawing.</p>' + (o.pictures ? o.pictures() : '') + '<p>Fix your drawing if you need to. Say out loud what tells this apart from the thing you might mix it up with.</p><p>How is your drawing now?</p>' + choices(['It matched', 'I fixed it', 'Something still differs'], 'data-drawn', S.ans[key]);
      }
      if (x.type === 'ask') {
        var sure = S.sure[key], h = (x.page ? '<blockquote class="manual">' + esc(x.q) + '</blockquote><p class="mpage">Lab manual p. ' + x.page + '</p>' : '<p class="q">' + esc(x.q) + '</p>') + '<textarea data-ans aria-label="Your answer" placeholder="Write it in your own words first."' + (sure === undefined ? '' : ' readonly') + '>' + esc(S.ans[key] || '') + '</textarea>';
        if (!x.key) { var led = guideFor(x.q); return h + (led ? led.open + '<p class="hint">' + led.check + ' Saved in My Sheet.</p>' : '<p class="hint">' + esc(x.note || 'Saved in My Sheet.') + '</p>') + '<p><button type="button" class="go" data-save>Save and go on</button></p><div class="hint say" role="status"></div>'; }
        if (sure === undefined) return h + '<p>How sure are you?</p>' + choices(SURE, 'data-conf') + '<div class="hint say" role="status"></div>';
        var K = keyNow(x.key);
        if (K === undefined) return h + '<div class="hint say" role="status" data-loadkey>Opening the key…</div><p><button type="button" data-prove>Cover the key and show me</button></p>';
        h += '<div class="key"><p class="mpage">' + esc(x.keyFrom || 'Compare') + '</p>' + [].concat(K).map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('') + '</div>';
        if (x.open) return h + '<p><button type="button" class="go" data-did>Next</button></p>';
        var had = S.had[key];
        var v = judge(S.ans[key], K, x.q), tried = (S.tried = S.tried || {})[key];
        if (v.copied) return h + '<p class="note">That is copied from the key. Say it your own way.</p><p><button type="button" class="go" data-prove>Cover the key and show me</button> <button type="button" data-did>Move on</button></p>';
        var now = v.ok && !tried ? 1 : 0;
        if (had !== now) { S.had[key] = now; if (!now && x.key) o.miss(x.card || x.id); o.save(); }
        return h + judgeWords(v, sure === 2 ? true : sure === 0 ? false : undefined) + '<p>' + (v.ok ? '<button type="button" class="go" data-did>Next</button>' : '<button type="button" class="go" data-prove>Cover the key and show me</button> <button type="button" data-did>Move on, and leave this open</button>') + '</p>';
      }
      if (x.type === 'table') return quote(x.say, x.page) + '<div class="tblwrap"><table><tr><th>' + esc(x.corner || '') + '</th>' + x.cols.map(function (c) { return '<th>' + esc(c) + '</th>'; }).join('') + '</tr>' + x.rows.map(function (r, a) {
        return '<tr><th>' + esc(r) + '</th>' + x.cols.map(function (c, b) { var cell = key + '.' + a + '-' + b; return '<td><input type="text" data-cell="' + cell + '" value="' + esc(S.ans[cell] || '') + '" aria-label="' + esc(r + ', ' + c) + '"></td>'; }).join('') + '</tr>';
      }).join('') + '</table></div><p><button type="button" class="go" data-did>Next</button></p>';
      if (x.type === 'chi') return '<div id="chihost"></div><p><button type="button" class="go" data-did>Chi-square done: next part</button></p>';
      if (x.type === 'timer') return quote(x.say, x.page) + '<p class="wpick">' + x.times.map(function (t, k) { return '<button type="button" data-timer="' + k + '">' + esc(t[0]) + ': ' + t[1] + ' min</button>'; }).join('') + '</p><p class="q" data-clock role="timer"></p><p><button type="button" class="go" data-did>Next</button></p>';
      if (x.type === 'coach') return '<div id="coachhost"></div><p><button type="button" class="go" data-did>Next</button></p>';
      if (x.type === 'must') return '<div id="musthost"></div><p><button type="button" class="go" data-did>Next</button></p>';
      var open = [];
      steps.forEach(function (s, k) {
        if (k === at) return;
        var i = id(k), what = s.head || { cmp: 'Check your guess', draw: 'Sketch at the microscope', must: 'Look again', table: 'Record it', chi: 'Chi-square', coach: 'Coach check' }[s.type] || s.q;
        if (!S.done[i]) open.push([k, what, 'not done']);
        else if (s.type === 'ask' && !s.open && s.key && !S.had[i]) open.push([k, what, 'not yet']);
        else if (s.type === 'ask' && S.sure[i] === 0) open.push([k, what, 'you were guessing']);
        else if (s.type === 'draw' && S.had[i] === 0) open.push([k, what, 'something still differs']);
        else if (s.type === 'coach' && o.coached && o.coached() !== 'passed') open.push([k, what, 'not passed yet']);
      });
      return (o.aim ? '<p class="q">Without looking, can you ' + esc(o.aim.replace(/\.$/, '')) + '?</p>' : '') + calibrate() + (x.say ? quote(x.say, x.page) : '') + (open.length ? '<p><b>Still open. Tap one to go back.</b></p><ul>' + open.map(function (r) { return '<li><button type="button" class="linkish" data-goto="' + r[0] + '">' + esc(r[1]) + '</button> (' + r[2] + ')</li>'; }).join('') + '</ul>' : '<p><b>Every step is done and nothing is marked unsure.</b></p>') +
        '<p>' + esc(x.prompt || 'Say out loud: what did you see that you did not expect?') + '</p><p>' + (S.finished ? '<b role="status">Finished ✓</b> ' + o.next : '<button type="button" class="go" data-did>Finish this station</button>') + '</p>';
    }

    // how sure against how it went, and one thing to work on
    function calibrate() {
      var n = 0, right = 0, sureMissed = null, unsureRight = 0;
      steps.forEach(function (s, k) {
        var i = id(k);
        if (s.type !== 'ask' || s.open || !s.key || S.had[i] === undefined || S.sure[i] === undefined) return;
        n++; right += S.had[i] ? 1 : 0;
        if (S.sure[i] === 2 && !S.had[i] && sureMissed === null) sureMissed = s.head || s.q;
        if (S.sure[i] === 0 && S.had[i]) unsureRight++;
      });
      if (!n) return '';
      return '<p><b>Your answers had it ' + right + ' of ' + n + ' times.</b> ' + (sureMissed !== null ? 'You were sure and it did not match: ' + esc(sureMissed) + '. Cover the key, say the answer again from memory, then check.' : unsureRight ? 'You knew more than you thought on ' + unsureRight + '. Say the reason out loud to make it stick.' : right < n ? 'Go back to one you missed and say why the key is right.' : 'Your confidence matched what you knew.') + '</p>';
    }

    function show() {
      var x = steps[at], key = id(at);
      var head = x.head || { guess: 'Guess first', cmp: 'Check your guess', draw: 'Sketch at the microscope', must: 'Look again', table: 'Record it', chi: 'Chi-square', coach: 'Show your coach', look: 'Before you leave' }[x.type] || '';
      o.host.innerHTML = '<div class="flow"><p class="where">Part ' + (at + 1) + ' of ' + steps.length + (o.aim && !at ? ' · Goal: ' + esc(o.aim) : '') + '</p><div class="bar" aria-hidden="true">' + steps.map(function (s, k) { return '<i class="' + (k === at ? 'now' : S.done[id(k)] ? 'did' : '') + '"></i>'; }).join('') + '</div>' +
        '<section class="card step"><h3>' + esc(head) + '</h3>' + body(x) + '</section>' +
        '<p class="line"><button type="button" data-fback' + (at ? '' : ' disabled') + '>Back</button>' + (at < steps.length - 1 ? '<button type="button" data-flater>Skip to part ' + (at + 2) + '</button>' : '') + '</p></div>';
      var q = function (s) { return o.host.querySelector(s); };
      var each = function (s, fn) { o.host.querySelectorAll(s).forEach(fn); };
      var step = q('.step');
      if (x.type === 'draw') o.draw(q('#drawhost'));
      if (q('[data-compare]')) q('[data-compare]').onclick = function () {
        if (o.tried && !o.tried()) { q('.say').textContent = 'Draw it first. On paper? Tap On paper, then tap each part you drew.'; return; }
        S.cmp[key] = 1; o.save(); show();
      };
      each('[data-drawn]', function (b) { b.onclick = function () { S.ans[key] = +b.dataset.drawn; S.had[key] = S.ans[key] === 2 ? 0 : 1; if (o.compared) o.compared(S.had[key]); pass(); }; });
      if (x.type === 'must') o.must(q('#musthost'));
      if (x.type === 'coach') o.coach(q('#coachhost'));
      if (x.type === 'timer') {
        var clock = q('[data-clock]');
        var tock = function () {
          var run = S.ans[key];
          if (!run) return;
          var left = Math.max(0, Math.round((run.end - Date.now()) / 1000));
          clock.textContent = x.times[run.k][0] + ': ' + (left ? Math.floor(left / 60) + ':' + ('0' + left % 60).slice(-2) : 'time is up');
        };
        each('[data-timer]', function (b) { b.onclick = function () { var k = +b.dataset.timer; S.ans[key] = { k: k, end: Date.now() + x.times[k][1] * 60000 }; o.save(); tock(); }; });
        tock();
        var id_ = setInterval(function () { if (!clock.isConnected) clearInterval(id_); else tock(); }, 500);
      }
      if (x.type === 'chi') o.chi(q('#chihost'));
      each('[data-cell]', function (c) { c.oninput = function () { S.ans[c.dataset.cell] = c.value; o.save(); }; });
      if (q('[data-save]')) q('[data-save]').onclick = function () {
        var bad = tryProblem(S.ans[key], x.q, tryTopic(0, x.q));
        if (bad) { q('.say').innerHTML = tryHelp(bad, x.q, (parseInt(new URLSearchParams(location.search).get('w'), 10) || 1), (x.page || (String(x.keyFrom || '').match(/p\. (\d+)/) || [])[1]), true); q('[data-ans]').focus(); return; }
        pass();
      };
      q('[data-fback]').onclick = function () { go(at - 1); };
      if (q('[data-flater]')) q('[data-flater]').onclick = function () { go(at + 1); };
      // the step's own buttons only: the sketch pad and the heterocyst check have theirs
      each('.step > p [data-did]', function (b) { b.onclick = pass; });
      each('[data-guess]', function (b) { b.onclick = function () { S.ans[key] = +b.dataset.guess; if (unsure(x, S.ans[key])) { delete S.sure[key]; pass(); } else { o.save(); show(); } }; });
      each('[data-gsure]', function (b) { b.onclick = function () { S.sure[key] = +b.dataset.gsure; pass(); }; });
      each('[data-cmp]', function (b) { b.onclick = function () { S.ans[key] = +b.dataset.cmp; pass(); }; });
      each('[data-have]', function (c) { c.onchange = function () { S.tick[key + '.' + c.dataset.have] = c.checked; o.save(); }; });
      each('[data-goto]', function (b) { b.onclick = function () { go(+b.dataset.goto); }; });
      if (q('[data-ans]')) q('[data-ans]').oninput = function () { S.ans[key] = this.value; o.save(); };
      each('[data-conf]', function (b) {
        b.onclick = function () {
          var bad = tryProblem(S.ans[key], x.q, tryTopic(0));
          if (bad) { step.querySelector('.say').innerHTML = tryHelp(bad, x.q, (parseInt(new URLSearchParams(location.search).get('w'), 10) || 1), (x.page || (String(x.keyFrom || '').match(/p\. (\d+)/) || [])[1]), true); q('[data-ans]').focus(); return; }
          var sure = +b.dataset.conf, go2 = function () { S.sure[key] = sure; if (x.check) look(x, key); o.save(); show(); };
          if (!x.key) return go2();
          Promise.all([openKey(x.key, S.ans[key]), x.check && openKey(x.check, S.ans[key])]).then(go2, function (e) { step.querySelector('.say').textContent = e.message; });
        };
      });
      if (q('[data-loadkey]')) Promise.all([openKey(x.key, S.ans[key]), x.check && openKey(x.check, S.ans[key])]).then(function () { if (q('[data-loadkey]')) show(); }, function (e) { var say = q('[data-loadkey]'); if (say) say.textContent = e.message; });
      if (q('[data-recheck]')) q('[data-recheck]').onclick = function () {
        if (String(S.ans[key] || '') === S.look[key].text) { q('.say').textContent = 'Change or add something first, or tap Show me the answer.'; q('[data-ans]').focus(); return; }
        openKey(x.check, S.ans[key]).then(function () { look(x, key); show(); }, function (e) { q('.say').textContent = e.message; });
      };
      if (q('[data-reveal]')) q('[data-reveal]').onclick = function () { reveal(x, key, 0); show(); };
      if (q('[data-prove]')) q('[data-prove]').onclick = function () { (S.tried = S.tried || {})[key] = 1; delete S.sure[key]; delete S.had[key]; if (S.look) delete S.look[key]; S.ans[key] = ''; o.save(); show(); };
      each('[data-had]', function (b) {
        b.onclick = function () { S.had[key] = b.dataset.had === '0' ? 1 : 0; if (!S.had[key] && x.key) o.miss(x.card || x.id); o.save(); show(); };
      });
    }
    show();
  };
})();
