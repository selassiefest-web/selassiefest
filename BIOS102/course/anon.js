/* Students do not sign in. A class code plus a code sent to a personal email address gives this device a random
   number (no name, no address) that is used only for graded quizzes and class data.
   Kept in localStorage "bios102_anon": { token, account, term, expiresAt }. It never uses "bios102_session".

   Anon.token()                  the token, or null
   Anon.info()                   { token, account, term, expiresAt }, or null
   Anon.rpc(fn, args)            calls a database function; p_token (and p_session for class data) are filled in
   Anon.request(email, code)     sends the email code; resolves { challengeId }
   Anon.verify(challengeId, otp) saves the token on this device; resolves info()
   Anon.signOut()                removes it from this device
   A refused call rejects with an Error: .message is ready to show, .code names the reason, .needCode means get a code. */
(function () {
  'use strict';
  var KEY = 'bios102_anon';
  var FUNCTION = 'https://xdjbgcqaynnzykrglgnf.supabase.co/functions/v1/bios102-code';
  var NO_TOKEN = { bios102_live_public: 1, bios102_receipt_verify: 1 };
  var client;

  function info() {
    try {
      var a = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (a && a.token && !(Date.parse(a.expiresAt) <= Date.now())) return a;
    } catch (e) {}
    return null;
  }
  function token() { var a = info(); return a ? a.token : null; }
  function signOut() { try { localStorage.removeItem(KEY); } catch (e) {} }

  function fail(message, code) { var e = new Error(message); e.code = code; return e; }

  // the database client, loaded only if the page has not loaded it
  function database() {
    if (window.sfSupabase) return Promise.resolve(window.sfSupabase);
    if (!client) client = new Promise(function (ok, no) {
      var x = document.createElement('script');
      x.src = '/assets/js/supabase-client.js';
      x.onload = function () { ok(window.sfSupabase); };
      x.onerror = function () { client = null; no(fail('Could not reach the server.', 'network')); };
      document.head.appendChild(x);
    });
    return client;
  }

  function rpc(fn, args) {
    var send = {}, k;
    for (k in args) send[k] = args[k];
    if (!NO_TOKEN[fn] && send.p_token === undefined) send.p_token = token();
    if (/^bios102_class_(load|save)$/.test(fn) && send.p_session === undefined) {
      try { send.p_session = JSON.parse(localStorage.getItem('bios102_session')).sessionToken || null; } catch (e) { send.p_session = null; }
    }
    return database().then(function (db) { return db.bios102Rpc(fn, send); }).catch(function (e) {
      var m = (e && e.message) || '';
      if (/invalid or expired code session/.test(m)) {
        signOut();
        e = fail('Your code has run out. Get a new one.', 'expired');
        e.needCode = true;
      }
      throw e;
    });
  }

  function call(body) {
    return fetch(FUNCTION, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { return r.json(); })
      .catch(function () { throw fail('Could not reach the server. Try again.', 'network'); })
      .then(function (out) {
        if (out && out.ok) return out;
        var e = fail((out && out.message) || 'Something went wrong. Try again.', (out && out.error) || 'server');
        if (out && out.left !== undefined) e.left = out.left;
        throw e;
      });
  }

  function request(email, classCode) {
    return call({ action: 'request', email: email, classCode: classCode }).then(function (out) { return { challengeId: out.challengeId }; });
  }
  function verify(challengeId, otp) {
    return call({ action: 'verify', challengeId: challengeId, otp: otp }).then(function (out) {
      try { localStorage.setItem(KEY, JSON.stringify({ token: out.token, account: out.account, term: out.term, expiresAt: out.expiresAt })); }
      catch (e) { throw fail('This browser will not save the code. Turn off private browsing and try again.', 'storage'); }
      return info();
    });
  }

  window.Anon = { token: token, info: info, rpc: rpc, request: request, verify: verify, signOut: signOut };
})();
