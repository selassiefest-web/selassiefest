/* Chi-square, one action per screen (the BIOS101 Lab 1 pattern: numbered steps, and Next names the next step).
   Used by the Week 10 In-Lab station (flow.js, step type "chi"). Manual pages 129-130.
   ChiSteps(el, { tests: WEEKS[].chi, val: the week's saved answers, save() })
   Saved as before, so My Sheet and the hand-in still read it: val['x' + test + '-' + choice] = count, val['c' + test] = { v, x, no }.
   Where the student is: val['cw' + key] = { test, v, at, d: { step: 1 } }. */
(function () {
  'use strict';
  // the manual's partial table (p. 130): 10%, 5%, 1%, 0.1% for 1 to 4 degrees of freedom
  var TABLE = [[2.71, 3.84, 6.64, 10.83], [4.60, 5.99, 9.21, 13.82], [6.25, 7.82, 11.34, 16.27], [7.78, 9.49, 13.28, 18.47]];
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function r(v) { return String(+v.toFixed(3)); }
  function num(t) { var s = String(t).trim().replace(/−/g, '-').replace(/,/g, '.').replace(/^\+/, ''); return /^-?(\d+\.?\d*|\.\d+)$/.test(s) ? +s : NaN; }
  function near(t, v, tol) { return Math.abs(num(t) - v) <= tol + 1e-9; }
  function quote(t, page) { return '<blockquote class="manual">' + esc(t) + '</blockquote><p class="mpage">Lab manual p. ' + page + '</p>'; }

  window.ChiSteps = function (el, o) {
    var val = o.val;
    var sets = [{ id: 'p', tab: 'Practice', name: 'Grasshoppers', cats: ['Small females mated', 'Large females mated'], fixed: [11, 23], what: 'female size makes no difference to mating' }]
      .concat(o.tests.map(function (t, i) { return { id: i, tab: t[0], name: t[0], cats: t[1], what: 'the isopods have no ' + (t[0] === 'pH' ? 'pH' : t[0].toLowerCase()) + ' preference' }; }));
    var cur = sets.map(function (s) { return String(s.id); }).indexOf(String(val.cwat));
    if (cur < 0) cur = 0;

    function counts(s) { return s.fixed || s.cats.map(function (c, j) { var v = val['x' + s.id + '-' + j]; return v === undefined ? '' : v; }); }
    function whole(a) { return a.every(function (v) { return /^\d+$/.test(String(v).trim()); }) && a.some(function (v) { return +v > 0; }); }
    // a corrected count is a new problem: every step after the counts is done again
    function state(s) {
      var v = counts(s).join(), S = val['cw' + s.id];
      if (!S) S = val['cw' + s.id] = { v: v, at: 0, d: {} };
      if (S.v !== v) { S.v = v; if (S.d.null) { S.d = { null: 1 }; } else S.d = {}; S.said = ''; if (S.at > 1) S.at = 1; if (!s.fixed) delete val['c' + s.id]; }
      return S;
    }
    function figures(s) {
      var O = counts(s).map(Number), total = O.reduce(function (a, b) { return a + b; }, 0), k = O.length, E = total / k;
      var e = +r(E), parts = O.map(function (x) { var d = +r(x - e), sq = +r(d * d); return { o: x, d: d, sq: sq, q: e ? +r(sq / e) : 0 }; });
      var x2 = +r(parts.reduce(function (a, p) { return a + p.q; }, 0)), df = k - 1, table = TABLE[df - 1][1];
      return { O: O, total: total, k: k, E: E, parts: parts, x2: x2, df: df, table: table, reject: x2 > table };
    }
    function steps(s) {
      return [{ id: 'null', name: 'Null hypothesis' }, { id: 'counts', name: 'Observed' }, { id: 'total', name: 'Total' }, { id: 'exp', name: 'Expected' }]
        .concat(s.cats.map(function (c, j) { return { id: 'cat' + j, name: c, j: j }; }))
        .concat([{ id: 'sum', name: 'Add them' }, { id: 'df', name: 'Degrees of freedom' }, { id: 'table', name: 'Table value' }, { id: 'decide', name: 'Decide' }, { id: 'say', name: 'Say it' }]);
    }

    // what each calculation line wants: [label, value, allowed difference, hint, the numbers, the equation, what it means]
    function wants(s, F, x) {
      var E = r(F.E), br = function (v) { return v < 0 ? '(' + r(v) + ')' : r(v); };
      if (x.id === 'total') return [['Total observed', F.total, 0, 'Add every observed number.', F.O.join(' + '), 'Total = ' + s.cats.map(function (c) { return 'O (' + c + ')'; }).join(' + '), 'Add up everything that was counted.']];
      if (x.id === 'exp') return [['Expected (E) for each choice', +r(F.E), 0.01, 'If there is no preference, the total is shared equally between the ' + F.k + ' choices.', F.total + ' ÷ ' + F.k, 'E = Total ÷ number of choices', 'No difference means every choice gets an equal share. The total is ' + F.total + ' and there are ' + F.k + ' choices.']];
      if (x.j !== undefined) {
        var p = F.parts[x.j];
        return [['O − E', p.d, 0.02, 'Observed minus expected. Keep the minus sign.', p.o + ' − ' + E, 'O − E', 'How far the count is from what was expected. Observed is ' + p.o + ', expected is ' + E + '. A minus answer means fewer than expected.'],
          ['(O − E)²', p.sq, Math.max(0.05, p.sq * 0.01), 'Multiply your O − E by itself. The answer is never negative.', br(p.d) + ' × ' + br(p.d), '(O − E)² = (O − E) × (O − E)', 'Square it: multiply the last answer by itself. Two minus signs make a plus.'],
          ['(O − E)² ÷ E', p.q, 0.02, 'Divide the square by the expected number, not the observed.', r(p.sq) + ' ÷ ' + E, '(O − E)² ÷ E', 'Divide the square by E. This is this choice\'s share of χ².']];
      }
      if (x.id === 'sum') return [['χ²', F.x2, 0.05, 'Add the last column, one number from each choice.', F.parts.map(function (p) { return r(p.q); }).join(' + '), 'χ² = ∑ (O − E)² ÷ E', '∑ means add them all up: one number from each choice.']];
      if (x.id === 'df') return [['df', F.df, 0, 'Count the choices (categories), then take away one.', F.k + ' − 1', 'df = number of choices − 1', 'The choices are: ' + s.cats.join(', ') + '. That makes ' + F.k + '.']];
      return null;
    }
    // one block per line of working: what it means, the equation, the numbers, Calculate, the answer. The next line waits for this one.
    function lines(S, x, w) {
      var upto = S.d[x.id] ? w.length : S.d['n:' + x.id] || 0;
      return w.slice(0, upto + 1).map(function (q, i) {
        var got = i < upto;
        return '<div class="tut"><p class="why">' + (w.length > 1 ? '<b>Part ' + (i + 1) + ' of ' + w.length + '.</b> ' : '') + esc(q[6]) + '</p><p><span>Equation</span> <b>' + esc(q[5]) + '</b></p><p><span>Your numbers</span> <b class="nums">' + esc(q[4]) + (got ? ' = ' + r(q[1]) : ' = ?') + '</b></p>' +
          '<label class="line"><span>' + esc(q[0]) + '</span><input type="text" autocomplete="off" data-n="' + i + '" value="' + esc(got ? r(q[1]) : (S.typed || {})[x.id + '.' + i] || '') + '"' + (got ? ' readonly' : '') + '></label>' +
          (got ? '' : '<p><button type="button" class="go" data-calc="' + i + '">Calculate ' + esc(q[4]) + '</button></p>') + '</div>';
      }).join('');
    }
    // the words for the steps that are not arithmetic
    function tip(list) { return '<div class="tut">' + list.map(function (t) { return '<p>' + t + '</p>'; }).join('') + '</div>'; }
    function soFar(s, F, S) {
      var rows = s.cats.map(function (c, j) {
        var done = S.d['cat' + j], p = F.parts[j];
        return '<tr><th>' + esc(c) + '</th><td>' + p.o + '</td><td>' + (S.d.exp ? r(F.E) : '') + '</td><td>' + (done ? r(p.d) : '') + '</td><td>' + (done ? r(p.sq) : '') + '</td><td>' + (done ? r(p.q) : '') + '</td></tr>';
      }).join('');
      return '<details' + (S.open ? ' open' : '') + ' data-sofar><summary>My table so far</summary><div class="tblwrap"><table><tr><th>' + esc(s.name) + '</th><th>O</th><th>E</th><th>O − E</th><th>(O − E)²</th><th>(O − E)² ÷ E</th></tr>' + rows + '</table></div></details>';
    }

    function body(s, S, x) {
      var done = S.d[x.id];
      if (x.id === 'null') {
        var opts = [s.what.charAt(0).toUpperCase() + s.what.slice(1) + ': observed and expected do not differ', 'One choice will be picked much more than the others', 'The test will prove our hypothesis'];
        // the right one is not always first on the screen
        var order = [[1, 0, 2], [2, 1, 0], [1, 2, 0], [0, 2, 1]][sets.indexOf(s) % 4];
        return (s.fixed ? '<p>The manual\'s example: 11 small females and 23 large females mated.</p>' : '') + tip(['<b>What is it?</b> Chi-square asks: is the difference we saw just chance, or is something causing it?', 'It always tests the <b>null hypothesis (H₀)</b>: the "no difference" statement.', '<b>The whole equation</b> (you will build it one line at a time): <b class="nums">χ² = ∑ (O − E)² ÷ E</b>', '<b>O</b> = observed (what was counted). <b>E</b> = expected (what "no difference" predicts). <b>∑</b> = add them all up.']) + '<p class="q">Which one is the null hypothesis (H₀)?</p><p class="wpick">' + order.map(function (k) { return '<button type="button" data-null="' + k + '" aria-pressed="' + (done && !k ? 'true' : 'false') + '">' + esc(opts[k]) + '</button>'; }).join('') + '</p>';
      }
      if (x.id === 'counts') {
        var how = tip(s.fixed ? ['<b>O = observed.</b> These are the real counts. Nothing is calculated yet.'] : ['<b>O = observed.</b> The real counts. Nothing is calculated yet.', 'Use the <b>class data</b>: add every group\'s isopods in the same chamber, then type that number here.']);
        if (s.fixed) return how + '<p class="q">Observed (O) is what was counted.</p><ul><li>Small females mated: <b>11</b></li><li>Large females mated: <b>23</b></li></ul>';
        return how + '<p class="q">Type the class counts you observed.</p>' + s.cats.map(function (c, j) { return '<label class="line"><span>' + esc(c) + '</span><input type="text" inputmode="numeric" autocomplete="off" data-count="' + j + '" value="' + esc(counts(s)[j]) + '"></label>'; }).join('');
      }
      var F = figures(s), w = wants(s, F, x);
      if (w) {
        var lead = { total: 'How many isopods were counted in all?', exp: 'If the null hypothesis is true, how many should be in each choice?', sum: 'χ² is the sum (∑) of the last column.', df: 'How many degrees of freedom?' }[x.id] || '<b>' + esc(x.name) + '</b>: observed ' + F.parts[x.j || 0].o + ', expected ' + r(F.E) + '.';
        if (s.fixed && x.id === 'total') lead = 'How many matings were counted in all?';
        return (x.id === 'df' ? quote('Degrees of freedom can be calculated as the number of categories in the problem minus one.', 130) : '') + '<p class="q">' + lead + '</p>' + lines(S, x, w);
      }
      if (x.id === 'table') {
        return tip(['The table value is the line χ² has to beat.', '<b>1.</b> Find the <b>row</b>: df = ' + F.df + '.', '<b>2.</b> Find the <b>column</b>: p = 0.05, which is <b>5%</b> (we accept a 5% chance of being wrong).', '<b>3.</b> Tap where that row and column cross.']) + '<p class="q">Tap the table value: df = ' + F.df + ', p = 0.05 (5% error).</p><div class="tblwrap"><table><tr><th>df</th><th>10%</th><th>5%</th><th>1%</th><th>0.1%</th></tr>' + TABLE.map(function (row, a) {
          return '<tr><th>' + (a + 1) + '</th>' + row.map(function (v, b) { return '<td><button type="button" data-cellv="' + a + '-' + b + '" aria-pressed="' + (done && a === F.df - 1 && b === 1 ? 'true' : 'false') + '">' + v.toFixed(2) + '</button></td>'; }).join('') + '</tr>';
        }).join('') + '</table></div><p class="mpage">Lab manual p. 130 (partial table)</p>';
      }
      if (x.id === 'decide') {
        return quote('If X² (calculated) is GREATER THAN X² (table), then we can REJECT the null hypothesis. If X² (calculated) is LESS THAN X² (table), then we ACCEPT the null hypothesis.', 130) +
          tip(['<b>Your numbers</b>', 'χ² calculated = <b class="nums">' + F.x2.toFixed(2) + '</b>', 'χ² from the table = <b class="nums">' + F.table.toFixed(2) + '</b>', '<b>Compare:</b> is ' + F.x2.toFixed(2) + ' bigger than ' + F.table.toFixed(2) + '?', (done || S.d['n:decide'] ? '<b class="nums">' + F.x2.toFixed(2) + (F.reject ? ' &gt; ' : ' &lt; ') + F.table.toFixed(2) + '</b>: ' + (F.reject ? 'yes, it is bigger.' : 'no, it is smaller.') : '<button type="button" class="go" data-compare2>Compare ' + F.x2.toFixed(2) + ' with ' + F.table.toFixed(2) + '</button>')]) +
          '<p class="q">Your χ² is ' + F.x2.toFixed(2) + '. The table value is ' + F.table.toFixed(2) + '. What do you do with H₀?</p><p class="wpick"><button type="button" data-rej="1" aria-pressed="' + (done && F.reject ? 'true' : 'false') + '">Reject the null</button><button type="button" data-rej="0" aria-pressed="' + (done && !F.reject ? 'true' : 'false') + '">Accept the null</button></p>';
      }
      var model = F.reject ? 'χ² = ' + F.x2.toFixed(2) + ' is greater than ' + F.table.toFixed(2) + ' (df = ' + F.df + ', p = 0.05), so we reject H₀. The choices differ by more than chance: ' + esc(s.cats[F.O.indexOf(Math.max.apply(null, F.O))]) + ' had the most.'
        : 'χ² = ' + F.x2.toFixed(2) + ' is not greater than ' + F.table.toFixed(2) + ' (df = ' + F.df + ', p = 0.05), so we accept H₀. The differences can be chance.';
      return tip(['<b>Your numbers:</b> χ² = ' + F.x2.toFixed(2) + ', table value = ' + F.table.toFixed(2) + ', df = ' + F.df + ', p = 0.05.', '<b>Fill this frame:</b> χ² = ___ is (greater / not greater) than ___ (df = ___, p = ___), so we (reject / accept) H₀.', 'Then say what it means for the ' + (s.fixed ? 'grasshoppers' : 'isopods') + '.']) + '<p class="q">Write your result as one sentence: χ², table value, df, p, what you did with H₀' + (F.reject ? ', and which way the result points' : '') + '.</p><textarea data-said aria-label="Your result sentence"' + (done ? ' readonly' : '') + '>' + esc(S.said || '') + '</textarea>' +
        (done ? '<div class="key" role="status"><p><b>Compare with this one</b></p><p>' + model + '</p></div><p class="hint">' + (s.fixed ? 'Now do it with your class counts.' : 'Saved in My Sheet.') + '</p>' : '');
    }

    // one short thing to memorize on each screen
    var MEMO = { null: 'H₀ = "no difference". Chi-square always tests H₀.', counts: 'O = Observed = what you counted.', total: 'Total = all the O numbers added.', exp: 'E = Total ÷ number of choices.', cat: 'For every choice: subtract, square, divide. (O − E)² ÷ E', sum: 'χ² = ∑ (O − E)² ÷ E', df: 'df = choices − 1', table: 'At p = 0.05: df 1 → 3.84, df 2 → 5.99, df 3 → 7.82.', decide: 'Bigger than the table: REJECT H₀. Smaller: ACCEPT H₀.', say: 'The 6 moves: 1 expected, 2 (O − E)² ÷ E, 3 add, 4 df, 5 table, 6 compare.' };
    // BIOS101's row (shared/clear-work.js): All steps, Undo, Clear this step, Clear all N steps. Two taps to clear. Undo is never stored.
    var undo = null;
    function keysOf(s) { return ['cw' + s.id, 'c' + s.id].concat(s.fixed ? [] : s.cats.map(function (c, j) { return 'x' + s.id + '-' + j; })); }
    function keep(s) { var was = {}; keysOf(s).forEach(function (k) { if (val[k] !== undefined) was[k] = JSON.stringify(val[k]); }); undo = { set: sets.indexOf(s), was: was }; }
    function holds(s, S, x) {
      if (x.id === 'counts') return !s.fixed && counts(s).some(function (v) { return v !== ''; });
      return !!(S.d[x.id] || S.d['n:' + x.id] || (x.id === 'say' && S.said) || Object.keys(S.typed || {}).some(function (k) { return k.indexOf(x.id + '.') === 0 && S.typed[k]; }));
    }
    function tools(s, S, list, x) {
      var reached = 0; while (reached < list.length - 1 && S.d[list[reached].id]) reached++;
      return '<div class="cwrow"><details class="cwm"><summary>All steps</summary><div>' + list.map(function (y, k) { return '<button type="button" data-go="' + k + '"' + (k > reached ? ' disabled' : '') + (k === S.at ? ' aria-current="step"' : '') + '>' + (k + 1) + '. ' + esc(y.name) + (S.d[y.id] ? ' ✓' : '') + '</button>'; }).join('') + '</div></details>' +
        '<button type="button" data-undo' + (undo ? '' : ' disabled') + '>↶ Undo</button>' + (holds(s, S, x) ? '<button type="button" data-clear1>Clear this step</button>' : '') + '<button type="button" data-clearall>Clear all ' + list.length + ' steps</button></div>';
    }
    function twice(b, sure, fn) {
      var name = b.textContent, wait = 0;
      b.onclick = function () {
        if (!wait) { b.textContent = sure; b.classList.add('sure'); wait = setTimeout(function () { wait = 0; b.textContent = name; b.classList.remove('sure'); }, 5000); return; }
        clearTimeout(wait); fn();
      };
    }
    function wireTools(s, S, list, x) {
      var q = function (c) { return el.querySelector(c); };
      el.querySelectorAll('[data-go]').forEach(function (b) { b.onclick = function () { S.at = +b.dataset.go; S.ok = ''; S.tries = 0; o.save(); show(); }; });
      if (q('[data-clear1]')) twice(q('[data-clear1]'), 'Tap again to clear', function () {
        keep(s);
        if (x.id === 'counts') s.cats.forEach(function (c, j) { delete val['x' + s.id + '-' + j]; });
        delete S.d[x.id]; delete S.d['n:' + x.id];
        Object.keys(S.typed || {}).forEach(function (k) { if (k.indexOf(x.id + '.') === 0) delete S.typed[k]; });
        if (x.id === 'say') S.said = '';
        if (x.id === 'decide' && !s.fixed) delete val['c' + s.id];
        S.ok = ''; S.tries = 0; o.save(); show(); q('.say').textContent = 'This step is empty. Undo brings it back.';
      });
      twice(q('[data-clearall]'), 'Tap again to clear all ' + list.length, function () {
        keep(s); keysOf(s).forEach(function (k) { delete val[k]; }); o.save(); show(); q('.say').textContent = 'All ' + list.length + ' steps are empty. Undo brings them back.';
      });
      q('[data-undo]').onclick = function () {
        var u = undo; undo = null; cur = u.set; val.cwat = sets[cur].id;
        keysOf(sets[cur]).forEach(function (k) { if (u.was[k] === undefined) delete val[k]; else val[k] = JSON.parse(u.was[k]); });
        o.save(); show(); q('.say').textContent = 'Your work is back.';
      };
    }

    function show(focus) {
      var s = sets[cur], S = state(s), list = steps(s);
      // never past the first step that is not done
      var open = 0; while (open < list.length - 1 && S.d[list[open].id]) open++;
      S.at = Math.min(Math.max(S.at || 0, 0), open);
      var at = S.at, x = list[at], done = S.d[x.id], last = at === list.length - 1;
      var nextName = !last ? 'Next: Step ' + (at + 2) + ', ' + list[at + 1].name : cur < sets.length - 1 ? 'Next test: ' + sets[cur + 1].tab : '';
      var needsCheck = !done && x.id !== 'null' && x.id !== 'table' && x.id !== 'decide';
      var checkName = { counts: s.fixed ? nextName : 'Save my counts', say: 'Compare my sentence' }[x.id] || 'Check';
      el.innerHTML = '<div class="chisteps">' +
        '<p class="wpick" role="group" aria-label="Which test">' + sets.map(function (t, k) { var T = val['cw' + t.id]; return '<button type="button" data-set="' + k + '" aria-pressed="' + (k === cur) + '">' + esc(t.tab) + (T && T.d.say ? ' ✓' : '') + '</button>'; }).join('') + '</p>' +
        tools(s, S, list, x) +
        '<p class="where">' + esc(s.name) + ' · Step ' + (at + 1) + ' of ' + list.length + ': ' + esc(x.name) + '</p><div class="bar" aria-hidden="true">' + list.map(function (y, k) { return '<i class="' + (k === at ? 'now' : S.d[y.id] ? 'did' : '') + '"></i>'; }).join('') + '</div>' +
        body(s, S, x) + '<p class="memo"><b>Memorize:</b> ' + esc(MEMO[x.j !== undefined ? 'cat' : x.id]) + '</p>' + '<div class="say hint" role="status">' + (done && x.id !== 'say' ? '✓ ' + esc(S.ok || 'Done.') : '') + '</div>' +
        '<p class="line">' + (at ? '<button type="button" data-prev>Back one step</button>' : '') +
        (needsCheck ? '<button type="button" class="go" data-check>' + esc(checkName) + '</button>' : done && nextName ? '<button type="button" class="go" data-next>' + esc(nextName) + '</button>' : '') + '</p>' +
        (whole(counts(s)) && S.d.counts ? soFar(s, figures(s), S) : '') + '</div>';
      wire(s, S, list, x);
      wireTools(s, S, list, x);
      if (focus) { var f = el.querySelector(focus); if (f) f.focus(); }
      outer();
    }
    // the station's own button waits until the three class tests are done ("Skip to part" stays)
    function outer() {
      var p = el.nextElementSibling;
      if (p) p.hidden = !sets.every(function (s) { return s.fixed || (val['cw' + s.id] && val['cw' + s.id].d.say); });
    }

    function wire(s, S, list, x) {
      var q = function (c) { return el.querySelector(c); }, each = function (c, fn) { el.querySelectorAll(c).forEach(fn); };
      var say = function (t) { q('.say').textContent = t; };
      var pass = function (msg) { S.d[x.id] = 1; S.ok = msg; S.tries = 0; o.save(); show('[data-next]'); };
      var forward = function () {
        if (S.at < list.length - 1) { S.at++; S.ok = ''; } else if (cur < sets.length - 1) { cur++; val.cwat = sets[cur].id; }
        S.tries = 0; o.save(); show('input, textarea');
      };
      each('[data-set]', function (b) { b.onclick = function () { cur = +b.dataset.set; val.cwat = sets[cur].id; o.save(); show(); }; });
      if (q('[data-prev]')) q('[data-prev]').onclick = function () { S.at--; S.ok = ''; S.tries = 0; o.save(); show(); };
      if (q('[data-next]')) q('[data-next]').onclick = forward;
      if (q('[data-sofar]')) q('[data-sofar]').ontoggle = function () { S.open = this.open; };
      each('[data-null]', function (b) { b.onclick = function () { if (+b.dataset.null === 0) pass('Yes. The null hypothesis says there is no difference, and it is what chi-square tests.'); else say('Not that one. The null hypothesis is the "no difference" statement, and it is what the test checks.'); }; });
      each('[data-cellv]', function (b) {
        b.onclick = function () {
          var F = figures(s), at = b.dataset.cellv.split('-').map(Number);
          if (at[0] === F.df - 1 && at[1] === 1) return pass('Table value ' + F.table.toFixed(2) + '.');
          say(at[0] !== F.df - 1 ? 'Wrong row. Use the row for df = ' + F.df + '.' : 'Right row. Now take the 5% column (p = 0.05).');
        };
      });
      each('[data-rej]', function (b) {
        b.onclick = function () {
          var F = figures(s), no = +b.dataset.rej;
          if (!!no !== F.reject) return say('Look again: is ' + F.x2.toFixed(2) + ' greater than ' + F.table.toFixed(2) + '?');
          if (!s.fixed) val['c' + s.id] = { v: counts(s).join(), x: F.x2.toFixed(2), no: no };
          pass(F.reject ? 'Reject H₀.' : 'Accept H₀.');
        };
      });
      each('[data-count]', function (c) { c.oninput = function () { val['x' + s.id + '-' + c.dataset.count] = c.value.trim(); o.save(); }; });
      each('[data-n]', function (c) { c.oninput = function () { (S.typed = S.typed || {})[x.id + '.' + c.dataset.n] = c.value; o.save(); }; });
      if (q('[data-said]')) q('[data-said]').oninput = function () { S.said = this.value; o.save(); };
      each('[data-calc]', function (b) {
        b.onclick = function () {
          var w = wants(s, figures(s), x), i = +b.dataset.calc;
          S.d['n:' + x.id] = i + 1;
          var msg = w[i][4] + ' = ' + r(w[i][1]);
          if (i === w.length - 1) return pass(msg);
          S.ok = ''; o.save(); show('[data-calc]'); say(msg + '. Now part ' + (i + 2) + '.');
        };
      });
      if (q('[data-compare2]')) q('[data-compare2]').onclick = function () { S.d['n:decide'] = 1; o.save(); show('[data-rej]'); };
      var check = q('[data-check]');
      if (check) check.onclick = function () {
        if (x.id === 'counts') {
          if (!s.fixed && !whole(counts(s))) return say('Type a whole number in every box (0 is fine, but not all zeros).');
          S = state(s); S.d.counts = 1;
          S.ok = 'Counts saved.';
          return forward();
        }
        if (x.id === 'say') {
          if (String(S.said || '').trim().split(/\s+/).length < 6) return say('Write a whole sentence first, in your own words.');
          S.d.say = 1; o.save(); return show('[data-next]');
        }
        var F = figures(s), w = wants(s, F, x), typed = [].slice.call(el.querySelectorAll('[data-n]'));
        for (var i = 0; i < typed.length; i++) {
          if (near(typed[i].value, w[i][1], w[i][2])) continue;
          typed[i].focus();
          if (isNaN(num(typed[i].value))) return say(w[i][0] + ': type a number, or tap Calculate.');
          S.tries = (S.tries || 0) + 1; o.save();
          return say(w[i][0] + ': not yet. ' + w[i][3] + (S.tries > 1 ? ' Worked: ' + w[i][4] + ' = ' + r(w[i][1]) + '.' : ''));
        }
        if (typed.length < w.length) { S.d['n:' + x.id] = typed.length; S.tries = 0; o.save(); show('[data-calc]'); return say('Right. Now part ' + (typed.length + 1) + '.'); }
        pass(w.length > 1 ? 'All three are right.' : 'Right: ' + r(w[0][1]) + '.');
      };
      each('input[type=text]', function (c) { c.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); var b = q('[data-check]') || q('[data-next]'); if (b) b.click(); } }; });
    }
    show();
  };
})();
