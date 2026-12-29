/* The one fact students keep missing on quizzes and exams (Stephen, Dec 29, 2026): what a heterocyst does. Week 1 is the only lab with prokaryotes.
   Asked four ways, spaced out. Each time: answer, say how sure you are, then see. Sure and wrong is named out loud. */
(function () {
  'use strict';
  var ASK = {
    pre: { key: '~d7cf78d180', opts: ["Fixes nitrogen", "Holds the nucleus for the filament", "Photosynthesizes and releases oxygen", "Reproduces, like a spore"], head: 'Before lab', q: 'What is the job of a heterocyst?' },
    in: { key: '~de2fcc8ae6', opts: ["No. It fixes nitrogen, and oxygen would wreck that job", "No. It is a dead cell", "Yes. It is green like its neighbors, so it photosynthesizes", "Yes. It makes oxygen and fixes nitrogen together"], head: 'At the microscope: find the bigger, clearer cell', q: 'Is that cell making oxygen?' },
    post: { key: '~2d41549210', opts: ["Fewer of them form", "More of them form", "Nothing changes", "They switch to photosynthesis"], head: 'After lab', q: 'A pond runs out of usable nitrogen. What happens to the heterocysts in Anabaena?' },
    later: { key: '~5ae6d14f1b', opts: ["Heterocysts need more light than other cells", "Nitrogen fixation needs a nucleus", "Photosynthesis makes oxygen, and oxygen destroys the nitrogen-fixing enzyme", "The other cells have no room for it"], head: 'One week later: still with you?', q: 'Why does Anabaena use a separate cell to fix nitrogen?' }
  };
  var TABLE = '';
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function mix(list) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  // o: { host, where: 'pre' | 'in' | 'post' | 'later', saved: {sure, ok, why} of this place, keep(value), wrong() }
  window.MustKnow = function (o) {
    var x = ASK[o.where], v = o.saved || {}, picked = null;
    o.host.innerHTML = '<section class="card must"><p><b>★ Missed on many exams. ' + esc(x.head) + '.</b> Your only look at prokaryotes is this lab.</p><p class="q">' + esc(x.q) + '</p>' +
      '<p class="wpick">' + mix([x.a].concat(Object.keys(x.wrong))).map(function (t) { return '<button type="button" data-v="' + esc(t) + '">' + esc(t) + '</button>'; }).join('') + '</p>' +
      '<p class="sure" hidden>How sure are you? <button type="button" data-sure="Sure">Sure</button> <button type="button" data-sure="Not sure">Not sure</button> <button type="button" data-sure="Guessing">Guessing</button></p>' +
      '<div class="after" role="status"></div></section>';
    var host = o.host.firstChild, after = host.querySelector('.after');
    function show(sure) {
      host.querySelectorAll('.wpick button').forEach(function (n) { if (n.dataset.v === x.a) n.classList.add('right'); });
      var ok = picked === x.a, head = ok ? (sure === 'Sure' ? 'Yes, and you knew it.' : 'Yes. You were ' + sure.toLowerCase() + ', so read the two columns until you are sure.')
        : (sure === 'Sure' ? 'You were sure, and it is not so. This is exactly how the point gets lost.' : 'Not this one.');
      after.innerHTML = '<div class="key' + (ok ? '' : ' no') + '"><b>' + esc(head) + '</b>' + (ok ? '' : ' ' + esc(x.wrong[picked]) + ' The answer: <b>' + esc(x.a) + '</b>.') + '</div>' + TABLE +
        '<label>Say why, in your own words, as if to your lab partner:<textarea data-why>' + esc(v.why || '') + '</textarea></label>' +
        '<p><b>Heterocyst = nitrogen. Never oxygen.</b>' + (ok ? '' : ' <button type="button" data-again>Try it again</button>') + '</p>';
      after.querySelector('[data-why]').oninput = function () { v.why = this.value; o.keep(v); };
    }
    host.onclick = function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-again')) return window.MustKnow(Object.assign({}, o, { saved: v }));
      if (b.dataset.v !== undefined) {
        picked = b.dataset.v;
        host.querySelectorAll('.wpick button').forEach(function (n) { n.setAttribute('aria-pressed', n === b); });
        host.querySelector('.sure').hidden = false; after.innerHTML = '';
      }
      if (b.dataset.sure && picked !== null) {
        v.sure = b.dataset.sure; v.ok = picked === x.a; o.keep(v); if (!v.ok) o.wrong();
        host.querySelector('.sure').hidden = true; host.querySelectorAll('.wpick button').forEach(function (n) { n.disabled = true; });
        show(v.sure);
      }
    };
  };
})();
