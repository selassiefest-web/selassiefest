/* BIOS102 OneDrive connection test, copied from the BIOS101 one (12/28/2026). Shows only at slides.html?onedrive=test. Nothing else on the page or the site changes.
 * Sign in with uwp.edu (Microsoft authorization code with PKCE: no secret, no library), save one photo in OneDrive/Apps/BIOS102, read it back, delete it.
 * The two IDs are public names of the app registration, not secrets. The key to the student's folder stays in this tab only (sessionStorage) and is never sent anywhere but Microsoft. */
(function () {
'use strict';
var CLIENT = '046578f3-6051-4f0f-97de-081a9e3f3b98', TENANT = '4b68a908-d5e8-4422-9859-84b2ae5d4066';
var REDIRECT = 'https://selassiefest.com/BIOS102/slides.html';     // must be the address in the app registration, letter for letter
var SCOPE = 'Files.ReadWrite.AppFolder', AUTH = 'https://login.microsoftonline.com/' + TENANT + '/oauth2/v2.0/', ROOT = 'https://graph.microsoft.com/v1.0/me/drive/special/approot';
var TOK = 'od.test.token', PKCE = 'od.test.pkce', NAME = 'bios102-test.jpg';
var back = new URLSearchParams(location.hash.slice(1)), returning = /^od-/.test(back.get('state') || '');
if (!returning && new URLSearchParams(location.search).get('onedrive') !== 'test') return;

var box = document.createElement('section'); box.className = 'tile'; box.id = 'odtest';
box.innerHTML = '<h2>OneDrive test</h2><p id="odsay" role="status"></p><div class="sl-row" id="odrow"></div><div id="odout"></div>';
var app = document.getElementById('app'); app.parentNode.insertBefore(box, app);
var sayE = box.querySelector('#odsay'), row = box.querySelector('#odrow'), out = box.querySelector('#odout');
function say(t, bad) { sayE.textContent = t; sayE.style.color = bad ? '#a3261b' : '#000'; sayE.style.fontWeight = '700'; }
function btn(t, f, c) { var b = document.createElement('button'); b.type = 'button'; b.className = c || ''; b.textContent = t; b.onclick = f; return b; }
function token() { try { var t = JSON.parse(sessionStorage.getItem(TOK)); return t && t.until > Date.now() ? t.key : ''; } catch (e) { return ''; } }
function b64(a) { return btoa(String.fromCharCode.apply(null, new Uint8Array(a))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
function random() { return b64(crypto.getRandomValues(new Uint8Array(32))); }

function connect() {
  if (!CLIENT) return draw('BIOS102 is not registered with Microsoft yet, so it cannot connect.', true);
  var verifier = random(), state = 'od-' + random();
  sessionStorage.setItem(PKCE, JSON.stringify({ v: verifier, s: state }));
  crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier)).then(function (h) {
    location.assign(AUTH + 'authorize?' + new URLSearchParams({ client_id: CLIENT, response_type: 'code', redirect_uri: REDIRECT, response_mode: 'fragment', scope: SCOPE, state: state, code_challenge: b64(h), code_challenge_method: 'S256', prompt: 'select_account' }));
  });
}
function finish() {   // back from Microsoft
  var p; try { p = JSON.parse(sessionStorage.getItem(PKCE)); } catch (e) { /* none */ }
  sessionStorage.removeItem(PKCE); history.replaceState(history.state, '', location.pathname + '?onedrive=test');
  if (back.get('error')) return draw('Microsoft said no: ' + back.get('error') + '. ' + (back.get('error_description') || ''), true);
  if (!p || p.s !== back.get('state') || !back.get('code')) return draw('The sign-in did not come back whole. Press Connect again.', true);
  say('Signing in…');
  fetch(AUTH + 'token', { method: 'POST', body: new URLSearchParams({ client_id: CLIENT, grant_type: 'authorization_code', code: back.get('code'), redirect_uri: REDIRECT, code_verifier: p.v, scope: SCOPE }) })
    .then(function (r) { return r.json(); })
    .then(function (j) {
      if (!j.access_token) throw new Error((j.error || 'no key') + '. ' + (j.error_description || ''));
      sessionStorage.setItem(TOK, JSON.stringify({ key: j.access_token, until: Date.now() + (j.expires_in - 60) * 1000 }));
      draw('✓ Connected. Now save a photo.');
    }).catch(function (e) { draw('Sign-in failed: ' + e.message, true); });
}
function graph(url, opt) {
  opt = opt || {}; opt.headers = Object.assign({ Authorization: 'Bearer ' + token() }, opt.headers || {});
  return fetch(url, opt).then(function (r) {
    if (r.status === 204) return {};
    return r.json().catch(function () { return {}; }).then(function (j) {
      if (!r.ok) throw new Error(r.status + ' ' + ((j.error && (j.error.code + ': ' + j.error.message)) || r.statusText));
      return j;
    });
  });
}
function save(file) {
  if (!file) return; say('Saving…'); out.textContent = '';
  // OneDrive keeps the photo exactly as taken. Small upload: under 4 MB only, so a big one is made smaller here.
  (file.size < 4e6 ? Promise.resolve(file) : createImageBitmap(file).then(function (i) {
    var k = 2400 / Math.max(i.width, i.height), c = document.createElement('canvas'); c.width = i.width * k; c.height = i.height * k; c.getContext('2d').drawImage(i, 0, 0, c.width, c.height);
    return new Promise(function (ok) { c.toBlob(ok, 'image/jpeg', .9); });
  })).then(function (body) {
    return graph(ROOT + ':/' + NAME + ':/content', { method: 'PUT', headers: { 'Content-Type': body.type || 'image/jpeg' }, body: body });
  }).then(read).catch(function (e) { say('Saving failed: ' + e.message, true); });
}
function read() {
  say('Reading it back from OneDrive…');
  return graph(ROOT + ':/' + NAME).then(function (j) {
    var u = j['@microsoft.graph.downloadUrl']; if (!u) throw new Error('no download address');
    return fetch(u).then(function (r) { if (!r.ok) throw new Error(r.status + ' while reading'); return r.blob(); }).then(function (b) {
      out.textContent = ''; var i = document.createElement('img'); i.alt = 'Your photo, read back from OneDrive'; i.style.maxWidth = '100%'; i.style.maxHeight = '50vh'; i.src = URL.createObjectURL(b); out.appendChild(i);
      var p = document.createElement('p'), a = document.createElement('a'); a.href = j.webUrl; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'See it in your OneDrive'; p.appendChild(a); out.appendChild(p);
      say('✓ It works. The picture below came from your OneDrive (' + Math.round(b.size / 1000) + ' KB).');
    });
  });
}
function draw(msg, bad) {
  row.textContent = ''; say(msg || (token() ? '✓ Connected.' : 'Connect your uwp.edu OneDrive. The site can use one folder only: Apps/BIOS102.'), bad);
  if (!token()) { row.appendChild(btn('Connect my OneDrive', connect, 'go')); return; }
  var pick = document.createElement('input'); pick.type = 'file'; pick.accept = 'image/*'; pick.hidden = true; pick.onchange = function () { save(pick.files[0]); pick.value = ''; };
  row.appendChild(pick);
  row.appendChild(btn('📷 Save a photo to OneDrive', function () { pick.click(); }, 'go'));
  row.appendChild(btn('Read it again', function () { read().catch(function (e) { say('Reading failed: ' + e.message, true); }); }));
  row.appendChild(btn('Delete the test photo', function () { graph(ROOT + ':/' + NAME, { method: 'DELETE' }).then(function () { out.textContent = ''; say('Deleted from OneDrive.'); }).catch(function (e) { say('Delete failed: ' + e.message, true); }); }, 'soft'));
  row.appendChild(btn('Disconnect', function () { sessionStorage.removeItem(TOK); out.textContent = ''; draw(); }, 'soft'));
}
if (returning) finish(); else draw();
})();
