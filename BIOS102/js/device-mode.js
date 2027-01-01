/* Signed out, a tool keeps its work in this browser under one device key. This offers to bring over work saved
   on this device under an earlier sign-in (the old key holds the address; only a shortened form is shown).
   Nothing here is sent anywhere. */
(function () {
  'use strict';
  var FLAG = 'bios102device.adopt.';
  function signedIn() {
    try { var s = JSON.parse(localStorage.getItem('bios102_session') || 'null'); return !!(s && s.sessionToken); } catch (e) { return false; }
  }
  function short(email) { var p = email.split('@'); return p[0].slice(0, 2) + '…@' + p.slice(1).join('@'); }
  // o: { key: device key, prefix, suffix: around the address in an old key, before: element the notice goes above }
  function offer(o) {
    var old;
    try {
      if (localStorage.getItem(FLAG + o.key) !== null) return;
      var end = o.suffix || '';
      old = Object.keys(localStorage).filter(function (k) {
        return k.indexOf(o.prefix) === 0 && k.slice(k.length - end.length) === end && k.indexOf('@') > 0;
      });
    } catch (e) { return; }
    if (!old.length || !o.before) return;
    var box = document.createElement('div');
    box.setAttribute('role', 'region');
    box.setAttribute('aria-label', 'Saved work on this device');
    box.style.cssText = 'margin:8px;padding:10px 12px;border:2px solid #edbb2e;border-radius:10px;background:#fff8df;color:#17241f;font:16px/1.4 system-ui,sans-serif';
    var p = document.createElement('p');
    p.style.margin = '0 0 8px';
    p.textContent = 'Work saved under an earlier sign-in is on this device. Is it yours?';
    box.appendChild(p);
    function button(text, act) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = text;
      b.style.cssText = 'margin:0 8px 6px 0;min-height:44px;padding:4px 14px;border:1px solid #1b4d3e;border-radius:8px;background:#fff;color:#1b4d3e;font:700 15px system-ui,sans-serif;cursor:pointer';
      b.onclick = act;
      box.appendChild(b);
    }
    old.forEach(function (k) {
      button('Use the work from ' + short(k.slice(o.prefix.length, k.length - (o.suffix || '').length)), function () {
        if (localStorage.getItem(o.key) !== null && !window.confirm('Replace what you have done here without signing in?')) return;
        try {
          localStorage.setItem(o.key, localStorage.getItem(k));
          localStorage.setItem(FLAG + o.key, k);
        } catch (e) { p.textContent = 'This browser would not save it. Your old work is unchanged.'; return; }
        // pages that save as they close must not write over what was just brought in
        window.DeviceMode.adopted = true;
        location.reload();
      });
    });
    button('Do not use it', function () {
      try { localStorage.setItem(FLAG + o.key, 'no'); } catch (e) { /* private window */ }
      box.remove();
    });
    o.before.parentNode.insertBefore(box, o.before);
  }
  // "Erase" also removes the old copy that was brought over, so it does not stay on a shared computer
  function forget(key) {
    try {
      var from = localStorage.getItem(FLAG + key);
      if (from && from !== 'no') localStorage.removeItem(from);
    } catch (e) { /* ignore */ }
  }
  window.DeviceMode = { signedIn: signedIn, offer: offer, forget: forget, adopted: false };
})();
