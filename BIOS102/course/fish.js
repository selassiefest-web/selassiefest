/* Read the story, take the key sentences apart, say what is still unclear, then answer with everything closed. The instructor approves each part before the next opens.
   Not signed in: drafts stay on this device, and answers can be downloaded as a text file. */
(function () {
  'use strict';
  var F = window.FISH, app = document.getElementById('app'), session, work = [], part = 1, mode = 'read';
  try { session = JSON.parse(localStorage.getItem('bios102_session') || 'null'); } catch (e) { session = null; }
  var live = !!(session && session.sessionToken && window.sfSupabase);
  var who = live ? String(session.email).toLowerCase() : 'preview';

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function rpc(fn, args) { args = args || {}; args.p_session = session.sessionToken; return window.sfSupabase.bios102Rpc(fn, args); }
  function all(s, fn) { app.querySelectorAll(s).forEach(fn); }
  function draftKey(id) { return 'bios102fish.' + who + '.' + id; }
  // newest submission of a part: rows come oldest first
  function latest(n) { return work.filter(function (w) { return w.part === n; }).pop(); }
  // the next part opens when this one is answered: signed in, when the instructor approves it; otherwise when the student finishes it
  function done(n) { return !!localStorage.getItem(draftKey('done' + n)); }
  function open(n) { return n === 1 || (live ? (latest(n - 1) || {}).status === 'approved' : done(n - 1)); }
  function words(a) { return '<p class="ans">' + esc(a.text) + '</p>' + (a.source ? '<p><small>Source: ' + esc(a.source) + '</small></p>' : ''); }
  // a saved draft, or what was last sent (so a returned part is not blank on another device)
  function val(id, last, src) {
    var t = localStorage.getItem(draftKey(id + (src ? '.s' : '')));
    return t !== null ? t : ((last && last.answers[id]) || {})[src ? 'source' : 'text'] || '';
  }
  // the one thing written before the questions: [id, label, placeholder for the page box or null]
  function prep(P) { return P.read.length ? [['prep' + P.n + 'first', 'What did you understand, and what still confuses you?', null]] : []; }
  function box(f, last) {
    return '<div class="card"><p><b>' + f[1] + '</b></p><textarea data-draft="' + f[0] + '" aria-label="' + f[1] + '">' + esc(val(f[0], last)) + '</textarea></div>';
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
  // each sentence is wrapped so the narration can light it and the cards can take it apart
  function sentences(t) {
    var safe = t.replace(/\b(Capt|Dr|Ms|Mr|Mrs|[A-Z])\./g, '$1\u0001');
    return (safe.match(/[^.!?\u2026]+(?:[.!?\u2026]+["\u201d\u2019)]*\s*|$)/g) || [safe]).map(function (x) {
      return '<span class="sent">' + esc(x.replace(/\u0001/g, '.')) + '</span>';
    }).join('');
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
    var p = e.target.closest('[data-pick]'), w = e.target.closest('[data-word]'), m = e.target.closest('[data-more]');
    if (p) {
      var x = p.dataset.pick.split('.'), k = cur[part + '.' + x[0]], film = clues[part][+x[0]];
      keep(x[0] + '.' + k, +x[1]);
      // a right answer in a film moves on, and the film plays again
      if (film.video && +x[1] === film.items[k].a) {
        if (k < film.items.length - 1) cur[part + '.' + x[0]] = k + 1;
        var holder = p.closest('[data-clue]'); if (k < film.items.length - 1 && holder.play) holder.play();
      }
      showPicks();
    }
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
  document.addEventListener('click', function (e) { if (e.target.closest('#deck, [data-part], [data-mode]')) hush(); }, true);
  // set like the printed handout: the heading, then each diary entry in its box, line for line. One box is one screen.
  function layout(rows) {
    var n = part;
    var cards = [], c = null;
    function fresh() { c = { top: '', box: '', list: '', foot: '', text: false, pic: false, n: 0 }; cards.push(c); }
    // one short screen at a time: a new box before the words pass this many
    var MOST = 70;
    function count(t) { return t.split(/\s+/).filter(Boolean).length; }
    function room(w) { if ((c.pic && !c.text) || (c.text && c.n + w > MOST)) fresh(); c.n += w; c.text = true; }
    // a long paragraph goes on over several boxes, cut only between sentences, so the narration still lines up
    function pieces(t) {
      var out = [], held = '', n = 0;
      (sentences(t).match(/<span class="sent">[\s\S]*?<\/span>/g) || []).forEach(function (s) {
        var w = count(s.replace(/<[^>]+>/g, ''));
        if (held && n + w > MOST) { out.push([held, n]); held = ''; n = 0; }
        held += s; n += w;
      });
      if (held) out.push([held, n]);
      return out;
    }
    rows.forEach(function (x) {
      if (!c || (x.k === 'date' && c.text) || (x.k === 'img' && c.text)) fresh();
      if (x.k === 'head' && c.pic) fresh();
      if (x.k === 'title') c.top += '<h2 class="ho-title">' + esc(x.b) + '</h2>';
      else if (x.k === 'by') c.top += '<p class="ho-by">' + esc(x.b) + '</p>';
      else if (x.k === 'head') c.top += '<h3 class="ho-head">' + esc(x.b) + '</h3>';
      else if (x.k === 'date') c.box += '<p class="ho-date">' + esc(x.b) + '</p>';
      else if (x.k === 'p') pieces(x.b).forEach(function (p) { room(p[1]); c.box += '<p>' + p[0] + '</p>'; });
      else if (x.k === 'li') { room(count(x.b)); c.list += '<li>' + sentences(x.b) + '</li>'; }
      else if (x.k === 'img') { if (c.box || c.list) c.foot += block(x); else c.top += block(x); c.pic = true; }
      else c.foot += block(x);
    });
    return cards.map(function (d) {
      return '<div class="card ho" data-atom>' + d.top + (d.text && (sound[n] || voice) ? '<p><button type="button" data-listen>\u25b6 Listen</button> <small>' + (sound[n] ? 'AI-narrated voice.' : 'Computer voice.') + '</small></p>' : '') +
        (d.box ? '<div class="diary">' + d.box + '</div>' : '') + (d.list ? '<ul class="diary">' + d.list + '</ul>' : '') + d.foot + '</div>';
    });
  }
  // take it apart: one sentence to a screen, one question at a time. The student decides first, then reads why.
  var clues = {}, cur = {};
  function clueCard(c, i, total) {
    return '<div class="card ho" data-atom data-clue="' + i + '"><p><small>Sentence ' + (i + 1) + ' of ' + total + ' \u00b7 ' + esc(c.title) + '</small></p>' + (c.video ? '<div class="clip"></div>' : '') + '<div class="quote"></div><div class="clue"></div></div>';
  }
  // a piece of a film that stops at each question: nobody just watches. The film plays from YouTube, as the video quizzes do.
  var tube, seen = {};
  function youtube() {
    return tube || (tube = new Promise(function (ok, no) {
      if (window.YT && window.YT.Player) return ok();
      var before = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = function () { if (before) before(); ok(); };
      var s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = function () { tube = null; no(); }; document.head.appendChild(s);
    }));
  }
  function clip(card, c, id) {
    var box = card.querySelector('.clip'), player;
    if (box.firstChild) return;
    box.innerHTML = '<div class="screen"><div></div></div><p><button type="button" class="btn">\u25b6 Play the film</button></p>';
    var button = box.querySelector('button');
    // the next question not yet reached: the film may not pass it
    function wall() { var j = seen[id] || 0; return j < c.items.length ? c.items[j].stop : null; }
    button.onclick = function () {
      if (player && player.playVideo) { if (player.getPlayerState() === 1) player.pauseVideo(); else player.playVideo(); return; }
      button.disabled = true;
      youtube().then(function () {
        player = new window.YT.Player(box.querySelector('.screen > div'), {
          videoId: c.video, width: '100%', height: '100%',
          playerVars: { start: c.from, controls: 0, disablekb: 1, rel: 0, playsinline: 1, autoplay: 1 },
          events: { onReady: function () { button.disabled = false; player.playVideo(); } }
        });
        card.play = function () { if (player.playVideo) player.playVideo(); };
        var tick = setInterval(function () {
          if (!card.isConnected) return clearInterval(tick);
          if (!player.getCurrentTime) return;
          var playing = player.getPlayerState() === 1, t = player.getCurrentTime(), stop = wall();
          button.textContent = playing ? '\u275a\u275a Pause' : '\u25b6 Play the film';
          if (playing && !card.offsetParent) player.pauseVideo();
          if (stop !== null && t >= stop) { player.pauseVideo(); if (t > stop + 1) player.seekTo(stop, true); seen[id] = (seen[id] || 0) + 1; showPicks(); }
        }, 250);
      }, function () { button.disabled = false; button.textContent = 'The film did not load. Try again.'; });
    };
  }
  function picks() { try { return JSON.parse(localStorage.getItem(draftKey('see' + part))) || {}; } catch (e) { return {}; } }
  function keep(key, val) { var P = picks(); P[key] = val; localStorage.setItem(draftKey('see' + part), JSON.stringify(P)); }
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
      var quote = c.video ? '' : c.s.map(function (k) {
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
      if (c.video) {
        var id = part + '.' + i;
        // answers kept from before count as reached
        if (seen[id] === undefined) { seen[id] = 0; while (seen[id] < c.items.length && P[i + '.' + seen[id]] !== undefined) seen[id]++; }
        clip(card, c, id);
        if (seen[id] <= at) ask = '<p>The film stops at each question. Play it.</p>';
      }
      var q = card.querySelector('.quote'), a = card.querySelector('.clue');
      if (q.dataset.was !== quote) { q.dataset.was = quote; q.innerHTML = quote; }
      if (a.dataset.was !== ask) { a.dataset.was = ask; a.innerHTML = ask; }
    });
  }
  function story(n) {
    var el = app.querySelector('#story');
    if (!el) return;
    if (stories[n]) { el.innerHTML = stories[n]; showPicks(); return; }
    var token = window.Anon && window.Anon.token(), signed = session && session.sessionToken;
    if (!window.sfSupabase || (!token && !signed)) { el.innerHTML = locked(); return; }
    window.sfSupabase.bios102Rpc('bios102_reading', { p_doc: 'strange-fish', p_part: n, p_token: token || null, p_session: signed || null }).then(function (rows) {
      (rows || []).forEach(function (x) { if (x.k === 'audio') sound[n] = JSON.parse(x.b); });
      var shown = part; part = n; var out = layout((rows || []).filter(function (x) { return x.k !== 'audio' && x.k !== 'step'; })); part = shown;
      var steps = (rows || []).filter(function (x) { return x.k === 'step'; }).map(function (x) { return JSON.parse(x.b); });
      clues[n] = steps;
      steps.forEach(function (c, i) { out.push(clueCard(c, i, steps.length)); });
      stories[n] = out.length ? out.join('') : '<p>The story is not loaded yet. Ask your instructor.</p>';
      var now = app.querySelector('#story');
      if (now && part === n) { now.innerHTML = stories[n]; showPicks(); }
    }, function () { var now = app.querySelector('#story'); if (now) now.innerHTML = locked(); });
  }

  function reading(P) {
    var last = latest(P.n), boxes = prep(P);
    var h = '<p><b>' + P.instructions + '</b></p>' + P.big.map(function (b) { return '<div class="card"><b>' + b[0] + '.</b> ' + b[1] + '</div>'; }).join('');
    if (!P.read.length) return h + '<p class="rule">No AI and no new reading in this part. Use your own work from Parts 1 and 2.</p>';
    return h + '<h2>Step 1: Read it here</h2><div id="story"><p>Opening the story…</p></div>' +
      (P.video.length ? '<div class="card" data-atom><h3>Watch, then answer in the video</h3><p>' + P.video.map(function (v) { return '<a class="btn" href="/BIOS102/lab.html?w=1&s=pre&at=evolution&v=' + v[2] + '">Video quiz: ' + v[0] + '</a>'; }).join(' ') + '</p></div>' : '') +
      box(boxes[0], last);
  }

  // everything one submission holds: the reading work first, then the answers
  function reviewed(P, r) {
    return Object.keys(r.answers).filter(function (k) { return r.answers[k] && r.answers[k].label; }).sort(function (a, b) { return r.answers[a].order - r.answers[b].order; })
      .map(function (k) { return '<div class="card"><b>' + esc(r.answers[k].label) + '</b>' + words(r.answers[k]) + '</div>'; }).join('') +
      P.asks.map(function (q) { return '<div class="card"><b>' + q[2] + '</b>' + words(r.answers[q[0]] || {}) + '</div>'; }).join('');
  }

  // two questions ask the student to look at a picture from the reading: it opens over the question, and nothing else does
  var PICS = { f1: 'coelacanth model', f9: 'Branching diagram' };
  function picture(b) {
    var token = window.Anon && window.Anon.token(), signed = session && session.sessionToken;
    if (!window.sfSupabase || (!token && !signed)) { b.textContent = 'Enter your class code to see the picture'; b.onclick = function () { location.href = '/BIOS102/code.html?back=/BIOS102/fish.html'; }; return; }
    b.disabled = true;
    window.sfSupabase.bios102Rpc('bios102_reading', { p_doc: 'strange-fish', p_part: part, p_token: token || null, p_session: signed || null }).then(function (rows) {
      b.disabled = false;
      var x = (rows || []).filter(function (r) { return r.k === 'img' && r.b.indexOf(PICS[b.dataset.show]) > -1; })[0];
      if (!x) { b.textContent = 'The picture is not loaded yet. Ask your instructor.'; return; }
      var i = x.b.indexOf('|'), d = document.createElement('dialog');
      d.className = 'picbox';
      d.innerHTML = '<figure><img alt="' + esc(x.b.slice(0, i)) + '" src="' + esc(x.b.slice(i + 1)) + '"><figcaption>' + esc(x.b.slice(0, i)) + '</figcaption></figure><form method="dialog"><button class="go">Close</button></form>';
      d.onclose = function () { d.remove(); };
      document.body.appendChild(d); d.showModal();
    }, function () { b.disabled = false; b.textContent = 'Could not open the picture. Try again.'; });
  }

  // the test screen shows no help at all, except a picture the question asks about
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
      return '<div class="card" data-atom><p><b>' + (i + 1) + '. ' + q[2] + '</b></p>' + (PICS[q[0]] ? '<p><button type="button" data-show="' + q[0] + '">Show the picture</button></p>' : '') + entry +
        '<input required data-draft="' + q[0] + '.s" aria-label="Source ' + (i + 1) + '" placeholder="Where is this from? Reading and page, or video and time" value="' + esc(s === null ? old.source : s) + '"></div>';
    }).join('') + '<p><button class="go">' + (live ? 'Submit Part ' + P.n : 'Finish Part ' + P.n) + '</button> ' + (live ? '' : '<button type="button" data-save' + (done(P.n) ? '' : ' hidden') + '>Download my answers</button> ') + (live ? 'Drafts stay on this device until you submit. You cannot change it after you submit unless it is returned.' : 'Your work stays on this device. There is nothing to hand in. Be ready to talk about it in lab.') + '</p><p id="say" role="status"></p></form>';
  }

  // the button on the last screen: story, then your questions, then the next part
  function empty() { return [].filter.call(app.querySelectorAll('form [required]'), function (e) { return !e.validity.valid; })[0]; }
  function onward() {
    var a = document.querySelector('a[data-onward]'); if (!a) return;
    var names = ['', 'Part I', 'Part II', 'Part III'], waiting = mode === 'answer' && !live && !done(part);
    var understood = prep(F.parts[part - 1]).every(function (f) { return val(f[0], latest(part)).trim(); });
    // every box filled but not finished yet: the Finish button is the only way on
    a.classList.toggle('fishnext', !waiting || !understood || !!empty());
    var to = mode === 'read' ? ['#go-answer', 'Next: your questions']
      : waiting && !understood ? ['#go-understood', 'Say what you understood']
      : waiting ? ['#go-empty', 'Go to the empty answer']
      : part < F.parts.length && open(part + 1) ? ['#go-' + (part + 1), 'Next: ' + names[part + 1]] : ['/BIOS102/lab.html?w=1&s=pre&at=specimens', 'Next: Specimens'];
    a.setAttribute('href', to[0]); a.textContent = to[1];
  }
  // go to what was asked for: the story itself, or the first question. The story may still be on its way.
  function show(tries) {
    var to = app.querySelector(mode === 'read' ? '#story [data-listen], #story .diary' : 'form, #app > .note, #app > p:not(.tabs)');
    if (to && window.Deck) { window.Deck.to(to); to.scrollIntoView({ block: 'start' }); window.scrollBy(0, -60); }
    else if (tries) setTimeout(function () { show(tries - 1); }, 300);
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#go-"]'); if (!a) return;
    e.preventDefault(); hush();
    var where = a.getAttribute('href').slice(4);
    if (where === 'empty') { var box = empty(); if (box) { if (window.Deck) window.Deck.to(box); box.focus(); } return; }
    if (where === 'understood') mode = 'read'; else if (where === 'answer') mode = 'answer'; else { part = +where; mode = 'read'; }
    draw();
    setTimeout(function () {
      var box = where === 'understood' && app.querySelector('[data-draft="prep' + part + 'first"]');
      if (box && window.Deck) { window.Deck.to(box); box.focus(); } else show(10);
    }, where === 'understood' ? 1500 : 300);
  });
  function draw() {
    var P = F.parts[part - 1];
    app.innerHTML = '<p class="tabs">' + F.parts.map(function (p) {
      var st = (latest(p.n) || {}).status;
      return '<button type="button" data-part="' + p.n + '" aria-pressed="' + (p.n === part) + '"' + (open(p.n) ? '' : ' disabled') + '>' + p.title + (st ? ' (' + st + ')' : open(p.n) ? '' : ' (locked)') + '</button>';
    }).join(' ') + '</p><p class="tabs"><button type="button" data-mode="read" aria-pressed="' + (mode === 'read') + '">1. Read</button> <button type="button" data-mode="answer" aria-pressed="' + (mode === 'answer') + '">2. Show what you know</button></p>' +
      (mode === 'read' ? reading(P) : answering(P));
    story(P.n);
    onward();
    all('[data-part]', function (b) { b.onclick = function () { part = +b.dataset.part; mode = 'read'; draw(); }; });
    all('[data-mode]', function (b) { b.onclick = function () {
      mode = b.dataset.mode; draw(); setTimeout(function () { show(10); }, 300);
    }; });
    all('[data-show]', function (b) { b.onclick = function () { picture(b); }; });
    all('[data-draft]', function (c) { c.oninput = function () { localStorage.setItem(draftKey(c.dataset.draft), c.value); onward(); }; });
    var form = app.querySelector('form');
    // a box left empty may be on another screen: go to the first one
    var told = false;
    if (form) form.addEventListener('invalid', function (e) { if (told) return; told = true; if (window.Deck) window.Deck.to(e.target); setTimeout(function () { told = false; e.target.focus(); e.target.reportValidity(); }, 200); }, true);
    function gather() {
      var answers = {};
      P.asks.forEach(function (q) { var el = form.querySelector('[data-draft="' + q[0] + '"]' + (q[3] ? ':checked' : '')); answers[q[0]] = { text: el ? el.value.trim() : '', source: form.querySelector('[data-draft="' + q[0] + '.s"]').value.trim() }; });
      prep(P).forEach(function (f, i) { answers[f[0]] = { label: f[1], order: i + 1, text: val(f[0], latest(P.n)).trim(), source: '' }; });
      return answers;
    }
    var save = form && form.querySelector('[data-save]');
    if (save) save.onclick = function () { download(P, gather()); form.querySelector('#say').textContent = 'Saved to your Downloads folder.'; };
    if (form) form.onsubmit = function (e) {
      e.preventDefault();
      var answers = gather(), button = form.querySelector('button.go');
      var boxes = prep(P), say = form.querySelector('#say');
      var missing = boxes.some(function (f) { return !val(f[0], latest(P.n)).trim(); });
      if (missing) { say.textContent = 'Not yet. First say what you understood, on the “Read” screen.'; return; }
      if (!live) {
        localStorage.setItem(draftKey('done' + P.n), '1'); save.hidden = false;
        var after = app.querySelector('[data-part="' + (P.n + 1) + '"]');
        if (after) { after.disabled = false; after.textContent = F.parts[P.n].title; }
        onward(); say.textContent = 'Finished. ' + (after ? 'The next part is open.' : 'Be ready to talk about it in lab.'); return;
      }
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
