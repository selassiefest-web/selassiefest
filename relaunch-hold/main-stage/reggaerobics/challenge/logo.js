// Reggaerobics signature dance-name logo, drawn in the browser (1920 x 460, transparent).
(function () {
  const W = 1920, H = 460, WHITE = '#FCFCFA', LIME = '#C9FF00';
  const face = new FontFace('RGLogo', 'url(/main-stage/reggaerobics/challenge/fonts/DejaVuSans-BoldOblique.ttf)');
  const ready = face.load().then((f) => document.fonts.add(f));

  function defaultFrame(name) {
    const words = name.toLowerCase().trim().split(/\s+/);
    if (words.length > 2) return words[Math.floor((words.length - 1) / 2)];
    if (words.length === 2) return words[1];
    const w = words[0] || '';
    return w.length > 3 ? w.slice(1, Math.min(w.length - 1, 4)) : w;
  }

  // Where the framed group starts: a whole word wins over letters inside a word.
  function locate(label, frame) {
    const words = label.split(' ');
    let at = 0;
    for (const w of words) {
      if (w === frame && words.length > 1) return at;
      at += w.length + 1;
    }
    return label.indexOf(frame);
  }

  async function draw(canvas, name, frameText) {
    await ready;
    const label = String(name || '').toLowerCase().trim().replace(/\s+/g, ' ');
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, W, H);
    if (!label) return canvas;
    let frame = String(frameText || '').toLowerCase().trim() || defaultFrame(label);
    let start = locate(label, frame);
    if (start < 0) { frame = defaultFrame(label); start = locate(label, frame); }

    // Words next to a whole-word frame get extra room for the slanted outline.
    const parts = [label.slice(0, start), label.slice(start, start + frame.length), label.slice(start + frame.length)];
    let size = 365, gapL, gapR, widths, total;
    const measure = () => {
      ctx.font = size + 'px RGLogo';
      gapL = parts[0].endsWith(' ') ? size * 0.07 : 0;
      gapR = parts[2].startsWith(' ') ? size * 0.07 : 0;
      widths = parts.map((p) => ctx.measureText(p).width);
      total = widths[0] + widths[1] + widths[2] + gapL + gapR;
    };
    measure();
    if (total > W - 160) { size = Math.floor(size * (W - 160) / total); measure(); }

    const x0 = (W - total) / 2, base = H / 2 + size * 0.28;
    const xs = [x0, x0 + widths[0] + gapL, x0 + widths[0] + gapL + widths[1] + gapR];

    const text = document.createElement('canvas');
    text.width = W; text.height = H;
    const t = text.getContext('2d');
    t.font = size + 'px RGLogo';
    t.textBaseline = 'alphabetic';
    t.fillStyle = WHITE;
    parts.forEach((p, i) => t.fillText(p, xs[i], base));
    // Two lime cuts, painted only where there is already lettering.
    t.globalCompositeOperation = 'source-atop';
    t.fillStyle = LIME;
    const first = t.measureText(label[0]).width;
    t.beginPath();
    t.moveTo(x0 - size * 0.1, base - size * 0.24);
    t.lineTo(x0 + first * 0.52, base - size * 0.37);
    t.lineTo(x0 + first * 0.30, base + size * 0.04);
    t.lineTo(x0 - size * 0.1, base + size * 0.04);
    t.closePath(); t.fill();
    const end = x0 + total, last = t.measureText(label[label.length - 1]).width;
    t.fillRect(end - last * 0.55, base - size * 0.52, last, size * 0.13);
    ctx.drawImage(text, 0, 0);

    // Chamfered, forward-leaning frame.
    const slant = 0.36, top = base - size * 0.86, bottom = base + size * 0.14, h = bottom - top;
    const pad = size * 0.05, left = xs[1] - pad - size * 0.08, right = xs[1] + widths[1] + pad - size * 0.08;
    const c = size * 0.075;
    ctx.strokeStyle = LIME;
    ctx.lineWidth = Math.max(4, size * 0.025);
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(left + h * slant + c, top);
    ctx.lineTo(right + h * slant - c * 0.6, top);
    ctx.lineTo(right + h * slant, top + c * 0.7);
    ctx.lineTo(right + c * slant, bottom - c);
    ctx.lineTo(right - c, bottom);
    ctx.lineTo(left + c * 0.6, bottom);
    ctx.lineTo(left, bottom - c * 0.7);
    ctx.lineTo(left + (h - c) * slant, top + c);
    ctx.closePath(); ctx.stroke();
    return canvas;
  }

  window.rgLogo = { draw, defaultFrame };
})();
