/* A student's own uwp.edu OneDrive, folder Apps/BIOS102 only (Microsoft sign-in with PKCE: no secret, no library).
   The two IDs are public names of the app registration. The key to the folder stays in this tab (sessionStorage) and goes only to Microsoft. */
window.Cloud = (function () {
  'use strict';
  var CLIENT = '046578f3-6051-4f0f-97de-081a9e3f3b98', TENANT = '4b68a908-d5e8-4422-9859-84b2ae5d4066';
  var REDIRECT = 'https://selassiefest.com/BIOS102/slides.html';   // must match the app registration, letter for letter
  var SCOPE = 'Files.ReadWrite.AppFolder', AUTH = 'https://login.microsoftonline.com/' + TENANT + '/oauth2/v2.0/', ROOT = 'https://graph.microsoft.com/v1.0/me/drive/special/approot';
  var TOK = 'od.token', PKCE = 'od.pkce', back = new URLSearchParams(location.hash.slice(1)), returning = /^od-/.test(back.get('state') || '');

  function token() { try { var t = JSON.parse(sessionStorage.getItem(TOK)); return t && t.until > Date.now() ? t.key : ''; } catch (e) { return ''; } }
  function b64(a) { return btoa(String.fromCharCode.apply(null, new Uint8Array(a))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function random() { return b64(crypto.getRandomValues(new Uint8Array(32))); }

  function connect() {
    var verifier = random(), state = 'od-' + random();
    sessionStorage.setItem(PKCE, JSON.stringify({ v: verifier, s: state }));
    crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier)).then(function (h) {
      location.assign(AUTH + 'authorize?' + new URLSearchParams({ client_id: CLIENT, response_type: 'code', redirect_uri: REDIRECT, response_mode: 'fragment', scope: SCOPE, state: state, code_challenge: b64(h), code_challenge_method: 'S256', prompt: 'select_account' }));
    });
  }
  // back from Microsoft: trade the code for the key. Resolves to '' or a sentence saying what went wrong.
  var ready = !returning ? Promise.resolve('') : (function () {
    var p; try { p = JSON.parse(sessionStorage.getItem(PKCE)); } catch (e) { p = null; }
    sessionStorage.removeItem(PKCE); history.replaceState(history.state, '', location.pathname);
    if (back.get('error')) return Promise.resolve('Microsoft said no: ' + (back.get('error_description') || back.get('error')));
    if (!p || p.s !== back.get('state') || !back.get('code')) return Promise.resolve('The sign-in did not come back whole. Press Connect again.');
    return fetch(AUTH + 'token', { method: 'POST', body: new URLSearchParams({ client_id: CLIENT, grant_type: 'authorization_code', code: back.get('code'), redirect_uri: REDIRECT, code_verifier: p.v, scope: SCOPE }) })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (!j.access_token) return 'Sign-in failed: ' + (j.error_description || j.error || 'no key');
        sessionStorage.setItem(TOK, JSON.stringify({ key: j.access_token, until: Date.now() + (j.expires_in - 60) * 1000 }));
        return '';
      }).catch(function () { return 'Sign-in failed. Check the connection and try again.'; });
  })();

  function answer(r) {
    return r.json().catch(function () { return {}; }).then(function (j) {
      if (r.status === 401) sessionStorage.removeItem(TOK);
      if (!r.ok) throw new Error(r.status + ' ' + ((j.error && j.error.message) || r.statusText));
      return j;
    });
  }
  // OneDrive makes the folders in the path. A second file with the same name is renamed, never replaced.
  function upload(path, blob) {
    var at = ROOT + ':/' + path.split('/').map(encodeURIComponent).join('/') + ':/', auth = { Authorization: 'Bearer ' + token() };
    if (blob.size < 4e6) return fetch(at + 'content?@microsoft.graph.conflictBehavior=rename', { method: 'PUT', headers: { Authorization: auth.Authorization, 'Content-Type': blob.type || 'image/jpeg' }, body: blob }).then(answer);
    return fetch(at + 'createUploadSession', { method: 'POST', headers: { Authorization: auth.Authorization, 'Content-Type': 'application/json' }, body: JSON.stringify({ item: { '@microsoft.graph.conflictBehavior': 'rename' } }) })
      .then(answer)
      .then(function (j) {   // the upload address carries its own key
        return fetch(j.uploadUrl, { method: 'PUT', headers: { 'Content-Range': 'bytes 0-' + (blob.size - 1) + '/' + blob.size }, body: blob }).then(answer);
      });
  }
  return { connected: function () { return !!token(); }, connect: connect, upload: upload, ready: ready, disconnect: function () { sessionStorage.removeItem(TOK); } };
})();
