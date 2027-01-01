/* No white space, on every BIOS102 page.
   1. tidy: page containers use the full width, oversized margins and padding shrink, nothing is under 16px.
   2. fill: any empty block still left (240 x 150 or bigger) gets a credited specimen photo. Photos never sit on text or controls
      and never take a tap. Both steps run again when the page changes. */
(function () {
  'use strict';
  if (window.__fit) return;
  window.__fit = 1;
  var C = 8, MINW = 240, MINH = 150, layer, photos = [], timer, watcher;

  var css = document.createElement('style');
  css.textContent = 'body{padding:0 4px!important;margin:0!important}.sd-login .login-shell{padding:8px!important}' +
    'button,select,input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=hidden]){min-height:44px!important}' +
    '@media (pointer:fine){button,select,input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=hidden]){min-height:32px!important}}' +
    '::placeholder{color:#333!important;opacity:1!important}' +
    'select{max-width:100%!important;min-width:0!important}label{max-width:100%!important;min-width:0!important}' +
    '#fit-fill{position:absolute;left:0;top:0;width:0;height:0;z-index:1}' +
    '#fit-fill figure{position:absolute;margin:0;overflow:hidden;border-radius:8px;background:#111;pointer-events:none}' +
    '#fit-fill img{width:100%;height:100%;object-fit:cover;display:block}' +
    '#fit-fill figcaption{position:absolute;left:0;right:0;bottom:0;margin:0;padding:1px 6px;background:rgba(0,0,0,.72);color:#fff;font:16px/1.25 system-ui,sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:left}' +
    '.sd-nav,aside[class*=side]{z-index:3}' +
    '@media print{#fit-fill{display:none}}';

  function skip(e) { return e.id === 'fit-fill' || e.classList.contains('login-card') || e.id === 'bios-search' || /^(SCRIPT|STYLE|BR|OPTION|SOURCE)$/.test(e.tagName) || !!e.closest('#fit-fill,svg,.nav,.sp,dialog,[class*=modal],[class*=toast]'); }

  function tidy() {
    var mouse = matchMedia('(pointer:fine)').matches, vw = document.documentElement.clientWidth, list = document.body.querySelectorAll('*'), i, e, s, p, pw;
    for (i = 0; i < list.length; i++) {
      e = list[i];
      if (e.__tidy || skip(e)) continue;
      s = getComputedStyle(e);
      if (s.display === 'none' && !/^(BUTTON|SELECT|INPUT)$/.test(e.tagName)) continue;
      if (/^(BUTTON|SELECT|INPUT)$/.test(e.tagName) && !/^(checkbox|radio|range|hidden)$/.test(e.type)) { e.style.setProperty('min-height', (mouse ? 32 : 44) + 'px', 'important'); if (s.display === 'inline') e.style.setProperty('display', 'inline-block', 'important'); }
      e.__tidy = 1;
      p = e.parentElement; pw = p.clientWidth;
      // numbers and bullets stay on the screen
      if (/^(OL|UL)$/.test(e.tagName) && s.listStyleType !== 'none' && parseFloat(s.paddingLeft) < 22) e.style.setProperty('padding-left', '24px', 'important');
      var block = /^(block|flex|grid|list-item|flow-root)$/.test(s.display), inFlow = s.position === 'static' || s.position === 'relative';
      // with a mouse, a one-line button or button-like link hugs its text
      if (mouse && /^(A|BUTTON|LABEL|SUMMARY|SELECT|INPUT)$/.test(e.tagName) && e.offsetHeight > 34 && e.offsetHeight <= 64 && (parseFloat(s.borderTopWidth) > 0 || s.backgroundColor !== 'rgba(0, 0, 0, 0)')) {
        e.style.setProperty('padding-top', '3px', 'important'); e.style.setProperty('padding-bottom', '3px', 'important'); e.style.setProperty('min-height', '32px', 'important');
      }
      if (parseFloat(s.fontSize) < 16 && !/^(SUP|SUB)$/.test(e.tagName)) e.style.setProperty('font-size', '16px', 'important');
      if (!block || !inFlow) continue;
      // a centered or capped column: let it use the room it is in
      if (s.maxWidth !== 'none' && e.offsetWidth < pw - 24 && !e.closest('.sd-head') && !/^(IMG|VIDEO|CANVAS|INPUT|BUTTON)$/.test(e.tagName) && e.children.length) {
        e.style.setProperty('max-width', 'none', 'important');
        if (getComputedStyle(p).display.indexOf('flex') < 0) e.style.setProperty('width', 'auto', 'important');
        e.style.setProperty('margin-left', '0', 'important');
        e.style.setProperty('margin-right', '0', 'important');
      }
      if (/^(DIV|MAIN|SECTION|ARTICLE|HEADER|FOOTER|BODY|FORM|UL|OL|H1|H2|H3|H4|P|TABLE|FIGURE|ASIDE|DETAILS)$/.test(e.tagName)) {
        [['margin-top', s.marginTop, 8, 6], ['margin-bottom', s.marginBottom, 8, 6], ['padding-top', s.paddingTop, 14, 8], ['padding-bottom', s.paddingBottom, 14, 8]].forEach(function (r) {
          if (parseFloat(r[1]) > r[2]) e.style.setProperty(r[0], r[3] + 'px', 'important');
        });
        if (vw > 0 && e.offsetWidth > vw * 0.6) {
          if (parseFloat(s.paddingLeft) > 14) e.style.setProperty('padding-left', '8px', 'important');
          if (parseFloat(s.paddingRight) > 14) e.style.setProperty('padding-right', '8px', 'important');
        }
      }
    }
  }

  // black text, nothing grey (white on dark backgrounds)
  function rgb(c) { var m = c.match(/[\d.]+/g); return m ? m.map(Number) : [0, 0, 0, 0]; }
  function onDark(e) {
    for (var x = e; x; x = x.parentElement) {
      var s = getComputedStyle(x), b = rgb(s.backgroundColor);
      if (s.backgroundImage.indexOf('gradient') >= 0) { var g = rgb(s.backgroundImage.slice(s.backgroundImage.indexOf('rgb'))); return g[0] * .3 + g[1] * .6 + g[2] * .1 < 128; }
      if (b.length < 4 || b[3] > .5) return b[0] * .3 + b[1] * .6 + b[2] * .1 < 128;
    }
    return false;
  }
  function black() {
    var list = document.body.querySelectorAll('*'), i, e, s, c, lum, chroma, own;
    for (i = 0; i < list.length; i++) {
      e = list[i];
      if (e.__was !== undefined) { e.style.removeProperty('color'); e.style.removeProperty('opacity'); if (e.__was) e.style.color = e.__was; e.__was = undefined; }
    }
    for (i = 0; i < list.length; i++) {
      e = list[i];
      if (skip(e) && !e.closest('.nav') || e.closest('button:disabled')) continue;
      own = /^(INPUT|TEXTAREA|SELECT)$/.test(e.tagName) || [].some.call(e.childNodes, function (n) { return n.nodeType === 3 && n.textContent.trim(); });
      if (!own) continue;
      s = getComputedStyle(e); c = rgb(s.color);
      lum = c[0] * .3 + c[1] * .6 + c[2] * .1; chroma = Math.max(c[0], c[1], c[2]) - Math.min(c[0], c[1], c[2]);
      var faded = (c.length > 3 && c[3] < .95) || +s.opacity < .95;
      var dark = onDark(e);
      if (faded || (chroma < 90 && (dark ? lum < 235 : lum > 62))) {
        e.__was = e.style.color;
        e.style.setProperty('color', dark ? '#fff' : '#111', 'important');
        if (+s.opacity < .95 && +s.opacity > 0) e.style.setProperty('opacity', '1', 'important');
      }
    }
  }

  // which 8px cells hold something a person can see
  function inked() {
    var de = document.documentElement, W = de.clientWidth, H = Math.max(de.scrollHeight, innerHeight);
    var cols = Math.ceil(W / C), rows = Math.ceil(H / C), g = [], y;
    for (y = 0; y < rows; y++) g.push(new Uint8Array(cols));
    function mark(left, top, right, bottom) {
      for (var y = Math.max(0, Math.floor(top / C)); y < Math.ceil(bottom / C) && y < rows; y++)
        for (var x = Math.max(0, Math.floor(left / C)); x < Math.ceil(right / C) && x < cols; x++) g[y][x] = 1;
    }
    function box(r) { if (r.width >= 2 && r.height >= 2 && r.right > 0 && r.left < W) mark(r.left, r.top + scrollY, r.right, r.bottom + scrollY); }
    function seen(e) {
      for (var x = e; x && x !== document.body; x = x.parentElement) { var s = getComputedStyle(x); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity === 0) return false; }
      return true;
    }
    var walk = document.createTreeWalker(document.body, 4), n, range = document.createRange(), k, rects;
    while ((n = walk.nextNode())) {
      if (!n.textContent.trim() || !n.parentElement || skip(n.parentElement) && !n.parentElement.closest('.nav') || !seen(n.parentElement)) continue;
      range.selectNodeContents(n); rects = range.getClientRects();
      for (k = 0; k < rects.length; k++) box(rects[k]);
    }
    var list = document.body.querySelectorAll('*'), i, e, t, s, r, painted;
    for (i = 0; i < list.length; i++) {
      e = list[i];
      if (e.id === 'bios-search' || e.id === 'fit-fill' || e.closest('#fit-fill') || !seen(e)) continue;
      t = e.tagName.toUpperCase(); s = getComputedStyle(e); r = e.getBoundingClientRect();
      painted = parseFloat(s.borderTopWidth) > 0 || s.backgroundColor !== 'rgba(0, 0, 0, 0)';
      // photos never cross a header bar or a ruled line
      if (/^(HEADER|HR)$/.test(t) || ((s.position === 'sticky' || s.position === 'fixed') && r.width > W / 2 && r.height < innerHeight / 2)) box(r);
      [['Top', r.left, r.top, r.right, r.top + 4], ['Bottom', r.left, r.bottom - 4, r.right, r.bottom], ['Left', r.left, r.top, r.left + 4, r.bottom], ['Right', r.right - 4, r.top, r.right, r.bottom]].forEach(function (b) {
        if (parseFloat(s['border' + b[0] + 'Width']) > 0 && s['border' + b[0] + 'Style'] !== 'none') mark(b[1], b[2] + scrollY, b[3], b[4] + scrollY);
      });
      // bars and side columns are part of the page's frame, not white space
      if ((s.position === 'sticky' || s.position === 'fixed') && painted && r.height > innerHeight * 0.85 && r.width < W / 2) { mark(r.left, 0, r.right, rows * C); continue; }
      if (/^(IMG|SVG|CANVAS|VIDEO|IFRAME|INPUT|TEXTAREA|SELECT|BUTTON)$/.test(t) || s.backgroundImage.indexOf('url(') >= 0 || s.borderTopStyle === 'dashed' || e.hasAttribute('draggable') ||
        (/^(A|TD|TH|LABEL)$/.test(t) && painted) || e.classList.contains('nav') || (painted && r.height <= 80 && r.width > 300)) box(r);
    }
    return { g: g, rows: rows, cols: cols };
  }

  // the biggest empty block of at least MINW x MINH, by the histogram method
  function biggest(m) {
    var h = new Int32Array(m.cols + 1), best = null, x, y, stack, start, top;
    for (y = 0; y < m.rows; y++) {
      for (x = 0; x < m.cols; x++) h[x] = m.g[y][x] ? 0 : h[x] + 1;
      stack = [];
      for (x = 0; x <= m.cols; x++) {
        start = x;
        while (stack.length && stack[stack.length - 1][1] >= (x < m.cols ? h[x] : 0)) {
          top = stack.pop(); start = top[0];
          var w = (x - start) * C, hh = top[1] * C, a = w * Math.min(hh, 420);
          if (w >= MINW && hh >= MINH && (!best || a > best.a)) best = { a: a, x: start, y: y - top[1] + 1, w: x - start, h: top[1] };
        }
        stack.push([start, x < m.cols ? h[x] : 0]);
      }
    }
    return best;
  }

  function fill() {
    if (layer) layer.textContent = '';
    if (!photos.length || document.body.classList.contains('sd-login')) return;
    if (!layer) { layer = document.createElement('div'); layer.id = 'fit-fill'; layer.setAttribute('aria-hidden', 'true'); }
    if (!layer.isConnected) document.body.appendChild(layer);
    var m = inked(), r, i = 0, used = 0;
    var base = document.body.getBoundingClientRect(), pos = getComputedStyle(document.body).position;
    var ox = pos === 'static' ? 0 : base.left, oy = pos === 'static' ? 0 : base.top + scrollY;
    while (used < 250 && (r = biggest(m))) {
      var h = Math.min(r.h, 52), w = r.w;
      if (r.h - h > 0 && r.h - h < 9) h = r.h;
      // never past the edge of the page
      var maxW = document.documentElement.clientWidth - r.x * C, maxH = Math.max(document.documentElement.scrollHeight, innerHeight) - r.y * C;
      // a wide block holds several pictures side by side
      var n = Math.max(1, Math.round(w * C / Math.max(320, h * C * 1.6))), each = Math.floor(w / n);
      for (i = 0; i < n; i++) {
        var p = photos[used++ % photos.length], f = document.createElement('figure'), wide = i === n - 1 ? w - each * i : each;
        f.style.cssText = 'left:' + ((r.x + each * i) * C + 2 - ox) + 'px;top:' + (r.y * C + 2 - oy) + 'px;width:' + (Math.min(wide * C, maxW - each * i * C) - 4) + 'px;height:' + (Math.min(h * C, maxH) - 4) + 'px';
        var img = document.createElement('img'); img.loading = 'lazy'; img.alt = ''; img.src = '/BIOS102/course/img/' + p.f;
        var cap = document.createElement('figcaption'); cap.textContent = p.what + ' · ' + p.by + ', ' + p.lic;
        f.appendChild(img); f.appendChild(cap); layer.appendChild(f);
      }
      for (var yy = r.y; yy < r.y + h; yy++) for (var xx = r.x; xx < r.x + r.w; xx++) m.g[yy][xx] = 1;
    }
  }

  function run() {
    if (layer) layer.textContent = '';
    tidy(); black();   // no filler photos (Stephen, Dec 28, 2026)
    if (watcher) watcher.takeRecords();  // run() is synchronous, so these are only its own changes
  }
  function later() { clearTimeout(timer); timer = setTimeout(run, 250); }

  // every page gets the same top bar as the weekly pages
  var bar = document.createElement('script'); bar.src = '/BIOS102/course/bar.js'; document.head.appendChild(bar);

  function start() {
    document.head.appendChild(css);
    var ready = window.PHOTOS ? Promise.resolve() : new Promise(function (ok) { var s = document.createElement('script'); s.src = '/BIOS102/course/photos.js'; s.onload = s.onerror = ok; document.head.appendChild(s); });
    ready.then(function () {
      var P = window.PHOTOS || {}, q = new URLSearchParams(location.search), wk = +(q.get('w') || q.get('ex'));
      // each page shows the specimens of its own lab
      var LABS = { 'sponge-systems': [7], 'porifera-cnidaria': [7], 'cnidaria-video-quiz': [7], 'morphemes-ex7': [7], 'follow-the-sperm': [7], 'morphemes-ex4': [4], 'mock-quiz-2': [2, 3], 'mock-quiz-3': [4],
        pilobolus: [3], 'Studio_vs._Duplex__Homosporous_vs._Heterosporous': [5], 'homosporous-heterosporous': [5], live: [6], 'worm-lab-makeup': [8], 'mock-exam-2': [7, 8], 'exam-3-study-guide': [7, 8, 9, 10, 11], 'mock-exam': [1, 2, 3, 4, 5, 6], 'study-guide': [1, 2, 3, 4, 5, 6] };
      var keys = P[wk] ? [wk] : LABS[location.pathname.split('/').pop().replace('.html', '')] || Object.keys(P);
      keys.forEach(function (k) { Object.keys(P[k]).forEach(function (c) { photos.push(P[k][c]); }); });
      // a different starting picture on each page, the same every visit
      var seed = 0; location.pathname.split('').forEach(function (c) { seed = (seed * 31 + c.charCodeAt(0)) % 9973; });
      if (photos.length) photos = photos.slice(seed % photos.length).concat(photos.slice(0, seed % photos.length));
      run();
      watcher = new MutationObserver(later);
      watcher.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['class', 'style', 'hidden', 'open'] });
      addEventListener('resize', later);
      addEventListener('load', later);
      document.addEventListener('toggle', later, true);
      if (document.fonts) document.fonts.ready.then(later);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
