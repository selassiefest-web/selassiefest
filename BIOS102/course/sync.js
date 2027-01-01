/* A signed-in student's work follows the account. The pages still read and write this browser's storage (keys bios102v2.*);
   this file copies changes to the account and brings the account's copy here. Signed out, nothing is sent. */
(function () {
  'use strict';
  var META = 'bios102sync', PRE = /^bios102v2\./, session, meta;
  try { session = JSON.parse(localStorage.getItem('bios102_session') || 'null'); } catch (e) { session = null; }
  if (!session || !session.sessionToken || !session.email || !window.sfSupabase) return;
  try { meta = JSON.parse(localStorage.getItem(META)) || {}; } catch (e) { meta = {}; }
  meta.seen = meta.seen || {};
  var who = String(session.email).toLowerCase(), ready = false, busy = false, box = null;

  function keys() { return Object.keys(localStorage).filter(function (k) { return PRE.test(k); }); }
  // the database returns object keys in its own order, so compare with the keys sorted
  function sorted(v) {
    if (Array.isArray(v)) return v.map(sorted);
    if (!v || typeof v !== 'object') return v;
    return Object.keys(v).sort().reduce(function (o, k) { o[k] = sorted(v[k]); return o; }, {});
  }
  function hash(v) {
    var s = JSON.stringify(sorted(v)), h = 5381;
    for (var i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0;
    return s.length + '.' + h;
  }
  function read(k) { try { var v = JSON.parse(localStorage.getItem(k)); return v && typeof v === 'object' ? v : null; } catch (e) { return null; } }
  function plain(v) { return !!v && typeof v === 'object' && !Array.isArray(v); }
  // both copies changed: keep everything from both; where they disagree, this device wins
  function merge(mine, theirs) {
    if (!plain(mine) || !plain(theirs)) return mine;
    var out = {};
    Object.keys(theirs).forEach(function (k) { out[k] = theirs[k]; });
    Object.keys(mine).forEach(function (k) { out[k] = k in theirs ? merge(mine[k], theirs[k]) : mine[k]; });
    // a card missed on this device is not also learned
    if (mine.again && out.done) Object.keys(mine.again).forEach(function (id) { delete out.done[id]; });
    return out;
  }
  function note(text) {
    if (!text) { if (box) box.remove(); box = null; return; }
    if (!box) {
      box = document.createElement('p');
      box.setAttribute('role', 'status');
      box.style.cssText = 'position:fixed;left:8px;right:8px;bottom:8px;margin:0;padding:8px 12px;background:#17241f;color:#fff;border-radius:6px;z-index:999;text-align:center';
      document.body.appendChild(box);
    }
    box.textContent = text;
  }
  function keepMeta() { meta.email = who; localStorage.setItem(META, JSON.stringify(meta)); }
  function rpc(fn, args) { args.p_session = session.sessionToken; return window.sfSupabase.bios102Rpc(fn, args); }

  function push() {
    if (!ready || busy) return;
    var changed = keys().map(function (k) { var v = read(k); return v && plain(v) && meta.seen[k] !== hash(v) ? [k, v] : null; }).filter(Boolean);
    if (!changed.length) return;
    busy = true;
    // read the account first: an old tab must add to what another device saved, never replace it
    rpc('bios102_course_get', {}).then(function (server) {
      return Promise.all(changed.map(function (c) {
        var theirs = (server || {})[c[0]], send = theirs && meta.seen[c[0]] !== hash(theirs) ? merge(c[1], theirs) : c[1];
        // "seen" stays this device's copy, so the next page load brings down anything the merge added
        return rpc('bios102_course_set', { p_key: c[0], p_state: send }).then(function () { meta.seen[c[0]] = hash(c[1]); keepMeta(); });
      }));
    }).then(function () { note(''); }, function () { note('Your work is saved on this device but not to your account. Sign in again if this stays.'); })
      .then(function () { busy = false; });
  }

  function pull() {
    // another student used this browser: their work is in their account, not ours to copy
    if (meta.email && meta.email !== who) { keys().forEach(function (k) { localStorage.removeItem(k); }); meta = { seen: {} }; keepMeta(); }
    return rpc('bios102_course_get', {}).then(function (server) {
      var arrived = false;
      Object.keys(server || {}).forEach(function (k) {
        if (!PRE.test(k)) return;
        var theirs = server[k], mine = read(k), next = theirs;
        if (mine) {
          if (hash(mine) === hash(theirs)) { meta.seen[k] = hash(theirs); return; }
          if (hash(theirs) === meta.seen[k]) return; // only this device changed: push() sends it
          if (hash(mine) !== meta.seen[k]) next = merge(mine, theirs);
        }
        localStorage.setItem(k, JSON.stringify(next));
        meta.seen[k] = hash(theirs);
        arrived = true;
      });
      keepMeta();
      ready = true;
      // the page was drawn from the old copy, so draw it again, once
      if (arrived) location.reload();
      else push();
    }).catch(function () { note('Could not reach your account. Your work is saved on this device only.'); });
  }

  pull();
  setInterval(push, 3000);
  // leaving the tab sends what changed; coming back brings what another device saved
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') push();
    else if (ready && !busy) pull();
  });
})();
