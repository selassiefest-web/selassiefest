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

  window.J65 = { openRequest: openRequest, selected: null, rpc: rpc, esc: esc, safeUrl: safeUrl, fmtDate: fmtDate, fmtRange: fmtRange, STATUS_LABEL: STATUS_LABEL, KIND_LABEL: KIND_LABEL, daysToIndependence: daysToIndependence };
})();
