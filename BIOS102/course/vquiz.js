/* Video quiz, on the pattern of BIOS101's: the video stops, the student answers, then it goes on.
   Metacognitive and short on attention: predict the score first, one question on screen, say how sure you are with every answer,
   learn where "sure" was wrong, repair only those from memory. Place in the video and answers are kept.
   VideoQuiz({ host, parts: [{ id, label, yt (YouTube id) or vimeo (Vimeo id), or neither for a reading, end: stop second, items: [{ at: seconds, q, opts, a, x }] }],
               saved, keep(saved), done(), part: id of the part to open first, or ?v=id in the address })   key: marker for the row holding the right option and the reason of every item; choices are mixed on screen. */
(function () {
  'use strict';
  var SURE = ['Guessing', 'Think so', 'Sure'], api;
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function mix(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function clock(s) { return Math.floor(s / 60) + ':' + ('0' + Math.floor(s % 60)).slice(-2); }
  // YouTube's own player script, loaded once, so the video can be stopped at the right second
  function youtube() {
    return api || (api = new Promise(function (ok, no) {
      if (window.YT && YT.Player) return ok();
      window.onYouTubeIframeAPIReady = ok;
      var s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = function () { api = null; no(); }; document.head.appendChild(s);
    }));
  }

  var vimeoApi;
  function vimeo() {
    return vimeoApi || (vimeoApi = new Promise(function (ok, no) {
      if (window.Vimeo && Vimeo.Player) return ok();
      var s = document.createElement('script'); s.src = 'https://player.vimeo.com/api/player.js'; s.onload = ok; s.onerror = function () { vimeoApi = null; no(); }; document.head.appendChild(s);
    }));
  }
  function film(P) { return !!(P.yt || P.vimeo); }

  window.VideoQuiz = function (cfg) {
    var S = cfg.saved || {}, p = 0, player = null, timer = null, open = null, stopped = false, clipEnd = 0, round = null, host = cfg.host;
    S.a = S.a || {}; S.t = S.t || {}; S.guess = S.guess || {};
    // first viewing: w = how far the film has really played, end = it reached the end, passed = that and every answer right.
    // Until a part is passed nobody skips ahead of w; afterwards it plays freely. first = right at the first try.
    S.w = S.w || {}; S.end = S.end || {}; S.passed = S.passed || {}; S.first = S.first || {};
    var retry = null;
    var parts = cfg.parts;
    // fills in x.a (right option) and x.x (reason). old: the order the options had when earlier answers saved a number
    function need(P) {
      if (P.items[0].a !== undefined) return Promise.resolve();
      return openKey(P.key, 'answered').then(function (K) { P.items.forEach(function (x, i) { x.a = x.opts.indexOf(K.items[i].a); x.x = K.items[i].x; x.old = K.items[i].old; }); });
    }
    function chosen(x, r) { return x.opts.indexOf(r.t !== undefined ? r.t : x.old[r.k]); }
    function no(e) { var el = $('.vq-fb') || $('.vq-side'); if (el) el.textContent = e.message; }
    function key(P, i) { return P.id + i; }
    function isRight(P, i) { var r = S.a[key(P, i)]; return !!(r && r.ok && (r.t === undefined || P.items[i].opts.indexOf(r.t) >= 0)); }
    function answered(P) { return P.items.filter(function (x, i) { return isRight(P, i); }).length; }
    function passCheck(P) { if (S.passed[P.id] !== P.items.length && answered(P) === P.items.length && (!film(P) || S.end[P.id])) { S.passed[P.id] = P.items.length; save(); } return S.passed[P.id] === P.items.length; }
    function right(P) { return P.items.filter(function (x, i) { return (S.a[key(P, i)] || {}).ok; }).length; }
    function missed(P) { return P.items.map(function (x, i) { return i; }).filter(function (i) { return S.first[key(P, i)] === 0; }); }
    function save() { cfg.keep(S); }
    function stop() { clearInterval(timer); timer = null; if (player && player.destroy) player.destroy(); player = null; }
    function $(s) { return host.querySelector(s); }
    function now() { return player && player.getCurrentTime ? player.getCurrentTime() : 0; }
    function side(h) { $('.vq-side').innerHTML = h; }
    function dots() {
      var P = parts[p];
      $('.vq-dots').innerHTML = P.items.map(function (x, i) { var r = S.a[key(P, i)]; return '<span class="' + (!r ? '' : r.ok ? 'ok' : 'no') + (open === i ? ' now' : '') + '">' + (i + 1) + '</span>'; }).join('');
      if ($('.vq-bar i')) { $('.vq-bar i').style.width = Math.round(answered(P) / P.items.length * 100) + '%'; $('.vq-score').textContent = 'Score: ' + right(P) + ' / ' + P.items.length; }
      host.querySelectorAll('.vq-parts [data-part]').forEach(function (b) { var Q = parts[+b.dataset.part], n = answered(Q); b.querySelector('small').textContent = n === Q.items.length ? '✓ ' + right(Q) + '/' + n : n + '/' + Q.items.length; });
    }

    function readFirst(P) { return '<details class="tile"' + (answered(P) ? '' : ' open') + '><summary><b>Read first</b></summary>' + P.read + '</details>'; }
    function show(k) {
      stop(); p = k; open = null; stopped = false; clipEnd = 0; round = null; retry = null;
      var P = parts[p];
      host.innerHTML = '<style>' + CSS + '</style><div class="vq"><div class="vq-parts">' + parts.map(function (Q, i) {
        return '<button type="button" data-part="' + i + '"' + (i === p ? ' aria-current="true"' : '') + '><b>' + (i + 1) + '. ' + esc(Q.label) + '</b><small></small></button>';
      }).join('') + '</div><div class="vq-grid' + (film(P) ? '' : ' reading') + '">' +
        (film(P) ? '<div class="vq-video"><div class="vq-frame"><div id="vqplayer"></div></div><p class="vq-ctl">' +
          [['play', '▶ Play / Pause'], ['stop', '■ Stop'], ['-10', '⏪ -10s'], ['-5', '◀ -5s'], ['5', '+5s ▶'], ['10', '+10s ⏩']].map(function (c) {
            return '<button type="button" data-' + (isNaN(+c[0]) ? 'do="' + c[0] : 'skip="' + c[0]) + '">' + c[1] + '</button>';
          }).join('') + '</p><div class="vq-bar"><i></i></div><p class="vq-score" aria-live="polite"></p></div>' : '') +
        (!film(P) && P.read ? '<div>' + readFirst(P) + '</div>' : '') + '<div>' + (film(P) && P.read ? readFirst(P) : '') + '<p class="vq-dots" aria-label="Questions in this part"></p><section class="vq-side tile" aria-live="polite"></section>' +
        '<p class="vq-again"><b>From memory:</b> <button type="button" data-practice="5">' + Math.min(5, P.items.length) + ' quick questions</button> <button type="button" data-practice="0">All ' + P.items.length + '</button></p></div></div></div>';
      dots();
      if (!film(P)) return answered(P) || S.guess[P.id] !== undefined ? nextRead() : intro();
      intro();
      if (P.file) own(P); else if (P.vimeo) fromVimeo(P); else fromYouTube(P);
    }
    function fromYouTube(P) {
      youtube().then(function () {
        if (parts[p] !== P || !$('#vqplayer')) return;
        player = new YT.Player('vqplayer', {
          videoId: P.yt, width: '100%', height: '100%',
          playerVars: { rel: 0, playsinline: 1, start: Math.floor(S.t[P.id] || 0) },
          events: { onError: function () { if (parts[p] === P) noVideo(P); }, onStateChange: function (e) { if (e.data === 0) ended(); else if (e.data === 1 && stopped) player.pauseVideo(); } }
        });
        timer = setInterval(tick, 300);
      }).catch(function () { noVideo(P); });
    }
    // only when the video will not play here: its own page, and the questions stay on this screen to answer while watching
    function noVideo(P) {
      var f = $('.vq-frame'); if (!f) return; clearInterval(timer); timer = null; player = null; stopped = false;
      S.end[P.id] = 1;   // the player cannot be followed here, so only the answers count
      f.innerHTML = '<p class="vq-gone">The video did not load here. Reload this page, or <a href="' + (P.vimeo ? 'https://vimeo.com/' + P.vimeo : 'https://www.youtube.com/watch?v=' + P.yt) + '" target="_blank" rel="noopener">open it in a new tab</a> and answer each question here as you watch.</p>';
    }
    // Vimeo answers every question with a promise, so the time and the state are kept here from its events
    function fromVimeo(P) {
      vimeo().then(function () {
        if (parts[p] !== P || !$('#vqplayer')) return;
        var v = new Vimeo.Player($('#vqplayer'), { id: P.vimeo, playsinline: true, dnt: true }), at = S.t[P.id] || 0, state = 2, mine;
        function quiet() {}
        player = mine = {
          playVideo: function () { v.play().catch(quiet); },
          pauseVideo: function () { state = 2; v.pause().catch(quiet); if (v.exitFullscreen) v.exitFullscreen().catch(quiet); },
          getCurrentTime: function () { return at; }, seekTo: function (s) { at = s; v.setCurrentTime(s).catch(quiet); }, getPlayerState: function () { return state; },
          destroy: function () { v.destroy().catch(quiet); }
        };
        v.on('play', function () { if (player !== mine) return; state = 1; if (stopped) mine.pauseVideo(); });
        v.on('pause', function () { if (state === 1) state = 2; });
        v.on('timeupdate', function (e) { at = e.seconds; }); v.on('seeked', function (e) { at = e.seconds; });
        v.on('ended', function () { if (player !== mine) return; state = 0; ended(); });
        v.ready().then(function () { if (at > 2) return v.setCurrentTime(at); }).catch(function () { if (player === mine) noVideo(P); });
        timer = setInterval(tick, 300);
      }).catch(function () { noVideo(P); });
    }
    // our own copy of the video first: no ads or bot screens. If the file will not load, YouTube takes over.
    function own(P) {
      var v = document.createElement('video');
      v.controls = true; v.preload = 'auto'; v.setAttribute('playsinline', ''); v.style.cssText = 'width:100%;height:100%;display:block';
      v.onloadedmetadata = function () { if (S.t[P.id] > 2) v.currentTime = S.t[P.id]; };
      v.onplay = function () { if (stopped) v.pause(); };
      v.onended = ended;
      v.onerror = function () { if (parts[p] !== P || !v.isConnected) return; var at = v.currentTime; if (at > 2) S.t[P.id] = at; var slot = document.createElement('div'); slot.id = 'vqplayer'; v.replaceWith(slot); clearInterval(timer); player = null; fromYouTube(P); };
      $('#vqplayer').replaceWith(v); v.id = 'vqplayer';
      player = {
        playVideo: function () { var go = v.play(); if (go) go.catch(function () {}); }, pauseVideo: function () { v.pause(); if (document.fullscreenElement) document.exitFullscreen(); },
        getCurrentTime: function () { return v.currentTime; }, seekTo: function (t) { v.currentTime = t; }, getPlayerState: function () { return v.ended ? 0 : v.paused ? 2 : 1; },
        destroy: function () { v.onerror = v.onplay = v.onended = null; v.pause(); v.removeAttribute('src'); v.load(); }
      };
      v.src = P.file;
      timer = setInterval(tick, 300);
    }
    function due(t) { var P = parts[p]; for (var i = 0; i < P.items.length; i++) if (!isRight(P, i) && t >= P.items[i].at) return i; return -1; }
    function tick() {
      if (!host.isConnected) return stop();
      if (!player || !player.getPlayerState || player.getPlayerState() !== 1) return;
      // hearing one passage again: stop where it ends
      if (clipEnd) { if (now() >= clipEnd) { clipEnd = 0; player.pauseVideo(); if (retry !== null) { var again = retry; retry = null; stopped = true; return ask(again); } var said = $('.vq-heard'); if (said) said.textContent = 'That was the part with the answer. Play it again, or go on.'; } return; }
      var id = parts[p].id, seen = Math.max(S.w[id] || 0, S.t[id] || 0);
      if (S.passed[id] !== parts[p].items.length) {
        if (now() > seen + 3) { player.seekTo(seen, true); var when = $('.vq-when'); if (when) when.textContent = 'First viewing: no skipping ahead. Answer every question, then watch as you like.'; return; }
        if (now() > (S.w[id] || 0)) S.w[id] = now();
      }
      // end: the rest of this video is for another week, however the student got there
      if (parts[p].end && !round && now() >= parts[p].end) { player.pauseVideo(); if (!stopped) ended(); return; }
      if (round || stopped) return;
      var t = now(), i = due(t);
      if (Math.abs(t - (S.t[parts[p].id] || 0)) > 5) { S.t[parts[p].id] = t; save(); }
      if (i >= 0 && !(S.passed[id] === parts[p].items.length && t - parts[p].items[i].at > 3)) { player.pauseVideo(); stopped = true; if (open !== i || !$('[data-opt]:not([disabled])')) ask(i); else note(); }
    }
    function ended() {
      var P = parts[p], left = P.items.map(function (x, i) { return i; }).filter(function (i) { return !isRight(P, i); });
      // an end reached by dragging past what was played does not count
      if (S.passed[P.id] !== P.items.length && !P.end && player && now() > (S.w[P.id] || 0) + 5) return player.seekTo(S.w[P.id] || 0, true);
      S.end[P.id] = 1; S.t[P.id] = 0; save(); if (left.length) { stopped = true; ask(left[0]); } else finish();
    }

    // before watching: say what you expect, so there is something to check it against
    function intro() {
      var P = parts[p], n = P.items.length;
      if (answered(P) === n) return finish();
      if (S.guess[P.id] === undefined) return side('<h2>Before you ' + (film(P) ? 'watch' : 'start') + '</h2><p class="q">This part has ' + n + ' questions. How many do you expect to get right first time?</p><p class="wpick">' + Array.apply(null, Array(n + 1)).map(function (x, i) { return '<button type="button" data-guess="' + i + '">' + i + '</button>'; }).join('') + '</p>');
      nextRead();
    }
    function watching() { side('<h2>Watch</h2><p class="q">Every answer is right. Watch to the end to finish.</p>'); }
    // under the question: whether the video is waiting for it, or when it will
    function note() {
      var P = parts[p], el = $('.vq-when');
      if (el && film(P) && !round) el.textContent = isRight(P, open) ? '' : stopped ? 'The video is waiting for your answer.' : 'The video stops for this one at ' + clock(P.items[open].at) + '.';
    }
    function nextRead() {
      var P = parts[p], i = P.items.map(function (x, k) { return k; }).filter(function (k) { return !isRight(P, k); })[0];
      if (i === undefined) return finish();
      ask(i);
    }

    function ask(i) {
      open = i; var P = parts[p], x = P.items[i], done = !round && isRight(P, i) && S.a[key(P, i)];
      var order = mix(x.opts.map(function (o, k) { return k; }));
      if (x.opts.some(function (o) { return /^(True|Yes)$/.test(o); })) order.sort(function (a, b) { return /^(True|Yes)$/.test(x.opts[a]) ? -1 : 1; });
      var kind = x.opts.length === 2 ? (/True|False/.test(x.opts[0]) ? 'True / False' : 'Yes / No') : 'Multiple choice';
      side('<h2>' + (round ? 'From memory ' + (round.at + 1) + ' of ' + round.list.length : 'Question ' + (i + 1) + ' of ' + P.items.length) + ' <small>' + kind + ' · 1 point</small></h2>' + (x.fig || '') + '<p class="q">' + esc(x.q) + '</p><p class="vq-when"></p><div class="vq-opts">' +
        order.map(function (k, j) { return '<button type="button" data-opt="' + k + '" aria-pressed="false"><b>' + 'ABCDEFG'.charAt(j) + '</b>' + esc(x.opts[k]) + '</button>'; }).join('') + '</div>' +
        '<p class="vq-sure"><b>How sure are you?</b> ' + SURE.map(function (t, k) { return '<button type="button" data-sure="' + k + '" aria-pressed="false">' + t + '</button> '; }).join('') + '</p>' +
        '<p class="vq-nav">' + (round ? '' : '<button type="button" data-step="-1"' + (i ? '' : ' disabled') + '>← Previous</button>') + '<button type="button" class="go" data-do="submit" disabled>Submit Answer</button>' + (round ? '' : '<button type="button" data-step="1"' + (i < P.items.length - 1 ? '' : ' disabled') + '>Next →</button>') + '</p><div class="vq-fb"></div>');
      if (done) { host.querySelectorAll('[data-opt]').forEach(function (b) { b.disabled = true; }); need(P).then(function () { if (parts[p] === P && open === i && !round) result(chosen(x, done), done.ok, done.sure); }, no); } else note();
      dots();
    }
    function result(k, ok, sure) {
      var P = parts[p], x = P.items[open];
      host.querySelectorAll('[data-opt]').forEach(function (b) { b.disabled = true; if (ok && +b.dataset.opt === x.a) b.classList.add('yes'); else if (+b.dataset.opt === k) b.classList.add('no'); });
      if (!ok && !round) {   // every question has to be right: hear that part again, then answer again. The answer is not given away.
        $('.vq-sure').hidden = true; $('[data-do="submit"]').hidden = true; $('.vq-when').textContent = '';
        $('.vq-fb').innerHTML = '<div class="key"><b>Not yet.</b><br>' + (sure === 2 ? 'You were sure, and it was not so. This is the one worth your time.' : 'Good to find out now.') + ' You need every question right.</div><p><button type="button" class="go" data-do="retry">' + (film(P) && player ? 'Watch that part again, then answer' : 'Try again') + '</button></p>';
        return;
      }
      $('.vq-sure').hidden = true; $('[data-do="submit"]').hidden = true; $('.vq-when').textContent = '';
      var said = ok ? (sure === 2 ? 'Right, and you knew it.' : 'Right. You knew more than you thought: say why in one sentence.') : (sure === 2 ? 'You were sure, and it was not so. Stop here: this is the one worth your time.' : 'Good to find out now.');
      $('.vq-fb').innerHTML = '<div class="key"><b>' + (ok ? 'Correct! (1 point)' : 'Incorrect. The answer is: ' + esc(x.opts[x.a])) + '</b><br>' + said + (x.x ? '<br>' + esc(x.x) : '') + '</div><p><button type="button" class="go" data-do="on">' + (round ? 'Next' : 'Continue') + '</button>' + (!ok && film(P) && player ? ' <button type="button" data-do="replay">🔊 Hear the answer again (' + clock(x.from) + ' to ' + clock(x.at) + ')</button>' : '') + '</p><p class="vq-heard" role="status"></p>' + (!ok && P.read && !film(P) ? '<div class="key">Look again at the drawing and the reading.</div>' : '');
    }
    function grade() {
      var P = parts[p], x = P.items[open], at = open, pick = $('[data-opt][aria-pressed="true"]'), sureB = $('[data-sure][aria-pressed="true"]'); if (!pick || !sureB) return;
      var k = +pick.dataset.opt, sure = +sureB.dataset.sure, id = key(P, at), go = $('[data-do="submit"]');
      if (!round && film(P) && player && S.passed[P.id] !== P.items.length && !S.end[P.id] && Math.max(S.w[P.id] || 0, S.t[P.id] || 0) < x.at - 3) { $('.vq-when').textContent = 'Watch up to ' + clock(x.at) + ' first, then answer.'; return; }
      go.disabled = true;
      need(P).then(function () {
        if (parts[p] !== P || open !== at || !go.isConnected) return;
        var ok = k === x.a;
        if (round) { if (ok) { round.fixed++; if (S.a[id]) S.a[id].fixed = 1; } } else { if (S.first[id] === undefined) S.first[id] = ok ? 1 : 0; S.a[id] = { ok: ok ? 1 : 0, sure: sure, k: k, t: x.opts[k] }; }
        stopped = false; save(); result(k, ok, sure); dots();
      }, function (e) { if (go.isConnected) { go.disabled = false; no(e); } });
    }
    function on() {
      var P = parts[p];
      if (round) { round.at++; if (round.at < round.list.length) return ask(round.list[round.at]); var r = round; round = null; return finish('From memory: ' + r.fixed + ' of ' + r.list.length + ' right. '); }
      var left = P.items.map(function (x, i) { return i; }).filter(function (i) { return !isRight(P, i); });
      if (!film(P)) return nextRead();
      if (!left.length) { open = null; dots(); if (!P.end && player && player.getPlayerState && player.getPlayerState() !== 0) { watching(); return player.playVideo(); } return finish(); }
      var i = due(now()); if (i >= 0) { stopped = true; return ask(i); }
      ask(left[0]); if (player && player.playVideo) player.playVideo();
    }
    // notes: the key points in our words, what this student missed, and a line in their own words
    function done() { return parts.filter(function (P) { return answered(P) === P.items.length; }); }
    function point(P, i) { var x = P.items[i], r = S.a[key(P, i)] || {}; return { q: x.q, a: x.opts[x.a], x: x.x || '', study: S.first[key(P, i)] === 0 || r.sure === 0 }; }
    function asText() {
      return done().map(function (P) {
        return P.label.toUpperCase() + '\n' + P.items.map(function (x, i) { var n = point(P, i); return (n.study ? '* STUDY THIS: ' : '- ') + n.q + '\n  ' + n.a + '. ' + n.x; }).join('\n') + '\nIn my own words: ' + ((S.note || {})[P.id] || '');
      }).join('\n\n');
    }
    function notes() {
      var P = parts[p];
      if (done().some(function (Q) { return Q.items[0].a === undefined; })) return Promise.all(done().map(need)).then(function () { if (parts[p] === P) notes(); }, no);
      side('<h2>My notes: ' + esc(P.label) + '</h2><ul class="vq-notes">' + P.items.map(function (x, i) { var n = point(P, i); return '<li>' + (n.study ? '<b class="vq-study">★ Study this</b> ' : '') + esc(n.q) + '<br><b>' + esc(n.a) + '</b>. ' + esc(n.x) + '</li>'; }).join('') + '</ul>' +
        '<p><label><b>Now close your eyes for a moment. What was this about, in your own words?</b><textarea class="vq-mine" rows="4">' + esc((S.note || {})[P.id] || '') + '</textarea></label></p>' +
        '<p class="vq-ctl"><button type="button" class="go" data-do="copy">Copy my notes</button> <button type="button" data-do="print">Print or save as PDF</button> <button type="button" data-do="finish">Back</button></p><p class="vq-copied" role="status">The copy and the printout hold every part you have finished (' + done().length + ' of ' + parts.length + ').</p>');
    }
    function finish(extra) {
      var P = parts[p], n = P.items.length, g = S.guess[P.id], miss = missed(P).filter(function (i) { return !(S.a[key(P, i)] || {}).fixed; });
      var got = P.items.filter(function (x, i) { return isRight(P, i) && S.first[key(P, i)] !== 0; }).length;
      if (answered(P) < n) return nextRead();
      if (!passCheck(P)) { watching(); if (player && player.playVideo && player.getPlayerState() !== 0) player.playVideo(); return; }
      var sureWrong = P.items.filter(function (x, i) { var r = S.a[key(P, i)]; return r && !r.ok && r.sure === 2; }).length;
      var judge = g === undefined ? '' : g === got ? 'You expected ' + g + ': you judged yourself exactly.' : g > got ? 'You expected ' + g + '. It felt more familiar than it was.' : 'You expected ' + g + '. You knew more than you thought.';
      side('<h2>How you did</h2><p class="q">' + got + ' of ' + n + ' first time.</p><p>' + (extra || '') + judge + (sureWrong ? ' Sure but wrong: <b>' + sureWrong + '</b>.' : '') + '</p>' +
        (miss.length ? '<p><button type="button" class="go" data-do="repair">Fix the ' + miss.length + ' you missed, from memory</button></p>' : '') +
        '<p>' + (p < parts.length - 1 ? '<button type="button"' + (miss.length ? '' : ' class="go"') + ' data-part="' + (p + 1) + '" data-next>Next: ' + esc(parts[p + 1].label) + '</button> ' : '') + '<button type="button" data-do="over">Start this part over</button></p><p><button type="button" data-do="notes">📝 Turn this into my notes</button></p>');
      dots();
      if (parts.every(function (Q) { return passCheck(Q); })) cfg.done();
    }

    function practise(count) {
      // the practice rounds show answers, so they open only once the part is passed
      if (!passCheck(parts[p])) { var el = $('.vq-locked'), row = $('.vq-again'); if (!el && row) { el = document.createElement('span'); el.className = 'vq-locked'; el.setAttribute('role', 'status'); row.appendChild(el); } if (el) el.textContent = ' Opens once every answer is right' + (film(parts[p]) ? ' and the video is finished.' : '.'); return; }
      var P = parts[p], all = P.items.map(function (x, i) { return i; });
      var miss = mix(missed(P)), rest = mix(all.filter(function (i) { return miss.indexOf(i) < 0; }));
      round = { list: miss.concat(rest).slice(0, count || all.length), at: 0, fixed: 0 }; stopped = false;
      if (player && player.pauseVideo) player.pauseVideo(); ask(round.list[0]);
    }
    host.oninput = function (e) { if (e.target.className !== 'vq-mine') return; S.note = S.note || {}; S.note[parts[p].id] = e.target.value; save(); };
    host.onclick = function (e) {
      var b = e.target.closest('button'); if (!b || b.disabled) return; var d = b.dataset, ready = player && player.playVideo;
      if (d.do !== 'replay' && (d.do || d.step !== undefined || d.skip !== undefined || d.practice !== undefined)) clipEnd = 0;
      if (d.part !== undefined) return show(+d.part);
      if (d.guess !== undefined) { S.guess[parts[p].id] = +d.guess; save(); return nextRead(); }
      if (d.opt !== undefined || d.sure !== undefined) {
        host.querySelectorAll(d.opt !== undefined ? '[data-opt]' : '[data-sure]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        $('[data-do="submit"]').disabled = !($('[data-opt][aria-pressed="true"]') && $('[data-sure][aria-pressed="true"]')); return;
      }
      if (d.practice !== undefined) return practise(+d.practice);
      if (d.step !== undefined) { round = null; stopped = false; var i = open + +d.step; if (ready) { player.pauseVideo(); player.seekTo(Math.max(0, parts[p].items[i].at - 20), true); } return ask(i); }
      if (d.skip !== undefined && ready) return player.seekTo(Math.max(0, now() + +d.skip), true);
      if (d.do === 'submit') return grade();
      if (d.do === 'retry') {
        var again = parts[p].items[open];
        if (!ready || !film(parts[p])) return ask(open);
        retry = open; stopped = false; clipEnd = again.at; b.textContent = 'Listen…'; player.seekTo(again.from, true); return player.playVideo();
      }
      if (d.do === 'on') return on();
      if (d.do === 'finish') return finish();
      if (d.do === 'notes') return notes();
      if (d.do === 'copy') { var say = $('.vq-copied'); return navigator.clipboard.writeText(asText()).then(function () { say.textContent = 'Copied. Paste it into your notes.'; }, function () { say.textContent = 'This browser would not copy. Use Print or save as PDF.'; }); }
      if (d.do === 'print') { var w = window.open('', '_blank'); if (!w) { $('.vq-copied').textContent = 'Allow pop-ups to print, or use Copy my notes.'; return; } w.document.write('<title>My notes</title><body style="font:14px/1.5 sans-serif;white-space:pre-wrap">' + esc(asText())); w.document.close(); w.focus(); return w.print(); }
      if (d.do === 'play' && ready) return player.getPlayerState() === 1 ? player.pauseVideo() : player.playVideo();
      if (d.do === 'stop' && ready) { player.pauseVideo(); return player.seekTo(0, true); }
      if (d.do === 'replay' && ready) { var x = parts[p].items[open]; stopped = false; clipEnd = x.at; $('.vq-heard').textContent = 'Listen…'; player.seekTo(x.from, true); return player.playVideo(); }
      if (d.do === 'repair') return practise(missed(parts[p]).length);
      if (d.do === 'over') { var P = parts[p]; P.items.forEach(function (x, i) { delete S.a[key(P, i)]; delete S.first[key(P, i)]; }); delete S.guess[P.id]; S.t[P.id] = 0; save(); return show(p); }
    };
    var first = parts.map(function (P, i) { return i; }).filter(function (i) { return answered(parts[i]) < parts[i].items.length; })[0];
    var asked = parts.map(function (P) { return P.id; }).indexOf(cfg.part || new URLSearchParams(location.search).get('v'));
    show(asked >= 0 ? asked : first === undefined ? 0 : first);
  };

  var CSS = '.vq-parts{display:flex;gap:6px;overflow-x:auto;margin-bottom:10px}.vq-parts button{flex:1 0 auto;text-align:left;min-height:44px}.vq-parts small{display:block}' +
    '.vq-parts [aria-current]{background:#1b4d3e;color:#fff}.vq-grid{display:grid;grid-template-columns:3fr 2fr;gap:12px;align-items:start}.vq-grid.reading{grid-template-columns:1fr 1fr}' +
    '.vq-frame{aspect-ratio:16/9;background:#000}.vq-frame>div{width:100%;height:100%}.vq-frame iframe{width:100%;height:100%;border:0;display:block}.vq-gone{color:#fff;padding:20px;margin:0}.vq-gone a{color:#ffd97a}.vq-ctl{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.vq-ctl button{min-height:44px;min-width:44px}.vq-mine{display:block;width:100%;box-sizing:border-box;font:inherit;padding:8px}.vq-notes li{margin-bottom:8px}.vq-study{color:#a24b28}.vq-bar{height:8px;background:#e3d9c8;border-radius:4px;overflow:hidden}.vq-bar i{display:block;height:100%;background:#1b4d3e;width:0}.vq-score{text-align:center;font-weight:700}.vq-nav{display:flex;gap:8px}.vq-nav button{min-height:44px}.vq-nav .go{flex:1}.vq-nav [disabled]{opacity:.45}.vq-again button{min-height:44px}.vq-opts b{display:inline-block;width:28px;height:28px;line-height:28px;border-radius:50%;background:#e3d9c8;color:#000;text-align:center;margin-right:10px}.vq-sure [aria-pressed=true]{background:#1b4d3e;color:#fff}.vq-side h2 small{font-weight:400;font-size:13px}' +
    '.vq-dots{display:flex;gap:4px;flex-wrap:wrap;margin:0 0 6px}.vq-dots span{width:28px;height:28px;border-radius:50%;border:2px solid #cfc6ab;display:grid;place-items:center;font-size:14px}' +
    '.vq-dots .ok{background:#1b4d3e;border-color:#1b4d3e;color:#fff}.vq-dots .no{background:#8a3d1f;border-color:#8a3d1f;color:#fff}.vq-dots .now{outline:3px solid #e0a82e}' +
    '.vq-opts{display:flex;flex-direction:column;gap:8px}.vq-opts button{text-align:left;min-height:44px}.vq-opts [aria-pressed=true]{outline:3px solid #1b4d3e}' +
    '.vq-opts .yes{background:#d9efdc;border-color:#2e7d32;color:#000}.vq-opts .no{background:#f8d7da;border-color:#8a3d1f;color:#000}.vq-sure button{min-height:44px}' +
    // compact question panel: smaller type, answers read from the left, little empty space
    '.vq .vq-side{padding:10px 12px;font-size:15px;line-height:1.35}.vq .vq-side h2{font-size:18px;margin:0}.vq .vq-side h2 small{font-size:12px}.vq .vq-side p{margin:6px 0}.vq .vq-side .q{font-size:16px;line-height:1.3;margin:6px 0}' +
    '.vq .vq-opts{gap:5px}.vq .vq-opts button{display:flex;align-items:center;justify-content:flex-start;gap:8px;min-height:36px;margin:0;padding:4px 8px;font-size:15px;line-height:1.25}.vq .vq-opts button b{flex:none;width:24px;height:24px;display:grid;place-items:center;margin:0;padding:0;font-size:13px}' +
    '.vq .vq-side .vq-nav{margin:8px 0 0}.vq .vq-sure{margin:6px 0}.vq .vq-side .vq-nav button,.vq .vq-sure button,.vq .vq-fb button{min-height:36px;padding:4px 10px;font-size:14px}.vq .vq-fb .key{margin:6px 0;padding:8px 10px}.vq .vq-dots{gap:3px;margin:0 0 4px}.vq .vq-dots span{width:22px;height:22px;font-size:12px}.vq-when:empty{display:none}' +
    '.vq .wpick{display:flex;flex-wrap:wrap;gap:4px}.vq .wpick button{min-width:34px;min-height:34px;margin:0;padding:2px 6px;font-size:14px}.vq .vq-ctl{gap:4px;margin:6px 0}.vq .vq-ctl button,.vq .vq-again button,.vq .vq-parts button{min-height:34px;padding:3px 9px;font-size:13.5px}.vq .vq-again{margin:6px 0;font-size:14px}.vq .vq-parts{margin-bottom:6px}.vq .vq-score{margin:4px 0}' +
    '@media (max-width:760px){.vq-grid,.vq-grid.reading{grid-template-columns:minmax(0,1fr)}}';
})();
