/* Written-answer keys are not in the site's files. A page holds only a marker ("~id" or "~id~page");
   the key comes from the database, for a signed-in student, after they have written an answer. */
(function () {
  'use strict';
  var got = {};
  function id(m) { return String(m).split('~')[1]; }
  function isMarker(m) { return typeof m === 'string' && m.charAt(0) === '~'; }
  // the key if it is already here (or was never a marker), else undefined
  window.keyNow = function (m) { m = Array.isArray(m) && m.length === 1 ? m[0] : m; return isMarker(m) ? got[id(m)] : m; };
  window.keyPage = function (m) { return isMarker(m) ? m.split('~')[2] : (String(m || '').match(/pp?\. ?(\d+)/) || [])[1]; };
  // the page scripts run before the database client is loaded: a step reopened on load waits for it
  var ready = new Promise(function (go) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go(); });
  window.openKey = function (m, answer) {
    m = Array.isArray(m) && m.length === 1 ? m[0] : m;
    var have = window.keyNow(m);
    if (have !== undefined) return Promise.resolve(have);
    return ready.then(function () { return fetchKey(m, answer); });
  };
  function fetchKey(m, answer) {
    var session;
    try { session = JSON.parse(localStorage.getItem('bios102_session') || 'null'); } catch (e) { session = null; }
    if (!session || !session.sessionToken || !window.sfSupabase) return Promise.reject(new Error('Sign in again to open the key.'));
    return window.sfSupabase.bios102Rpc('bios102_answer_key', { p_session: session.sessionToken, p_id: id(m), p_answer: String(answer || '') }).then(function (key) {
      return (got[id(m)] = key);
    }, function (e) {
      throw new Error(/session/.test(e && e.message) ? 'Sign in again to open the key.' : /real answer|too many/.test(e && e.message) ? e.message.charAt(0).toUpperCase() + e.message.slice(1) + '.' : 'Could not reach the server. Your answer is kept: try again.');
    });
  }
})();
