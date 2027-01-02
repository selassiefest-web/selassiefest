/* NOETUNI: one living form that matures. The same points of light reshape each semester:
   cell, dividing, cluster, DNA, neuron, heart, brain, a whole person, then the graduate. */
(function () {
  'use strict';
  var TAU = Math.PI * 2;
  var COLORS = ['#2ceaa3', '#2fe6c4', '#3fd8ee', '#55b4ff', '#8a92ff', '#c77dff', '#ff7aa2', '#ffb13d', '#ffd66b'];

  function rnd(a, b) { return a + Math.random() * (b - a); }
  // points on a sphere's shell (mostly) and in its nucleus, so a cell turns in depth
  function ball(out, n, x, y, r, core) {
    for (var i = 0; i < n; i++) {
      var u = rnd(-1, 1), a = rnd(0, TAU), s = Math.sqrt(1 - u * u), nucleus = core && Math.random() < 0.22;
      var k = nucleus ? r * 0.3 * Math.cbrt(Math.random()) : r * (Math.random() < 0.82 ? 1 : Math.cbrt(Math.random()));
      out.push([x + s * Math.cos(a) * k, y + u * k, s * Math.sin(a) * k, nucleus ? 1 : 0]);
    }
  }
  // flat drawings, sampled into points with a little depth
  function sample(n, draw, edge) {
    var c = document.createElement('canvas'), S = 260; c.width = c.height = S;
    var x = c.getContext('2d', { willReadFrequently: true });
    x.translate(S / 2, S / 2); x.scale(S / 2.3, S / 2.3); x.strokeStyle = x.fillStyle = '#fff'; x.lineCap = x.lineJoin = 'round';
    draw(x);
    var d = x.getImageData(0, 0, S, S).data, on = [], rim = [], out = [], i;
    for (i = 3; i < d.length; i += 4) if (d[i] > 120) { on.push((i - 3) / 4); if (edge && (d[i - 8] < 120 || d[i + 8] < 120 || d[i - S * 8] < 120 || d[i + S * 8] < 120)) rim.push((i - 3) / 4); }
    var lined = edge ? Math.floor(n * edge) : 0;
    for (i = 0; i < n; i++) {
      var list = i < lined ? rim : on, many = i < lined ? lined : n - lined, p = list[Math.floor(((i < lined ? i : i - lined) + Math.random()) * list.length / many) % list.length];
      out.push([((p % S) - S / 2) / (S / 2.3), (Math.floor(p / S) - S / 2) / (S / 2.3), rnd(-0.07, 0.07) * (i < lined ? 0.2 : 1), 0]);
    }
    return out;
  }
  function line(x, w, pts) { x.lineWidth = w; x.beginPath(); x.moveTo(pts[0], pts[1]); for (var i = 2; i < pts.length; i += 4) x.quadraticCurveTo(pts[i], pts[i + 1], pts[i + 2], pts[i + 3]); x.stroke(); }
  function disc(x, cx, cy, r) { x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill(); }
  function branch(x, px, py, a, len, w, depth) {
    var nx = px + Math.cos(a) * len, ny = py + Math.sin(a) * len;
    line(x, w, [px, py, (px + nx) / 2 - Math.sin(a) * len * 0.18, (py + ny) / 2 + Math.cos(a) * len * 0.18, nx, ny]);
    if (depth) { branch(x, nx, ny, a - 0.55, len * 0.72, w * 0.68, depth - 1); branch(x, nx, ny, a + 0.5, len * 0.68, w * 0.68, depth - 1); } else disc(x, nx, ny, w * 1.5);
  }
  function person(x) {
    disc(x, 0, -0.5, 0.17);
    x.beginPath(); x.moveTo(-0.27, -0.24); x.quadraticCurveTo(0, -0.34, 0.27, -0.24); x.quadraticCurveTo(0.2, 0.08, 0.15, 0.32); x.lineTo(-0.15, 0.32); x.quadraticCurveTo(-0.2, 0.08, -0.27, -0.24); x.fill();
    line(x, 0.1, [-0.24, -0.2, -0.52, -0.2, -0.66, -0.6]); line(x, 0.1, [0.24, -0.2, 0.52, -0.2, 0.66, -0.6]);
    line(x, 0.13, [-0.09, 0.3, -0.16, 0.6, -0.2, 0.94]); line(x, 0.13, [0.09, 0.3, 0.16, 0.6, 0.2, 0.94]);
  }
  // the graduate: gown with its folds left dark, hood, cap, tassel and a rolled diploma
  function graduate(x) {
    disc(x, 0, -0.47, 0.16);
    x.beginPath(); x.moveTo(-0.14, -0.28); x.bezierCurveTo(-0.36, -0.24, -0.42, -0.04, -0.46, 0.2); x.lineTo(-0.56, 0.82); x.quadraticCurveTo(0, 0.96, 0.56, 0.82); x.lineTo(0.46, 0.2); x.bezierCurveTo(0.42, -0.04, 0.36, -0.24, 0.14, -0.28); x.quadraticCurveTo(0, -0.18, -0.14, -0.28); x.fill();
    line(x, 0.17, [-0.3, -0.14, -0.6, -0.02, -0.6, 0.3]); line(x, 0.17, [0.3, -0.14, 0.58, -0.22, 0.66, -0.5]);
    disc(x, -0.6, 0.38, 0.07); disc(x, 0.68, -0.58, 0.07);
    x.save(); x.translate(0.7, -0.64); x.rotate(-0.5); x.fillRect(-0.2, -0.045, 0.4, 0.09); x.restore();
    x.beginPath(); x.moveTo(0, -0.9); x.lineTo(0.38, -0.73); x.lineTo(0, -0.58); x.lineTo(-0.38, -0.73); x.closePath(); x.fill();
    x.globalCompositeOperation = 'destination-out';
    line(x, 0.035, [-0.1, -0.22, -0.06, 0.1, 0, 0.18]); line(x, 0.035, [0.1, -0.22, 0.06, 0.1, 0, 0.18]); line(x, 0.028, [0, 0.18, 0.01, 0.5, 0, 0.9]);
    line(x, 0.026, [-0.22, 0.16, -0.27, 0.5, -0.34, 0.86]); line(x, 0.026, [0.22, 0.16, 0.27, 0.5, 0.34, 0.86]);
    x.globalCompositeOperation = 'source-over';
    line(x, 0.028, [0, -0.74, -0.28, -0.72, -0.31, -0.46]); disc(x, -0.31, -0.42, 0.05);
  }
  var SHAPES = [
    function (n) { // one cell, with its cilia
      var o = [], i, hairs = Math.floor(n * 0.14);
      ball(o, n - hairs, 0, 0, 0.62, true);
      for (i = 0; i < hairs; i++) { var a = (i % 46) / 46 * TAU, k = 0.66 + Math.random() * 0.16, b = a + (k - 0.66) * 1.1; o.push([Math.cos(b) * k, Math.sin(b) * k, 0, 2]); }
      return o;
    },
    function (n) { var o = [], i; ball(o, n * 0.46 | 0, -0.4, 0, 0.44, true); ball(o, n * 0.46 | 0, 0.4, 0, 0.44, true); for (i = o.length; i < n; i++) { var t = rnd(-1, 1); o.push([t * 0.4, Math.sin(rnd(0, TAU)) * 0.22 * (1 - t * t), 0, 2]); } return o; },
    function (n) { var o = [], c = [[0, 0], [0.48, 0], [-0.48, 0], [0.24, 0.42], [-0.24, 0.42], [0.24, -0.42], [-0.24, -0.42]]; c.forEach(function (p, i) { ball(o, i === c.length - 1 ? n - o.length : Math.floor(n / c.length), p[0], p[1], 0.27, true); }); return o; },
    function (n) { // DNA double helix
      var o = [], i;
      for (i = 0; i < n; i++) {
        var rung = Math.random() < 0.24, y = rung ? -0.9 + Math.floor(Math.random() * 22) / 21 * 1.8 : rnd(-0.9, 0.9), a = y * 5.4, r = 0.4;
        if (rung) { var t = rnd(-1, 1); o.push([Math.cos(a) * r * t, y, Math.sin(a) * r * t, 2]); } else { if (i % 2) a += Math.PI; o.push([Math.cos(a) * r + rnd(-0.02, 0.02), y, Math.sin(a) * r + rnd(-0.02, 0.02), i % 2]); }
      }
      return o;
    },
    function (n) { return sample(n, function (x) { // a neuron reaching out
      disc(x, -0.42, -0.05, 0.16);
      [-2.9, -2.1, -1.35, 2.2, 3.05, 1.5].forEach(function (a) { branch(x, -0.42 + Math.cos(a) * 0.13, -0.05 + Math.sin(a) * 0.13, a, 0.24, 0.045, 2); });
      line(x, 0.03, [-0.28, 0, 0.1, 0.22, 0.55, 0.04]);
      [0, 1, 2].forEach(function (i) { x.save(); x.translate(-0.08 + i * 0.22, 0.09 - i * 0.012); x.rotate(0.05 - i * 0.12); x.beginPath(); x.ellipse(0, 0, 0.085, 0.045, 0, 0, TAU); x.fill(); x.restore(); });
      [-0.55, 0.05, 0.6].forEach(function (a) { branch(x, 0.55, 0.04, a, 0.2, 0.028, 1); });
    }); },
    function (n) { return sample(n, function (x) { // a heart with its pulse
      x.lineWidth = 0.075; x.beginPath(); x.moveTo(0, 0.72); x.bezierCurveTo(-1.05, 0.05, -0.75, -0.72, -0.34, -0.62); x.bezierCurveTo(-0.14, -0.58, -0.02, -0.44, 0, -0.3); x.bezierCurveTo(0.02, -0.44, 0.14, -0.58, 0.34, -0.62); x.bezierCurveTo(0.75, -0.72, 1.05, 0.05, 0, 0.72); x.stroke();
      x.lineWidth = 0.045; x.beginPath(); [[-0.98, 0.05], [-0.4, 0.05], [-0.27, -0.14], [-0.1, 0.33], [0.09, -0.3], [0.24, 0.14], [0.36, 0.05], [0.98, 0.05]].forEach(function (p, i) { if (i) x.lineTo(p[0], p[1]); else x.moveTo(p[0], p[1]); }); x.stroke();
      line(x, 0.07, [-0.2, -0.6, -0.26, -0.9, -0.5, -0.9]); line(x, 0.07, [0.16, -0.58, 0.16, -0.9, 0.42, -0.86]);
    }); },
    function (n) { return sample(n, function (x) { // a brain, folded
      x.lineWidth = 0.06; x.beginPath(); x.moveTo(-0.78, 0.12); x.bezierCurveTo(-1.02, -0.3, -0.66, -0.66, -0.36, -0.6); x.bezierCurveTo(-0.18, -0.86, 0.28, -0.82, 0.4, -0.62); x.bezierCurveTo(0.74, -0.66, 1.02, -0.24, 0.84, 0.04); x.bezierCurveTo(1.0, 0.36, 0.6, 0.52, 0.34, 0.4); x.bezierCurveTo(0.14, 0.56, -0.18, 0.5, -0.26, 0.34); x.bezierCurveTo(-0.54, 0.46, -0.82, 0.34, -0.78, 0.12); x.stroke();
      [[-0.74, -0.05, -0.46, -0.26, -0.56, 0.06], [-0.4, -0.42, -0.1, -0.22, -0.34, -0.06], [-0.14, -0.66, 0.06, -0.48, -0.08, -0.34], [0.18, -0.62, 0.42, -0.36, 0.14, -0.22], [0.5, -0.46, 0.46, -0.14, 0.72, -0.18], [-0.52, 0.22, -0.2, 0.02, 0.04, 0.2], [0.04, 0.0, 0.34, -0.1, 0.34, 0.16], [0.42, 0.24, 0.6, 0.02, 0.8, 0.2]].forEach(function (p) { line(x, 0.045, p); });
      line(x, 0.1, [0.16, 0.48, 0.22, 0.68, 0.34, 0.82]);
    }); },
    function (n) { return sample(n, person); },
    function (n) { return sample(n, graduate, 0.65); }
  ];

  function Grow(canvas) {
    var x = canvas.getContext('2d'), N = window.innerWidth < 700 ? 900 : 1600, P = [], shape = -1, color = [44, 234, 163], goal = color.slice(), spark = document.createElement('canvas'), raf = 0, t0 = performance.now(), api = {};
    spark.width = spark.height = 32;
    for (var i = 0; i < N; i++) P.push({ x: rnd(-1.6, 1.6), y: rnd(-1.6, 1.6), z: 0, vx: 0, vy: 0, vz: 0, t: [0, 0, 0, 0], s: rnd(0.6, 1.5), ph: rnd(0, TAU) });
    api.sparks = 0;
    var past = null;
    function history(W, H, t) {
      if (!past) past = SHAPES.slice(0, 8).map(function (f) { return f(240); });
      var wide = W > H * 1.15, r = Math.min(W * 0.065, H * 0.115), i, j;
      for (i = 0; i < 8; i++) {
        var left = i < 4, k = left ? i : i - 4, hx = W / 2 + (left ? -1 : 1) * (wide ? Math.min(W * 0.36, H * 0.95) : W * 0.39), hy = H * (left ? 0.86 - k * 0.235 : 0.155 + k * 0.235);
        var c = COLORS[i].match(/\w\w/g).map(function (h) { return parseInt(h, 16); });
        x.fillStyle = 'rgb(' + c.join(',') + ')'; x.globalAlpha = 0.9;
        for (j = 0; j < past[i].length; j++) x.fillRect(hx + past[i][j][0] * r, hy + past[i][j][1] * r, 1.5, 1.5);
        x.globalAlpha = 0.35 + 0.25 * Math.sin(t * 2 - i * 0.7); x.strokeStyle = x.fillStyle; x.lineWidth = 1; x.beginPath(); x.arc(hx, hy, r * 1.12, 0, TAU); x.stroke();
      }
    }
    api.to = function (k) {
      if (k === shape) return;
      shape = k;
      var pts = SHAPES[k](N);
      // sorted top to bottom, so points travel short paths when the form changes
      pts.sort(function (a, b) { return a[1] - b[1]; });
      P.slice().sort(function (a, b) { return a.y - b.y; }).forEach(function (p, j) { p.t = pts[j]; p.vx += rnd(-0.02, 0.02); p.vy += rnd(-0.02, 0.02); });
      goal = COLORS[k].match(/\w\w/g).map(function (h) { return parseInt(h, 16); });
    };
    function glow() {
      var g = spark.getContext('2d'), r = color.map(Math.round).join(','), f = g.createRadialGradient(16, 16, 0, 16, 16, 16);
      g.clearRect(0, 0, 32, 32); f.addColorStop(0, 'rgba(255,255,255,.95)'); f.addColorStop(0.18, 'rgba(' + r + ',.9)'); f.addColorStop(0.45, 'rgba(' + r + ',.22)'); f.addColorStop(1, 'rgba(' + r + ',0)');
      g.fillStyle = f; g.fillRect(0, 0, 32, 32);
    }
    function frame(now) {
      if (!canvas.isConnected) return;
      raf = requestAnimationFrame(frame);
      var d = window.devicePixelRatio || 1, W = canvas.clientWidth, H = canvas.clientHeight, t = (now - t0) / 1000, i;
      if (!W || !H) return;
      if (canvas.width !== Math.round(W * d) || canvas.height !== Math.round(H * d)) { canvas.width = Math.round(W * d); canvas.height = Math.round(H * d); }
      x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, W, H);
      for (i = 0; i < 3; i++) color[i] += (goal[i] - color[i]) * 0.04;
      glow();
      var R = Math.min(W, H) * 0.46, cx = W / 2, cy = H / 2, rgb = color.map(Math.round).join(',');
      var turn = shape === 8 ? Math.sin(t * 0.45) * 0.12 : shape === 3 ? t * 0.7 : Math.sin(t * 0.45) * (shape === 0 ? 1.2 : 0.3), cs = Math.cos(turn), sn = Math.sin(turn), breathe = 1 + Math.sin(t * 1.4) * 0.018;
      var halo = x.createRadialGradient(cx, cy, 0, cx, cy, R * 1.25);
      halo.addColorStop(0, 'rgba(' + rgb + ',.2)'); halo.addColorStop(1, 'rgba(' + rgb + ',0)');
      x.fillStyle = halo; x.fillRect(0, 0, W, H);
      x.globalCompositeOperation = 'lighter';
      var nodes = [];
      for (i = 0; i < N; i++) {
        var p = P[i];
        p.vx = (p.vx + (p.t[0] - p.x) * 0.018) * 0.86; p.vy = (p.vy + (p.t[1] - p.y) * 0.018) * 0.86; p.vz = (p.vz + (p.t[2] - p.z) * 0.018) * 0.86;
        p.x += p.vx; p.y += p.vy; p.z += p.vz;
        var wx = p.x + Math.sin(t * 1.7 + p.ph) * 0.006, wy = p.y + Math.cos(t * 1.3 + p.ph) * 0.006;
        var rx = wx * cs + p.z * sn, rz = p.z * cs - wx * sn, k = 2.6 / (2.6 - rz);
        var sx = cx + rx * R * k * breathe, sy = cy + wy * R * k * breathe, sz = p.s * k * (p.t[3] === 1 ? 7.5 : 5.6) * Math.max(0.75, R / 260);
        x.globalAlpha = Math.min(1, Math.max(0.18, 0.62 + rz * 0.55));
        x.drawImage(spark, sx - sz / 2, sy - sz / 2, sz, sz);
        if (i % 11 === 0) nodes.push([sx, sy]);
      }
      // fine threads between near points: the network thickens as the form matures
      x.globalAlpha = 0.14 + Math.max(0, shape) * 0.012; x.strokeStyle = 'rgb(' + rgb + ')'; x.lineWidth = 0.7; x.beginPath();
      var reach = R * 0.14, r2 = reach * reach;
      for (i = 0; i < nodes.length; i++) for (var j = i + 1; j < nodes.length; j++) {
        var dx = nodes[i][0] - nodes[j][0], dy = nodes[i][1] - nodes[j][1];
        if (dx * dx + dy * dy < r2) { x.moveTo(nodes[i][0], nodes[i][1]); x.lineTo(nodes[j][0], nodes[j][1]); }
      }
      x.stroke();
      if (shape === 8) history(W, H, t);
      // one bright companion in orbit for everything ticked done
      for (i = 0; i < api.sparks; i++) {
        var a = t * (0.25 + (i % 5) * 0.06) + i * 2.4, orx = R * (0.86 + (i % 4) * 0.07), ory = orx * (0.32 + (i % 3) * 0.16), tilt = (i % 6) * 0.52;
        var ex = Math.cos(a) * orx, ey = Math.sin(a) * ory, px = cx + ex * Math.cos(tilt) - ey * Math.sin(tilt), py = cy + ex * Math.sin(tilt) + ey * Math.cos(tilt);
        x.globalAlpha = 1; x.drawImage(spark, px - 11, py - 11, 22, 22);
      }
      x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
    }
    raf = requestAnimationFrame(frame);
    api.stop = function () { cancelAnimationFrame(raf); };
    return api;
  }
  window.Grow = Grow;
})();
