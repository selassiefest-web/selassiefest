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
    var ISO = ' After 15 minutes, count the isopods in each one. Use the class counts and a chi-square test at p = 0.05 to decide whether to reject the null hypothesis.';
    var ASKED = {
      p: 'Is the mating of female grasshoppers influenced by their size? 11 small females mated and 23 large females mated. Use a chi-square test at p = 0.05 to decide whether to reject the null hypothesis.',
      0: 'Do land isopods prefer one habitat? They are put in a chamber with four choices, all kept moist: sand, bark mulch, moss and pine shavings.' + ISO,
      1: 'Do land isopods prefer one pH? They are put in a chamber with three choices: water (neutral), grapefruit juice (acid) and ammonia (base).' + ISO,
      2: 'Do land isopods prefer light or dark? Half start in the light chamber and half in the dark chamber.' + ISO
    };
    // the table's columns: heading, the equation in it, what it means
    var COLS = [['Observed (O)', 'what you counted', 'O is the real count for that row. Nothing is calculated.'],
      ['Expected (E)', 'E = Total O ÷ number of choices', 'What each row would get if the null hypothesis were true: an equal share.'],
      ['O − E', 'O minus E', 'How far each count is from its equal share.'],
      ['(O − E)²', '(O − E) × (O − E)', 'Squaring removes the minus signs, so they cannot cancel each other out.'],
      ['(O − E)² ÷ E', 'the square ÷ E', 'How big the miss is compared with what was expected. Add this column and you have χ².']];
    var cur = sets.map(function (s) { return String(s.id); }).indexOf(String(val.cwat));
    if (cur < 0) cur = 0;

    function counts(s) { return s.fixed || s.cats.map(function (c, j) { var v = val['x' + s.id + '-' + j]; return v === undefined ? '' : v; }); }
    function whole(a) { return a.every(function (v) { return /^\d+$/.test(String(v).trim()); }) && a.some(function (v) { return +v > 0; }); }
    // a corrected count is a new problem: every step after the counts is done again
    function state(s) {
      var v = counts(s).join(), S = val['cw' + s.id];
      if (!S) S = val['cw' + s.id] = { v: v, at: 0, d: {} };
      if (S.v !== v) { S.v = v; var d = {}; ['read', 'null', 'setup'].forEach(function (k) { if (S.d[k]) d[k] = 1; }); if (S.d['n:setup']) d['n:setup'] = S.d['n:setup']; S.d = d; S.said = ''; if (S.at > 3) S.at = 3; if (!s.fixed) delete val['c' + s.id]; }
      return S;
    }
    function figures(s) {
      var O = counts(s).map(Number), total = O.reduce(function (a, b) { return a + b; }, 0), k = O.length, E = total / k;
      var e = +r(E), parts = O.map(function (x) { var d = +r(x - e), sq = +r(d * d); return { o: x, d: d, sq: sq, q: e ? +r(sq / e) : 0 }; });
      var x2 = +r(parts.reduce(function (a, p) { return a + p.q; }, 0)), df = k - 1, table = TABLE[df - 1][1];
      return { O: O, total: total, k: k, E: E, parts: parts, x2: x2, df: df, table: table, reject: x2 > table };
    }
    function steps(s) {
      return [{ id: 'read', name: 'Read the question' }, { id: 'null', name: 'Null hypothesis' }, { id: 'setup', name: 'Set up the table' }, { id: 'counts', name: 'Observed' }, { id: 'total', name: 'Total' }, { id: 'exp', name: 'Expected' }]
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
    function grid(s, S, x, n) {
      var ready = S.d.counts && whole(counts(s)), F = ready ? figures(s) : null;
      var cell = function (v, on) { return '<td>' + (on ? r(v) : '') + '</td>'; };
      var rows = s.cats.map(function (c, j) {
        var p = F ? F.parts[j] : {}, done = !!S.d['cat' + j];
        var v = [cell(p.o, ready), cell(F && F.E, S.d.exp), cell(p.d, done), cell(p.sq, done), cell(p.q, done)];
        return '<tr' + (x.j === j ? ' class="on"' : '') + '><th>' + esc(c) + '</th>' + v.slice(0, n).join('') + '</tr>';
      }).join('');
      var foot = ['<td>' + (S.d.total ? F.total : '') + '</td>', '<td></td>', '<td></td>', '<td></td>', '<td>' + (S.d.sum ? 'χ² = ' + r(F.x2) : '') + '</td>'];
      return '<div class="tblwrap" data-sofar><table class="chitable"><tr><th>Choice</th>' + COLS.slice(0, n).map(function (c) { return '<th>' + esc(c[0]) + '<small>' + esc(c[1]) + '</small></th>'; }).join('') + '</tr>' + rows + '<tr><th>Total</th>' + foot.slice(0, n).join('') + '</tr></table></div>';
    }
    // the df generator: why it is "choices − 1" (set 2 to 5 choices and watch the last box be forced), then new examples to try
    var QUIZ = [['Pea flowers come out purple or white.', 2], ['Isopods choose water, grapefruit juice or ammonia.', 3], ['Seedlings grow in red, blue, green or white light.', 4], ['Birds visit five feeders with different seeds.', 5], ['Offspring are red, pink or white.', 3], ['Fruit flies pick banana, apple, grape or orange.', 4], ['A coin lands heads or tails.', 2]];
    function maker(S) {
      var g = S.gen = S.gen || { n: 3, q: 0, said: '' }, n = g.n, total = 30, free = [9, 7, 6, 4].slice(0, n - 1);
      var last = total - free.reduce(function (a, b) { return a + b; }, 0), ex = QUIZ[g.q % QUIZ.length];
      return tip(['<b>Degrees of freedom (df)</b> = how many counts are free to be anything.', 'The total is fixed. Once you know all the counts but one, the last one is forced.']) +
        '<div class="tut dfgen"><p><b>DF generator.</b> Total = ' + total + ' isopods. Choices: <button type="button" data-gn="-1" aria-label="one choice fewer"' + (n > 2 ? '' : ' disabled') + '>−</button> <b class="nums">' + n + '</b> <button type="button" data-gn="1" aria-label="one choice more"' + (n < 5 ? '' : ' disabled') + '>+</button></p>' +
        '<p class="boxes">' + free.map(function (v) { return '<span>' + v + '<small>free</small></span>'; }).join('') + '<span class="forced">' + last + '<small>forced</small></span></p>' +
        '<p>' + total + ' − (' + free.join(' + ') + ') = ' + last + '</p><p><b class="nums">df = ' + n + ' − 1 = ' + (n - 1) + '</b> → table value at p = 0.05: <b class="nums">' + TABLE[n - 2][1].toFixed(2) + '</b></p></div>' +
        '<div class="tut"><p><b>Try a new one.</b> ' + esc(ex[0]) + ' What is df?</p><p class="wpick">' + [1, 2, 3, 4].map(function (d) { return '<button type="button" data-qdf="' + d + '">' + d + '</button>'; }).join('') + '</p><p role="status">' + esc(g.said) + '</p><p><button type="button" data-qnew>New example</button></p></div>';
    }

    // class data, as on the Pilobolus sheet: each group saves its counts, everyone sees all groups and the totals.
    // Shows only when the account answers; the boxes below always work by hand.
    function session() { try { return JSON.parse(localStorage.getItem('bios102_session') || 'null'); } catch (e) { return null; } }
    // Signed in (instructor): the account's class table as before, plus what students with a code saved.
    // Not signed in: the code's class table (course/anon.js).
    function withAnon(go) {
      if (window.Anon) return go();
      var x = document.createElement('script'); x.src = '/BIOS102/course/anon.js'; x.onload = go; document.head.appendChild(x);
    }
    function codeRows() {
      return window.Anon.rpc('bios102_class_load', { p_kind: 'isopod' }).then(function (all) {
        return (all || []).filter(function (d) { return d.data && Array.isArray(d.data.counts); })
          .map(function (d) { return { group_number: +d.group_number, test: +d.test, counts: d.data.counts, updated_at: d.updated_at }; });
      });
    }
    function classRows(who) {
      if (!who) return codeRows();
      return window.sfSupabase.bios102Rpc('bios102_load_isopods', { p_session: who.sessionToken }).then(function (own) {
        return codeRows().then(function (more) {
          var all = (own || []).slice();
          more.forEach(function (d) {
            var i = all.map(function (a) { return a.test + '-' + a.group_number; }).indexOf(d.test + '-' + d.group_number);
            if (i < 0) all.push(d); else if (Date.parse(d.updated_at) > Date.parse(all[i].updated_at || 0)) all[i] = d;
          });
          return all.sort(function (a, b) { return a.group_number - b.group_number; });
        }, function () { return own; });
      });
    }
    function pooled(s, note) {
      var box = el.querySelector('[data-pool]'), who = session();
      if (!box) return;
      if (who && !who.sessionToken) who = null;
      if (!window.sfSupabase && document.readyState !== 'complete') { window.addEventListener('load', function () { pooled(s, note); }, { once: true }); return; }
      if (who && !window.sfSupabase) return;
      withAnon(function () {
      var needCode = function (msg) {
        box.innerHTML = '<div class="tut"><p>' + esc(msg) + '</p><p><a href="/BIOS102/code.html?back=' + encodeURIComponent(location.pathname + location.search) + '">Get a code</a> to save your group\'s counts and see the class data. You can still type the totals below.</p></div>';
      };
      if (!who && !window.Anon.token()) return needCode('Class data is shared with a code.');
      classRows(who).then(function (all) {
        if (!box.isConnected || !Array.isArray(all)) return;
        var rows = all.filter(function (d) { return d.test === s.id; }), mine = +localStorage.getItem('bios102_pilobolus_group') || 0;
        var my = rows.filter(function (d) { return d.group_number === mine; })[0];
        var sum = s.cats.map(function (c, j) { return rows.reduce(function (a, d) { return a + +d.counts[j]; }, 0); });
        box.innerHTML = '<div class="tut"><p><b>1. Your group saves its counts.</b> The whole class sees them.</p><label class="line"><span>My group</span><select data-group><option value="">Choose</option>' + [1, 2, 3, 4, 5, 6].map(function (g) { return '<option' + (g === mine ? ' selected' : '') + '>' + g + '</option>'; }).join('') + '</select></label>' +
          s.cats.map(function (c, j) { return '<label class="line"><span>' + esc(c) + '</span><input type="text" inputmode="numeric" autocomplete="off" data-mine="' + j + '" value="' + (my ? +my.counts[j] : '') + '"></label>'; }).join('') +
          '<p><button type="button" class="go" data-share>Save my group\'s counts</button></p><p role="status" data-note>' + esc(note || '') + '</p></div>' +
          '<div class="tut"><p><b>2. Class data</b> (' + rows.length + ' of 6 groups in)</p><div class="tblwrap"><table class="chitable"><tr><th>Group</th>' + s.cats.map(function (c) { return '<th>' + esc(c) + '</th>'; }).join('') + '</tr>' +
          rows.map(function (d) { return '<tr><th>' + d.group_number + '<small>' + esc(d.updated_by_name || '') + '</small></th>' + d.counts.map(function (v) { return '<td>' + +v + '</td>'; }).join('') + '</tr>'; }).join('') +
          '<tr><th>Class total</th>' + sum.map(function (v) { return '<td><b>' + v + '</b></td>'; }).join('') + '</tr></table></div><p><button type="button" data-reload>Refresh</button> ' + (rows.length ? '<button type="button" class="go" data-use>Use the class totals</button>' : '') + '</p></div>';
        box.querySelector('[data-reload]').onclick = function () { pooled(s); };
        box.querySelector('[data-group]').onchange = function () { localStorage.setItem('bios102_pilobolus_group', this.value); pooled(s); };
        if (box.querySelector('[data-use]')) box.querySelector('[data-use]').onclick = function () { sum.forEach(function (v, j) { val['x' + s.id + '-' + j] = String(v); }); o.save(); show(); el.querySelector('.say').textContent = 'Class totals are in the boxes. Tap Save my counts.'; };
        box.querySelector('[data-share]').onclick = function () {
          var g = +box.querySelector('[data-group]').value, v = [].map.call(box.querySelectorAll('[data-mine]'), function (e) { return e.value.trim(); });
          var tell = function (t) { box.querySelector('[data-note]').textContent = t; };
          if (!g) return tell('Choose your group first.');
          if (!v.every(function (x) { return /^\d{1,3}$/.test(x); })) return tell('Type a whole number in every box (0 is fine).');
          var send = who ? window.sfSupabase.bios102Rpc('bios102_save_isopods', { p_session: who.sessionToken, p_group_number: g, p_test: s.id, p_counts: v.map(Number) })
            : window.Anon.rpc('bios102_class_save', { p_kind: 'isopod', p_group_number: g, p_test: s.id, p_data: { counts: v.map(Number) } });
          send.then(function () { pooled(s, 'Saved for group ' + g + '.'); }, function (e) { tell(!who && e.needCode ? e.message : 'Not saved. Check your connection' + (who ? ' and sign-in.' : '.')); });
        };
      }, function (e) { if (e && e.needCode && box.isConnected) needCode(e.message); /* else: no class table or no connection, type the totals by hand */ });
      });
    }

    function body(s, S, x) {
      var done = S.d[x.id];
      if (x.id === 'read') {
        return tip(['<b>Read the whole question before you write anything.</b>']) + '<blockquote class="manual">' + esc(ASKED[s.id]) + '</blockquote>' +
          tip(['As you read, find three things:', '<b>1. The choices:</b> they become the rows of your table.', '<b>2. What was counted:</b> those are your observed numbers.', '<b>3. What you must decide:</b> reject, or fail to reject, the null hypothesis.']) +
          (done ? '' : '<p><button type="button" class="go" data-read>I read all of it</button></p>');
      }
      if (x.id === 'setup') {
        var have = done ? COLS.length : S.d['n:setup'] || 0;
        return tip(have ? ['<b>Column ' + have + ': ' + esc(COLS[have - 1][0]) + '</b>', 'Equation: <b class="nums">' + esc(COLS[have - 1][1]) + '</b>', esc(COLS[have - 1][2])] : ['<b>Draw the rows first:</b> one row for each choice (' + esc(s.cats.join(', ')) + '), then one <b>Total</b> row at the bottom.', 'Then add the columns, left to right.']) +
          grid(s, S, x, have) + (have < COLS.length ? '<p><button type="button" class="go" data-col>Add column ' + (have + 1) + ': ' + esc(COLS[have][0]) + '</button></p>' : tip(['Your table is ready. Under the last column: <b class="nums">χ² = ∑ (O − E)² ÷ E</b>', 'Now plug in the numbers, one column at a time.']));
      }
      if (x.id === 'null') {
        var opts = [s.what.charAt(0).toUpperCase() + s.what.slice(1) + ': observed and expected do not differ', 'One choice will be picked much more than the others', 'The test will prove our hypothesis'];
        // the right one is not always first on the screen
        var order = [[1, 0, 2], [2, 1, 0], [1, 2, 0], [0, 2, 1]][sets.indexOf(s) % 4];
        return (s.fixed ? '<p>The manual\'s example: 11 small females and 23 large females mated.</p>' : '') + tip(['<b>What is it?</b> Chi-square asks: is the difference we saw just chance, or is something causing it?', 'It always tests the <b>null hypothesis (H₀)</b>: the "no difference" statement.', '<b>The whole equation</b> (you will build it one line at a time): <b class="nums">χ² = ∑ (O − E)² ÷ E</b>', '<b>O</b> = observed (what was counted). <b>E</b> = expected (what "no difference" predicts). <b>∑</b> = add them all up.']) + '<p class="q">Which one is the null hypothesis (H₀)?</p><p class="wpick">' + order.map(function (k) { return '<button type="button" data-null="' + k + '" aria-pressed="' + (done && !k ? 'true' : 'false') + '">' + esc(opts[k]) + '</button>'; }).join('') + '</p>';
      }
      if (x.id === 'counts') {
        var how = tip(s.fixed ? ['<b>O = observed.</b> These are the real counts. Nothing is calculated yet.'] : ['<b>O = observed.</b> The real counts. Nothing is calculated yet.', 'Use the <b>class data</b>: add every group\'s isopods in the same chamber, then type that number here.']);
        if (s.fixed) return how + '<p class="q">Observed (O) is what was counted.</p><ul><li>Small females mated: <b>11</b></li><li>Large females mated: <b>23</b></li></ul>';
        return how + '<div data-pool></div><p class="q">Class totals (your observed numbers).</p>' + s.cats.map(function (c, j) { return '<label class="line"><span>' + esc(c) + '</span><input type="text" inputmode="numeric" autocomplete="off" data-count="' + j + '" value="' + esc(counts(s)[j]) + '"></label>'; }).join('');
      }
      var F = figures(s), w = wants(s, F, x);
      if (w) {
        var lead = { total: 'How many isopods were counted in all?', exp: 'If the null hypothesis is true, how many should be in each choice?', sum: 'χ² is the sum (∑) of the last column.', df: 'How many degrees of freedom?' }[x.id] || '<b>' + esc(x.name) + '</b>: observed ' + F.parts[x.j || 0].o + ', expected ' + r(F.E) + '.';
        if (s.fixed && x.id === 'total') lead = 'How many matings were counted in all?';
        return (x.id === 'df' ? maker(S) + quote('Degrees of freedom can be calculated as the number of categories in the problem minus one.', 130) : '') + '<p class="q">' + lead + '</p>' + lines(S, x, w);
      }
      if (x.id === 'table') {
        return tip(['The table value is the line χ² has to beat.', '<b>1.</b> Find the <b>row</b>: df = ' + F.df + '.', '<b>2.</b> Find the <b>column</b>: p = 0.05, which is <b>5%</b> (we accept a 5% chance of being wrong).', '<b>3.</b> Tap where that row and column cross.']) + '<p class="q">Tap the table value: df = ' + F.df + ', p = 0.05 (5% error).</p><div class="tblwrap"><table><tr><th>df</th><th>10%</th><th>5%</th><th>1%</th><th>0.1%</th></tr>' + TABLE.map(function (row, a) {
          return '<tr><th>' + (a + 1) + '</th>' + row.map(function (v, b) { return '<td><button type="button" data-cellv="' + a + '-' + b + '" aria-pressed="' + (done && a === F.df - 1 && b === 1 ? 'true' : 'false') + '">' + v.toFixed(2) + '</button></td>'; }).join('') + '</tr>';
        }).join('') + '</table></div><p class="mpage">Lab manual p. 130 (partial table)</p>';
      }
      if (x.id === 'decide') {
        return quote('If X² (calculated) is GREATER THAN X² (table), then we can REJECT the null hypothesis. If X² (calculated) is LESS THAN X² (table), then we ACCEPT the null hypothesis.', 130) +
          tip(['<b>Your numbers</b>', 'χ² calculated = <b class="nums">' + F.x2.toFixed(2) + '</b>', 'χ² from the table = <b class="nums">' + F.table.toFixed(2) + '</b>']) +
          '<p class="q">Choose the sign: &lt; (smaller than) or &gt; (bigger than).</p><p class="sign"><b>' + F.x2.toFixed(2) + '</b>' + ['<', '>'].map(function (c, k) { return '<button type="button" data-sign="' + k + '" aria-label="' + (k ? 'is bigger than' : 'is smaller than') + '" aria-pressed="' + (!!(done || S.d['n:decide']) && (k === 1) === F.reject ? 'true' : 'false') + '">' + (k ? '&gt;' : '&lt;') + '</button>'; }).join('') + '<b>' + F.table.toFixed(2) + '</b></p>' +
          tip(['<b>Say it like a statistician</b>', 'χ² &gt; table means p &lt; 0.05: <b>"We reject the null hypothesis."</b> The difference is <b>statistically significant</b>.', 'χ² &lt; table means p &gt; 0.05: <b>"We fail to reject the null hypothesis."</b> It is <b>not statistically significant</b>.', 'Never say <b>"proved"</b>. A test cannot prove a hypothesis.', 'Your lab manual says <b>"accept"</b>. Statisticians say <b>"fail to reject"</b>: no evidence of a difference is not proof there is none.']) +
          (done || S.d['n:decide'] ? '<p class="q">Your χ² is ' + F.x2.toFixed(2) + '. The table value is ' + F.table.toFixed(2) + '. What do you do with H₀?</p><p class="wpick"><button type="button" data-rej="1" aria-pressed="' + (done && F.reject ? 'true' : 'false') + '">Reject the null</button><button type="button" data-rej="0" aria-pressed="' + (done && !F.reject ? 'true' : 'false') + '">Fail to reject the null</button></p>' : '');
      }
      var model = F.reject ? 'χ² = ' + F.x2.toFixed(2) + ' is greater than ' + F.table.toFixed(2) + ' (df = ' + F.df + ', p = 0.05), so p &lt; 0.05 and we reject H₀. The difference is statistically significant: ' + esc(s.cats[F.O.indexOf(Math.max.apply(null, F.O))]) + ' had the most.'
        : 'χ² = ' + F.x2.toFixed(2) + ' is not greater than ' + F.table.toFixed(2) + ' (df = ' + F.df + ', p = 0.05), so p &gt; 0.05 and we fail to reject H₀. The difference is not statistically significant: chance alone could produce it.';
      return tip(['<b>Your numbers:</b> χ² = ' + F.x2.toFixed(2) + ', table value = ' + F.table.toFixed(2) + ', df = ' + F.df + ', p = 0.05.', '<b>Fill this frame:</b> χ² = ___ is (greater / not greater) than ___ (df = ___, p = ___), so we (reject / fail to reject) H₀.', 'Then say what it means for the ' + (s.fixed ? 'grasshoppers' : 'isopods') + '.']) + '<p class="q">Write your result as one sentence: χ², table value, df, p, what you did with H₀' + (F.reject ? ', and which way the result points' : '') + '.</p><textarea data-said aria-label="Your result sentence"' + (done ? ' readonly' : '') + '>' + esc(S.said || '') + '</textarea>' +
        (done ? '<div class="key" role="status"><p><b>Compare with this one</b></p><p>' + model + '</p></div><p class="hint">' + (s.fixed ? 'Now do it with your class counts.' : 'Saved in My Sheet.') + '</p>' : '');
    }

    // one short thing to memorize on each screen
    var MEMO = { read: 'Read it all first: the choices, the counts, what to decide.', setup: 'Columns, in order: O, E, O − E, (O − E)², (O − E)² ÷ E. Rows: one per choice.', null: 'H₀ = "no difference". Chi-square always tests H₀.', counts: 'O = Observed = what you counted.', total: 'Total = all the O numbers added.', exp: 'E = Total ÷ number of choices.', cat: 'For every choice: subtract, square, divide. (O − E)² ÷ E', sum: 'χ² = ∑ (O − E)² ÷ E', df: 'df = choices − 1', table: 'At p = 0.05: df 1 → 3.84, df 2 → 5.99, df 3 → 7.82.', decide: 'χ² > table: reject H₀ (significant). χ² < table: fail to reject H₀ (not significant). Never "proved".', say: 'The moves: read, build the table, plug in, add (χ²), df, table value, compare.' };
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
      var needsCheck = !done && ['read', 'null', 'setup', 'table', 'decide'].indexOf(x.id) < 0;
      var checkName = { counts: s.fixed ? nextName : 'Save my counts', say: 'Compare my sentence' }[x.id] || 'Check';
      el.innerHTML = '<div class="chisteps">' +
        '<p class="wpick" role="group" aria-label="Which test">' + sets.map(function (t, k) { var T = val['cw' + t.id]; return '<button type="button" data-set="' + k + '" aria-pressed="' + (k === cur) + '">' + esc(t.tab) + (T && T.d.say ? ' ✓' : '') + '</button>'; }).join('') + '</p>' +
        tools(s, S, list, x) +
        '<p class="where">' + esc(s.name) + ' · Step ' + (at + 1) + ' of ' + list.length + ': ' + esc(x.name) + '</p><div class="bar" aria-hidden="true">' + list.map(function (y, k) { return '<i class="' + (k === at ? 'now' : S.d[y.id] ? 'did' : '') + '"></i>'; }).join('') + '</div>' +
        body(s, S, x) + '<p class="memo"><b>Memorize:</b> ' + esc(MEMO[x.j !== undefined ? 'cat' : x.id]) + '</p>' + '<div class="say hint" role="status">' + (done && x.id !== 'say' ? '✓ ' + esc(S.ok || 'Done.') : '') + '</div>' +
        '<p class="line">' + (at ? '<button type="button" data-prev>Back one step</button>' : '') +
        (needsCheck ? '<button type="button" class="go" data-check>' + esc(checkName) + '</button>' : done && nextName ? '<button type="button" class="go" data-next>' + esc(nextName) + '</button>' : '') + '</p>' +
        (S.d.setup && x.id !== 'setup' ? '<p><b>Your table</b></p>' + grid(s, S, x, COLS.length) : '') + '</div>';
      wire(s, S, list, x);
      wireTools(s, S, list, x);
      if (x.id === 'counts' && !s.fixed) pooled(s);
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
      if (q('[data-read]')) q('[data-read]').onclick = function () { pass('Now say what you expect if nothing is going on.'); };
      if (q('[data-col]')) q('[data-col]').onclick = function () {
        var k = (S.d['n:setup'] || 0) + 1;
        S.d['n:setup'] = k;
        if (k === COLS.length) return pass('Table built.');
        o.save(); show('[data-col]');
      };
      each('[data-null]', function (b) { b.onclick = function () { if (+b.dataset.null === 0) pass('Yes. The null hypothesis says there is no difference, and it is what chi-square tests.'); else say('Not that one. The null hypothesis is the "no difference" statement, and it is what the test checks.'); }; });
      each('[data-gn]', function (b) { b.onclick = function () { S.gen.n += +b.dataset.gn; o.save(); show('[data-gn="' + b.dataset.gn + '"]'); }; });
      each('[data-qdf]', function (b) {
        b.onclick = function () {
          var ex = QUIZ[S.gen.q % QUIZ.length];
          S.gen.said = +b.dataset.qdf === ex[1] - 1 ? 'Yes: ' + ex[1] + ' choices − 1 = ' + (ex[1] - 1) + '.' : 'Not yet. Count the choices in the sentence, then take away one.';
          o.save(); show('[data-qnew]');
        };
      });
      if (q('[data-qnew]')) q('[data-qnew]').onclick = function () { S.gen.q++; S.gen.said = ''; o.save(); show('[data-qdf]'); };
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
          pass(F.reject ? 'We reject H₀.' : 'We fail to reject H₀.');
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
      each('[data-sign]', function (b) {
        b.onclick = function () {
          var F = figures(s);
          if ((+b.dataset.sign === 1) !== F.reject) return say('Not that sign. The wide open side faces the bigger number: which is bigger, ' + F.x2.toFixed(2) + ' or ' + F.table.toFixed(2) + '?');
          S.d['n:decide'] = 1; o.save(); show('[data-rej]'); say(F.x2.toFixed(2) + (F.reject ? ' is bigger than ' : ' is smaller than ') + F.table.toFixed(2) + '. Now decide about H₀.');
        };
      });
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
          var words = String(S.said).toLowerCase();
          if (/\bprov(e|ed|es|en)\b/.test(words)) return say('Take out "prove". A test can give evidence, never proof.');
          if (/\baccept/.test(words)) return say('Say "fail to reject" in place of "accept".');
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
