/* Jamaica65 globe: shared helpers (data calls, dates, safe text). No personal data lives in this file. */
(function () {
  var SUPABASE_URL = 'https://xdjbgcqaynnzykrglgnf.supabase.co';
  var SUPABASE_KEY = 'sb_publishable_1B4Musk5YF23XHb_BEOiTA_w1DGM5P4'; // public key: it can only call the functions in supabase/jamaica65-globe.sql

  function rpc(fn, args) {
    return fetch(SUPABASE_URL + '/rest/v1/rpc/' + fn, {
      method: 'POST',
      headers: { apikey: SUPABASE_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify(args || {})
    }).then(function (r) {
      return r.text().then(function (t) {
        var j; try { j = t ? JSON.parse(t) : null; } catch (e) { j = t; }
        if (!r.ok) {
          var msg = (j && (j.message || j.error)) || 'Something went wrong. Please try again.';
          throw new Error(msg);
        }
        return j;
      });
    });
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function safeUrl(u) { return /^https?:\/\/[^\s"'<>]+$/i.test(u || '') ? u : ''; }

  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function fmtDate(d) {   // 'YYYY-MM-DD' -> 'Aug 6, 2027'
    if (!d) return '';
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(d); if (!m) return d;
    return MONTHS[+m[2] - 1] + ' ' + (+m[3]) + ', ' + m[1];
  }
  function fmtRange(a, b) {
    if (!a) return 'Date to be confirmed';
    if (!b || b === a) return fmtDate(a);
    var x = /^(\d{4})-(\d{2})-(\d{2})/.exec(a), y = /^(\d{4})-(\d{2})-(\d{2})/.exec(b);
    if (x && y && x[1] === y[1] && x[2] === y[2]) return MONTHS[+x[2] - 1] + ' ' + (+x[3]) + ' to ' + (+y[3]) + ', ' + x[1];
    return fmtDate(a) + ' to ' + fmtDate(b);
  }
  var STATUS_LABEL = { idea: 'Idea', planned: 'Planned', confirmed: 'Confirmed', held: 'Held' };
  var KIND_LABEL = { celebration: 'Celebration', gala: 'Gala', parade: 'Parade', festival: 'Festival', trip: 'Trip', concert: 'Concert', official: 'Official', community: 'Community', other: 'Other' };

  // Independence Day 2027 is Friday August 6 (Jamaica's 65th).
  function daysToIndependence() {
    var t = new Date(2027, 7, 6), n = new Date();
    n = new Date(n.getFullYear(), n.getMonth(), n.getDate());
    return Math.round((t - n) / 86400000);
  }


  /* "Ask to represent a place": an on-site form that saves a request for staff (no mail app needed). */
  function openRequest(d) {
    d = d || {};
    var old = document.getElementById('j65-req'); if (old) old.remove();
    var last = document.activeElement;
    var w = document.createElement('div'); w.id = 'j65-req'; w.className = 'modal micromodal-slide is-open'; w.setAttribute('aria-hidden', 'false');
    w.innerHTML = '<div class="modal__overlay" tabindex="-1"><div class="modal__container" role="dialog" aria-modal="true" aria-labelledby="j65-req-t">' +
      '<header class="modal__header"><h2 class="modal__title" id="j65-req-t">Represent your place</h2><button type="button" class="modal__close" aria-label="Close"></button></header>' +
      '<main class="modal__content" style="margin-top:1rem"><p style="margin-bottom:8px">Tell us who you are and which place you would like to look after on the Jamaica 65 globe. We will write to you with a private link where you can add what is happening there.</p>' +
      F('Place (country, state, city or town)', 'rq-place', d.name || '', 'text', 120) + F('Your name', 'rq-name', '', 'text', 120) + F('Organization (optional)', 'rq-org', '', 'text', 160) +
      F('Your email', 'rq-email', '', 'email', 200) + '<label for="rq-msg" style="display:block;font-size:.8rem;color:#aaa;margin:10px 0 3px">What are you planning, or how can you help? (optional)</label>' +
      '<textarea id="rq-msg" maxlength="1000" style="width:100%;box-sizing:border-box;min-height:70px;background:#0a0a0a;color:#fff;border:1px solid #3a3a3a;border-radius:6px;padding:9px 10px;font:inherit"></textarea>' +
      '<div id="rq-msgbox" role="status" style="margin-top:10px;min-height:1.2em;font-size:.9rem"></div>' +
      '<button type="button" class="modal__btn" id="rq-send" style="margin-top:8px;padding:.7rem 1.2rem">Send request</button></main></div></div>';
    document.body.appendChild(w);
    function close() { w.remove(); if (last && last.focus) last.focus(); }
    w.querySelector('.modal__close').onclick = close;
    w.querySelector('.modal__overlay').addEventListener('click', function (e) { if (e.target === this) close(); });
    w.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); close(); } });
    var g = function (id) { return document.getElementById(id).value.trim(); }, box = document.getElementById('rq-msgbox'), btn = document.getElementById('rq-send');
    (d.name ? document.getElementById('rq-name') : document.getElementById('rq-place')).focus();
    btn.onclick = function () {
      btn.disabled = true; box.style.color = '#c8c7c7'; box.textContent = 'Sending\u2026';
      var RQ = { place_key: d.k || null, place_name: g('rq-place'), level: d.level || null, lat: d.lat == null ? null : +d.lat, lng: d.lng == null ? null : +d.lng, parent_key: d.parentKey || null, name: g('rq-name'), org: g('rq-org'), email: g('rq-email'), message: g('rq-msg') };
      fetch(SUPABASE_URL + '/functions/v1/j65-request', { method: 'POST', headers: { apikey: SUPABASE_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(RQ) })
        .then(function (r) { return r.json().then(function (j) { if (!r.ok) { var e = new Error(j.error || 'Please try again.'); e.final = true; throw e; } return j; }); })
        .catch(function (e) { if (e && e.final) throw e; return rpc('j65_request_rep', { p_place_key: RQ.place_key, p_place_name: RQ.place_name, p_level: RQ.level, p_lat: RQ.lat, p_lng: RQ.lng, p_parent_key: RQ.parent_key, p_name: RQ.name, p_org: RQ.org, p_email: RQ.email, p_message: RQ.message }); })
        .then(function () { w.querySelector('.modal__content').innerHTML = '<p style="color:#25d22b;font-size:1.05rem">Thank you. Your request is in.</p><p>We will write to the email you gave with your private link. Please check your spam folder if you do not see it.</p><button type="button" class="modal__btn" id="rq-done">Close</button>'; document.getElementById('rq-done').onclick = close; })
        .catch(function (e) { btn.disabled = false; box.style.color = '#ff8c7a'; box.textContent = e.message; });
    };
    function F(label, id, val, type, max) {
      return '<label for="' + id + '" style="display:block;font-size:.8rem;color:#aaa;margin:10px 0 3px">' + label + '</label><input id="' + id + '" type="' + type + '" value="' + esc(val) + '" maxlength="' + max + '" autocomplete="' + (type === 'email' ? 'email' : id === 'rq-name' ? 'name' : 'off') + '" style="width:100%;box-sizing:border-box;background:#0a0a0a;color:#fff;border:1px solid #3a3a3a;border-radius:6px;padding:9px 10px;font:inherit">';
    }
  }


  /* ───────── Pull Up: "I'm pulling up" sign-ups, counts and the share card ───────── */

  /* Add to calendar: a Google Calendar link and a .ics file (Apple, Outlook, phones) for one celebration. Needs a start date. */
  function calLinks(e) {
    if (!e || ('vf' in e && !e.vf) || !e.d || !/^\d{4}-\d{2}-\d{2}$/.test(e.d)) return '';
    var d0 = e.d.replace(/-/g, ''), endIso = (e.de && /^\d{4}-\d{2}-\d{2}$/.test(e.de) ? e.de : e.d), dt = new Date(endIso + 'T12:00:00Z');
    dt.setUTCDate(dt.getUTCDate() + 1);
    var d1 = dt.toISOString().slice(0, 10).replace(/-/g, ''), where = [e.v, e.pn].filter(Boolean).join(', ');
    var about = 'Jamaica 65: ' + (e.o ? e.o + '. ' : '') + 'See the plan at https://selassiefest.com/jamaica65/globe/';
    var g = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(e.t) + '&dates=' + d0 + '/' + d1 + '&details=' + encodeURIComponent(about) + '&location=' + encodeURIComponent(where);
    var esc2 = function (s) { return String(s || '').replace(/\\/g, '\\\\').replace(/[,;]/g, '\\$&').replace(/\n/g, '\\n'); };
    var ics = 'BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Jamaica 65//EN\r\nBEGIN:VEVENT\r\nUID:' + e.id + '@selassiefest.com\r\nDTSTAMP:' + new Date().toISOString().replace(/[-:]|\.\d+/g, '') +
      '\r\nDTSTART;VALUE=DATE:' + d0 + '\r\nDTEND;VALUE=DATE:' + d1 + '\r\nSUMMARY:' + esc2(e.t) + '\r\nLOCATION:' + esc2(where) + '\r\nDESCRIPTION:' + esc2(about) + '\r\nEND:VEVENT\r\nEND:VCALENDAR\r\n';
    var st = 'color:#f5c400;text-decoration:underline;margin-right:10px';
    return '<span class="cal" style="display:block;margin-top:3px;font-size:.85em">Add to calendar: <a style="' + st + '" target="_blank" rel="noopener" href="' + g + '">Google</a>' +
      '<a style="' + st + '" download="jamaica65-' + e.d + '.ics" href="data:text/calendar;charset=utf-8,' + encodeURIComponent(ics) + '">Apple / Outlook</a></span>';
  }
  var PULL = null, SITE = 'https://selassiefest.com';
  var pullTotal = function () { var t = 0; for (var k in (PULL || {})) t += (PULL[k] && PULL[k].n) || 0; return t; };
  function loadPull(force) {
    if (PULL && !force) return Promise.resolve(PULL);
    return rpc('j65_pullup_counts').then(function (m) { PULL = m || {}; return PULL; }).catch(function () { PULL = PULL || {}; return PULL; });
  }
  function pullN(id) { return (PULL && PULL[id] && PULL[id].n) || 0; }
  function myToken(id) { try { return localStorage.getItem('j65_pull_' + id) || ''; } catch (e) { return ''; } }
  function setToken(id, t) { try { if (t) localStorage.setItem('j65_pull_' + id, t); else localStorage.removeItem('j65_pull_' + id); } catch (e) { } }
  function pageUrl(ev) { return SITE + '/jamaica65/globe/place/?k=' + encodeURIComponent(ev.pk) + '&e=' + encodeURIComponent(ev.id); }
  function shareText(ev) { return 'I\'m pulling up to ' + ev.t + (ev.pn ? ' (' + ev.pn + ')' : '') + ' for Jamaica\'s 65th Independence. Who\'s pulling up with me?'; }

  function wrapLines(ctx, text, maxW, maxLines) {
    var words = String(text).split(/\s+/), lines = [], cur = '';
    words.forEach(function (w) { var t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; });
    if (cur) lines.push(cur);
    if (lines.length > maxLines) { lines = lines.slice(0, maxLines); lines[maxLines - 1] = lines[maxLines - 1].replace(/\s*\S*$/, '') + '\u2026'; }
    return lines;
  }
  function drawBadge(ev, name, party) {
    var c = document.createElement('canvas'); c.width = 1080; c.height = 1350; var x = c.getContext('2d');
    var F = 'Rubik, "Segoe UI", Arial, sans-serif';
    var g = x.createRadialGradient(540, 520, 60, 540, 620, 900); g.addColorStop(0, '#0d3a1d'); g.addColorStop(1, '#030603'); x.fillStyle = g; x.fillRect(0, 0, 1080, 1350);
    x.save(); x.globalAlpha = .16; x.strokeStyle = '#f5c400'; x.lineWidth = 2;
    for (var i = 0; i < 28; i++) { var a = i / 28 * Math.PI * 2; x.beginPath(); x.moveTo(540, 520); x.lineTo(540 + Math.cos(a) * 1400, 520 + Math.sin(a) * 1400); x.stroke(); }
    x.restore();
    x.fillStyle = '#000'; x.fillRect(0, 0, 1080, 26); x.fillStyle = '#fed100'; x.fillRect(0, 26, 1080, 10); x.fillStyle = '#009b3a'; x.fillRect(0, 36, 1080, 26);
    x.fillStyle = '#009b3a'; x.fillRect(0, 1288, 1080, 62); x.fillStyle = '#fed100'; x.fillRect(0, 1278, 1080, 10);
    x.textAlign = 'center'; x.fillStyle = '#fed100'; x.font = '700 44px ' + F; x.fillText('JAMAICA 65  \u00b7  FROM JAMAICA TO THE WORLD', 540, 140);
    x.fillStyle = '#fff'; x.font = '800 150px ' + F; x.fillText('I\'M', 540, 330); x.fillStyle = '#fed100'; x.font = '800 158px ' + F; x.fillText('PULLING UP', 540, 500);
    x.fillStyle = '#fff'; x.font = '700 70px ' + F; var ls = wrapLines(x, ev.t, 900, 3), y = 650; ls.forEach(function (l) { x.fillText(l, 540, y); y += 84; });
    x.fillStyle = '#25d22b'; x.font = '600 50px ' + F; if (ev.pn) { x.fillText(ev.pn, 540, y + 20); y += 80; }
    x.fillStyle = '#ddd'; x.font = '500 46px ' + F; var when = fmtRange(ev.d, ev.de); x.fillText(when, 540, y + 20); y += 70;
    if (ev.v && ev.v !== ev.pn) { x.font = '400 40px ' + F; x.fillStyle = '#bbb'; wrapLines(x, ev.v, 900, 2).forEach(function (l) { x.fillText(l, 540, y + 20); y += 52; }); }
    if (name) { x.fillStyle = '#fed100'; x.font = '700 56px ' + F; x.fillText('\u2014 ' + name + (party > 1 ? ' + ' + (party - 1) : ''), 540, 1170); }
    x.fillStyle = '#fff'; x.font = '600 38px ' + F; x.fillText('Pull up with me:  selassiefest.com/jamaica65', 540, 1240);
    x.fillStyle = '#000'; x.font = '700 34px ' + F; x.fillText('Jamaica\'s 65th Independence \u00b7 August 6, 2027', 540, 1330);
    return c;
  }
  function icsFor(ev) {
    if (!ev.d) return null;
    var a = ev.d.replace(/-/g, ''), e = new Date((ev.de || ev.d) + 'T00:00:00'); e.setDate(e.getDate() + 1);
    var b = e.getFullYear() + String(e.getMonth() + 1).padStart(2, '0') + String(e.getDate()).padStart(2, '0');
    function t(v) { return String(v || '').replace(/[\\;,]/g, function (c) { return '\\' + c; }).replace(/\r?\n/g, ' '); }
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Jamaica65//Pull Up//EN', 'BEGIN:VEVENT', 'UID:' + ev.id + '@selassiefest.com', 'DTSTAMP:' + new Date().toISOString().replace(/[-:]|\.\d+/g, ''),
      'DTSTART;VALUE=DATE:' + a, 'DTEND;VALUE=DATE:' + b, 'SUMMARY:' + t('Pulling up: ' + ev.t), 'LOCATION:' + t(ev.v || ev.pn || ''), 'DESCRIPTION:' + t('Jamaica 65 celebration. Details: ' + pageUrl(ev)), 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  }
  function download(name, blob) { var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500); }

  /* Places list suggestions for "where do you live": forgiving of spelling and local names (Chi-town, Mo Bay, Chicgo). */
  var GAZ = null;
  function gazNorm(t) { var x = String(t || '').toLowerCase(); try { x = x.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); } catch (e) { } return x.replace(/[^a-z0-9]+/g, ' ').replace(/\s+/g, ' ').trim(); }
  function lev(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    var prev = [], i, j; for (j = 0; j <= b.length; j++) prev[j] = j;
    for (i = 1; i <= a.length; i++) { var cur = [i], best = i; for (j = 1; j <= b.length; j++) { cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1)); if (cur[j] < best) best = cur[j]; } if (best > max) return max + 1; prev = cur; }
    return prev[b.length];
  }
  var CN = { US: 'USA', GB: 'UK', JM: 'Jamaica', CA: 'Canada', TT: 'Trinidad and Tobago', BS: 'Bahamas', BB: 'Barbados', DO: 'Dominican Republic', CU: 'Cuba', KY: 'Cayman Islands', GY: 'Guyana', PA: 'Panama', CR: 'Costa Rica', GH: 'Ghana', NG: 'Nigeria', ET: 'Ethiopia', ZA: 'South Africa', KE: 'Kenya', AU: 'Australia', NZ: 'New Zealand', JP: 'Japan', AE: 'UAE', FR: 'France', DE: 'Germany', NL: 'Netherlands' };
  function gazLabel(g) { var base = g[1].replace(/ \((state|parish)\)$/, ''), isP = / \(parish\)$/.test(g[1]), out = base + (isP ? ' parish' : ''); if (g[4] === 'country') return base; if (g[2] && g[2] !== base && g[2] !== 'Jamaica') out += ', ' + g[2]; return out + ', ' + (CN[g[3]] || g[3]); }
  function gazSuggest(text) {
    var n = gazNorm(text), L = n.length, scored = [];
    (GAZ || []).forEach(function (g) {
      var best = 0, names = g[5].concat([gazNorm(g[1])]);
      for (var i = 0; i < names.length; i++) {
        var a = names[i], sc = 0;
        if (a === n) sc = 100; else if (a.indexOf(n) === 0) sc = 80 - Math.min(20, a.length - L); else if (L >= 3 && a.indexOf(n) > 0) sc = 40;
        else if (L >= 4) { var d = lev(a.substr(0, Math.max(L, 4) + 1), n, L <= 5 ? 1 : 2); if (d <= (L <= 5 ? 1 : 2)) sc = 62 - d * 6; if (!sc) { var d2 = lev(a, n, L <= 5 ? 1 : 2); if (d2 <= (L <= 5 ? 1 : 2)) sc = 60 - d2 * 6; } }
        if (sc > best) best = sc;
      }
      if (best) scored.push([best + (g[4] === 'city' || g[4] === 'parish' ? 3 : 0), g]);
    });
    var strong = scored.filter(function (x) { return x[0] >= 78; }).length; if (strong >= 3) scored = scored.filter(function (x) { return x[0] >= 62; });
    scored.sort(function (x, y) { return y[0] - x[0] || x[1][1].localeCompare(y[1][1]); });
    return scored.slice(0, 5).map(function (x) { return x[1]; });
  }

  function openPullUp(opt) {
    opt = opt || {};
    var evs = (opt.events || []).slice().sort(function (a, b) { return (a.d || '9') < (b.d || '9') ? -1 : 1; });
    if (!evs.length) { alert('There is no celebration listed here yet. Ask to represent this place so one can be added.'); return; }
    var old = document.getElementById('j65-pu'); if (old) old.remove();
    var last = document.activeElement;
    var w = document.createElement('div'); w.id = 'j65-pu'; w.className = 'modal micromodal-slide is-open'; w.setAttribute('aria-hidden', 'false');
    w.innerHTML = '<div class="modal__overlay" tabindex="-1"><div class="modal__container" role="dialog" aria-modal="true" aria-labelledby="j65-pu-t" style="max-height:92vh;overflow-y:auto"><header class="modal__header"><h2 class="modal__title" id="j65-pu-t">I\'m pulling up</h2><button type="button" class="modal__close" aria-label="Close"></button></header><main class="modal__content" id="j65-pu-body" style="margin-top:1rem"></main></div></div>';
    document.body.appendChild(w);
    var body = w.querySelector('#j65-pu-body');
    function close() { w.remove(); if (last && last.focus) last.focus(); }
    w.querySelector('.modal__close').onclick = close;
    w.querySelector('.modal__overlay').addEventListener('click', function (e) { if (e.target === this) close(); });
    w.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); close(); } });
    var inp = 'width:100%;box-sizing:border-box;background:#0a0a0a;color:#fff;border:1px solid #3a3a3a;border-radius:6px;padding:9px 10px;font:inherit';
    var lab = 'display:block;font-size:.8rem;color:#aaa;margin:12px 0 3px';

    function pick() {
      loadPull().then(function () {
        var h = '<p style="margin-bottom:10px">Which celebration are you pulling up to?</p><div role="radiogroup" aria-label="Celebrations">';
        evs.forEach(function (e) {
          var n = pullN(e.id), mine = !!myToken(e.id);
          h += '<button type="button" class="pu-pick" data-id="' + esc(e.id) + '" style="display:block;width:100%;text-align:left;background:#0a0a0a;color:#fff;border:1px solid #3a3a3a;border-radius:8px;padding:10px 12px;margin:0 0 8px;font:inherit;cursor:pointer"><b>' + esc(e.t) + '</b>' + (mine ? ' <span style="color:#25d22b">\u2713 you\'re in</span>' : '') + '<br><span style="color:#aaa;font-size:.85rem">' + esc(e.pn || '') + (e.pn ? ' \u00b7 ' : '') + esc(fmtRange(e.d, e.de)) + (n ? ' \u00b7 <span style="color:#f5c400">' + n + ' pulling up</span>' : '') + '</span></button>';
        });
        body.innerHTML = h + '</div>'; say('pick', 'Which celebration are you pulling up to.');
        Array.prototype.forEach.call(body.querySelectorAll('.pu-pick'), function (b) { b.onclick = function () { form(evs.filter(function (e) { return e.id === b.getAttribute('data-id'); })[0]); }; });
      });
    }
    function head(ev) {
      return '<div style="border:1px solid #3a3a3a;border-radius:8px;padding:10px 12px;margin-bottom:6px"><b>' + esc(ev.t) + '</b><br><span style="color:#aaa;font-size:.85rem">' + esc(ev.pn || '') + (ev.pn ? ' \u00b7 ' : '') + esc(fmtRange(ev.d, ev.de)) + '</span></div>';
    }
    var VOICE = { on: false };
    try { VOICE.on = sessionStorage.getItem('j65_voice') === '1'; } catch (e) { }
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition, rec = null;
    var NARR = null;
    function say(key, text, then) {
      if (!VOICE.on) { if (then) then(); return; }
      var fell = false;
      function computer() {
        if (fell) return; fell = true;
        if (!window.speechSynthesis) { if (then) then(); return; }
        try { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(text); u.rate = .95; u.onend = function () { if (then) then(); }; u.onerror = function () { if (then) then(); }; speechSynthesis.speak(u); } catch (e) { if (then) then(); }
      }
      try {
        if (NARR) NARR.pause();
        var a = NARR = new Audio('/jamaica65/globe/audio/' + key + '.mp3');
        a.onended = function () { if (then) then(); };
        a.onerror = computer;
        var pr = a.play(); if (pr && pr.catch) pr.catch(computer);
      } catch (e) { computer(); }
    }
    function stopVoice() { try { if (rec) rec.abort(); } catch (e) { } rec = null; try { if (NARR) NARR.pause(); } catch (e) { } try { speechSynthesis.cancel(); } catch (e) { } }
    function listen(cb, doneCb) {
      if (!SR) { if (doneCb) doneCb('nosupport'); return; }
      try { if (rec) rec.abort(); } catch (e) { }
      var r = rec = new SR(); r.lang = 'en-US'; r.interimResults = true; r.maxAlternatives = 1; r.continuous = false;
      r.onresult = function (e) { var t = ''; for (var k = 0; k < e.results.length; k++) t += e.results[k][0].transcript; cb(t, e.results[e.results.length - 1].isFinal); };
      r.onerror = function (e) { if (doneCb) doneCb(e.error || 'error'); };
      r.onend = function () { if (rec === r) rec = null; if (doneCb) doneCb('end'); };
      try { r.start(); } catch (e) { if (doneCb) doneCb('error'); }
    }
    var NUMW = { one: 1, won: 1, two: 2, to: 2, too: 2, three: 3, four: 4, for: 4, five: 5, six: 6, seven: 7, eight: 8, ate: 8, nine: 9, ten: 10 };
    function spokenNumber(t) { var m = /\d+/.exec(t); if (m) return +m[0]; var w = t.toLowerCase().split(/\W+/); for (var k = 0; k < w.length; k++) if (NUMW[w[k]]) return NUMW[w[k]]; return 0; }
    function spokenEmail(t) {
      t = ' ' + String(t).toLowerCase().replace(/[,;:!?]/g, ' ').replace(/\s+/g, ' ') + ' ';
      t = t.replace(/ (at sign|at symbol|at the rate of|at the rate|arroba|ad sign) /g, ' @ ');
      if (t.indexOf('@') < 0) { var k = t.lastIndexOf(' at '); if (k >= 0) t = t.slice(0, k) + ' @ ' + t.slice(k + 4); }
      t = t.replace(/ (dot|period|point|punto|full stop) /g, ' . ').replace(/ (underscore|under score) /g, ' _ ').replace(/ (dash|hyphen|minus) /g, ' - ').replace(/ plus /g, ' + ');
      var e = t.replace(/\s+/g, '');
      var P = /(gmail|googlemail|yahoo|hotmail|outlook|icloud|aol|live|msn|protonmail|proton|selassiefest)/;
      if (e.indexOf('@') < 0) { var m = P.exec(e); if (m && m.index > 0) e = e.slice(0, m.index) + '@' + e.slice(m.index); }
      var at = e.indexOf('@');
      if (at >= 0) { var dom = e.slice(at + 1); if (dom.indexOf('.') < 0) { dom = dom.replace(/(com|net|org|edu)$/, '.$1'); if (dom.indexOf('.') < 0 && P.test(dom)) dom += '.com'; e = e.slice(0, at + 1) + dom; } }
      return e;
    }
    var PARISHES = ['Kingston', 'St. Andrew', 'St. Thomas', 'Portland', 'St. Mary', 'St. Ann', 'Trelawny', 'St. James', 'Hanover', 'Westmoreland', 'St. Elizabeth', 'Manchester', 'Clarendon', 'St. Catherine'];
    var bigbtn = 'display:inline-block;margin:4px 6px 4px 0;padding:.7rem 1.1rem;border-radius:10px;border:1px solid #555;background:#111;color:#fff;font:inherit;font-size:1rem;cursor:pointer';
    function micBtn() { return SR ? '<button type="button" id="pu-mic" aria-label="Answer by voice" style="width:56px;height:56px;border-radius:50%;border:2px solid #f5c400;background:#111;color:#f5c400;font-size:1.5rem;cursor:pointer;vertical-align:middle;margin-left:10px">&#127908;</button>' : ''; }
    function voiceBar() {
      if (!SR && !window.speechSynthesis) return '';
      return '<label style="display:flex;gap:8px;align-items:center;font-size:.85rem;color:#ccc;margin:2px 0 10px"><input type="checkbox" id="pu-voice"' + (VOICE.on ? ' checked' : '') + '> <span>Talk to me: read each question aloud and listen for my answer</span></label>';
    }
    function bindVoice(onToggle) {
      var vb = document.getElementById('pu-voice'); if (vb) vb.onchange = function () { VOICE.on = vb.checked; try { sessionStorage.setItem('j65_voice', VOICE.on ? '1' : '0'); } catch (e) { } if (!VOICE.on) stopVoice(); else if (onToggle) onToggle(); };
    }
    // One question at a time: spoken aloud if Talk-to-me is on, answered by voice or keyboard.
    function ask(o) {   // o: {n, of, q, render(), fill(text), value(), next(v), back, hint}
      stopVoice();
      body.innerHTML = (o.head || '') + '<div style="color:#888;font-size:.78rem;margin:4px 0 6px">Question ' + o.n + ' of ' + o.of + '</div>' + voiceBar() +
        '<h3 style="margin:6px 0 12px;font-size:1.3rem;line-height:1.3;color:#fff" id="pu-q">' + o.q + '</h3><div id="pu-in">' + o.render() + (o.noMic ? '' : micBtn()) + '</div>' +
        (o.hint ? '<p style="font-size:.78rem;color:#999;margin:10px 0 0">' + o.hint + '</p>' : '') +
        '<div id="pu-msg" role="status" style="margin-top:10px;min-height:1.2em;font-size:.9rem"></div>' +
        '<div style="margin-top:8px"><button type="button" class="modal__btn" id="pu-next" style="padding:.7rem 1.4rem">' + (o.nextLabel || 'Next') + '</button>' +
        (o.skip ? ' <button type="button" id="pu-skip" style="background:none;border:0;color:#aaa;text-decoration:underline;cursor:pointer;font:inherit;margin-left:10px">Skip</button>' : '') +
        (o.back ? ' <button type="button" id="pu-back2" style="background:none;border:0;color:#aaa;text-decoration:underline;cursor:pointer;font:inherit;margin-left:10px">Back</button>' : '') + '</div>';
      var box = document.getElementById('pu-msg'), mic = document.getElementById('pu-mic');
      function err(m) { box.style.color = '#ff8c7a'; box.textContent = m; }
      function go() { var r = o.next(err); }
      document.getElementById('pu-next').onclick = go;
      if (o.skip) document.getElementById('pu-skip').onclick = o.skip;
      if (o.back) document.getElementById('pu-back2').onclick = function () { stopVoice(); o.back(); };
      var first = body.querySelector('input[type=text],input[type=email],input[type=search]'); if (first && mic) first.parentNode.insertBefore(mic, first.nextSibling); if (first) { first.onkeydown = function (e) { if (e.key === 'Enter') go(); }; }
      function hear() {
        if (!mic) return; mic.style.background = '#f5c400'; mic.style.color = '#000'; box.style.color = '#c8c7c7'; box.textContent = 'Listening\u2026 say your answer';
        listen(function (t, fin) { o.fill(t, fin); }, function (why) {
          mic.style.background = '#111'; mic.style.color = '#f5c400';
          if (why === 'not-allowed' || why === 'service-not-allowed') err('The microphone is blocked. Allow it in your browser, or just type.');
          else if (why === 'nosupport') err('Voice is not available in this browser. Please type.');
          else if (why === 'no-speech') { box.style.color = '#c8c7c7'; box.textContent = 'I did not hear anything. Tap the microphone to try again.'; }
          else { box.textContent = ''; if (o.afterListen) o.afterListen(go); }
        });
      }
      if (mic) mic.onclick = hear;
      bindVoice(function () { say(o.key, o.q.replace(/<[^>]+>/g, ''), mic ? hear : null); });
      if (VOICE.on) say(o.key, o.q.replace(/<[^>]+>/g, ''), mic ? hear : null);
      else if (first) first.focus();
    }
    function form(ev) {
      if (myToken(ev.id)) { done(ev, null, true); return; }
      var data = { name: '', party: 1, show: true, email: '', remind: false };
      try { var sv = JSON.parse(localStorage.getItem('j65_pull_me') || '{}'); data.name = sv.n || ''; data.email = sv.e || ''; } catch (e) { }
      var hd = head(ev) + (evs.length > 1 ? '<p style="margin:4px 0"><button type="button" id="pu-back" style="background:none;border:0;color:#f5c400;cursor:pointer;padding:0;font:inherit">\u00ab Choose a different celebration</button></p>' : '');
      function s1() {
        ask({ key: 'q-name', n: 1, of: 3, head: hd, q: 'What\'s your first name or nickname?', render: function () { return '<input id="pu-name" type="text" maxlength="40" autocomplete="given-name" value="' + esc(data.name) + '" style="' + inp + ';font-size:1.2rem;width:calc(100% - 76px)">'; },
          fill: function (t) { var v = t.replace(/^(my name is|i am|i'm|it's|this is)\s+/i, '').trim(); document.getElementById('pu-name').value = v.replace(/\b\w/g, function (c) { return c.toUpperCase(); }); },
          afterListen: function (go) { if (document.getElementById('pu-name').value.trim()) go(); },
          next: function (err) { var v = document.getElementById('pu-name').value.trim(); if (!v) return err('Please add a first name or nickname.'); data.name = v.slice(0, 40); s2(); },
          hint: 'Only your first name or a nickname.' });
        var b = document.getElementById('pu-back'); if (b) b.onclick = pick;
      }
      function s2() {
        ask({ key: 'q-party', n: 2, of: 3, head: hd, q: 'How many of you are pulling up? <span style="color:#aaa;font-size:.9rem">(count yourself)</span>',
          render: function () { var h = ''; for (var k = 1; k <= 6; k++) h += '<button type="button" class="pu-num" data-n="' + k + '" style="' + bigbtn + ';min-width:52px' + (data.party === k ? ';border-color:#f5c400;color:#f5c400' : '') + '">' + k + '</button>'; return h + '<select id="pu-more" style="' + inp + ';width:auto;margin-left:4px"><option value="">7 to 10</option>' + [7, 8, 9, 10].map(function (n) { return '<option value="' + n + '"' + (data.party === n ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select>'; },
          fill: function (t) { var n = spokenNumber(t); if (n >= 1 && n <= 10) { data.party = n; Array.prototype.forEach.call(body.querySelectorAll('.pu-num'), function (x) { var on = +x.getAttribute('data-n') === n; x.style.borderColor = on ? '#f5c400' : '#555'; x.style.color = on ? '#f5c400' : '#fff'; }); } },
          afterListen: function (go) { go(); },
          next: function () { s3(); }, back: s1 });
        Array.prototype.forEach.call(body.querySelectorAll('.pu-num'), function (b) { b.onclick = function () { data.party = +b.getAttribute('data-n'); s3(); }; });
        var mo = document.getElementById('pu-more'); if (mo) mo.onchange = function () { if (mo.value) { data.party = +mo.value; s3(); } };
      }
      function s3() {
        ask({ key: 'q-email', n: 3, of: 3, head: hd, q: 'What\'s your email? We\'ll send a 6-digit code to confirm you.', nextLabel: 'Email me my code',
          render: function () { return '<input id="pu-email" type="email" maxlength="200" autocomplete="email" inputmode="email" value="' + esc(data.email) + '" style="' + inp + ';font-size:1.1rem;width:calc(100% - 76px)">' +
            '<label style="display:flex;gap:8px;align-items:flex-start;margin:14px 0 0;font-size:.88rem"><input type="checkbox" id="pu-age" style="margin-top:3px"> <span>I am 13 or older, or a parent or guardian is signing up with me</span></label>' +
            '<label style="display:flex;gap:8px;align-items:flex-start;margin:8px 0 0;font-size:.88rem"><input type="checkbox" id="pu-show"' + (data.show ? ' checked' : '') + ' style="margin-top:3px"> <span>Show my first name on this celebration\'s page</span></label>' +
            '<label style="display:flex;gap:8px;align-items:flex-start;margin:8px 0 0;font-size:.88rem"><input type="checkbox" id="pu-remind" style="margin-top:3px"> <span>Remind me and send details as the date gets close</span></label>'; },
          fill: function (t) { var v = spokenEmail(t); document.getElementById('pu-email').value = v; var m = document.getElementById('pu-msg'); if (m) { m.style.color = '#c8c7c7'; m.textContent = 'I heard: "' + t + '"'; } },
          hint: 'Say it like "jane dot smith at gmail dot com", or type it. Your email is never shown to anyone.', back: s2,
          next: function (err) {
            var em = document.getElementById('pu-email').value.trim().toLowerCase();
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) return err('That email does not look right. Please check it.');
            if (!document.getElementById('pu-age').checked) return err('Please tick the age line to continue.');
            data.email = em; data.show = document.getElementById('pu-show').checked; data.remind = document.getElementById('pu-remind').checked;
            try { localStorage.setItem('j65_pull_me', JSON.stringify({ n: data.name, e: data.email })); } catch (e) { }
            var btn = document.getElementById('pu-next'); btn.disabled = true; err('Sending your code\u2026'); document.getElementById('pu-msg').style.color = '#c8c7c7';
            fn({ action: 'send', event_id: ev.id, name: data.name, party: data.party, show: data.show, email: data.email, remind: data.remind, age: true })
              .then(function () { code(ev, data); }).catch(function (e) { btn.disabled = false; err(e.message); });
          } });
      }
      s1();
    }
    function fn(b) {
      return fetch(SUPABASE_URL + '/functions/v1/j65-pullup', { method: 'POST', headers: { apikey: SUPABASE_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(b) })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok || j.error) throw new Error(j.error || 'Something went wrong. Please try again.'); return j; }); });
    }
    function code(ev, data) {
      body.innerHTML = head(ev) + '<p style="margin:12px 0 4px">We emailed a 6-digit code to <b>' + esc(data.email) + '</b>. It can take a minute. Check your spam folder too.</p>' +
        '<label for="pu-code" style="' + lab + '">Your code</label><div><input id="pu-code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" style="' + inp + ';font-size:1.4rem;letter-spacing:6px;text-align:center;width:calc(100% - 76px)">' + micBtn() + '</div>' +
        '<div id="pu-msg" role="status" style="margin-top:10px;min-height:1.2em;font-size:.9rem"></div><button type="button" class="modal__btn" id="pu-ok" style="margin-top:8px;padding:.7rem 1.2rem">Confirm and pull up</button> ' +
        '<button type="button" id="pu-resend" style="background:none;border:0;color:#aaa;text-decoration:underline;cursor:pointer;font:inherit;margin-left:8px">Send a new code</button> <button type="button" id="pu-fix" style="background:none;border:0;color:#aaa;text-decoration:underline;cursor:pointer;font:inherit">Wrong email?</button>';
      var box = document.getElementById('pu-msg'); document.getElementById('pu-code').focus();
      var cm = document.getElementById('pu-mic'); if (cm) cm.onclick = function () { cm.style.background = '#f5c400'; cm.style.color = '#000'; listen(function (t) { var dg = t.toLowerCase().replace(/\bzero\b|\boh\b/g, '0').replace(/\bone\b/g, '1').replace(/\btwo\b|\bto\b|\btoo\b/g, '2').replace(/\bthree\b/g, '3').replace(/\bfour\b|\bfor\b/g, '4').replace(/\bfive\b/g, '5').replace(/\bsix\b/g, '6').replace(/\bseven\b/g, '7').replace(/\beight\b/g, '8').replace(/\bnine\b/g, '9').replace(/\D/g, ''); document.getElementById('pu-code').value = dg.slice(0, 6); }, function () { cm.style.background = '#111'; cm.style.color = '#f5c400'; if (document.getElementById('pu-code').value.length === 6) go(); }); };
      if (VOICE.on) say('q-code', 'We emailed you a six digit code. Tap the microphone and say the digits, or type them.');
      document.getElementById('pu-fix').onclick = function () { form(ev); };
      document.getElementById('pu-resend').onclick = function () { box.style.color = '#c8c7c7'; box.textContent = 'Sending\u2026'; fn({ action: 'send', event_id: ev.id, name: data.name, party: data.party, show: data.show, email: data.email, remind: data.remind, age: true }).then(function () { box.textContent = 'A new code is on its way.'; }).catch(function (e) { box.style.color = '#ff8c7a'; box.textContent = e.message; }); };
      var go = function () {
        var c = document.getElementById('pu-code').value.replace(/\D/g, ''); if (c.length !== 6) { box.style.color = '#ff8c7a'; box.textContent = 'Enter the 6 digits from the email.'; return; }
        var b = document.getElementById('pu-ok'); b.disabled = true; box.style.color = '#c8c7c7'; box.textContent = 'Checking\u2026';
        fn({ action: 'confirm', email: data.email, code: c }).then(function (r) {
          setToken(ev.id, r.token); try { localStorage.setItem('j65_pull_name_' + ev.id, JSON.stringify({ n: data.name, p: data.party, s: data.show })); } catch (e) { }
          PULL = null; return loadPull(true).then(function () { if (opt.onChange) opt.onChange(); if (VOICE.on) say('welcome', 'You\'re pulling up. Welcome to Jamaica sixty five.', function () { extras(ev, r.token); }); else extras(ev, r.token); });
        }).catch(function (e) { b.disabled = false; box.style.color = '#ff8c7a'; box.textContent = e.message; });
      };
      document.getElementById('pu-ok').onclick = go; document.getElementById('pu-code').onkeydown = function (e) { if (e.key === 'Enter') go(); };
    }
    // After the email is confirmed: three optional, skippable questions that tell us who pulled up and for whom.
    function extras(ev, token) {
      var X = { home: '', homeKey: '', roots: '', schoolId: null, schoolName: '', schoolOther: '', role: '' };
      var hd = '<p style="color:#25d22b;margin:0 0 2px">\u2713 You\'re pulling up to ' + esc(ev.t) + '</p>';
      function save() {
        stopVoice(); var has = X.home || X.roots || X.schoolId || X.schoolOther;
        if (!has) { done(ev, null, true); return; }
        body.innerHTML = '<p>Saving\u2026</p>';
        rpc('j65_pullup_enrich', { p_token: token, p_home: X.home || null, p_roots: X.roots || null, p_school_id: X.schoolId, p_school_other: X.schoolOther || null, p_role: X.role || null, p_home_key: X.homeKey || null })
          .then(function () { try { localStorage.setItem('j65_pull_x_' + ev.id, '1'); } catch (e) { } done(ev, null, true); }).catch(function () { done(ev, null, true); });
      }
      function e1() {
        ask({ key: 'e-home', n: 1, of: 3, head: hd, q: 'Where do you live now? <span style="color:#aaa;font-size:.9rem">(city and country)</span>', skip: e2,
          render: function () { return '<input id="pu-home" type="text" maxlength="120" autocomplete="off" placeholder="Start typing your city, town or country" value="' + esc(X.home) + '" style="' + inp + ';font-size:1.1rem;width:calc(100% - 76px)"><div id="pu-hres" style="margin-top:8px"></div>'; },
          fill: function (t) { document.getElementById('pu-home').value = t.replace(/^(i live in|i'm in|i am in|in)\s+/i, '').trim(); },
          afterListen: function (go) { if (document.getElementById('pu-home').value.trim()) go(); },
          next: function () { X.home = document.getElementById('pu-home').value.trim(); e2(); }, hint: 'Pick from the list, or type it your own way. We match it to the right place. Optional.' });
        var hi = document.getElementById('pu-home'), hout = document.getElementById('pu-hres');
        if (!GAZ) rpc('j65_gazetteer_public').then(function (r) { GAZ = r || []; hlist(); }).catch(function () { GAZ = []; });
        function hlist() {
          var q = hi.value.trim();
          if (q.length < 2 || !GAZ) { hout.innerHTML = ''; return; }
          var hits = gazSuggest(q);
          hout.innerHTML = hits.map(function (g, k) { return '<button type="button" class="pu-h" data-i="' + k + '" style="display:block;width:100%;text-align:left;' + bigbtn + ';margin:0 0 6px;padding:.5rem .8rem;font-size:.95rem">' + esc(gazLabel(g)) + '</button>'; }).join('');
          Array.prototype.forEach.call(hout.querySelectorAll('.pu-h'), function (b) { b.onclick = function () { var g = hits[+b.getAttribute('data-i')]; hi.value = gazLabel(g); X.homeKey = g[0]; hout.innerHTML = '<span style="color:#25d22b">Got it.</span>'; }; });
        }
        hi.addEventListener('input', function () { X.homeKey = ''; hlist(); });
        if (X.home) hlist();
      }
      function e2() {
        ask({ key: 'e-roots', n: 2, of: 3, head: hd, q: 'Which parish is your family from in Jamaica?', skip: e3, noMic: false,
          render: function () { return PARISHES.map(function (p) { return '<button type="button" class="pu-par" data-p="' + esc(p) + '" style="' + bigbtn + ';padding:.5rem .8rem;font-size:.9rem' + (X.roots === p ? ';border-color:#f5c400;color:#f5c400' : '') + '">' + esc(p) + '</button>'; }).join('') + '<button type="button" class="pu-par" data-p="" style="' + bigbtn + ';padding:.5rem .8rem;font-size:.9rem;color:#aaa">Not sure</button>'; },
          fill: function (t, fin) { var l = t.toLowerCase().replace(/saint/g, 'st'); var hit = PARISHES.filter(function (p) { return l.indexOf(p.toLowerCase().replace('st. ', 'st ')) >= 0 || l.indexOf(p.toLowerCase()) >= 0; }); hit.sort(function (a, b) { return b.length - a.length; }); if (hit[0]) { X.roots = hit[0]; e3(); } },
          next: function () { e3(); }, back: e1 });
        Array.prototype.forEach.call(body.querySelectorAll('.pu-par'), function (b) { b.onclick = function () { X.roots = b.getAttribute('data-p'); e3(); }; });
      }
      var SCHOOLS = null;
      function e3() {
        ask({ key: 'e-school', n: 3, of: 3, head: hd, q: 'Which Jamaican school are you connected to?', skip: save, nextLabel: 'Done',
          render: function () { return '<input id="pu-sch" type="search" maxlength="80" autocomplete="off" placeholder="Start typing a school name" value="' + esc(X.schoolName || X.schoolOther) + '" style="' + inp + ';font-size:1.05rem;width:calc(100% - 76px)"><div id="pu-sres" style="margin-top:8px"></div><div id="pu-role" style="margin-top:8px"></div>'; },
          fill: function (t) { var i = document.getElementById('pu-sch'); i.value = t.trim(); list(); },
          next: function (err) { var v = document.getElementById('pu-sch').value.trim(); if (v && !X.schoolId) X.schoolOther = v; if ((X.schoolId || X.schoolOther) && !X.role) return err('Tap how you are connected to the school.'); save(); },
          hint: 'High schools, primary schools and colleges across the island are listed. Optional.', back: e2 });
        var inpEl = document.getElementById('pu-sch');
        function roles() { var R = [['alumni', 'I went there'], ['student', 'I go there now'], ['teacher', 'I teach there'], ['parent', 'My child goes there'], ['supporter', 'I support it']]; document.getElementById('pu-role').innerHTML = (X.schoolId || X.schoolOther || inpEl.value.trim()) ? R.map(function (r) { return '<button type="button" class="pu-r" data-r="' + r[0] + '" style="' + bigbtn + ';padding:.45rem .8rem;font-size:.88rem' + (X.role === r[0] ? ';border-color:#f5c400;color:#f5c400' : '') + '">' + r[1] + '</button>'; }).join('') : ''; Array.prototype.forEach.call(document.querySelectorAll('.pu-r'), function (b) { b.onclick = function () { X.role = b.getAttribute('data-r'); roles(); }; }); }
        function list() {
          var q = inpEl.value.trim().toLowerCase(); X.schoolId = null; X.schoolName = ''; X.schoolOther = '';
          var out = document.getElementById('pu-sres'); if (!SCHOOLS) { out.innerHTML = '<span style="color:#aaa">Loading schools\u2026</span>'; return; }
          if (q.length < 2) { out.innerHTML = ''; roles(); return; }
          var words = q.split(/\s+/), hits = SCHOOLS.filter(function (s) { var n = (s.n + ' ' + s.p).toLowerCase(); return words.every(function (w) { return n.indexOf(w) >= 0; }); }).sort(function (a, b) { return (b.hs - a.hs) || (a.n < b.n ? -1 : 1); }).slice(0, 6);
          out.innerHTML = hits.map(function (s, k) { return '<button type="button" class="pu-s" data-i="' + k + '" style="display:block;width:100%;text-align:left;' + bigbtn + ';margin:0 0 6px;padding:.5rem .8rem;font-size:.92rem"><b>' + esc(s.n) + '</b> <span style="color:#aaa">' + esc(s.p) + (s.hs ? ' \u00b7 high school' : '') + '</span></button>'; }).join('') + '<div style="color:#999;font-size:.8rem">Not listed? Just keep what you typed and tap Done.</div>';
          Array.prototype.forEach.call(out.querySelectorAll('.pu-s'), function (b) { b.onclick = function () { var s = hits[+b.getAttribute('data-i')]; X.schoolId = s.id; X.schoolName = s.n; inpEl.value = s.n; out.innerHTML = '<div style="color:#25d22b">\u2713 ' + esc(s.n) + ' (' + esc(s.p) + ')</div>'; roles(); }; });
          roles();
        }
        inpEl.oninput = list;
        if (!SCHOOLS) rpc('j65_schools_public').then(function (r) { SCHOOLS = r || []; list(); }).catch(function () { });
      }
      e1();
    }
    function done(ev, r, again) {
      var saved = {}; try { saved = JSON.parse(localStorage.getItem('j65_pull_name_' + ev.id) || '{}'); } catch (e) { }
      var url = pageUrl(ev), text = shareText(ev), enc = encodeURIComponent;
      var ics = icsFor(ev);
      var btn = 'display:inline-block;margin:4px 6px 4px 0;padding:.55rem .9rem;border-radius:8px;border:1px solid #555;background:#111;color:#fff;font:inherit;font-size:.9rem;cursor:pointer;text-decoration:none';
      body.innerHTML = '<p style="color:#25d22b;font-size:1.15rem;margin:0 0 4px">' + (again ? 'You\'re already pulling up.' : 'You\'re pulling up!') + '</p><p style="margin:0 0 10px;color:#ccc">' + esc(ev.t) + ' \u00b7 <span style="color:#f5c400">' + pullN(ev.id) + ' pulling up so far</span></p>' +
        (again && !(function () { try { return localStorage.getItem('j65_pull_x_' + ev.id); } catch (e) { return ''; } })() ? '<button type="button" id="pu-more2" style="' + btn + ';background:#f5c400;color:#000;font-weight:600;border-color:#f5c400;display:block;width:100%;margin:6px 0 10px">Add your parish and school (about 10 seconds)</button>' : '') + '<p style="margin:10px 0 4px;font-weight:600">Show your friends</p><canvas id="pu-badge" style="width:100%;max-width:300px;border-radius:10px;border:1px solid #333;display:block;margin-bottom:8px"></canvas>' +
        '<div><a style="' + btn + '" target="_blank" rel="noopener" href="https://wa.me/?text=' + enc(text + ' ' + url) + '">WhatsApp</a><a style="' + btn + '" target="_blank" rel="noopener" href="https://www.facebook.com/sharer/sharer.php?u=' + enc(url) + '&quote=' + enc(text) + '">Facebook</a><a style="' + btn + '" target="_blank" rel="noopener" href="https://twitter.com/intent/tweet?text=' + enc(text) + '&url=' + enc(url) + '">X</a><a style="' + btn + '" target="_blank" rel="noopener" href="https://www.reddit.com/submit?url=' + enc(url) + '&title=' + enc(text) + '">Reddit</a>' +
        '<button type="button" style="' + btn + '" id="pu-copy">Copy link</button><button type="button" style="' + btn + '" id="pu-save">Save image (for Instagram, TikTok, Stories)</button>' + (navigator.share ? '<button type="button" style="' + btn + '" id="pu-native">Share\u2026</button>' : '') + (ics ? '<button type="button" style="' + btn + '" id="pu-ics">Add to my calendar</button>' : '') + '</div>' +
        '<p style="margin:14px 0 0"><a href="' + esc(url) + '" style="color:#f5c400" target="_blank" rel="noopener">See the celebration page</a> \u00b7 <button type="button" id="pu-undo" style="background:none;border:0;color:#aaa;text-decoration:underline;cursor:pointer;font:inherit;padding:0">Change my mind</button></p><div id="pu-msg2" role="status" style="margin-top:8px;font-size:.85rem;color:#c8c7c7;min-height:1.1em"></div>';
      say('share', 'Thank you. Now show your friends. Save your card, and share it.'); var mb = document.getElementById('pu-more2'); if (mb) mb.onclick = function () { extras(ev, myToken(ev.id)); };
      var cv = drawBadge(ev, saved.s ? saved.n : '', saved.p || 1); var shown = document.getElementById('pu-badge'); shown.width = 540; shown.height = 675; shown.getContext('2d').drawImage(cv, 0, 0, 540, 675);
      var note = function (m) { document.getElementById('pu-msg2').textContent = m; };
      document.getElementById('pu-copy').onclick = function () { (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(function () { note('Link copied.'); }).catch(function () { note(url); }); };
      document.getElementById('pu-save').onclick = function () { cv.toBlob(function (b) { download('pulling-up-jamaica65.png', b); note('Image saved. Post it with #Jamaica65 and tag a friend.'); }); };
      var nat = document.getElementById('pu-native');
      if (nat) nat.onclick = function () { cv.toBlob(function (b) { var f = new File([b], 'pulling-up-jamaica65.png', { type: 'image/png' }); var d = { title: 'I\'m pulling up', text: text, url: url }; if (navigator.canShare && navigator.canShare({ files: [f] })) d.files = [f]; navigator.share(d).catch(function () { }); }); };
      var ib = document.getElementById('pu-ics'); if (ib) ib.onclick = function () { download('jamaica65-' + (ev.d || 'event') + '.ics', new Blob([ics], { type: 'text/calendar' })); };
      document.getElementById('pu-undo').onclick = function () {
        var t = myToken(ev.id); if (!t) { form(ev); return; }
        rpc('j65_pullup_cancel', { p_token: t }).then(function () { setToken(ev.id, ''); PULL = null; return loadPull(true); }).then(function () { if (opt.onChange) opt.onChange(); body.innerHTML = '<p>Done. You\'re no longer on the list for ' + esc(ev.t) + '.</p><button type="button" class="modal__btn" id="pu-x" style="margin-top:8px">Close</button>'; document.getElementById('pu-x').onclick = close; })
          .catch(function (e) { note(e.message); });
      };
    }
    if (opt.preId && evs.some(function (e) { return e.id === opt.preId; })) form(evs.filter(function (e) { return e.id === opt.preId; })[0]);
    else if (evs.length === 1) form(evs[0]);
    else pick();
  }

  window.J65 = { gazSuggest: gazSuggest, calLinks: calLinks, pullTotal: pullTotal, drawBadge: drawBadge, openPullUp: openPullUp, loadPull: loadPull, pullN: pullN, myToken: myToken, pageUrl: pageUrl, openRequest: openRequest, selected: null, rpc: rpc, esc: esc, safeUrl: safeUrl, fmtDate: fmtDate, fmtRange: fmtRange, STATUS_LABEL: STATUS_LABEL, KIND_LABEL: KIND_LABEL, daysToIndependence: daysToIndependence };
})();
