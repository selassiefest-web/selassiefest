/* Video quiz, on the pattern of BIOS101's: the video stops, the student answers, then it goes on.
   Metacognitive and short on attention: predict the score first, one question on screen, say how sure you are with every answer,
   learn where "sure" was wrong, repair only those from memory. Place in the video and answers are kept.
   VideoQuiz({ host, parts: [{ id, label, yt (YouTube id, or none for a reading), items: [{ at: seconds, q, opts, a, x }] }],
               saved, keep(saved), done() })   opts[a] is right; choices are mixed on screen. */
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

  window.VideoQuiz = function (cfg) {
    var S = cfg.saved || {}, p = 0, player = null, timer = null, open = null, round = null, host = cfg.host;
    S.a = S.a || {}; S.t = S.t || {}; S.guess = S.guess || {};
    var parts = cfg.parts;
    function key(P, i) { return P.id + i; }
    function answered(P) { return P.items.filter(function (x, i) { return S.a[key(P, i)]; }).length; }
    function right(P) { return P.items.filter(function (x, i) { return (S.a[key(P, i)] || {}).ok; }).length; }
    function missed(P) { return P.items.map(function (x, i) { return i; }).filter(function (i) { var r = S.a[key(P, i)]; return r && !r.ok; }); }
    function save() { cfg.keep(S); }
    function stop() { clearInterval(timer); timer = null; if (player && player.destroy) player.destroy(); player = null; }
    function $(s) { return host.querySelector(s); }
    function now() { return player && player.getCurrentTime ? player.getCurrentTime() : 0; }
    function side(h) { $('.vq-side').innerHTML = h; }
    function dots() {
      var P = parts[p];
      $('.vq-dots').innerHTML = P.items.map(function (x, i) { var r = S.a[key(P, i)]; return '<span class="' + (!r ? '' : r.ok ? 'ok' : 'no') + (open === i ? ' now' : '') + '">' + (i + 1) + '</span>'; }).join('');
      host.querySelectorAll('[data-part]').forEach(function (b) { var Q = parts[+b.dataset.part], n = answered(Q); b.querySelector('small').textContent = n === Q.items.length ? '✓ ' + right(Q) + '/' + n : n + '/' + Q.items.length; });
    }

    function show(k) {
      stop(); p = k; open = null; round = null;
      var P = parts[p];
      host.innerHTML = '<style>' + CSS + '</style><div class="vq"><div class="vq-parts">' + parts.map(function (Q, i) {
        return '<button type="button" data-part="' + i + '"' + (i === p ? ' aria-current="true"' : '') + '><b>' + (i + 1) + '. ' + esc(Q.label) + '</b><small></small></button>';
      }).join('') + '</div><div class="vq-grid' + (P.yt ? '' : ' reading') + '">' +
        (P.yt ? '<div class="vq-video"><div class="vq-frame"><div id="vqplayer"></div></div><p class="vq-ctl"><button type="button" data-do="play">▶ Play / Pause</button><button type="button" data-do="back">↶ 10s</button><a href="https://www.youtube.com/watch?v=' + P.yt + '" target="_blank" rel="noopener">YouTube</a></p></div>' : '') +
        '<div>' + (P.read ? '<details class="tile"' + (answered(P) ? '' : ' open') + '><summary><b>Read first</b></summary>' + P.read + '</details>' : '') + '<p class="vq-dots" aria-label="Questions in this part"></p><section class="vq-side tile" aria-live="polite"></section></div></div></div>';
      dots();
      if (!P.yt) return answered(P) || S.guess[P.id] !== undefined ? nextRead() : intro();
      intro();
      if (P.file) own(P); else fromYouTube(P);
    }
    function fromYouTube(P) {
      youtube().then(function () {
        if (parts[p] !== P || !$('#vqplayer')) return;
        player = new YT.Player('vqplayer', {
          videoId: P.yt, width: '100%', height: '100%',
          playerVars: { rel: 0, playsinline: 1, start: Math.floor(S.t[P.id] || 0) },
          events: { onStateChange: function (e) { if (e.data === 0) ended(); else if (e.data === 1) { if (open !== null) player.pauseVideo(); else if (!round) watching(); } } }
        });
        timer = setInterval(tick, 300);
      }).catch(function () { side('<p>The video did not load. Check your connection, or use the YouTube link, then reload this page.</p>'); });
    }
    // our own copy of the video first: no ads or bot screens. If the file will not load, YouTube takes over.
    function own(P) {
      var v = document.createElement('video');
      v.controls = true; v.preload = 'auto'; v.setAttribute('playsinline', ''); v.style.cssText = 'width:100%;height:100%;display:block';
      v.onloadedmetadata = function () { if (S.t[P.id] > 2) v.currentTime = S.t[P.id]; };
      v.onplay = function () { if (open !== null) v.pause(); else if (!round) watching(); };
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
    function due(t) { var P = parts[p]; for (var i = 0; i < P.items.length; i++) if (!S.a[key(P, i)] && t >= P.items[i].at) return i; return -1; }
    function tick() {
      if (!host.isConnected) return stop();
      if (!player || !player.getPlayerState || player.getPlayerState() !== 1 || round || open !== null) return;
      var t = now(), i = due(t);
      if (Math.abs(t - (S.t[parts[p].id] || 0)) > 5) { S.t[parts[p].id] = t; save(); }
      if (i >= 0) { player.pauseVideo(); ask(i); }
    }
    function ended() { var P = parts[p], left = P.items.map(function (x, i) { return i; }).filter(function (i) { return !S.a[key(P, i)]; }); S.t[P.id] = 0; save(); if (left.length) ask(left[0]); else finish(); }

    // before watching: say what you expect, so there is something to check it against
    function intro() {
      var P = parts[p], n = P.items.length;
      if (answered(P) === n) return finish();
      if (S.guess[P.id] === undefined) return side('<h2>Before you ' + (P.yt ? 'watch' : 'start') + '</h2><p class="q">This part has ' + n + ' questions. How many do you expect to get right first time?</p><p class="wpick">' + Array.apply(null, Array(n + 1)).map(function (x, i) { return '<button type="button" data-guess="' + i + '">' + i + '</button>'; }).join('') + '</p>');
      side('<h2>Your plan</h2><p class="q">Press Play. The video stops when there is a question.</p><p>You expect <b>' + S.guess[P.id] + ' of ' + n + '</b>. Listen for the answers.</p><p><button type="button" class="go" data-do="play">' + (S.t[P.id] > 2 ? 'Continue at ' + clock(S.t[P.id]) : '▶ Play') + '</button></p>');
    }
    function watching() {
      var P = parts[p], left = P.items.filter(function (x, i) { return !S.a[key(P, i)]; });
      side('<h2>Watch</h2><p class="q">' + (left.length ? 'Next question near ' + clock(left[0].at) + '.' : 'All answered. Watch to the end.') + '</p>' + (left.length ? '' : '<p><button type="button" class="go" data-do="finish">See how you did</button></p>'));
    }
    function nextRead() {
      var P = parts[p], i = P.items.map(function (x, k) { return k; }).filter(function (k) { return !S.a[key(P, k)]; })[0];
      if (i === undefined) return finish();
      ask(i);
    }

    function ask(i) {
      open = i; var P = parts[p], x = P.items[i];
      var order = mix(x.opts.map(function (o, k) { return k; }));
      side('<h2>' + (round ? 'From memory ' + (round.at + 1) + ' of ' + round.list.length : 'Question ' + (i + 1) + ' of ' + P.items.length) + '</h2>' + (x.fig || '') + '<p class="q">' + esc(x.q) + '</p><div class="vq-opts">' + order.map(function (k) { return '<button type="button" data-opt="' + k + '" aria-pressed="false">' + esc(x.opts[k]) + '</button>'; }).join('') + '</div><p class="vq-sure" hidden><b>How sure are you?</b> ' + SURE.map(function (s, k) { return '<button type="button" data-sure="' + k + '">' + s + '</button> '; }).join('') + '</p>');
      dots();
      var box = $('.vq-side'); if (box.getBoundingClientRect().top > innerHeight - 160) box.scrollIntoView({ block: 'nearest' });
    }
    function grade(sure) {
      var P = parts[p], x = P.items[open], pick = $('[data-opt][aria-pressed="true"]'); if (!pick) return;
      var k = +pick.dataset.opt, ok = k === x.a, id = key(P, open);
      if (round) { if (ok) round.fixed++; S.a[id].fixed = ok ? 1 : 0; } else S.a[id] = { ok: ok ? 1 : 0, sure: sure };
      save();
      host.querySelectorAll('[data-opt]').forEach(function (b) { b.disabled = true; if (+b.dataset.opt === x.a) b.classList.add('yes'); else if (b === pick) b.classList.add('no'); });
      $('.vq-sure').hidden = true;
      var note = ok ? (sure === 2 ? 'Right, and you knew it.' : 'Right. You knew more than you thought: say why in one sentence.') : (sure === 2 ? 'You were sure, and it was not so. Stop here: this is the one worth your time.' : 'Good to find out now.');
      $('.vq-side').insertAdjacentHTML('beforeend', '<div class="key"><b>' + (ok ? 'Yes.' : 'Not this one.') + '</b> ' + note + (x.x ? '<br>' + esc(x.x) : '') + '</div><p><button type="button" class="go" data-do="on">' + (round ? 'Next' : P.yt ? 'Continue' : 'Next question') + '</button>' + (!ok && P.yt ? ' <button type="button" data-do="replay">Hear that part again</button>' : '') + '</p>');
      dots();
    }
    function on() {
      var P = parts[p]; open = null;
      if (round) { round.at++; if (round.at < round.list.length) return ask(round.list[round.at]); var r = round; round = null; finish('From memory you fixed ' + r.fixed + ' of ' + r.list.length + '. '); return; }
      dots();
      if (!P.yt) return nextRead();
      if (answered(P) === P.items.length && (!player || player.getPlayerState() === 0)) return finish();
      var i = due(now()); if (i >= 0) return ask(i);
      watching(); if (player) player.playVideo();
    }
    function finish(extra) {
      var P = parts[p], n = P.items.length, got = right(P), g = S.guess[P.id], miss = missed(P).filter(function (i) { return !S.a[key(P, i)].fixed; });
      var sureWrong = P.items.filter(function (x, i) { var r = S.a[key(P, i)]; return r && !r.ok && r.sure === 2; }).length;
      var judge = g === undefined ? '' : g === got ? 'You expected ' + g + ': you judged yourself exactly.' : g > got ? 'You expected ' + g + '. It felt more familiar than it was.' : 'You expected ' + g + '. You knew more than you thought.';
      side('<h2>How you did</h2><p class="q">' + got + ' of ' + n + ' first time.</p><p>' + (extra || '') + judge + (sureWrong ? ' Sure but wrong: <b>' + sureWrong + '</b>.' : '') + '</p>' +
        (miss.length ? '<p><button type="button" class="go" data-do="repair">Fix the ' + miss.length + ' you missed, from memory</button></p>' : '') +
        '<p>' + (p < parts.length - 1 ? '<button type="button"' + (miss.length ? '' : ' class="go"') + ' data-part="' + (p + 1) + '" data-next>Next: ' + esc(parts[p + 1].label) + '</button> ' : '') + '<button type="button" data-do="over">Start this part over</button></p>');
      dots();
      if (parts.every(function (Q) { return answered(Q) === Q.items.length; })) cfg.done();
    }

    host.onclick = function (e) {
      var b = e.target.closest('button'); if (!b) return; var d = b.dataset;
      if (d.part !== undefined) return show(+d.part);
      if (d.guess !== undefined) { S.guess[parts[p].id] = +d.guess; save(); return parts[p].yt ? intro() : nextRead(); }
      if (d.opt !== undefined) { host.querySelectorAll('[data-opt]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); $('.vq-sure').hidden = false; return; }
      if (d.sure !== undefined) return grade(+d.sure);
      if (d.do === 'on') return on();
      if (d.do === 'finish') return finish();
      if (d.do === 'play' && player && player.playVideo) return player.getPlayerState() === 1 ? player.pauseVideo() : player.playVideo();
      if (d.do === 'back' && player && player.seekTo) return player.seekTo(Math.max(0, now() - 10), true);
      if (d.do === 'replay' && player) { var at = Math.max(0, parts[p].items[open].at - 30); open = null; watching(); player.seekTo(at, true); return player.playVideo(); }
      if (d.do === 'repair') { round = { list: mix(missed(parts[p]).filter(function (i) { return !S.a[key(parts[p], i)].fixed; })), at: 0, fixed: 0 }; if (player && player.pauseVideo) player.pauseVideo(); return ask(round.list[0]); }
      if (d.do === 'over') { var P = parts[p]; P.items.forEach(function (x, i) { delete S.a[key(P, i)]; }); delete S.guess[P.id]; S.t[P.id] = 0; save(); return show(p); }
    };
    var first = parts.map(function (P, i) { return i; }).filter(function (i) { return answered(parts[i]) < parts[i].items.length; })[0];
    show(first === undefined ? 0 : first);
  };

  var CSS = '.vq-parts{display:flex;gap:6px;overflow-x:auto;margin-bottom:10px}.vq-parts button{flex:1 0 auto;text-align:left;min-height:44px}.vq-parts small{display:block}' +
    '.vq-parts [aria-current]{background:#1b4d3e;color:#fff}.vq-grid{display:grid;grid-template-columns:3fr 2fr;gap:12px;align-items:start}.vq-grid.reading{grid-template-columns:minmax(0,720px)}' +
    '.vq-frame{aspect-ratio:16/9;background:#000}.vq-frame iframe{width:100%;height:100%;border:0;display:block}.vq-ctl{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.vq-ctl button{min-height:44px}' +
    '.vq-dots{display:flex;gap:4px;flex-wrap:wrap;margin:0 0 6px}.vq-dots span{width:28px;height:28px;border-radius:50%;border:2px solid #cfc6ab;display:grid;place-items:center;font-size:14px}' +
    '.vq-dots .ok{background:#1b4d3e;border-color:#1b4d3e;color:#fff}.vq-dots .no{background:#8a3d1f;border-color:#8a3d1f;color:#fff}.vq-dots .now{outline:3px solid #e0a82e}' +
    '.vq-opts{display:flex;flex-direction:column;gap:8px}.vq-opts button{text-align:left;min-height:44px}.vq-opts [aria-pressed=true]{outline:3px solid #1b4d3e}' +
    '.vq-opts .yes{background:#d9efdc;border-color:#2e7d32;color:#000}.vq-opts .no{background:#f8d7da;border-color:#8a3d1f;color:#000}.vq-sure button{min-height:44px}' +
    '@media (max-width:760px){.vq-grid{grid-template-columns:minmax(0,1fr)}}';
})();
