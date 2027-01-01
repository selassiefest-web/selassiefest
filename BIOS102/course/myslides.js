/* The student's specimen photos, kept on this device only. Used by the lab stations, by My Slides and by the
   comparison table's download button. Nothing here is sent anywhere. Photos kept under an earlier sign-in still show. */
window.Slides = (function () {
  'use strict';
  var opened;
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
  // the small copy is for the page; the untouched original is kept for the download
  function add(w, file, name) {
    return new Promise(function (ok, no) {
      var url = URL.createObjectURL(file), img = new Image();
      img.onload = function () {
        var k = Math.min(1, 1200 / Math.max(img.width, img.height)), c = document.createElement('canvas');
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        run('readwrite', function (s) { return s.add({ w: w, name: name, data: c.toDataURL('image/jpeg', 0.82), orig: file, taken: Date.now() }); })
          .then(function () { ok(); }, function () { no(new Error('This device is full, so the photo was not kept.')); });
      };
      img.onerror = function () { URL.revokeObjectURL(url); no(new Error('That file is not a picture this browser can open.')); };
      img.src = url;
    });
  }

  // ---- Download my photos: one .zip file (stored, not compressed: photos already are) ----
  function fromData(data) {
    var at = data.indexOf(','), raw = atob(data.slice(at + 1)), bytes = new Uint8Array(raw.length);
    for (var i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
    return new Blob([bytes], { type: data.slice(5, data.indexOf(';')) });
  }
  function clean(t) { return String(t || 'Photo').replace(/["*:<>?\/\\|#%]/g, ' ').trim(); }
  function two(n) { return ('0' + n).slice(-2); }
  function ext(blob) { return { 'image/png': 'png', 'image/heic': 'heic', 'image/heif': 'heif', 'image/webp': 'webp', 'image/gif': 'gif' }[blob.type] || 'jpg'; }
  // My Slides photos, then the ones in the comparison tables saved on this device
  function files() {
    return run('readonly', function (s) { return s.getAll(); }).catch(function () { return []; }).then(function (list) {
      var out = list.map(function (p) {
        var d = new Date(p.taken || Date.now()), blob = p.orig || fromData(p.data);
        var week = (typeof WEEKS === 'undefined' ? [] : WEEKS).filter(function (w) { return w.n === p.w; })[0];
        return { name: 'Week ' + two(p.w) + (week ? ' - ' + clean(week.short) : '') + '/' + clean(p.name) + ' ' + d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate()) + ' ' + two(d.getHours()) + two(d.getMinutes()) + two(d.getSeconds()), blob: blob };
      });
      var tables = [];
      try { tables = JSON.parse(localStorage.getItem('bios102_tables') || '[]'); } catch (e) { /* unreadable: skip */ }
      tables.forEach(function (t) {
        (t.rows || []).forEach(function (r) {
          (r.photoPaths || []).forEach(function (u) {
            if (/^data:image\//.test(u)) out.push({ name: 'Comparison tables/' + clean(r.label), blob: fromData(u) });
          });
        });
      });
      var seen = {};
      out.forEach(function (f) {
        var e = ext(f.blob), n = (seen[f.name + e] = (seen[f.name + e] || 0) + 1);
        f.name += (n > 1 ? ' (' + n + ')' : '') + '.' + e;
      });
      return out;
    });
  }
  var CRC = (function () { var t = [], n, c, k; for (n = 0; n < 256; n++) { c = n; for (k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc(b) { var c = 0xFFFFFFFF; for (var i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  function head(size, fields) {   // fields: [offset, bytes, value], little-endian
    var v = new DataView(new ArrayBuffer(size));
    fields.forEach(function (f) { if (f[1] === 2) v.setUint16(f[0], f[2], true); else v.setUint32(f[0], f[2], true); });
    return new Uint8Array(v.buffer);
  }
  function zip(list) {
    return Promise.all(list.map(function (f) { return f.blob.arrayBuffer(); })).then(function (bufs) {
      var parts = [], index = [], at = 0, size = 0;
      list.forEach(function (f, i) {
        var body = new Uint8Array(bufs[i]), name = new TextEncoder().encode(f.name), sum = crc(body);
        var common = function (o) { return [[o, 2, 20], [o + 2, 2, 0x800], [o + 6, 4, 0x00210000], [o + 10, 4, sum], [o + 14, 4, body.length], [o + 18, 4, body.length], [o + 22, 2, name.length]]; };
        parts.push(head(30, [[0, 4, 0x04034b50]].concat(common(4))), name, body);
        index.push(head(46, [[0, 4, 0x02014b50], [4, 2, 20], [42, 4, at]].concat(common(6))), name);
        at += 30 + name.length + body.length;
        size += 46 + name.length;
      });
      var end = head(22, [[0, 4, 0x06054b50], [8, 2, list.length], [10, 2, list.length], [12, 4, size], [16, 4, at]]);
      return new Blob(parts.concat(index, [end]), { type: 'application/zip' });
    });
  }
  // resolves to how many photos went into the file
  function download() {
    return files().then(function (list) {
      if (!list.length) return 0;
      return zip(list).then(function (blob) {
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob); a.download = 'my-bios102-photos.zip';
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 60000);
        return list.length;
      }, function () { throw new Error('The photos could not be packed on this device.'); });
    });
  }
  return {
    add: add, download: download,
    list: function () { return run('readonly', function (s) { return s.getAll(); }); },
    remove: function (id) { return run('readwrite', function (s) { return s.delete(id); }); }
  };
})();
