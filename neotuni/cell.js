/* The living cell from the question screens, for every screen after them. */
(function () {
  'use strict';
  var x, sprites = {}, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function glow(c) {
    if (sprites[c]) return sprites[c];
    var s = document.createElement('canvas'); s.width = s.height = 64;
    var g = s.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, '#ffffff'); r.addColorStop(0.16, c); r.addColorStop(0.42, c + '44'); r.addColorStop(1, c + '00');
    g.fillStyle = r; g.fillRect(0, 0, 64, 64);
    return (sprites[c] = s);
  }
  function dot(px, py, size, c, a) { x.globalAlpha = a; x.drawImage(glow(c), px - size, py - size, size * 2, size * 2); }

  function membrane(c, t, k, wob) {
    var p = [], n = 22, i;
    for (i = 0; i < n; i++) {
      var a = i / n * Math.PI * 2, w = 1 + wob * Math.sin(a * 3 + t) + wob * 0.6 * Math.sin(a * 5 - t * 1.4);
      p.push([c.x + Math.cos(a) * c.rx * k * w, c.y + Math.sin(a) * c.ry * k * w]);
    }
    x.beginPath(); x.moveTo((p[0][0] + p[n - 1][0]) / 2, (p[0][1] + p[n - 1][1]) / 2);
    for (i = 0; i < n; i++) { var q = p[(i + 1) % n]; x.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + q[0]) / 2, (p[i][1] + q[1]) / 2); }
    x.closePath();
  }
  // a eukaryotic cell, drawn faintly so your own words stay in front
  function oval(px, py, a, b, rot, al, fill) {
    x.beginPath(); x.ellipse(px, py, a, b, rot, 0, 7);
    if (fill) { x.globalAlpha = al * fill; x.fill(); }
    x.globalAlpha = al; x.stroke();
  }
  function organelles(c, t, beat, fed) {
    var u = Math.min(c.rx, c.ry), nr = u * 0.25 * beat, A = c.a * (c.dim || 1), i, k;
    var X = function (f) { return c.x + c.rx * f; }, Y = function (f) { return c.y + c.ry * f; };
    x.strokeStyle = c.c; x.fillStyle = c.c; x.lineWidth = 1.2; x.lineCap = 'round';
    // nucleus: double envelope, chromatin, nucleolus
    dot(c.x, c.y, nr * 1.8, c.c, A * (fed ? 0.14 : 0.4));
    oval(c.x, c.y, nr, nr * 0.9, 0.3, A * 0.55, 0.14); oval(c.x, c.y, nr * 1.08, nr * 0.98, 0.3, A * 0.28);
    for (i = 0; i < 5; i++) {
      var h = i * 1.9 + t * 0.12;
      x.globalAlpha = A * 0.3; x.beginPath(); x.moveTo(c.x + Math.cos(h) * nr * 0.65, c.y + Math.sin(h) * nr * 0.55);
      x.bezierCurveTo(c.x + Math.cos(h + 1) * nr * 0.2, c.y, c.x, c.y + Math.sin(h + 2) * nr * 0.5, c.x + Math.cos(h + 2.6) * nr * 0.6, c.y + Math.sin(h + 2.6) * nr * 0.6); x.stroke();
    }
    dot(c.x + nr * 0.28, c.y - nr * 0.22, nr * 0.34, c.c, A * 0.55);
    // rough endoplasmic reticulum, studded with ribosomes
    for (k = 0; k < 3; k++) {
      var rr = nr * (1.38 + k * 0.27);
      x.globalAlpha = A * (0.36 - k * 0.07); x.beginPath();
      for (i = 0; i <= 26; i++) {
        var a = 2.1 + i / 26 * 2.5, w = rr + Math.sin(i * 1.1 + t * 0.9 + k) * nr * 0.07;
        var px = c.x + Math.cos(a) * w, py = c.y + Math.sin(a) * w * 0.92;
        if (i) x.lineTo(px, py); else x.moveTo(px, py);
      }
      x.stroke();
      for (i = 1; i < 26; i += 3) { var b = 2.1 + i / 26 * 2.5; x.globalAlpha = A * 0.5; x.beginPath(); x.arc(c.x + Math.cos(b) * (rr + 4), c.y + Math.sin(b) * (rr + 4) * 0.92, 1.4, 0, 7); x.fill(); }
    }
    // Golgi: a stack of curved sacs with vesicles budding off
    var gx = X(0.46), gy = Y(0.47);
    for (i = 0; i < 5; i++) {
      x.globalAlpha = A * 0.42; x.lineWidth = 2.6; x.beginPath();
      x.arc(gx - u * 0.1, gy - u * 0.16, u * 0.14 + i * u * 0.032, 0.35 + i * 0.03, 1.45 - i * 0.03); x.stroke();
    }
    x.lineWidth = 1.2;
    for (i = 0; i < 4; i++) oval(gx + Math.cos(t * 0.5 + i * 1.7) * u * 0.14, gy + Math.sin(t * 0.4 + i * 2.1) * u * 0.08, 2.5 + i % 3, 2.5 + i % 3, 0, A * 0.45, 0.4);
    // mitochondria with their folded inner membrane
    [[-0.52, -0.46, 0.7], [0.55, -0.4, -0.6], [-0.55, 0.48, -0.25], [0.04, 0.72, 0.08], [0.12, -0.72, -0.12]].forEach(function (m, j) {
      var mx = X(m[0]) + Math.sin(t * 0.5 + j) * 3, my = Y(m[1]) + Math.cos(t * 0.45 + j * 2) * 3, L = u * 0.12, T = u * 0.055, rot = m[2] + Math.sin(t * 0.3 + j) * 0.1;
      oval(mx, my, L, T, rot, A * 0.42, 0.12);
      x.save(); x.translate(mx, my); x.rotate(rot); x.globalAlpha = A * 0.36; x.beginPath();
      for (var s = 0; s <= 8; s++) { var sx = -L * 0.72 + s * L * 0.18, sy = (s % 2 ? 1 : -1) * T * 0.55; if (s) x.lineTo(sx, sy); else x.moveTo(sx, sy); }
      x.stroke(); x.restore();
    });
    // lysosomes, and the pair of centrioles
    [[0.66, 0.08], [-0.68, 0.04], [-0.24, 0.6]].forEach(function (l, j) { var lx = X(l[0]), ly = Y(l[1]) + Math.sin(t * 0.7 + j * 2) * 3; oval(lx, ly, u * 0.035, u * 0.035, 0, A * 0.38, 0.22); dot(lx + 2, ly - 1, 5, c.c, A * 0.4); });
    var qx = X(0.3), qy = Y(-0.24), q = u * 0.055;
    for (i = -1; i <= 1; i++) { x.globalAlpha = A * 0.46; x.beginPath(); x.moveTo(qx - q, qy + i * 3); x.lineTo(qx + q * 0.4, qy + i * 3); x.moveTo(qx + q * 0.9 + i * 3, qy - q * 0.5); x.lineTo(qx + q * 0.9 + i * 3, qy + q * 0.9); x.stroke(); }
  }

  function drawCell(c, t, fed) {
    if (c.a < 0.02) return;
    var i, beat = 1 + 0.025 * Math.sin(t * 2.4);
    // halo
    // an oval halo that fades out before the canvas ends, so no edges show
    x.save(); x.translate(c.x, c.y); x.scale(c.rx * 1.12, c.ry * 1.12);
    var g = x.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, c.c + '38'); g.addColorStop(0.75, c.c + '12'); g.addColorStop(1, c.c + '00');
    x.globalAlpha = c.a; x.fillStyle = g; x.beginPath(); x.arc(0, 0, 1, 0, 7); x.fill(); x.restore();
    // cilia, beating round the edge
    x.strokeStyle = c.c; x.lineWidth = 1.4; x.globalAlpha = c.a * 0.6; x.beginPath();
    var hairs = Math.round((c.rx + c.ry) / 5);
    for (i = 0; i < hairs; i++) {
      var a = i / hairs * Math.PI * 2, s = Math.sin(t * 3 + i * 0.55) * 0.07, len = 10 + 5 * Math.sin(i * 1.7 + t);
      x.moveTo(c.x + Math.cos(a) * c.rx, c.y + Math.sin(a) * c.ry);
      x.quadraticCurveTo(c.x + Math.cos(a + s) * (c.rx + len * 0.6), c.y + Math.sin(a + s) * (c.ry + len * 0.6), c.x + Math.cos(a - s) * (c.rx + len), c.y + Math.sin(a - s) * (c.ry + len));
    }
    x.stroke();
    // membrane: a soft wide stroke under a bright thin one
    membrane(c, t, 1, 0.028); x.globalAlpha = c.a * 0.09; x.fillStyle = c.c; x.fill();
    x.globalAlpha = c.a * 0.16; x.lineWidth = 14; x.stroke(); x.globalAlpha = c.a * 0.95; x.lineWidth = 2.4; x.stroke();
    membrane(c, -t * 0.7, 0.92, 0.022); x.globalAlpha = c.a * 0.35; x.lineWidth = 1; x.stroke();
    // streaming cytoplasm
    for (i = 0; i < 46; i++) {
      var o = i * 2.39996 + t * (0.08 + (i % 5) * 0.025) * (i % 2 ? 1 : -1), d = 0.18 + ((i * 37) % 70) / 100;
      dot(c.x + Math.cos(o) * c.rx * d, c.y + Math.sin(o) * c.ry * d, 2.2 + (i % 4), c.c, c.a * 0.4);
    }
    organelles(c, t, beat, fed);
    x.strokeStyle = c.c;
  }

  window.NCELL = {
    draw: function (g, c, t) { x = g; drawCell(c, t, false); x.globalAlpha = 1; },
    /* a canvas filling host, behind its other children; spec(W, H) gives the cells every frame */
    on: function (host, spec) {
      var cv = document.createElement('canvas'); cv.className = 'cellbg'; cv.setAttribute('aria-hidden', 'true'); host.prepend(cv);
      var g = cv.getContext('2d');
      (function frame(ms) {
        if (ms && !cv.isConnected) return;
        var d = Math.min(1.5, devicePixelRatio || 1), W = host.clientWidth, H = host.clientHeight, t = still ? 4 : (ms || 0) / 1000;
        if (cv.width !== Math.round(W * d) || cv.height !== Math.round(H * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); }
        g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H); g.globalCompositeOperation = 'lighter';
        spec(W, H).forEach(function (c, i) { c.a = c.a || 1; window.NCELL.draw(g, c, t + i * 2); });
        if (!still) requestAnimationFrame(frame);
      })(0);
    }
  };
})();
