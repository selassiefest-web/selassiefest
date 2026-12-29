/* The student's specimen photos, kept on this device until their own OneDrive has the original. Used by the lab stations and by My Slides.
   OneDrive: Apps/BIOS102/Week 01 - Bacteria/Oscillatoria 2027-02-04 094205.jpg */
window.Slides = (function () {
  'use strict';
  var opened, busy = false, watch = null, said = '';
  function open() {
    return opened = opened || new Promise(function (ok, no) {
      var req = indexedDB.open('bios102slides', 1);
      req.onupgradeneeded = function () { req.result.createObjectStore('photos', { keyPath: 'id', autoIncrement: true }); };
      req.onsuccess = function () { ok(req.result); };
      req.onerror = function () { no(new Error('This browser does not let the page store photos.')); };
    });
  }
  function run(mode, call) {   // one request on the photo store
    return open().then(function (db) {
      return new Promise(function (ok, no) {
        var r = call(db.transaction('photos', mode).objectStore('photos'));
        r.onsuccess = function () { ok(r.result); };
        r.onerror = function () { no(r.error); };
      });
    });
  }
  function me() { try { return String(JSON.parse(localStorage.getItem('bios102_session')).email || '').toLowerCase(); } catch (e) { return ''; } }
  function path(p) {
    var d = new Date(p.taken), two = function (n) { return ('0' + n).slice(-2); }, clean = function (t) { return String(t).replace(/["*:<>?\/\\|#%]/g, ' ').trim(); };
    var ext = { 'image/png': 'png', 'image/heic': 'heic', 'image/heif': 'heif', 'image/webp': 'webp' }[p.orig.type] || 'jpg';
    var week = WEEKS.filter(function (w) { return w.n === p.w; })[0];
    return 'Week ' + two(p.w) + ' - ' + clean(week.short) + '/' + clean(p.name) + ' ' + d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate()) + ' ' + two(d.getHours()) + two(d.getMinutes()) + two(d.getSeconds()) + '.' + ext;
  }
  function tell(text) { said = text; if (watch) watch(text); }
  // every photo of this student that is still waiting goes up, one at a time
  function send() {
    if (busy || !window.Cloud || !Cloud.connected()) return;
    busy = true;
    run('readonly', function (s) { return s.getAll(); }).then(function (list) {
      // never put one student's photo in another student's OneDrive
      var next = list.filter(function (p) { return p.orig && (!p.owner || p.owner === me()); })[0];
      if (!next) { busy = false; return; }
      return Cloud.upload(path(next), next.orig).then(function (item) {
        next.cloud = item.webUrl || 'saved'; delete next.orig;
        // a photo removed while it was going up stays removed
        return run('readonly', function (s) { return s.get(next.id); }).then(function (has) { if (has) return run('readwrite', function (s) { return s.put(next); }); });
      }).then(function () { busy = false; tell(''); send(); });
    }).catch(function (e) { busy = false; tell('Not saved to OneDrive yet (' + e.message + '). Your photo is safe on this device.'); });
  }
  // the small copy is for the page; the untouched original waits here until OneDrive has it
  function add(w, file, name) {
    return new Promise(function (ok, no) {
      var url = URL.createObjectURL(file), img = new Image();
      img.onload = function () {
        var k = Math.min(1, 1200 / Math.max(img.width, img.height)), c = document.createElement('canvas');
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        run('readwrite', function (s) { return s.add({ w: w, name: name, data: c.toDataURL('image/jpeg', 0.82), orig: file, taken: Date.now(), owner: me() }); })
          .then(function () { tell(''); ok(); send(); }, function () { no(new Error('This device is full, so the photo was not kept.')); });
      };
      img.onerror = function () { URL.revokeObjectURL(url); no(new Error('That file is not a picture this browser can open.')); };
      img.src = url;
    });
  }
  addEventListener('online', send);
  return {
    add: add, send: send, said: function () { return said; }, onChange: function (f) { watch = f; },
    list: function () { return run('readonly', function (s) { return s.getAll(); }); },
    remove: function (id) { return run('readwrite', function (s) { return s.delete(id); }); }
  };
})();
