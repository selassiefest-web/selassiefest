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

  window.J65 = { rpc: rpc, esc: esc, safeUrl: safeUrl, fmtDate: fmtDate, fmtRange: fmtRange, STATUS_LABEL: STATUS_LABEL, KIND_LABEL: KIND_LABEL, daysToIndependence: daysToIndependence };
})();
