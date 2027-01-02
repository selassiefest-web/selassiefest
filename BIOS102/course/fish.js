/* Read the paper, have AI summarize it (or write your own), check the summary against the pages, then answer with everything closed. The instructor approves each part before the next opens.
   Not signed in: drafts stay on this device, and each part downloads as a text file. */
(function () {
  'use strict';
  var F = window.FISH, app = document.getElementById('app'), session, work = [], part = 1, mode = 'read', level = 2, path = '';
  try { session = JSON.parse(localStorage.getItem('bios102_session') || 'null'); } catch (e) { session = null; }
  var live = !!(session && session.sessionToken && window.sfSupabase);
  var who = live ? String(session.email).toLowerCase() : 'preview';

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function rpc(fn, args) { args = args || {}; args.p_session = session.sessionToken; return window.sfSupabase.bios102Rpc(fn, args); }
  function all(s, fn) { app.querySelectorAll(s).forEach(fn); }
  function draftKey(id) { return 'bios102fish.' + who + '.' + id; }
  // newest submission of a part: rows come oldest first
  function latest(n) { return work.filter(function (w) { return w.part === n; }).pop(); }
  function open(n) { return n === 1 || !live || (latest(n - 1) || {}).status === 'approved'; }
  function words(a) { return '<p class="ans">' + esc(a.text) + '</p>' + (a.source ? '<p><small>Source: ' + esc(a.source) + '</small></p>' : ''); }
  path = localStorage.getItem(draftKey('path')) || '';
  // a saved draft, or what was last sent (so a returned part is not blank on another device)
  function val(id, last, src) {
    var t = localStorage.getItem(draftKey(id + (src ? '.s' : '')));
    return t !== null ? t : ((last && last.answers[id]) || {})[src ? 'source' : 'text'] || '';
  }
  // the reading work: [id, label, placeholder for the page box or null]
  function prep(P) {
    if (!P.read.length) return [];
    var ai = path === 'ai', k = 'prep' + P.n, page = ai ? 'Page where you found it, or NOT FOUND' : 'Page or video time';
    return [[k + 'first', 'After your own first reading, before any help: what did you understand, and what confused you?', null]]
      .concat(ai ? [[k + 'tool', 'Which AI tool did you use?', null], [k + 'summary', 'Paste the AI summary here, unchanged.', null]]
        : [[k + 'summary', 'Write your own summary: the subject, the main question, what happened or was found, why it matters.', null]])
      .concat([1, 2, 3].map(function (i) { return [k + 'claim' + i, 'Check ' + i + ': copy one claim from the summary, then find it in the paper.', page]; }))
      .concat([[k + 'gap', ai ? 'What did the AI leave out, change or add?' : 'What is still unclear to you?', null]]);
  }
  function box(f, last) {
    return '<div class="card"><p><b>' + f[1] + '</b></p><textarea data-draft="' + f[0] + '" aria-label="' + f[1] + '">' + esc(val(f[0], last)) + '</textarea>' +
      (f[2] ? '<input data-draft="' + f[0] + '.s" aria-label="' + f[2] + '" placeholder="' + f[2] + '" value="' + esc(val(f[0], last, true)) + '">' : '') + '</div>';
  }

  // the story itself: kept in the database, shown to a class code or a course sign-in, never in these files
  var stories = {};
  function locked() {
    return '<div class="card" data-atom><p><b>Enter your class code to read the story here.</b></p><p><a class="btn" href="/BIOS102/code.html?back=/BIOS102/fish.html">Enter class code</a></p></div>';
  }
  function block(x, k) {
    if (x.k === 'img') { var i = x.b.indexOf('|'); return '<figure><img alt="' + esc(x.b.slice(0, i)) + '" src="' + esc(x.b.slice(i + 1)) + '" style="max-width:100%"><figcaption>' + esc(x.b.slice(0, i)) + '</figcaption></figure>'; }
    if (x.k === 'note') return '<p data-atom><small>' + esc(x.b) + '</small></p>';
    return '<p>' + sentences(x.b) + '</p>';
  }
  // the reading method: hear it, decide sentence by sentence what matters, then see it all together. Marks stay on this device.
  function sentences(t) {
    var safe = t.replace(/\b(Capt|Dr|Ms|Mr|Mrs|[A-Z])\./g, '$1\u0001');
    return (safe.match(/[^.!?\u2026]+(?:[.!?\u2026]+["\u201d\u2019)]*\s*|$)/g) || [safe]).map(function (x) {
      return '<span class="sent" role="button" tabindex="0">' + esc(x.replace(/\u0001/g, '.')) + '</span>';
    }).join('');
  }
  function kinds() { return part === 1 ? ['', 'Seen', 'Felt or guessed'] : ['', 'Matters']; }
  function marks() { try { return JSON.parse(localStorage.getItem(draftKey('mark' + part))) || {}; } catch (e) { return {}; } }
  function paint() {
    var m = marks(), k = kinds(), list = [];
    app.querySelectorAll('#story .sent').forEach(function (s, i) {
      var v = m[i] || 0;
      if (v) { s.setAttribute('data-mark', v); list.push('<li data-mark="' + v + '"><b>' + k[v] + ':</b> ' + esc(s.textContent) + '</li>'); } else s.removeAttribute('data-mark');
      s.setAttribute('aria-label', s.textContent + (v ? ' Marked: ' + k[v] : ''));
    });
    var mine = app.querySelector('#mine'), h = list.length ? '<ul>' + list.join('') + '</ul>' : '<p>Nothing marked yet. Go back and tap a sentence.</p>';
    if (mine && mine.innerHTML !== h) mine.innerHTML = h;
  }
  function tap(s) {
    var all = [].slice.call(app.querySelectorAll('#story .sent')), i = all.indexOf(s), m = marks();
    m[i] = ((m[i] || 0) + 1) % kinds().length;
    if (!m[i]) delete m[i];
    localStorage.setItem(draftKey('mark' + part), JSON.stringify(m));
    paint();
  }
  var voice = window.speechSynthesis, reading_on = null, sound = {}, player = null;
  function hush() {
    if (voice) voice.cancel();
    if (player) { player.pause(); player = null; }
    app.querySelectorAll('.sent[data-now-read]').forEach(function (s) { s.removeAttribute('data-now-read'); });
    if (reading_on) { reading_on.textContent = '\u25b6 Listen'; reading_on = null; }
  }
  function listen(b) {
    if (reading_on === b) return hush();
    hush(); reading_on = b; b.textContent = '\u25a0 Stop';
    var list = [].slice.call(b.closest('.card').querySelectorAll('.sent'));
    var light = function (i) {
      if (!list[i] || list[i].hasAttribute('data-now-read')) return;
      list.forEach(function (s, k) { s.toggleAttribute('data-now-read', k === i); });
      list[i].scrollIntoView({ block: 'center' });
    };
    var S = sound[part];
    if (S && list.length) {   // the recorded narration: play this box's stretch of it, lighting the sentence being read
      var first = [].indexOf.call(app.querySelectorAll('#story .sent'), list[0]), last = first + list.length - 1;
      player = new Audio(S.src);
      player.addEventListener('loadedmetadata', function () { if (first) player.currentTime = S.e[first - 1]; });
      player.ontimeupdate = function () {
        var now = player.currentTime, i = -1;
        for (var k = first; k <= last; k++) if (S.t[k] <= now) i = k - first;
        if (i >= 0) light(i);
        if (last < S.t.length - 1 && now >= S.e[last]) hush();
      };
      player.onended = hush;
      player.play();
      return;
    }
    (function next(i) {
      if (reading_on !== b) return;
      if (i >= list.length) return hush();
      light(i);
      var u = new SpeechSynthesisUtterance(list[i].textContent); u.lang = 'en-US'; u.rate = 0.9;
      u.onend = function () { next(i + 1); }; voice.speak(u);
    })(0);
  }
  app.addEventListener('click', function (e) {
    var b = e.target.closest('[data-listen]'); if (b) return listen(b);
    var s = e.target.closest('#story .sent'); if (s) tap(s);
    var p = e.target.closest('[data-pick]'), w = e.target.closest('[data-word]'), m = e.target.closest('[data-more]');
    if (p) { var x = p.dataset.pick.split('.'); keep(x[0] + '.' + cur[part + '.' + x[0]], +x[1]); showPicks(); }
    if (w) {
      var y = w.dataset.word.split('.'), n = cur[part + '.' + y[0]], c = clues[part][+y[0]];
      var src = app.querySelectorAll('#story .sent')[c.s[0]];
      // a word already found is not a wrong answer to the next question
      if (w.getAttribute('aria-pressed') === 'true' && spot(src, c.items[n].tap || '').indexOf(+y[1]) < 0) return;
      keep(y[0] + '.' + n, +y[1]);
      if (solved(c, +y[0], n, picks()) && n < c.items.length - 1) cur[part + '.' + y[0]] = n + 1;   // stay on the card: the next question comes up under what was found
      showPicks();
    }
    if (m) { cur[part + '.' + m.dataset.more]++; showPicks(); }
  });
  app.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.sent')) { e.preventDefault(); tap(e.target); } });
  document.addEventListener('click', function (e) { if (e.target.closest('#deck, [data-part], [data-mode]')) hush(); }, true);
  // set like the printed handout: the heading, then each diary entry in its box, line for line. One box is one screen.
  function layout(rows) {
    var n = part;
    var cards = [], c = null;
    function fresh() { c = { top: '', box: '', list: '', foot: '', text: false }; cards.push(c); }
    rows.forEach(function (x) {
      if (!c || (x.k === 'date' && c.text) || (x.k === 'img' && c.text)) fresh();
      if (x.k === 'title') c.top += '<h2 class="ho-title">' + esc(x.b) + '</h2>';
      else if (x.k === 'by') c.top += '<p class="ho-by">' + esc(x.b) + '</p>';
      else if (x.k === 'head') c.top += '<h3 class="ho-head">' + esc(x.b) + '</h3>';
      else if (x.k === 'date') c.box += '<p class="ho-date">' + esc(x.b) + '</p>';
      else if (x.k === 'p') { c.box += block(x); c.text = true; }
      else if (x.k === 'li') { c.list += '<li>' + sentences(x.b) + '</li>'; c.text = true; }
      else if (x.k === 'img') { if (c.box || c.list) c.foot += block(x); else c.top += block(x); }
      else c.foot += block(x);
    });
    return cards.map(function (d) {
      return '<div class="card ho" data-atom>' + d.top + (d.text && (sound[n] || voice) ? '<p><button type="button" data-listen>\u25b6 Listen</button> <small>' + (sound[n] ? 'AI-narrated voice.' : 'Computer voice.') + (part === 1 ? ' Tap a sentence once for <b data-mark="1">Seen</b>, twice for <b data-mark="2">Felt or guessed</b>.' : ' Tap a sentence that <b data-mark="1">Matters</b>.') + '</small></p>' : '') +
        (d.box ? '<div class="diary">' + d.box + '</div>' : '') + (d.list ? '<ul class="diary">' + d.list + '</ul>' : '') + d.foot + '</div>';
    });
  }
  // take it apart: one sentence to a screen, one question at a time. The student decides first, then reads why.
  var clues = {}, cur = {};
  function clueCard(c, i, total) {
    return '<div class="card ho" data-atom data-clue="' + i + '"><p><small>Sentence ' + (i + 1) + ' of ' + total + ' \u00b7 ' + esc(c.title) + '</small></p><div class="quote"></div><div class="clue"></div></div>';
  }
  function picks() { try { return JSON.parse(localStorage.getItem(draftKey('look' + part))) || {}; } catch (e) { return {}; } }
  function keep(key, val) { var P = picks(); P[key] = val; localStorage.setItem(draftKey('look' + part), JSON.stringify(P)); }
  function bare(w) { return w.toLowerCase().replace(/[^a-z0-9]/g, ''); }
  // the word positions of a phrase in a sentence, so a whole phrase lights and any word of it counts
  function spot(el, phrase) {
    var w = el.textContent.trim().split(/\s+/).map(bare), p = phrase.split(/\s+/).map(bare);
    for (var i = 0; i + p.length <= w.length; i++) if (p.every(function (x, k) { return w[i + k] === x; })) return p.map(function (x, k) { return i + k; });
    return [];
  }
  function solved(c, i, j, P) {
    var x = c.items[j], got = P[i + '.' + j], el = app.querySelectorAll('#story .sent')[c.s[0]];
    return x.tap ? !!el && spot(el, x.tap).indexOf(got) > -1 : got === x.a;
  }
  function showPicks() {
    var P = picks(), C = clues[part] || [], text = app.querySelectorAll('#story .sent');
    C.forEach(function (c, i) {
      var card = app.querySelector('#story [data-clue="' + i + '"]'); if (!card) return;
      var at = cur[part + '.' + i];
      if (at === undefined) { at = 0; while (at < c.items.length - 1 && (c.items[at].tap ? solved(c, i, at, P) : P[i + '.' + at] !== undefined)) at++; cur[part + '.' + i] = at; }
      var x = c.items[at], key = i + '.' + at, got = P[key];
      var right = got !== undefined && solved(c, i, at, P);
      var found = [].concat.apply([], c.items.map(function (y, j) { return y.tap && j <= at && text[c.s[0]] && solved(c, i, j, P) ? spot(text[c.s[0]], y.tap) : []; }));
      var quote = c.s.map(function (k) {
        if (!text[k]) return '';
        return '<p class="diary">' + (!x.tap ? text[k].textContent.trim().split(/\s+/).map(function (w, at) { return found.indexOf(at) > -1 ? '<span class="word" aria-pressed="true">' + esc(w) + '</span>' : esc(w); }).join(' ') : text[k].textContent.trim().split(/\s+/).map(function (w, at) {
          return '<button type="button" class="word" data-word="' + i + '.' + at + '"' + (found.indexOf(at) > -1 ? ' aria-pressed="true"' : '') + '>' + esc(w) + '</button>';
        }).join(' ')) + '</p>';
      }).join('');
      // what has been found stays on the card, named
      var named = {};   // a later answer with the same name adds detail to the earlier one
      c.items.forEach(function (y, j) { if (y.tag && y.tap && solved(c, i, j, P)) named[y.tag] = y.shows; });
      var shown = Object.keys(named).map(function (t) { return '<b>' + esc(t) + ':</b> ' + esc(named[t]); }).join('<br>');
      // and why each word belongs there
      var why = c.items.map(function (y, j) { return y.note && y.tap && solved(c, i, j, P) ? '<b>' + esc(y.label || y.tap) + '</b>: ' + esc(y.note) : ''; }).filter(Boolean).join('<br>');
      if (why) shown += '<br><small>' + why + '</small>';
      var ask = (shown ? '<p class="found">' + shown + '</p>' : '') + '<p>' + (c.items.length > 1 ? '<small>' + (at + 1) + ' of ' + c.items.length + '</small><br>' : '') + '<b>' + esc(x.q) + '</b></p>' +
        (x.tap ? '' : '<p class="tabs">' + x.c.map(function (o, k) {
          return '<button type="button" data-pick="' + i + '.' + k + '" aria-pressed="' + (got === k) + '">' + (got !== undefined && k === x.a ? '\u2714 ' : got === k ? '\u2718 ' : '') + esc(o) + '</button>';
        }).join(' ') + '</p>') +
        '<p class="key" role="status">' + (got === undefined ? '' : right ? 'Yes. ' + esc(x.say) : x.tap ? 'Not that word. Look again.' : 'Not quite. ' + esc(x.say)) + '</p>' +
        (got !== undefined && (right || !x.tap) && at < c.items.length - 1 ? '<p><button type="button" class="btn" data-more="' + i + '">Next question \u203a</button></p>' : '');
      var q = card.querySelector('.quote'), a = card.querySelector('.clue');
      if (q.dataset.was !== quote) { q.dataset.was = quote; q.innerHTML = quote; }
      if (a.dataset.was !== ask) { a.dataset.was = ask; a.innerHTML = ask; }
    });
  }
  function story(n) {
    var el = app.querySelector('#story');
    if (!el) return;
    if (stories[n]) { el.innerHTML = stories[n]; paint(); showPicks(); return; }
    var token = window.Anon && window.Anon.token(), signed = session && session.sessionToken;
    if (!window.sfSupabase || (!token && !signed)) { el.innerHTML = locked(); return; }
    window.sfSupabase.bios102Rpc('bios102_reading', { p_doc: 'strange-fish', p_part: n, p_token: token || null, p_session: signed || null }).then(function (rows) {
      (rows || []).forEach(function (x) { if (x.k === 'audio') sound[n] = JSON.parse(x.b); });
      var shown = part; part = n; var out = layout((rows || []).filter(function (x) { return x.k !== 'audio' && x.k !== 'step'; })); part = shown;
      var steps = (rows || []).filter(function (x) { return x.k === 'step'; }).map(function (x) { return JSON.parse(x.b); });
      clues[n] = steps;
      steps.forEach(function (c, i) { out.push(clueCard(c, i, steps.length)); });
      stories[n] = out.length ? out.join('') +
        '<div class="card" data-atom><h3>What you marked</h3><div id="mine"></div><p><b>Which one matters most, and why? Say it out loud.</b></p></div>' : '<p>The story is not loaded yet. Ask your instructor.</p>';
      var now = app.querySelector('#story');
      if (now && part === n) { now.innerHTML = stories[n]; paint(); showPicks(); }
    }, function () { var now = app.querySelector('#story'); if (now) now.innerHTML = locked(); });
  }

  function reading(P) {
    var names = ['Plain English', 'Scientific', 'Why it matters'], last = latest(P.n), boxes = prep(P);
    var h = '<p><b>' + P.instructions + '</b></p>' + P.big.map(function (b) { return '<div class="card"><b>' + b[0] + '.</b> ' + b[1] + '</div>'; }).join('');
    if (!P.read.length) return h + '<p class="rule">No AI and no new reading in this part. Use your own work from Parts 1 and 2.</p>';
    h += '<h2>Step 1: Read it here</h2><div id="story"><p>Opening the story…</p></div>' +
      P.video.map(function (v) { return '<p><a class="btn" href="/BIOS102/lab.html?w=1&s=pre&at=evolution&v=' + v[2] + '">Video quiz: ' + v[0] + '</a></p>'; }).join('') +
      box(boxes[0], last) +
      '<h2>Step 2: Choose how to get help</h2><p>Both ways have the same questions and the same grading. You do not have to explain your choice.</p><p class="tabs">' +
      '<button type="button" data-path="ai" aria-pressed="' + (path === 'ai') + '">I will use AI</button> <button type="button" data-path="none" aria-pressed="' + (path === 'none') + '">I will not use AI</button></p>';
    if (!path) return h;
    if (path === 'ai') {
      h += '<h2>Step 3: Have AI summarize the paper</h2><ol><li>Open your AI tool.</li><li>Attach your copy of one reading. Do one reading at a time.</li><li>Copy this request and send it.</li></ol>' +
        '<div class="note" id="p-summary">' + esc(F.prompts.summary) + '</div><p><button type="button" data-copy="summary">Copy the request</button></p>' +
        '<p>Stuck on a page? Ask one of these, with the page number filled in.</p>' + F.prompts.follow.map(function (x, i) {
          return '<div class="card"><b>' + x[0] + '</b><p id="p-' + i + '">' + esc(x[1]) + '</p><button type="button" data-copy="' + i + '">Copy</button></div>';
        }).join('') + '<p class="rule">The AI can be wrong, and it can add things that are not in your paper. A page number from the AI proves nothing until you find it yourself.</p>';
    } else {
      h += '<h2>Step 3: Work through the paper with these guides</h2><p>Help level: ' + names.map(function (n, i) {
        return '<button type="button" data-level="' + (i + 2) + '" aria-pressed="' + (level === i + 2) + '">' + n + '</button>';
      }).join(' ') + '</p>' + P.read.map(function (r) { return '<div class="card"><h3>' + r[0] + ' <small>· ' + r[1] + '</small></h3><p>' + r[level] + '</p></div>'; }).join('');
    }
    h += (P.words.length ? '<h2>Words</h2>' + P.words.map(function (w) { return '<div class="card"><b>' + w[0] + '</b>: ' + w[1] + '. <i>Here: ' + w[2] + '.</i></div>'; }).join('') : '');
    return h + '<h2>' + (path === 'ai' ? 'Step 4: Get the summary, then check it against the pages' : 'Step 4: Write your summary, then check it against the pages') + '</h2>' +
      boxes.slice(1).map(function (f) { return box(f, last); }).join('') + '<p>Done? Close everything else and open “2. Show what you know”.</p>';
  }

  // everything one submission holds: the reading work first, then the answers
  function reviewed(P, r) {
    return Object.keys(r.answers).filter(function (k) { return r.answers[k] && r.answers[k].label; }).sort(function (a, b) { return r.answers[a].order - r.answers[b].order; })
      .map(function (k) { return '<div class="card"><b>' + esc(r.answers[k].label) + '</b>' + words(r.answers[k]) + '</div>'; }).join('') +
      P.asks.map(function (q) { return '<div class="card"><b>' + q[2] + '</b>' + words(r.answers[q[0]] || {}) + '</div>'; }).join('');
  }

  // the test screen shows no help at all
  function answering(P) {
    var last = latest(P.n), h = '<p class="rule">' + F.rule + '</p><p><b>' + P.instructions + '</b></p>';
    if (last) {
      h += '<p><b>' + ({ submitted: 'Submitted. Waiting for your instructor.', approved: 'Approved.', returned: 'Returned. Revise and submit again.' })[last.status] + '</b></p>';
      if (last.note) h += '<p class="note">Instructor: ' + esc(last.note) + '</p>';
      if (last.status !== 'returned') return h + reviewed(P, last);
    }
    return h + '<form>' + P.asks.map(function (q, i) {
      var old = (last && last.answers[q[0]]) || {};
      var t = localStorage.getItem(draftKey(q[0])), s = localStorage.getItem(draftKey(q[0] + '.s'));
      var now = t === null ? old.text : t;
      var entry = q[3] ? q[3].map(function (c) { return '<label style="display:block;min-height:32px"><input type="radio" style="width:auto" required name="' + q[0] + '" data-draft="' + q[0] + '" value="' + esc(c) + '"' + (now === c ? ' checked' : '') + '> ' + esc(c) + '</label>'; }).join('')
        : '<textarea required data-draft="' + q[0] + '" aria-label="Answer ' + (i + 1) + '">' + esc(now) + '</textarea>';
      return '<div class="card"><p><b>' + (i + 1) + '. ' + q[2] + '</b></p>' + entry +
        '<input required data-draft="' + q[0] + '.s" aria-label="Source ' + (i + 1) + '" placeholder="Where is this from? Reading and page, or video and time" value="' + esc(s === null ? old.source : s) + '"></div>';
    }).join('') + '<p><button class="go">' + (live ? 'Submit Part ' + P.n : 'Download Part ' + P.n) + '</button> ' + (live ? 'Drafts stay on this device until you submit. You cannot change it after you submit unless it is returned.' : 'Your work stays on this device. There is nothing to hand in. Be ready to talk about it in lab.') + '</p><p id="say" role="status"></p></form>';
  }

  function draw() {
    var P = F.parts[part - 1];
    app.innerHTML = '<p class="tabs">' + F.parts.map(function (p) {
      var st = (latest(p.n) || {}).status;
      return '<button type="button" data-part="' + p.n + '" aria-pressed="' + (p.n === part) + '"' + (open(p.n) ? '' : ' disabled') + '>' + p.title + (st ? ' (' + st + ')' : open(p.n) ? '' : ' (locked)') + '</button>';
    }).join(' ') + '</p><p class="tabs"><button type="button" data-mode="read" aria-pressed="' + (mode === 'read') + '">1. Read</button> <button type="button" data-mode="answer" aria-pressed="' + (mode === 'answer') + '">2. Show what you know</button></p>' +
      (mode === 'read' ? reading(P) : answering(P));
    story(P.n);
    all('[data-part]', function (b) { b.onclick = function () { part = +b.dataset.part; mode = 'read'; draw(); }; });
    all('[data-mode]', function (b) { b.onclick = function () {
      mode = b.dataset.mode; draw();
      // go to what was asked for: the story itself, or the first question
      setTimeout(function () {
        var to = app.querySelector(mode === 'read' ? '#story [data-listen], #story .diary' : 'form, #app > .note, #app > p:not(.tabs)');
        if (to && window.Deck) { window.Deck.to(to); to.scrollIntoView({ block: 'start' }); window.scrollBy(0, -60); }
      }, 300);
    }; });
    all('[data-level]', function (b) { b.onclick = function () { level = +b.dataset.level; draw(); }; });
    all('[data-path]', function (b) { b.onclick = function () { path = b.dataset.path; localStorage.setItem(draftKey('path'), path); draw(); }; });
    all('[data-copy]', function (b) { b.onclick = function () {
      navigator.clipboard.writeText(app.querySelector('#p-' + b.dataset.copy).textContent).then(function () { b.textContent = 'Copied'; }, function () { b.textContent = 'Select the text and copy it'; });
    }; });
    all('[data-draft]', function (c) { c.oninput = function () { localStorage.setItem(draftKey(c.dataset.draft), c.value); }; });
    var form = app.querySelector('form');
    if (form) form.onsubmit = function (e) {
      e.preventDefault();
      var answers = {}, button = form.querySelector('button.go');
      P.asks.forEach(function (q) { answers[q[0]] = { text: form.querySelector('[data-draft="' + q[0] + '"]' + (q[3] ? ':checked' : '')).value.trim(), source: form.querySelector('[data-draft="' + q[0] + '.s"]').value.trim() }; });
      var boxes = prep(P), say = form.querySelector('#say');
      var missing = P.read.length && (!path || boxes.some(function (f) { return !val(f[0], latest(P.n)).trim() || (f[2] && !val(f[0], latest(P.n), true).trim()); }));
      if (missing) { say.textContent = 'Not sent. Finish every box on the “Read” screen first.'; return; }
      boxes.forEach(function (f, i) { answers[f[0]] = { label: f[1], order: i + 1, text: val(f[0], latest(P.n)).trim(), source: f[2] ? val(f[0], latest(P.n), true).trim() : '' }; });
      if (boxes.length) answers['prep' + P.n + 'path'] = { label: 'Path', order: 0, text: path === 'ai' ? 'Used AI' : 'Did not use AI', source: '' };
      if (!live) { download(P, answers); say.textContent = 'Downloaded. Be ready to talk about it in lab.'; return; }
      button.disabled = true;
      rpc('bios102_fish_submit', { p_part: P.n, p_answers: answers }).then(load).catch(function () {
        button.disabled = false;
        form.querySelector('#say').textContent = 'Not sent. Your answers are still on this device. Sign in again, then submit.';
      });
    };
  }

  function download(P, answers) {
    var entry = function (label, a) { return ['', label, a.text || '(empty)'].concat(a.source ? ['Source: ' + a.source] : []); };
    var out = ['BIOS102 paper assignment, Part ' + P.n + ': ' + P.title, 'Downloaded ' + new Date().toLocaleString()];
    Object.keys(answers).filter(function (k) { return answers[k].label; }).sort(function (a, b) { return answers[a].order - answers[b].order; })
      .forEach(function (k) { out = out.concat(entry(answers[k].label, answers[k])); });
    P.asks.forEach(function (q, i) { out = out.concat(entry((i + 1) + '. ' + q[2].replace(/<[^>]+>/g, ''), answers[q[0]])); });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([out.join('\n').replace(/\r?\n/g, '\r\n')], { type: 'text/plain' }));
    a.download = 'bios102-paper-part-' + P.n + '.txt';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
  }

  // instructor: every submission is kept; the newest one per student and part can be approved or returned
  function review(rows) {
    var newest = {};
    rows.forEach(function (r) { newest[r.email + '|' + r.part] = r.id; });
    app.innerHTML = '<h2>Review</h2>' + (rows.length ? rows.slice().reverse().map(function (r) {
      var P = F.parts[r.part - 1], current = newest[r.email + '|' + r.part] === r.id;
      return '<details class="card"><summary><b>' + esc(r.name || r.email) + '</b> · Part ' + r.part + ' · attempt ' + r.attempt + ' · ' + r.status + ' · ' + esc(String(r.submitted_at).slice(0, 10)) + '</summary>' +
        reviewed(P, r) +
        (current ? '<textarea data-note="' + r.id + '" aria-label="Your note" placeholder="Your note or follow-up question">' + esc(r.note) + '</textarea><p><button type="button" class="go" data-mark="approved" data-id="' + r.id + '">Approve</button> <button type="button" data-mark="returned" data-id="' + r.id + '">Return for revision</button></p>' : r.note ? '<p class="note">' + esc(r.note) + '</p>' : '') + '</details>';
    }).join('') : '<p>Nothing submitted yet.</p>');
    all('[data-mark]', function (b) {
      b.onclick = function () {
        b.disabled = true;
        rpc('bios102_fish_review', { p_id: +b.dataset.id, p_status: b.dataset.mark, p_note: app.querySelector('[data-note="' + b.dataset.id + '"]').value }).then(load, function () { b.disabled = false; });
      };
    });
  }

  function load() {
    return rpc('bios102_fish_is_grader').then(function (yes) {
      if (yes === true) return rpc('bios102_fish_all').then(function (rows) { review(rows || []); });
      return rpc('bios102_fish_mine').then(function (rows) { work = rows || []; draw(); });
    }).catch(function () { app.textContent = 'Could not reach your account. Please sign in again.'; });
  }

  // opening the assignment ticks its step on the Week 1 list
  try { var w = JSON.parse(localStorage.getItem('bios102v2.w1')) || {}; w.visit = w.visit || {}; w.visit.preFish = 1; localStorage.setItem('bios102v2.w1', JSON.stringify(w)); } catch (e) {}
  if (live) load(); else draw();
})();
