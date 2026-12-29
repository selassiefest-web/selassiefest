/* The student's own photo under the sketch pad, to draw and label on (BIOS101's shared/lab/photo.js). The copy under the drawing is made small here, on the device,
 * so it can follow the account. kept(file): the untouched original, for My Slides. LabPhoto(slot, pad, name, kept). */
(function () {
'use strict';
var W = 1200, H = 720, MOST = 36000, BIG = 40e6;
var apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
var phone = !!(window.matchMedia && matchMedia('(pointer: coarse)').matches);
document.head.insertAdjacentHTML('beforeend', '<style>.ph-bar{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:6px 0}body .ph-bar button{min-height:44px;margin:0;padding:4px 12px;border:2px solid #1b4d3e;border-radius:8px;background:#fff;color:#000;font:inherit;font-weight:700;cursor:pointer}body .ph-bar button.main{background:#1b4d3e;color:#fff}.ph-bar p{flex:1 1 100%;margin:0;color:#000}.ph-bar [hidden]{display:none!important}@media print{.ph-bar{display:none!important}}</style>');
function fit(img, turn, zoom) {   // the whole photo stands in the middle, with white room for the labels
  var w = img.naturalWidth, h = img.naturalHeight, side = turn % 2, c = document.createElement('canvas'), x, q = .85, k, s;
  for (k = 1; k > .3; k *= .8) {
    c.width = Math.round(W * k); c.height = Math.round(H * k); x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high';
    var z = Math.min(c.width / (side ? h : w), c.height / (side ? w : h)) * zoom;
    x.translate(c.width / 2, c.height / 2); x.rotate(turn * Math.PI / 2); x.drawImage(img, -w * z / 2, -h * z / 2, w * z, h * z);
    for (q = .85; q > .5; q -= .1) { s = c.toDataURL('image/jpeg', q); if (s.length <= MOST) return s; }
  }
  return s;
}
function whole(img, turn) {   // the photo in its own form, 1200 on its long side at most: { src, w, h }
  var w = img.naturalWidth, h = img.naturalHeight, side = turn % 2, c = document.createElement('canvas'), k, z, q, s;
  for (k = 1200; k > 400; k *= .8) {
    z = Math.min(1, k / Math.max(w, h)); c.width = Math.round((side ? h : w) * z); c.height = Math.round((side ? w : h) * z); var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high';
    x.translate(c.width / 2, c.height / 2); x.rotate(turn * Math.PI / 2); x.drawImage(img, -w * z / 2, -h * z / 2, w * z, h * z);
    for (q = .85; q > .5; q -= .1) { s = c.toDataURL('image/jpeg', q); if (s.length <= MOST) return { src: s, w: c.width, h: c.height }; }
  }
  return { src: s, w: c.width, h: c.height };
}
function accept(n) { n.accept = apple ? 'image/jpeg,image/png' : n.getAttribute('data-in') === 'take' ? 'image/*' : 'image/*,.heic,.heif'; }
function open(f, say, done) {   // done gets the picture; everything that goes wrong is said in plain words
  if (!f) return;
  var heic = /hei[cf]/i.test(f.type + ' ' + f.name);
  if (!heic && f.type && !/^image\//.test(f.type)) return say('That file is not a photo. Choose a photo.');
  if (f.size > BIG) return say('This photo is too big. Take a screenshot of it, and choose the screenshot.');
  say('Opening the photo…');
  var u = URL.createObjectURL(f), i = new Image();
  i.onload = function () { if (Math.min(i.naturalWidth, i.naturalHeight) < 200) { URL.revokeObjectURL(u); return say('This photo is too small to see anything. Choose a larger one.'); } done(i); URL.revokeObjectURL(u); };
  i.onerror = function () { URL.revokeObjectURL(u); say(heic ? 'This computer cannot open an iPhone HEIC photo. Open this page on your iPhone and add it there. Or take a screenshot of the photo, and send yourself the screenshot.' : 'This photo did not open. Try another one, or a screenshot of it.'); };
  i.src = u;
}
window.LabPhoto = function (slot, pad, name, kept) {
  var img = null, turn = 0, zoom = 1, bar = document.createElement('div'); bar.className = 'ph-bar';
  bar.innerHTML = (phone ? '<button type="button" class="main" data-ph="take">📷 Take a photo</button>' : '') + '<button type="button" class="' + (phone ? '' : 'main') + '" data-ph="pick">🖼 Choose a photo</button>' +
    '<button type="button" data-ph="turn">↻ Turn</button><button type="button" data-ph="in">＋ Bigger</button><button type="button" data-ph="out">－ Smaller</button><button type="button" data-ph="off">Remove photo</button>' +
    '<input type="file" hidden data-in="take" capture="environment" aria-label="Take a photo"><input type="file" hidden data-in="pick" aria-label="Choose a photo"><p role="status"></p>';
  slot.insertBefore(bar, slot.firstChild);
  function b(k) { return bar.querySelector('[data-ph="' + k + '"]'); }
  function say(t) { bar.querySelector('p').textContent = t; }
  function show() {
    var on = !!pad.data().base; if (!on) img = null;
    ['turn', 'in', 'out'].forEach(function (k) { b(k).hidden = !(on && img); }); b('off').hidden = !on; b('in').disabled = zoom > 3; b('out').disabled = zoom <= 1;
  }
  function put(first) { pad.photo(fit(img, turn, zoom), !first); show(); }
  function take(f) { open(f, say, function (i) { img = i; turn = 0; zoom = 1; put(true); say('Your photo is in. Draw on it and label it.'); if (kept) kept(f, say); }); }
  bar.querySelectorAll('input').forEach(function (n) { accept(n); n.onchange = function (e) { e.stopPropagation(); var f = n.files[0]; take(f); n.value = ''; }; });
  bar.onclick = function (e) {
    var k = e.target.closest('[data-ph]'); if (!k) return; k = k.getAttribute('data-ph');
    if (k === 'take' || k === 'pick') return bar.querySelector('[data-in="' + k + '"]').click();
    if (k === 'off') { pad.photo(null); show(); return say('The photo is off the drawing. ↶ Undo brings it back.'); }
    if (k === 'turn') turn = (turn + 1) % 4; if (k === 'in') zoom *= 1.25; if (k === 'out') zoom = Math.max(1, zoom / 1.25);
    put(false);
  };
  say('Photograph your own ' + name + ' through the microscope or at the bench, then label it.'); show();
  return show;
};
})();
