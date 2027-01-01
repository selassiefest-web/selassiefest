/* Builds a week's In-Lab from short station descriptions (bench-2.js to bench-11.js).
   BK.week(n, pages, [[step name, [station, ...]], ...])
   station: { c: code, n: name, p: page, g: [guess question, choices], a: [[head, say, button, tick list, page]],
              d: what to sketch, l: [labels], dh: sketch heading, q: [[head, question, key, page]],
              t: [data tables and other steps], note }
   A t step with check: (flow.js) is our own question with its own source, so it gets no manual page.
   A question without a key is only saved. A key with no manual page is never shown. */
(function () {
  'use strict';
  window.BENCH = window.BENCH || {};
  var MARK = ['Yes', 'No', 'I am not sure'];
  function build(s) {
    var out = [];
    if (s.g) out.push({ type: 'guess', id: 'g', q: s.g[0], opts: s.g[1] || MARK });
    (s.a || []).forEach(function (a, k) { out.push({ type: 'act', id: 'a' + k, head: a[0], say: a[1] || undefined, btn: a[2], list: a[3], page: a[4] || (a[1] ? s.p : undefined) }); });
    if (s.d) out.push({ type: 'draw', id: 'draw', head: s.dh || 'Sketch it', say: s.d, page: s.p });
    var k = 0; // an added question carries its own id (q[4]), so saved answers stay on their question
    (s.q || []).forEach(function (q) {
      var from = q[3] ? 'The lab manual, p. ' + q[3] : undefined;
      out.push({ type: 'ask', id: q[4] || 'q' + (++k), head: q[0], q: q[1], key: q[3] ? q[2] : undefined, keyFrom: from, page: q[4] ? undefined : s.p, note: s.note || (q[2] && !q[3] ? 'The lab manual does not print this answer. Saved in My Sheet.' : undefined) });
    });
    (s.t || []).forEach(function (t, k) { t.id = t.id || 't' + k; if (!t.check) t.page = t.page || s.p; out.push(t); });
    if (s.g) out.push({ type: 'cmp', id: 'cmp', of: 'g' });
    out.push({ type: 'look', id: 'look', prompt: s.d ? undefined : 'Say out loud: which one would you still miss on the exam?' });
    return out;
  }
  window.BK = {
    table: function (head, cols, rows, say, page, corner) { return { type: 'table', head: head, cols: cols, rows: rows, say: say, page: page, corner: corner }; },
    // a review list from the manual, answered after lab: [[question, answer, page of the answer], ...].
    // next: [the page the list runs over to, the first question on that page]
    review: function (code, name, page, list, next) {
      var seen = 0; // added questions carry their own id (q[3]) and do not move the page break
      return { review: list.map(function (q) { var k = q[3] ? seen - 1 : seen++;
        return [q[0] + ' (Lab manual p. ' + (next && k >= next[1] ? next[0] : page) + ')', q[2] ? [].concat(q[1]).join(' ') : ''].concat(q[3] ? [q[3]] : []); }) };
    },
    week: function (n, pages, groups) {
      var W = window.WEEKS[n - 1], old = {}, list = [], steps = [], B = window.BENCH[n] = window.BENCH[n] || {};
      W.stations.forEach(function (x) { old[x.code] = x; });
      // the manual's review questions are Post-Lab work: they come first in this week's Post-Lab questions
      W.post = groups.reduce(function (all, g) { return g[1].reduce(function (a, s) { return a.concat(s.review || []); }, all); }, []).concat(W.post);
      groups.map(function (g) { return [g[0], g[1].filter(function (s) { return !s.review; })]; }).filter(function (g) { return g[1].length; }).forEach(function (g) {
        steps.push([g[0], g[1].map(function (s) { return s.c; })]);
        g[1].forEach(function (s) {
          var x = old[s.c] || { code: s.c, pal: s.pal || 'plain' };
          x.name = s.n; x.how = 'Lab manual p. ' + s.p + '.'; x.labels = s.l || []; x.noDraw = !s.d;
          list.push(x); B[s.c] = build(s);
        });
      });
      W.stations = list; W.pages = pages; delete W.table;
      window.STEPS[n] = steps;
    }
  };
})();
