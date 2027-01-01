/* Written-answer keys are not in the site's files. A page holds only a marker ("~id" or "~id~page");
   the key comes from the database after the student has written an answer. Nobody needs to sign in for lesson
   answers; graded quizzes need the code from code.html (course/anon.js). A signed-in instructor gets every key. */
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
  function stored(name) { try { return JSON.parse(localStorage.getItem(name) || 'null'); } catch (e) { return null; } }
  function anonToken() { var a = stored('bios102_anon'); return a && a.token && !(Date.parse(a.expiresAt) <= Date.now()) ? a.token : null; }
  function said(e) { return (e && e.message) || ''; }
  function fetchKey(m, answer) {
    if (!window.sfSupabase) return Promise.reject(new Error('Could not reach the server. Your answer is kept: try again.'));
    var session = stored('bios102_session');
    var keep = function (key) { return (got[id(m)] = key); };
    var ask = function (fn, who) {
      who.p_id = id(m); who.p_answer = String(answer || '');
      return window.sfSupabase.bios102Rpc(fn, who);
    };
    var open = function (oldSignIn) {
      return ask('bios102_open_key', { p_token: anonToken() }).then(keep, function (e) { throw refused(e, oldSignIn); });
    };
    if (!session || !session.sessionToken) return open(false);
    return ask('bios102_answer_key', { p_session: session.sessionToken }).then(keep, function (e) {
      // a sign-in that has run out: carry on as a visitor
      if (/BIOS102 session/.test(said(e))) return open(true);
      throw refused(e, false);
    });
  }
  // what to show, as the Error's message; needCode means code.html will help
  function refused(e, oldSignIn) {
    var m = said(e), out;
    if (oldSignIn && /not open|code is needed|code session/.test(m)) return new Error('Sign in again to open the key.');
    if (/code is needed|code session/.test(m)) {
      if (/code session/.test(m)) localStorage.removeItem('bios102_anon');
      out = new Error('This answer is graded. Get a code first: selassiefest.com/BIOS102/code.html');
      out.needCode = true;
      return out;
    }
    if (/not open/.test(m)) return new Error('This answer is not open.');
    if (/real answer|too many/.test(m)) return new Error(m.charAt(0).toUpperCase() + m.slice(1) + '.');
    return new Error('Could not reach the server. Your answer is kept: try again.');
  }
})();
