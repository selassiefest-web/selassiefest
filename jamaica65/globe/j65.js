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
      rpc('j65_request_rep', { p_place_key: d.k || null, p_place_name: g('rq-place'), p_level: d.level || null, p_lat: d.lat == null ? null : +d.lat, p_lng: d.lng == null ? null : +d.lng,
        p_parent_key: d.parentKey || null, p_name: g('rq-name'), p_org: g('rq-org'), p_email: g('rq-email'), p_message: g('rq-msg') })
        .then(function () { w.querySelector('.modal__content').innerHTML = '<p style="color:#25d22b;font-size:1.05rem">Thank you. Your request is in.</p><p>We will write to the email you gave with your private link. Please check your spam folder if you do not see it.</p><button type="button" class="modal__btn" id="rq-done">Close</button>'; document.getElementById('rq-done').onclick = close; })
        .catch(function (e) { btn.disabled = false; box.style.color = '#ff8c7a'; box.textContent = e.message; });
    };
    function F(label, id, val, type, max) {
      return '<label for="' + id + '" style="display:block;font-size:.8rem;color:#aaa;margin:10px 0 3px">' + label + '</label><input id="' + id + '" type="' + type + '" value="' + esc(val) + '" maxlength="' + max + '" autocomplete="' + (type === 'email' ? 'email' : id === 'rq-name' ? 'name' : 'off') + '" style="width:100%;box-sizing:border-box;background:#0a0a0a;color:#fff;border:1px solid #3a3a3a;border-radius:6px;padding:9px 10px;font:inherit">';
    }
  }


  /* ───────── Pull Up: "I'm pulling up" sign-ups, counts and the share card ───────── */
  var PULL = null, SITE = 'https://selassiefest.com';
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
        body.innerHTML = h + '</div>';
        Array.prototype.forEach.call(body.querySelectorAll('.pu-pick'), function (b) { b.onclick = function () { form(evs.filter(function (e) { return e.id === b.getAttribute('data-id'); })[0]); }; });
      });
    }
    function head(ev) {
      return '<div style="border:1px solid #3a3a3a;border-radius:8px;padding:10px 12px;margin-bottom:6px"><b>' + esc(ev.t) + '</b><br><span style="color:#aaa;font-size:.85rem">' + esc(ev.pn || '') + (ev.pn ? ' \u00b7 ' : '') + esc(fmtRange(ev.d, ev.de)) + '</span></div>';
    }
    function form(ev) {
      if (myToken(ev.id)) { done(ev, null, true); return; }
      body.innerHTML = head(ev) + (evs.length > 1 ? '<p style="margin:4px 0"><button type="button" id="pu-back" style="background:none;border:0;color:#f5c400;cursor:pointer;padding:0;font:inherit">\u00ab Choose a different celebration</button></p>' : '') +
        '<label for="pu-name" style="' + lab + '">What should friends see? First name or nickname</label><input id="pu-name" maxlength="40" autocomplete="given-name" style="' + inp + '">' +
        '<label for="pu-party" style="' + lab + '">How many of you are pulling up? (counting yourself)</label><select id="pu-party" style="' + inp + '">' + [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (n) { return '<option value="' + n + '">' + n + (n === 1 ? ' (just me)' : '') + '</option>'; }).join('') + '</select>' +
        '<label style="display:flex;gap:8px;align-items:flex-start;margin:14px 0 0;font-size:.9rem"><input type="checkbox" id="pu-show" checked style="margin-top:3px"> <span>Show my name to other people on this celebration\'s page</span></label>' +
        '<label for="pu-email" style="' + lab + '">Your email (we send a 6-digit code to confirm it)</label><input id="pu-email" type="email" maxlength="200" autocomplete="email" style="' + inp + '">' +
        '<label style="display:flex;gap:8px;align-items:flex-start;margin:10px 0 0;font-size:.9rem"><input type="checkbox" id="pu-remind" style="margin-top:3px"> <span>Send me a reminder and the details as the date gets close</span></label>' +
        '<label style="display:flex;gap:8px;align-items:flex-start;margin:10px 0 0;font-size:.9rem"><input type="checkbox" id="pu-age" style="margin-top:3px"> <span>I am 13 or older, or a parent or guardian is signing up with me</span></label>' +
        '<p style="font-size:.78rem;color:#999;margin:12px 0 0">Your email is required, is never shown to anyone and is only used to confirm you and, if you ticked it, to remind you. Only the first name or nickname you choose can appear, and only if you leave the box ticked. Please do not use a child\'s name. You can change your mind afterwards.</p>' +
        '<div id="pu-msg" role="status" style="margin-top:10px;min-height:1.2em;font-size:.9rem"></div><button type="button" class="modal__btn" id="pu-go" style="margin-top:8px;padding:.7rem 1.2rem">Email me my code</button>';
      var back = document.getElementById('pu-back'); if (back) back.onclick = pick;
      var nm = document.getElementById('pu-name'); nm.focus();
      document.getElementById('pu-go').onclick = function () {
        var box = document.getElementById('pu-msg'), btn = this, v = function (id) { return document.getElementById(id).value.trim(); };
        box.style.color = '#ff8c7a';
        if (!v('pu-name')) { box.textContent = 'Please add a first name or nickname.'; return; }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v('pu-email'))) { box.textContent = 'Please enter a valid email. We send a 6-digit code to confirm it.'; return; }
        if (!document.getElementById('pu-age').checked) { box.textContent = 'Please confirm the age line to continue.'; return; }
        var data = { name: v('pu-name'), party: +v('pu-party'), show: document.getElementById('pu-show').checked, email: v('pu-email').toLowerCase(), remind: document.getElementById('pu-remind').checked };
        btn.disabled = true; box.style.color = '#c8c7c7'; box.textContent = 'Sending your code\u2026';
        fn({ action: 'send', event_id: ev.id, name: data.name, party: data.party, show: data.show, email: data.email, remind: data.remind, age: true })
          .then(function () { code(ev, data); })
          .catch(function (e) { btn.disabled = false; box.style.color = '#ff8c7a'; box.textContent = e.message; });
      };
    }
    function fn(b) {
      return fetch(SUPABASE_URL + '/functions/v1/j65-pullup', { method: 'POST', headers: { apikey: SUPABASE_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(b) })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok || j.error) throw new Error(j.error || 'Something went wrong. Please try again.'); return j; }); });
    }
    function code(ev, data) {
      body.innerHTML = head(ev) + '<p style="margin:12px 0 4px">We emailed a 6-digit code to <b>' + esc(data.email) + '</b>. It can take a minute. Check your spam folder too.</p>' +
        '<label for="pu-code" style="' + lab + '">Your code</label><input id="pu-code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" style="' + inp + ';font-size:1.4rem;letter-spacing:6px;text-align:center">' +
        '<div id="pu-msg" role="status" style="margin-top:10px;min-height:1.2em;font-size:.9rem"></div><button type="button" class="modal__btn" id="pu-ok" style="margin-top:8px;padding:.7rem 1.2rem">Confirm and pull up</button> ' +
        '<button type="button" id="pu-resend" style="background:none;border:0;color:#aaa;text-decoration:underline;cursor:pointer;font:inherit;margin-left:8px">Send a new code</button> <button type="button" id="pu-fix" style="background:none;border:0;color:#aaa;text-decoration:underline;cursor:pointer;font:inherit">Wrong email?</button>';
      var box = document.getElementById('pu-msg'); document.getElementById('pu-code').focus();
      document.getElementById('pu-fix').onclick = function () { form(ev); };
      document.getElementById('pu-resend').onclick = function () { box.style.color = '#c8c7c7'; box.textContent = 'Sending\u2026'; fn({ action: 'send', event_id: ev.id, name: data.name, party: data.party, show: data.show, email: data.email, remind: data.remind, age: true }).then(function () { box.textContent = 'A new code is on its way.'; }).catch(function (e) { box.style.color = '#ff8c7a'; box.textContent = e.message; }); };
      var go = function () {
        var c = document.getElementById('pu-code').value.replace(/\D/g, ''); if (c.length !== 6) { box.style.color = '#ff8c7a'; box.textContent = 'Enter the 6 digits from the email.'; return; }
        var b = document.getElementById('pu-ok'); b.disabled = true; box.style.color = '#c8c7c7'; box.textContent = 'Checking\u2026';
        fn({ action: 'confirm', email: data.email, code: c }).then(function (r) {
          setToken(ev.id, r.token); try { localStorage.setItem('j65_pull_name_' + ev.id, JSON.stringify({ n: data.name, p: data.party, s: data.show })); } catch (e) { }
          PULL = null; return loadPull(true).then(function () { if (opt.onChange) opt.onChange(); done(ev, r, false); });
        }).catch(function (e) { b.disabled = false; box.style.color = '#ff8c7a'; box.textContent = e.message; });
      };
      document.getElementById('pu-ok').onclick = go; document.getElementById('pu-code').onkeydown = function (e) { if (e.key === 'Enter') go(); };
    }
    function done(ev, r, again) {
      var saved = {}; try { saved = JSON.parse(localStorage.getItem('j65_pull_name_' + ev.id) || '{}'); } catch (e) { }
      var url = pageUrl(ev), text = shareText(ev), enc = encodeURIComponent;
      var ics = icsFor(ev);
      var btn = 'display:inline-block;margin:4px 6px 4px 0;padding:.55rem .9rem;border-radius:8px;border:1px solid #555;background:#111;color:#fff;font:inherit;font-size:.9rem;cursor:pointer;text-decoration:none';
      body.innerHTML = '<p style="color:#25d22b;font-size:1.15rem;margin:0 0 4px">' + (again ? 'You\'re already pulling up.' : 'You\'re pulling up!') + '</p><p style="margin:0 0 10px;color:#ccc">' + esc(ev.t) + ' \u00b7 <span style="color:#f5c400">' + pullN(ev.id) + ' pulling up so far</span></p>' +
        '<p style="margin:10px 0 4px;font-weight:600">Show your friends</p><canvas id="pu-badge" style="width:100%;max-width:300px;border-radius:10px;border:1px solid #333;display:block;margin-bottom:8px"></canvas>' +
        '<div><a style="' + btn + '" target="_blank" rel="noopener" href="https://wa.me/?text=' + enc(text + ' ' + url) + '">WhatsApp</a><a style="' + btn + '" target="_blank" rel="noopener" href="https://www.facebook.com/sharer/sharer.php?u=' + enc(url) + '&quote=' + enc(text) + '">Facebook</a><a style="' + btn + '" target="_blank" rel="noopener" href="https://twitter.com/intent/tweet?text=' + enc(text) + '&url=' + enc(url) + '">X</a><a style="' + btn + '" target="_blank" rel="noopener" href="https://www.reddit.com/submit?url=' + enc(url) + '&title=' + enc(text) + '">Reddit</a>' +
        '<button type="button" style="' + btn + '" id="pu-copy">Copy link</button><button type="button" style="' + btn + '" id="pu-save">Save image (for Instagram, TikTok, Stories)</button>' + (navigator.share ? '<button type="button" style="' + btn + '" id="pu-native">Share\u2026</button>' : '') + (ics ? '<button type="button" style="' + btn + '" id="pu-ics">Add to my calendar</button>' : '') + '</div>' +
        '<p style="margin:14px 0 0"><a href="' + esc(url) + '" style="color:#f5c400" target="_blank" rel="noopener">See the celebration page</a> \u00b7 <button type="button" id="pu-undo" style="background:none;border:0;color:#aaa;text-decoration:underline;cursor:pointer;font:inherit;padding:0">Change my mind</button></p><div id="pu-msg2" role="status" style="margin-top:8px;font-size:.85rem;color:#c8c7c7;min-height:1.1em"></div>';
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

  window.J65 = { drawBadge: drawBadge, openPullUp: openPullUp, loadPull: loadPull, pullN: pullN, myToken: myToken, pageUrl: pageUrl, openRequest: openRequest, selected: null, rpc: rpc, esc: esc, safeUrl: safeUrl, fmtDate: fmtDate, fmtRange: fmtRange, STATUS_LABEL: STATUS_LABEL, KIND_LABEL: KIND_LABEL, daysToIndependence: daysToIndependence };
})();
