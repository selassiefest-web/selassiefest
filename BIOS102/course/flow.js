/* One In-Lab station, one action per screen (BIOS101's bench pattern).
   Data: window.BENCH[week][station code] = [steps] (bench-1.js). Step types:
     guess {id, q, opts}            saved, never marked
     cmp   {of}                     the guess again: did it match?
     act   {head, say, page, btn}   one thing to do, in the manual's words (list: tick each first)
     draw  {say, page}              the sketch pad
     ask   {id, head, q, page, key, keyFrom, card, open}   write, say how sure, then compare (open: an observation, no right answer)
     must  {}                       the heterocyst check
     look  {say}                    what is still unsure
   LabFlow({ host, steps, state, save(), draw(el), must(el), miss(card), finish(), next }) */
(function () {
  'use strict';
  var SURE = ['Guessing', 'I think so', 'Sure'];
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  window.LabFlow = function (o) {
    var steps = o.steps, S = o.state;
    S.done = S.done || {}; S.ans = S.ans || {}; S.sure = S.sure || {}; S.had = S.had || {}; S.tick = S.tick || {};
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

    function body(x) {
      var key = id(at);
      if (x.type === 'guess') return '<p class="q">' + esc(x.q) + '</p>' + choices(x.opts, 'data-guess', S.ans[key]) + '<p class="hint">A wrong guess helps too. You check it at the end.</p>';
      if (x.type === 'cmp') {
        var g = steps.map(function (s, k) { return id(k); }).indexOf(x.of), was = S.ans[x.of];
        return '<p>Before you looked, you were asked:</p><p class="q">' + esc(steps[g].q) + '</p><p>' + (was === undefined ? 'You did not guess.' : 'You guessed: <b>' + esc(steps[g].opts[was]) + '</b>') + '</p><p>Did it match what you saw?</p>' + choices(['It matched', 'It surprised me', 'I could not tell'], 'data-cmp', S.ans[key]);
      }
      if (x.type === 'act') return quote(x.say, x.page) + (x.list ? '<ul class="tick">' + x.list.map(function (t, k) { return '<li><label><input type="checkbox" data-have="' + k + '"' + (S.tick[key + '.' + k] ? ' checked' : '') + '>' + esc(t) + '</label></li>'; }).join('') + '</ul>' : '') + '<p><button type="button" class="go" data-did>' + esc(x.btn || 'Done') + '</button></p>';
      if (x.type === 'draw') return quote(x.say, x.page) + '<div id="drawhost"></div><p><button type="button" class="go" data-did>My sketch is labeled</button></p>';
      if (x.type === 'ask') {
        var sure = S.sure[key], h = (x.page ? '<blockquote class="manual">' + esc(x.q) + '</blockquote><p class="mpage">Lab manual p. ' + x.page + '</p>' : '<p class="q">' + esc(x.q) + '</p>') + '<textarea data-ans aria-label="Your answer" placeholder="Write it in your own words first."' + (sure === undefined ? '' : ' readonly') + '>' + esc(S.ans[key] || '') + '</textarea>';
        if (!x.key) return h + '<p class="hint">' + esc(x.note || 'Saved in My Sheet.') + '</p><p><button type="button" class="go" data-save>Save and go on</button></p><p class="hint say" role="status"></p>';
        if (sure === undefined) return h + '<p>How sure are you?</p>' + choices(SURE, 'data-conf') + '<p class="hint say" role="status"></p>';
        h += '<div class="key"><p class="mpage">' + esc(x.keyFrom || 'Compare') + '</p>' + [].concat(x.key).map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('') + '</div>';
        if (x.open) return h + '<p><button type="button" class="go" data-did>Next</button></p>';
        var had = S.had[key];
        if (had === 0 && sure === 2) h += '<p class="wsay" role="status">You were sure, and it did not match. Read it once more: this is the one to remember.</p>';
        return h + '<p>Did your answer have it?</p>' + choices(['Yes', 'Not yet'], 'data-had', had === undefined ? undefined : had ? 0 : 1) + (had === undefined ? '' : '<p><button type="button" class="go" data-did>Next</button></p>');
      }
      if (x.type === 'table') return quote(x.say, x.page) + '<div class="tblwrap"><table><tr><th>' + esc(x.corner || '') + '</th>' + x.cols.map(function (c) { return '<th>' + esc(c) + '</th>'; }).join('') + '</tr>' + x.rows.map(function (r, a) {
        return '<tr><th>' + esc(r) + '</th>' + x.cols.map(function (c, b) { var cell = key + '.' + a + '-' + b; return '<td><input type="text" data-cell="' + cell + '" value="' + esc(S.ans[cell] || '') + '" aria-label="' + esc(r + ', ' + c) + '"></td>'; }).join('') + '</tr>';
      }).join('') + '</table></div><p><button type="button" class="go" data-did>Next</button></p>';
      if (x.type === 'chi') return quote(x.say, x.page) + '<div id="chihost"></div><p><button type="button" class="go" data-did>Next</button></p>';
      if (x.type === 'must') return '<div id="musthost"></div><p><button type="button" class="go" data-did>Next</button></p>';
      var open = [];
      steps.forEach(function (s, k) {
        if (k === at) return;
        var i = id(k), what = s.head || { cmp: 'Check your guess', draw: 'Sketch at the microscope', must: 'Look again', table: 'Record it', chi: 'Chi-square' }[s.type] || s.q;
        if (!S.done[i]) open.push([k, what, 'not done']);
        else if (s.type === 'ask' && !s.open && s.key && !S.had[i]) open.push([k, what, 'not yet']);
        else if (s.type === 'ask' && S.sure[i] === 0) open.push([k, what, 'you were guessing']);
      });
      return (x.say ? quote(x.say, x.page) : '') + (open.length ? '<p><b>Still open. Tap one to go back.</b></p><ul>' + open.map(function (r) { return '<li><button type="button" class="linkish" data-goto="' + r[0] + '">' + esc(r[1]) + '</button> (' + r[2] + ')</li>'; }).join('') + '</ul>' : '<p><b>Every step is done and nothing is marked unsure.</b></p>') +
        '<p>' + esc(x.prompt || 'Say out loud: what did you see that you did not expect?') + '</p><p><button type="button" class="go" data-did>' + (S.finished ? 'Finished ✓' : 'Finish this station') + '</button> ' + (S.finished ? o.next : '') + '</p>';
    }

    function show() {
      var x = steps[at], key = id(at);
      var head = x.head || { guess: 'Guess first', cmp: 'Check your guess', draw: 'Sketch at the microscope', must: 'Look again', table: 'Record it', chi: 'Chi-square', look: 'Before you leave' }[x.type] || '';
      o.host.innerHTML = '<div class="flow"><p class="where">Step ' + (at + 1) + ' of ' + steps.length + '</p><div class="bar" aria-hidden="true">' + steps.map(function (s, k) { return '<i class="' + (k === at ? 'now' : S.done[id(k)] ? 'did' : '') + '"></i>'; }).join('') + '</div>' +
        '<section class="card step"><h3>' + esc(head) + '</h3>' + body(x) + '</section>' +
        '<p class="line"><button type="button" data-fback' + (at ? '' : ' disabled') + '>Back</button>' + (at < steps.length - 1 ? '<button type="button" data-flater>Leave it for now</button>' : '') + '</p></div>';
      var q = function (s) { return o.host.querySelector(s); };
      var each = function (s, fn) { o.host.querySelectorAll(s).forEach(fn); };
      var step = q('.step');
      if (x.type === 'draw') o.draw(q('#drawhost'));
      if (x.type === 'must') o.must(q('#musthost'));
      if (x.type === 'chi') o.chi(q('#chihost'));
      each('[data-cell]', function (c) { c.oninput = function () { S.ans[c.dataset.cell] = c.value; o.save(); }; });
      if (q('[data-save]')) q('[data-save]').onclick = function () {
        if (!String(S.ans[key] || '').trim()) { q('.say').textContent = 'Write something first, or use Leave it for now.'; q('[data-ans]').focus(); return; }
        pass();
      };
      q('[data-fback]').onclick = function () { go(at - 1); };
      if (q('[data-flater]')) q('[data-flater]').onclick = function () { go(at + 1); };
      // the step's own buttons only: the sketch pad and the heterocyst check have theirs
      each('.step > p [data-did]', function (b) { b.onclick = pass; });
      each('[data-guess]', function (b) { b.onclick = function () { S.ans[key] = +b.dataset.guess; pass(); }; });
      each('[data-cmp]', function (b) { b.onclick = function () { S.ans[key] = +b.dataset.cmp; pass(); }; });
      each('[data-have]', function (c) { c.onchange = function () { S.tick[key + '.' + c.dataset.have] = c.checked; o.save(); }; });
      each('[data-goto]', function (b) { b.onclick = function () { go(+b.dataset.goto); }; });
      if (q('[data-ans]')) q('[data-ans]').oninput = function () { S.ans[key] = this.value; o.save(); };
      each('[data-conf]', function (b) {
        b.onclick = function () {
          if (!String(S.ans[key] || '').trim()) { step.querySelector('.say').textContent = 'Write your try first. A wrong try still helps.'; q('[data-ans]').focus(); return; }
          S.sure[key] = +b.dataset.conf; o.save(); show();
        };
      });
      each('[data-had]', function (b) {
        b.onclick = function () { S.had[key] = b.dataset.had === '0' ? 1 : 0; if (!S.had[key] && x.card) o.miss(x.card); o.save(); show(); };
      });
    }
    show();
  };
})();
