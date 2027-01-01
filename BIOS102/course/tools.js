/* The student's own pages: Biology Map, My Slides, Take It With Me, Study Plan. Data stays on this device; My Slides can also copy originals to the student's own OneDrive. */
(function () {
  'use strict';
  var app = document.getElementById('app'), TOOL = document.body.dataset.tool;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function $(s) { return app.querySelector(s); }
  function all(s, fn) { app.querySelectorAll(s).forEach(fn); }
  function read(k, empty) { try { return JSON.parse(localStorage.getItem(k)) || empty; } catch (e) { return empty; } }
  function write(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); return true; }
    catch (e) { alert('This browser cannot save your work (storage is full or blocked).'); return false; }
  }
  function tile(head, inner) { return '<section class="tile">' + (head ? '<h2>' + head + '</h2>' : '') + inner + '</section>'; }
  function page(title, intro, body) { app.innerHTML = '<div class="w101"><div class="top"><h1>' + title + '</h1></div><p class="pages">' + intro + '</p>' + body + '</div>'; }
  WEEKS.sort(function (a, b) { return a.n - b.n; });
  drawNav(0, 'tool');

  // ---- Biology Map: a link lights after the student explains it ----
  function map() {
    var S = read('bios102v2.map', {});
    var name = function (n) { return 'Week ' + n + ': ' + WEEKS[n - 1].short; };
    var lit = LINKS.filter(function (l, i) { return S[i] && S[i].lit; }).length;
    page('My Biology Map', 'From memory, explain how the two labs are connected. Then compare with the key, and the link lights up. <b>' + lit + ' of ' + LINKS.length + ' lit.</b>', '<div class="tiles">' + LINKS.map(function (l, i) {
      var d = S[i] || {};
      return tile((d.lit ? '✓ ' : '') + '<a href="/BIOS102/lab.html?w=' + l[0] + '">' + esc(name(l[0])) + '</a> ↔ <a href="/BIOS102/lab.html?w=' + l[1] + '">' + esc(name(l[1])) + '</a>',
        '<textarea data-t="' + i + '" aria-label="How are these two labs connected?" placeholder="How are these two labs connected?">' + esc(d.text || '') + '</textarea>' +
        (d.lit ? '<p class="key">' + esc(l[2]) + '</p>' : '<p><button type="button" data-light="' + i + '">Compare with the key</button></p>'));
    }).join('') + '</div>');
    all('[data-t]', function (t) { t.oninput = function () { (S[t.dataset.t] = S[t.dataset.t] || {}).text = t.value; write('bios102v2.map', S); }; });
    all('[data-light]', function (b) {
      b.onclick = function () {
        var i = b.dataset.light, box = $('[data-t="' + i + '"]');
        if (!box.value.trim()) { box.placeholder = 'Write your try first. A wrong try still helps.'; box.focus(); return; }
        (S[i] = S[i] || {}).lit = 1; write('bios102v2.map', S); map();
      };
    });
  }

  // ---- My Slides: own microscope and specimen photos, kept in this browser's database ----
  function slides() {
    var said = '';
    Slides.onChange(function (text) { said = text; draw(); });
    Cloud.ready.then(function (problem) { said = problem; draw(); Slides.send(); });
    function draw() {
      Slides.list().then(function (all_) {
        var list = all_, waiting = list.filter(function (p) { return p.orig; }).length, on = Cloud.connected();
        page('My Slides', 'Your own photos, sorted by lab week. Connect your uwp.edu OneDrive first, and each original is kept there in <b>Apps/BIOS102</b>.',
          '<p role="status"><b>' + (said ? esc(said) : on ? '✓ OneDrive connected.' : 'OneDrive is not connected.') + (waiting ? ' ' + waiting + ' waiting.' : '') + '</b> ' +
          (on ? (waiting ? '<button type="button" id="retry">Try again</button> ' : '') + '<button type="button" id="off">Disconnect</button>' : '<button type="button" class="go" id="on">Connect my OneDrive</button>') + '</p>' +
          '<div class="tiles">' + WEEKS.map(function (w) {
          var mine = list.filter(function (p) { return p.w === w.n; });
          return tile('Week ' + w.n + ' · ' + esc(w.short), '<p><select data-spec="' + w.n + '" aria-label="Specimen">' + w.stations.map(function (s) { return '<option>' + esc(s.name) + '</option>'; }).join('') + '</select></p><p><label>Add a photo<input type="file" accept="image/*" data-add="' + w.n + '"></label></p>' +
            mine.map(function (p) { return '<figure style="margin:6px 0"><img src="' + p.data + '" alt="' + esc(p.name) + '"><figcaption><b data-hide="' + p.id + '">' + esc(p.name) + '</b> <span>' + (p.cloud ? (/^https:/.test(p.cloud) ? '<a href="' + esc(p.cloud) + '" target="_blank" rel="noopener">✓ In OneDrive</a>' : '✓ In OneDrive') : p.orig ? 'Not in OneDrive yet' : '') + '</span> <button type="button" data-quiz="' + p.id + '">Hide name / show</button> <button type="button" data-del="' + p.id + '">Delete</button></figcaption></figure>'; }).join(''));
        }).join('') + '</div>');
        if ($('#on')) $('#on').onclick = Cloud.connect;
        if ($('#off')) $('#off').onclick = function () { Cloud.disconnect(); said = ''; draw(); };
        if ($('#retry')) $('#retry').onclick = function () { said = ''; draw(); Slides.send(); };
        all('[data-add]', function (f) { f.onchange = function () { add(+f.dataset.add, f.files[0], $('[data-spec="' + f.dataset.add + '"]').value); }; });
        all('[data-quiz]', function (b) { b.onclick = function () { var t = $('[data-hide="' + b.dataset.quiz + '"]'); t.style.visibility = t.style.visibility ? '' : 'hidden'; }; });
        all('[data-del]', function (b) { b.onclick = function () { if (confirm('Delete this photo from this device? A copy already in OneDrive stays there.')) Slides.remove(+b.dataset.del).then(draw); }; });
      }, function (e) { page('My Slides', esc(e.message), ''); });
    }
    function add(w, file, name) {
      if (file) Slides.add(w, file, name).then(draw, function (e) { alert(e.message); });
    }
  }

  // ---- Take It With Me: the student's work as one file. Never the sign-in. ----
  function mine(k) { return /^bios102v2\./.test(k); }
  function keep() {
    var keys = Object.keys(localStorage).filter(mine);
    page('Take My Biology With Me', 'One file with your cards, ticks, sketches, notes and plan from this browser. It does not include your sign-in or your My Slides photos.', '<div class="tiles">' +
      tile('Save', '<p>' + keys.length + ' part' + (keys.length === 1 ? '' : 's') + ' of your work found.</p><p><button type="button" class="go" id="save"' + (keys.length ? '' : ' disabled') + '>Save my work to a file</button></p>') +
      tile('Bring it back', '<p>Choose a file you saved here. It replaces the same parts on this device.</p><p><input type="file" id="load" accept="application/json" aria-label="Your saved file"></p><p id="said" role="status"></p>') + '</div>');
    $('#save').onclick = function () {
      var out = {};
      keys.forEach(function (k) { out[k] = localStorage.getItem(k); });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([JSON.stringify(out)], { type: 'application/json' }));
      a.download = 'my-bios102.json'; a.click(); URL.revokeObjectURL(a.href);
    };
    $('#load').onchange = function () {
      var f = this.files[0];
      if (!f) return;
      f.text().then(function (t) {
        var data = JSON.parse(t), ok = Object.keys(data).filter(function (k) { return mine(k) && typeof data[k] === 'string'; });
        if (!ok.length) throw 0;
        if (!confirm('Replace ' + ok.length + ' part(s) of your work on this device with the file?')) return;
        ok.forEach(function (k) { localStorage.setItem(k, data[k]); });
        $('#said').textContent = 'Done. Your work is back.';
      }).catch(function () { $('#said').textContent = 'That is not a BIOS102 work file.'; });
    };
  }

  // ---- Study Plan: what to do now, lab dates, and dates read from a syllabus ----
  var MON = 'jan feb mar apr may jun jul aug sep oct nov dec'.split(' ');
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function day(s) { var p = s.split('-'); return new Date(+p[0], p[1] - 1, +p[2]); }
  function nice(s) { return day(s).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }); }
  // "Feb 3", "February 3", "2/3": the year is the one that puts the date in the spring term
  function findDates(text) {
    var year = 2027, out = [];
    text.split(/\r?\n/).forEach(function (line) {
      var m = /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+(\d{1,2})\b/i.exec(line), mm, dd;
      if (m) { mm = MON.indexOf(m[1].toLowerCase()); dd = +m[2]; }
      else if ((m = /\b(\d{1,2})\/(\d{1,2})\b/.exec(line))) { mm = m[1] - 1; dd = +m[2]; }
      else return;
      var d = new Date(year, mm, dd);
      if (d.getMonth() !== mm || d.getDate() !== dd) return;
      out.push({ d: iso(d), t: line.replace(m[0], '').replace(/^[\s,:;–-]+|[\s,:;–-]+$/g, '') || 'Due date' });
    });
    return out;
  }
  function due() {
    var count = 0;
    WEEKS.forEach(function (w) {
      var S = read('bios102v2.w' + w.n, {});
      Object.keys(S.again || {}).forEach(function () { count++; });
      Object.keys(S.done || {}).forEach(function (k) { if (!(S.again || {})[k] && (S.done[k].due || 0) <= Date.now()) count++; });
    });
    return count;
  }
  function plan() {
    var mineList = read('bios102v2.plan', []), today = iso(new Date());
    var labs = WEEKS.map(function (w) { return { d: weekDay(w.n), t: 'Week ' + w.n + ' lab: ' + w.title, w: w.n }; }).filter(function (x) { return x.d; });
    var list = labs.concat(mineList.map(function (x, i) { return { d: x.d, t: x.t, i: i }; })).sort(function (a, b) { return a.d < b.d ? -1 : 1; });
    var next = labs.filter(function (x) { return iso(new Date(day(x.d).getTime() + 6 * 864e5)) >= today; })[0];
    var row = function (x) { return '<li' + (x.d < today ? ' style="opacity:.55"' : '') + '><b>' + nice(x.d) + '</b> ' + (x.w ? '<a href="/BIOS102/lab.html?w=' + x.w + '">' + esc(x.t) + '</a>' : esc(x.t) + ' <button type="button" data-drop="' + x.i + '" aria-label="Remove ' + esc(x.t) + '">Remove</button>') + '</li>'; };
    page('My Study Plan', 'Lab weeks are filled in. Add your own dates, or paste lines from your syllabus and check what the page finds.', '<div class="tiles">' +
      tile('Do this now', '<ul>' + (due() ? '<li><a href="/BIOS102/review.html">Review ' + due() + ' card(s) that are due</a></li>' : '<li>No review cards are due.</li>') +
        (next ? '<li><a href="/BIOS102/lab.html?w=' + next.w + '&s=pre&at=start">Pre-Lab for Week ' + next.w + '</a> (lab week of ' + nice(next.d) + ')</li>' : '<li>The lab weeks are over.</li>') +
        '<li>Study 25 minutes, then rest 5.</li></ul><p><button type="button" class="go" id="timer">Start 25 minutes</button> <b id="clock" aria-live="polite"></b></p>') +
      tile('My dates', '<ul>' + list.map(row).join('') + '</ul>') +
      tile('Add one', '<form id="add"><p><input type="date" id="d" required aria-label="Date"></p><p><input type="text" id="t" required placeholder="What is due" aria-label="What is due"></p><p><button class="go">Add</button></p></form>') +
      tile('From my syllabus', '<p>Paste the lines with dates. Your text stays on this device.</p><textarea id="syl" aria-label="Syllabus lines"></textarea><p><button type="button" id="find">Find the dates</button></p><div id="found"></div>') + '</div>');
    function keepList(l) { if (write('bios102v2.plan', l)) plan(); }
    $('#add').onsubmit = function (e) { e.preventDefault(); keepList(mineList.concat([{ d: $('#d').value, t: $('#t').value.trim() }])); };
    all('[data-drop]', function (b) { b.onclick = function () { mineList.splice(+b.dataset.drop, 1); keepList(mineList); }; });
    $('#find').onclick = function () {
      var f = findDates($('#syl').value);
      $('#found').innerHTML = f.length ? '<p>Check them:</p><ul>' + f.map(function (x, i) { return '<li><label><input type="checkbox" data-use="' + i + '" checked> ' + nice(x.d) + ' — ' + esc(x.t) + '</label></li>'; }).join('') + '</ul><p><button type="button" class="go" id="use">Add the ticked dates</button></p>' : '<p>No dates found. Write them like “Feb 3” or “2/3”.</p>';
      if ($('#use')) $('#use').onclick = function () { keepList(mineList.concat(f.filter(function (x, i) { return $('[data-use="' + i + '"]').checked; }))); };
    };
    var end = 0, tick;
    $('#timer').onclick = function () {
      clearInterval(tick); end = Date.now() + 25 * 60000;
      var show = function () {
        var s = Math.max(0, Math.round((end - Date.now()) / 1000)), c = $('#clock');
        if (!c) return clearInterval(tick);
        c.textContent = s ? Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2) : 'Time. Rest for 5 minutes.';
        if (!s) clearInterval(tick);
      };
      show(); tick = setInterval(show, 1000);
    };
  }
  // ---- Mock exam 3: a fresh draw from the Week 7 to 11 words and questions, the same number from each week. Practice only, marked by the screen. ----
  function exam3() {
    var draw = function (list, n) { var a = list.slice(), out = []; while (a.length && out.length < n) out.push(a.splice(Math.floor(Math.random() * a.length), 1)[0]); return out; };
    var each = function (n, list) { return draw([7, 8, 9, 10, 11].reduce(function (a, k) { return a.concat(draw(list(WEEKS[k - 1]), n)); }, []), 5 * n); }; // the outer draw mixes the weeks
    var words = each(2, function (w) { return w.words; }), qs = each(3, function (w) { return w.pre.concat(w.post).filter(function (q) { return q[1]; }); }), right = {}; // a self-marked question needs a key
    var norm = function (s) { return String(s).toLowerCase().replace(/[^a-z]/g, ''); };
    page('Mock Exam 3', 'Weeks 7 to 11. A new mix each time. Practice only: it never changes your grade.', '<div class="tiles">' +
      words.map(function (w, i) { return tile('Word ' + (i + 1), '<p>' + esc(w[1]) + '</p><input type="text" data-w="' + i + '" aria-label="The word" autocomplete="off" spellcheck="false"><p class="mark"></p>'); }).join('') +
      qs.map(function (q, i) { return tile('Question ' + (i + 1), '<p>' + esc(q[0]) + '</p><textarea data-ans aria-label="Your answer"></textarea><div data-m="' + i + '"></div><p class="key" data-k="' + i + '" hidden></p>'); }).join('') +
      '</div><p><button type="button" class="go" id="hand">Check my answers</button> <button type="button" id="new">New mix</button> <b id="score" role="status"></b></p>');
    var wordsRight = 0;
    var score = function () { $('#score').textContent = 'Words ' + wordsRight + ' of ' + words.length + '. Questions you had: ' + Object.keys(right).filter(function (k) { return right[k]; }).length + ' of ' + qs.length + '.'; };
    $('#hand').onclick = function () {
      wordsRight = 0;
      words.forEach(function (w, i) {
        var box = $('[data-w="' + i + '"]'), t = norm(box.value), k = norm(w[0]), ok = !!t && (t === k || t + 's' === k || t === k + 's');
        if (ok) wordsRight++;
        box.nextElementSibling.textContent = ok ? 'Yes.' : 'Not yet. Check the clue and try again.';
      });
      qs.forEach(function (q, i) {
        var out = $('[data-m="' + i + '"]'), key = $('[data-k="' + i + '"]'), text = out.previousElementSibling.value, bad = tryProblem(text, q[0], tryTopic(0));
        if (bad) { right[i] = false; key.hidden = true; out.innerHTML = tryHelp(bad, q[0]); return; }
        openKey(q[1], text).then(function (answer) {
          var v = judge(text, answer, q[0]);
          right[i] = v.ok; out.innerHTML = judgeWords(v); key.textContent = [].concat(answer).join(' '); key.hidden = false; score();
        }, function (e) { out.textContent = e.message; });
      });
      score();
    };
    $('#new').onclick = function () { exam3(); window.scrollTo(0, 0); };
  }

  function weekDay(n) { return (window.WEEK_DATES || {})[n]; }

  ({ map: map, slides: slides, keep: keep, plan: plan, exam3: exam3 })[TOOL]();
})();
