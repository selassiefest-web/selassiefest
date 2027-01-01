/* The one fact students keep missing on quizzes and exams (Stephen, Dec 29, 2026): what a heterocyst does. Week 1 is the only lab with prokaryotes.
   Asked four ways, spaced out. Each time: answer, say how sure you are, then see. Sure and wrong is named out loud. */
(function () {
  'use strict';
  var ASK = {
    pre: { key: '~aba58f6f8c', opts: ["Fixes nitrogen from the air", "Forms new cells by fission", "Holds the nucleus for the filament", "Photosynthesizes"], head: 'Before lab', q: 'What is the job of a heterocyst?' },
    in: { key: '~29c1f3a650', opts: ["No. It has turned photosynthesis off and fixes nitrogen instead", "No. It is a dead cell", "Yes, and it fixes nitrogen at the same time", "Yes, like every other cell in the chain"], head: 'At the microscope: find the larger cell', q: 'Is that cell doing photosynthesis?' },
    post: { key: '~40b3dca07a', opts: ["Fission", "Fragmentation", "Movement", "Photosynthesis"], head: 'After lab', q: 'In times of environmental stress, heterocysts are common sites of what?' },
    later: { key: '~dae88973d6', opts: ["Nitrogen is more readily available in the air", "They are dormant", "They are smaller than the other cells", "They have no nucleus"], head: 'One week later: still with you?', q: 'Why do heterocysts fix nitrogen instead of doing photosynthesis?' }
  };
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function mix(list) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  // o: { host, where: 'pre' | 'in' | 'post' | 'later', saved: {sure, ok, why} of this place, keep(value), wrong() }
  window.MustKnow = function (o) {
    var x = ASK[o.where], v = o.saved || {}, picked = null;
    o.host.innerHTML = '<section class="card must"><p><b>★ Missed on many exams. ' + esc(x.head) + '.</b> Your only look at prokaryotes is this lab.</p><p class="q">' + esc(x.q) + '</p>' +
      '<p class="wpick">' + mix(x.opts).map(function (t) { return '<button type="button" data-v="' + esc(t) + '">' + esc(t) + '</button>'; }).join('') + '</p>' +
      '<p class="sure" hidden>How sure are you? <button type="button" data-sure="Sure">Sure</button> <button type="button" data-sure="Not sure">Not sure</button> <button type="button" data-sure="Guessing">Guessing</button></p>' +
      '<div class="after" role="status"></div></section>';
    var host = o.host.firstChild, after = host.querySelector('.after');
    function show(sure, K) {
      host.querySelectorAll('.wpick button').forEach(function (n) { if (n.dataset.v === K.a) n.classList.add('right'); });
      var ok = picked === K.a, head = ok ? (sure === 'Sure' ? 'Yes, and you knew it.' : 'Yes. You were ' + sure.toLowerCase() + ', so read the two columns until you are sure.')
        : (sure === 'Sure' ? 'You were sure, and it is not so. This is exactly how the point gets lost.' : 'Not this one.');
      after.innerHTML = '<div class="key' + (ok ? '' : ' no') + '"><b>' + esc(head) + '</b>' + (ok ? '' : ' ' + esc(K.wrong[picked]) + ' The answer: <b>' + esc(K.a) + '</b>.') + '</div>' + K.table +
        '<label>Say why, in your own words, as if to your lab partner:<textarea data-why>' + esc(v.why || '') + '</textarea></label>' +
        '<p><b>' + esc(K.line) + '</b>' + (ok ? '' : ' <button type="button" data-again>Try it again</button>') + '</p>';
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
        var sure = b.dataset.sure, choice = picked;
        openKey(x.key, 'picked ' + choice).then(function (K) {
          if (!host.isConnected || picked !== choice || host.querySelector('.sure').hidden) return;
          v.sure = sure; v.ok = choice === K.a; o.keep(v); if (!v.ok) o.wrong();
          host.querySelector('.sure').hidden = true; host.querySelectorAll('.wpick button').forEach(function (n) { n.disabled = true; });
          show(sure, K);
        }, function (err) { after.innerHTML = '<p class="note">' + esc(err.message) + '</p>'; });
      }
    };
  };
})();
