/* Jamaica65 globe. Original code (d3-geo orthographic on a canvas); the page layout follows covidvisualizer.com.
   Data: j65_snapshot() (public, no people or contact details). */
(function () {
  'use strict';
  var J = window.J65, esc = J.esc;
  var BASE = '/jamaica65/globe/';
  var reduceMotion = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  var $ = function (id) { return document.getElementById(id); };
  var globeEl = $('globe');
  var canvas = document.createElement('canvas');
  globeEl.appendChild(canvas);
  var ctx = canvas.getContext('2d');

  var W = 0, H = 0, CY = 0, CY0 = 0, CX = 0, DPR = 1, baseR = 100, baseR0 = 100;
  var projection = d3.geoOrthographic().clipAngle(90).precision(0.4);
  var path = d3.geoPath(projection, ctx);
  var sphere = { type: 'Sphere' };
  var graticule = d3.geoGraticule10();

  var state = {
    k: 46, rot: [77.3, -18.15], auto: false, idleAt: 0,   // always opens on an enlarged Jamaica, inside the fixed round globe
    mode: 'events',                 // 'events' or 'network'
    sel: null,                      // selected place {key,name,level,lat,lng,iso2,...}
    snap: null, countries: [], world: null, land: [], states: null, counties: null,
    byIso: {}, byKey: {}, childrenOf: {}, agg: {}, max: { events: 1, network: 1 },
    anim: null, drag: null, pointers: {}, pinch: null, dirty: true
  };

  /* ───────── colour ramps ───────── */
  function hex(h) { return [parseInt(h.substr(1, 2), 16), parseInt(h.substr(3, 2), 16), parseInt(h.substr(5, 2), 16)]; }
  function lerp(a, b, t) { return a.map(function (v, i) { return Math.round(v + (b[i] - v) * t); }); }
  function rgb(c) { return 'rgb(' + c[0] + ',' + c[1] + ',' + c[2] + ')'; }
  var NONE = hex('#131313');
  var RAMPS = {
    events: [hex('#0b3a1d'), hex('#0a7a35'), hex('#00b04a'), hex('#f5c400')],
    network: [hex('#0b2a3d'), hex('#14577d'), hex('#2f7fb8'), hex('#59a0f1')]
  };
  function heat(v, max, mode) {
    if (!v) return rgb(NONE);
    var t = Math.min(1, Math.pow(v / max, 0.45)), r = RAMPS[mode], seg = t * (r.length - 1), i = Math.min(r.length - 2, Math.floor(seg));
    return rgb(lerp(r[i], r[i + 1], seg - i));
  }

  /* ───────── data ───────── */
  var WEIGHT = { idea: 1, planned: 2, confirmed: 3, held: 3 };
  function build(snap) {
    state.snap = snap;
    var byKey = {}, children = {}, agg = {};
    snap.places.forEach(function (p) { byKey[p.k] = p; (children[p.p || ''] = children[p.p || ''] || []).push(p); });
    function a(k) { return agg[k] || (agg[k] = { events: 0, score: 0, confirmed: 0, places: 0, orgs: 0, reps: 0, recent: false, list: [] }); }
    var now = Date.now();
    snap.events.forEach(function (e) {
      var p = byKey[e.pk]; if (!p) return;
      var chain = [], cur = p, guard = 0;
      while (cur && guard++ < 6) { chain.push(cur); cur = byKey[cur.p]; }
      chain.forEach(function (c) {
        var x = a(c.k); x.events++; x.score += WEIGHT[e.s] || 1; x.best = Math.max(x.best || 0, WEIGHT[e.s] || 1); if (e.s === 'confirmed') x.confirmed++;
        if (e.u && now - Date.parse(e.u) < 14 * 864e5) x.recent = true;
        x.list.push(e);
      });
    });
    snap.places.forEach(function (p) {
      var chain = [], cur = p, guard = 0;
      while (cur && guard++ < 6) { chain.push(cur); cur = byKey[cur.p]; }
      chain.forEach(function (c) { var x = a(c.k); if (c.k !== p.k || p.l !== 'country') x.places += (c.k === p.k ? 0 : 1); x.orgs += (p.cn || 0); x.reps += (p.reps || 0); });
    });
    state.byKey = byKey; state.childrenOf = children; state.agg = agg;
    var mx = { events: 1, network: 1 };
    state.countries.forEach(function (c) {
      var x = agg['C-' + c.iso2]; if (!x) return;
      mx.events = Math.max(mx.events, x.score); mx.network = Math.max(mx.network, x.orgs);
    });
    state.max = mx;
    // totals
    var countriesWith = 0, allEvents = snap.events.length, confirmed = snap.events.filter(function (e) { return e.s === 'confirmed'; }).length;
    state.countries.forEach(function (c) { var x = agg['C-' + c.iso2]; if (x && (x.events || x.orgs)) countriesWith++; });
    var orgs = snap.places.reduce(function (s, p) { return s + (p.cn || 0); }, 0);
    var reps = snap.places.reduce(function (s, p) { return s + (p.reps || 0); }, 0);
    countTo($('total-events'), allEvents); countTo($('total-places'), snap.places.length); countTo($('total-orgs'), orgs); countTo($('total-reps'), reps); countTo($('total-pull'), J.pullTotal ? J.pullTotal() : 0);
    var t = snap.ts ? new Date(snap.ts) : new Date();
    Array.prototype.forEach.call(document.getElementsByClassName('timestamp'), function (el) { el.textContent = t.toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }); });
    state.dirty = true;
  }
  function countTo(el, n) {
    var from = +el.textContent.replace(/,/g, '') || 0, t0 = performance.now(), dur = reduceMotion ? 0 : 900;
    (function step(t) {
      var p = dur ? Math.min(1, (t - t0) / dur) : 1;
      el.textContent = Math.round(from + (n - from) * (1 - Math.pow(1 - p, 3))).toLocaleString();
      if (p < 1) requestAnimationFrame(step);
    })(performance.now());
  }
  function scoreOf(key) {
    var x = state.agg[key]; if (!x) return 0;
    return state.mode === 'events' ? x.score : x.orgs;
  }
  // Celebrations view: colour = the furthest-along celebration anywhere in that place.
  //   no plans listed = near-black; idea = dark green; planned = green; confirmed or held = gold.
  // Network view: colour = how many organizations are mapped there, relative to the busiest place.
  var STEP = [rgb(NONE), '#0b3a1d', '#0a9a45', '#f5c400'];
  function colorOfKey(key) {
    if (state.mode === 'pride') return key === 'C-JM' ? '#c99a00' : '#0f2418';
    var x = state.agg[key];
    if (state.mode === 'events') {
      if (!x || !x.best) return x && x.orgs ? '#18231d' : STEP[0];   // organizations mapped but no celebration yet: faint green-grey
      return STEP[x.best];
    }
    return heat(x ? x.orgs : 0, state.max.network, 'network');
  }

  function fetchJSON(u) { return fetch(u).then(function (r) { if (!r.ok) throw new Error(u + ' ' + r.status); return r.json(); }); }
  function load() {
    var tasks = [fetchJSON(BASE + 'data/countries.json'), fetchJSON(BASE + 'data/world-50m.json'), J.rpc('j65_snapshot'), J.loadPull()];
    return Promise.all(tasks).then(function (r) {
      state.countries = r[0];
      var feats = topojson.feature(r[1], r[1].objects.countries).features;
      state.land = r[0].map(function (c) { var f = feats[c.i]; f.__c = c; return f; });
      state.countries.forEach(function (c) { if (c.iso2) state.byIso[c.iso2] = c; });
      build(r[2]);
    });
  }
  function refresh() {
    J.rpc('j65_snapshot').then(function (s) { return J.loadPull(true).then(function () { build(s); }); }).catch(function () { /* keep showing the last data */ });
  }

  /* ───────── sizing and drawing ───────── */
  function resize() {
    DPR = Math.min(2, window.devicePixelRatio || 1);
    W = globeEl.clientWidth; H = globeEl.clientHeight;
    canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
    canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
    // keep the whole globe in the clear space between the heading and the totals
    var hd = $('header'), ft = $('footer'), top = hd && hd.style.display !== 'none' ? hd.offsetHeight : 0, bot = ft && ft.style.display !== 'none' ? ft.offsetHeight : 0;
    var avail = Math.max(120, H - top - bot - 8);
    baseR0 = baseR = Math.min(W * 0.46, avail / 2 * 0.97);
    CY0 = CY = top + 4 + avail / 2; state.hdTop = top + 4;
    state.dirty = true;
    positionCard();
  }
  function cxTarget() {
    var x = W / 2, c = $('pride-card');
    if (state.mode === 'pride' && state.prideSel && c && c.style.display !== 'none' && W > 900) {
      var cr = c.getBoundingClientRect(), pl = $('pride-list'), lr = pl ? pl.getBoundingClientRect().right : 0;
      if (cr.left > 200) x = (lr + cr.left) / 2;
    }
    return x;
  }
  function phoneFit() {
    // phones: while a story card is open, the globe sits in the clear space above the card and the strip
    var c = $('pride-card');
    if (W <= 760 && state.mode === 'pride' && state.prideSel && c && c.style.display !== 'none') {
      var top = state.hdTop || 60, bottom = c.getBoundingClientRect().top - 8, free = bottom - top;
      if (free > 120) return { cy: top + free / 2, r: Math.min(baseR0, free / 2 * 0.97) };
    }
    // narrower desktop windows: while a story is open the round globe shrinks to fit between the story list and the story card
    if (W > 760 && W <= 1500 && state.mode === 'pride' && state.prideSel && c && c.style.display !== 'none') {
      var pl = $('pride-list'), lr = pl ? pl.getBoundingClientRect().right : 0, cl = c.getBoundingClientRect().left, gap = cl - lr - 20;
      if (cl > 200 && gap > 200 && gap / 2 * 0.97 < baseR0) return { cy: CY0, r: gap / 2 * 0.97 };
    }
    return { cy: CY0, r: baseR0 };
  }
  function applyProjection() {
    var ft = phoneFit();
    if (Math.abs(ft.cy - CY) > .5 || Math.abs(ft.r - baseR) > .5) { CY += (ft.cy - CY) * .2; baseR += (ft.r - baseR) * .2; state.dirty = true; } else { CY = ft.cy; baseR = ft.r; }
    var tx = cxTarget(); if (!CX) CX = tx; if (Math.abs(tx - CX) > .5) { CX += (tx - CX) * .18; state.dirty = true; } else CX = tx;
    projection.scale(baseR * state.k).translate([CX, CY]).rotate([state.rot[0], state.rot[1], 0]);
  }
  function loadStates() {
    if (state.states) return Promise.resolve();
    return fetchJSON(BASE + 'data/us-states-10m.json').then(function (t) { state.states = topojson.feature(t, t.objects.states).features; state.dirty = true; });
  }
  function loadParishes() {
    if (state.parishes) return Promise.resolve();
    return fetchJSON(BASE + 'data/jamaica-parishes.json').then(function (g) { state.parishes = g.features; state.dirty = true; });
  }
  function parishSlug(f) { return 'JM-' + f.properties.name.toLowerCase().replace(/^saint /, 'st ').replace(/[^a-z]+/g, '-'); }
  function parishPlace(f) {
    var key = parishSlug(f), row = state.byKey[key], c = d3.geoCentroid(f);
    return { key: key, name: (row && row.n) || (f.properties.name.replace(/^Saint /, 'St. ') + ' Parish'), level: 'region', lat: row ? row.la : c[1], lng: row ? row.ln : c[0], iso2: 'JM', feature: f, exists: !!row, parentKey: 'C-JM', parentIso: 'JM', parish: true };
  }
  function loadCounties() {
    if (state.counties) return Promise.resolve();
    return fetchJSON(BASE + 'data/us-counties-10m.json').then(function (t) { state.counties = topojson.feature(t, t.objects.counties).features; state.dirty = true; });
  }
  function centerLL() { var c = projection.invert([CX || W / 2, CY]); return c; }
  function visible(lng, lat) {
    var c = [-state.rot[0], -state.rot[1]];
    return d3.geoDistance([lng, lat], c) < Math.PI / 2 - 0.02;
  }
  function usActive() {
    var s = state.sel; if (!s) return false;
    return s.iso2 === 'US' || (s.key && s.key.indexOf('US-') === 0) || (s.parentIso === 'US');
  }

  // The globe is a fixed round window: its size never changes. Zoom happens inside it; everything is clipped to the circle.
  var labelQ = [];
  function pullPlaces() {
    var out = {};
    ((state.snap && state.snap.events) || []).forEach(function (e) { var n = J.pullN ? J.pullN(e.id) : 0; if (n > 0) out[e.pk] = (out[e.pk] || 0) + n; });
    return out;
  }
  function inC(x, y, pad) { var dx = x - CX, dy = y - CY, r = baseR - (pad || 0); return dx * dx + dy * dy <= r * r; }
  function draw() {
    applyProjection(); labelQ = [];
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, W, H);
    // glow
    var R = baseR, g = ctx.createRadialGradient(CX, CY, R * 0.96, CX, CY, R * 1.12);
    g.addColorStop(0, 'rgba(20,160,80,.35)'); g.addColorStop(1, 'rgba(20,160,80,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(CX, CY, R * 1.12, 0, 7); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.arc(CX, CY, R, 0, 7); ctx.clip();
    // ocean
    var og = ctx.createRadialGradient(CX - R * 0.3, CY - R * 0.3, R * 0.1, CX, CY, R);
    og.addColorStop(0, '#0e2a1c'); og.addColorStop(1, '#03100a');
    ctx.beginPath(); path(sphere); ctx.fillStyle = og; ctx.fill();
    ctx.beginPath(); path(graticule); ctx.strokeStyle = 'rgba(255,255,255,.05)'; ctx.lineWidth = 0.5; ctx.stroke();
    // countries
    ctx.lineJoin = 'round';
    for (var i = 0; i < state.land.length; i++) {
      var f = state.land[i], c = f.__c;
      if (c.iso2 === 'JM' && state.parishes && state.mode !== 'pride' && state.k >= 12) continue;   // parishes draw Jamaica's own shape
      ctx.beginPath(); path(f);
      ctx.fillStyle = c.iso2 ? colorOfKey('C-' + c.iso2) : rgb(NONE); ctx.fill();
      var ag = c.iso2 && state.agg['C-' + c.iso2];
      if (ag && ag.recent) { ctx.strokeStyle = '#daa520'; ctx.lineWidth = 1.4; } else { ctx.strokeStyle = 'rgba(0,0,0,.65)'; ctx.lineWidth = 0.5; }
      ctx.stroke();
    }
    // US states and counties
    var showStates = state.states && state.k >= 2.2 && (usActive() || state.k >= 4);
    if (showStates) {
      for (var s = 0; s < state.states.length; s++) {
        var st = state.states[s], fips = String(st.id).padStart(2, '0');
        ctx.beginPath(); path(st);
        ctx.fillStyle = colorOfKey('US-' + fips); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 0.7; ctx.stroke();
      }
      var selFips = state.sel && state.sel.fips;
      if (selFips && state.counties && state.k >= 4) {
        ctx.lineWidth = 0.4; ctx.strokeStyle = 'rgba(255,255,255,.3)';
        for (var q = 0; q < state.counties.length; q++) {
          var co = state.counties[q]; if (String(co.id).padStart(5, '0').slice(0, 2) !== selFips) continue;
          ctx.beginPath(); path(co);
          ctx.fillStyle = colorOfKey('US-' + String(co.id).padStart(5, '0')); ctx.fill(); ctx.stroke();
        }
      }
    }
    // Jamaica's 14 parishes appear when zoomed in close
    if (state.parishes && state.mode !== 'pride' && state.k >= 12) {
      var a14 = Math.min(1, (state.k - 12) / 8);
      for (var pi = 0; pi < state.parishes.length; pi++) {
        var pf = state.parishes[pi];
        ctx.beginPath(); path(pf);
        ctx.fillStyle = colorOfKey(parishSlug(pf)); ctx.globalAlpha = a14; ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1; ctx.stroke(); ctx.globalAlpha = 1;
        if (state.k >= 60) { var pc = d3.geoCentroid(pf); if (visible(pc[0], pc[1])) { var pxy = projection(pc); if (inC(pxy[0], pxy[1], 30)) (function (tx, x, y) { labelQ.push(function () { ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.font = '600 12px Rubik, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(tx, x, y); ctx.textAlign = 'left'; }); })(pf.properties.name.replace(/^Saint /, 'St. '), pxy[0], pxy[1]); } }
      }
    }
    // selected outline
    if (state.sel && state.sel.feature && !(state.sel.level === 'country' && state.sel.iso2 === 'JM' && state.parishes && state.k >= 12)) {
      ctx.beginPath(); path(state.sel.feature); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.6; ctx.stroke();
    }
    // pins: cities and other sub-places
    var pinK = state.k >= 1.6 || state.sel;
    state.snap && state.mode !== 'pride' && state.snap.places.forEach(function (p) {
      if (p.l === 'country' || p.l === 'state') return;
      if (!pinK && !(state.agg[p.k] && state.agg[p.k].events)) return;
      if (!visible(p.ln, p.la)) return;
      var xy = projection([p.ln, p.la]); if (!xy || !inC(xy[0], xy[1], 3)) return;
      var a = state.agg[p.k], has = a && a.events, r = has ? 3.6 : 2.4;
      ctx.beginPath(); ctx.arc(xy[0], xy[1], r, 0, 7);
      ctx.fillStyle = has ? (a.confirmed ? '#f5c400' : '#25d22b') : (state.mode === 'network' ? '#59a0f1' : 'rgba(255,255,255,.55)');
      ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.7)'; ctx.lineWidth = 0.8; ctx.stroke();
      if (state.k >= 3.2) {
        (function (tx, x, y) { labelQ.push(function () { ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.font = '11px Rubik, sans-serif'; ctx.fillText(tx, x + 6, y + 3); }); })(p.n, xy[0], xy[1]);
      }
    });
    // Pull-ups: a pulsing glow at every place where people have pulled up, sized by headcount (no names, no emails)
    if (state.mode === 'events' && state.snap) {
      var pp = pullPlaces(), tnow = performance.now() / 900;
      Object.keys(pp).forEach(function (pk) {
        var p = state.byKey[pk]; if (!p || p.ln == null || p.la == null || !visible(p.ln, p.la)) return;
        var xy = projection([p.ln, p.la]); if (!xy || !inC(xy[0], xy[1], 2)) return;
        var n = pp[pk], r = Math.min(26, 6 + Math.sqrt(n) * 2.2), ph = (((tnow + (p.ln + p.la) * 0.05) % 1) + 1) % 1;
        var g = ctx.createRadialGradient(xy[0], xy[1], 0, xy[0], xy[1], r * 2.2);
        g.addColorStop(0, 'rgba(255,140,40,.85)'); g.addColorStop(.45, 'rgba(255,140,40,.28)'); g.addColorStop(1, 'rgba(255,140,40,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(xy[0], xy[1], r * 2.2, 0, 7); ctx.fill();
        ctx.beginPath(); ctx.arc(xy[0], xy[1], r * (0.7 + ph * 1.5), 0, 7); ctx.strokeStyle = 'rgba(255,170,70,' + (0.7 * (1 - ph)).toFixed(2) + ')'; ctx.lineWidth = 1.6; ctx.stroke();
        ctx.beginPath(); ctx.arc(xy[0], xy[1], 4.2, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = '#ff8c28'; ctx.lineWidth = 1.6; ctx.stroke();
        if (state.k >= 2.2) (function (tx, x, y) { labelQ.push(function () { ctx.fillStyle = '#ffd9a8'; ctx.font = '600 11px Rubik, sans-serif'; ctx.fillText(tx, x + 8, y - 8); }); })(n + ' pulling up', xy[0], xy[1]);
      });
    }
    // selected marker
    if (state.mode === 'pride') drawPride(performance.now());
    if (state.mode !== 'pride' && state.sel && state.sel.lat != null && visible(state.sel.lng, state.sel.lat)) {
      var m = projection([state.sel.lng, state.sel.lat]);
      ctx.beginPath(); ctx.arc(m[0], m[1], 5, 0, 7); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
    }
    // lens shading so the zoomed map reads as a window into the globe
    var lens = Math.min(1, Math.max(0, (state.k - 1) / 2));
    if (lens > 0) {
      var vg = ctx.createRadialGradient(CX, CY, R * 0.78, CX, CY, R);
      vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,' + (0.45 * lens).toFixed(2) + ')');
      ctx.fillStyle = vg; ctx.beginPath(); ctx.arc(CX, CY, R, 0, 7); ctx.fill();
    }
    ctx.restore();
    for (var lq = 0; lq < labelQ.length; lq++) labelQ[lq]();
    // the fixed edge of the globe
    ctx.beginPath(); ctx.arc(CX, CY, R, 0, 7); ctx.strokeStyle = 'rgba(255,255,255,' + (0.14 + 0.2 * lens).toFixed(2) + ')'; ctx.lineWidth = 1 + lens; ctx.stroke();
  }

  /* ───────── animation loop ───────── */
  var last = performance.now();
  function frame(t) {
    var dt = Math.min(250, t - last); last = t;
    if (state.anim) {
      var p = Math.min(1, (t - state.anim.t0) / state.anim.dur), e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      state.rot = [state.anim.r0[0] + (state.anim.r1[0] - state.anim.r0[0]) * e, state.anim.r0[1] + (state.anim.r1[1] - state.anim.r0[1]) * e];
      state.k = state.anim.log ? Math.exp(Math.log(state.anim.k0) + (Math.log(state.anim.k1) - Math.log(state.anim.k0)) * e) : state.anim.k0 + (state.anim.k1 - state.anim.k0) * e;
      if (p >= 1) { var done = state.anim.done; state.anim = null; if (done) done(); }
      state.dirty = true;
    } else if (state.auto && !reduceMotion && !state.drag && t > state.idleAt) {
      state.rot[0] += dt * 0.005 / Math.max(1, state.k); state.dirty = true;
    }
    if (state.mode === 'events' && !reduceMotion && state.snap && Object.keys(pullPlaces()).length && (!state.lastPrideDraw || performance.now() - state.lastPrideDraw > 50)) { state.dirty = true; state.lastPrideDraw = performance.now(); }
    if (state.mode === 'pride' && !reduceMotion && (!state.lastPrideDraw || performance.now() - state.lastPrideDraw > 40)) { state.dirty = true; state.lastPrideDraw = performance.now(); }
    if (!state.dirty && state.prideSel) { var ft0 = phoneFit(); if (Math.abs(ft0.cy - CY) > .5 || Math.abs(ft0.r - baseR) > .5) state.dirty = true; }
    if (state.dirty) { state.dirty = false; draw(); positionCard(); }
    requestAnimationFrame(frame);
  }
  function goTo(lng, lat, k, done) {
    var r1 = [-lng, -lat];
    // shortest way round
    var r0 = state.rot.slice(); var d = ((r1[0] - r0[0]) % 360 + 540) % 360 - 180; r1[0] = r0[0] + d;
    state.auto = false;
    state.anim = { t0: performance.now(), dur: reduceMotion ? 1 : 1400, r0: r0, r1: r1, k0: state.k, k1: k, log: true, done: done };
  }

  /* ───────── interaction ───────── */
  function clampRot() { state.rot[1] = Math.max(-85, Math.min(85, state.rot[1])); }
  canvas.addEventListener('pointerdown', function (e) {
    canvas.setPointerCapture(e.pointerId);
    state.pointers[e.pointerId] = { x: e.clientX, y: e.clientY }; state.auto = false; state.touched = true;
    var ids = Object.keys(state.pointers);
    if (ids.length === 1) { state.drag = { x: e.clientX, y: e.clientY, moved: 0, rot: state.rot.slice() }; state.anim = null; }
    else if (ids.length === 2) { state.pinch = { d: pdist(), k: state.k }; state.drag = null; }
  });
  function pdist() { var p = Object.keys(state.pointers).map(function (i) { return state.pointers[i]; }); return Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y); }
  canvas.addEventListener('pointermove', function (e) {
    if (!state.pointers[e.pointerId]) return;
    state.pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
    if (state.pinch && Object.keys(state.pointers).length === 2) { setZoom(state.pinch.k * pdist() / state.pinch.d); return; }
    if (!state.drag) return;
    var dx = e.clientX - state.drag.x, dy = e.clientY - state.drag.y;
    state.drag.moved = Math.max(state.drag.moved, Math.hypot(dx, dy));
    if (state.drag.moved > 4) {
      state.auto = false; removeCard();
      state.rot = [state.drag.rot[0] + dx * 0.3 / state.k, state.drag.rot[1] - dy * 0.3 / state.k]; clampRot(); state.dirty = true;
    }
  });
  function endPointer(e) {
    var wasDrag = state.drag, moved = wasDrag ? wasDrag.moved : 99;
    delete state.pointers[e.pointerId];
    if (Object.keys(state.pointers).length < 2) state.pinch = null;
    if (Object.keys(state.pointers).length === 0) {
      state.drag = null;
      if (e.type === 'pointerup' && moved <= 4 && wasDrag) clickAt(e.clientX, e.clientY);
      state.idleAt = performance.now() + 6000;   // (state.auto stays off once the user has clicked)
    }
  }
  canvas.addEventListener('pointerup', endPointer);
  canvas.addEventListener('pointercancel', endPointer);
  canvas.addEventListener('wheel', function (e) { e.preventDefault(); setZoom(state.k * Math.exp(-e.deltaY * 0.0012)); state.auto = false; state.touched = true; }, { passive: false });
  var MAXK = 150;   // deep enough to fill the screen with one Jamaican parish
  function setZoom(k) { state.k = Math.max(1, Math.min(MAXK, k)); state.dirty = true; if (state.k < 2.2 && state.sel && state.sel.level !== 'country') { /* keep card */ } }

  function clickAt(cx, cy) {
    var rect = canvas.getBoundingClientRect(), x = cx - rect.left, y = cy - rect.top;
    applyProjection();
    if (state.mode === 'pride') {
      var bh = null, bdist = 18;
      (state.prideHits || []).forEach(function (h) { var d = Math.hypot(h.x - x, h.y - y); if (d < bdist) { bdist = d; bh = h; } });
      if (bh) openStory(bh.id); else closeStory();
      return;
    }
    if (!inC(x, y)) { clearSelection(); return; }
    var ll = projection.invert([x, y]);
    if (!ll || !isFinite(ll[0])) { clearSelection(); return; }
    if (d3.geoDistance(ll, [-state.rot[0], -state.rot[1]]) > Math.PI / 2) { clearSelection(); return; }
    // nearest pin within 12px
    var best = null, bd = 12;
    state.snap.places.forEach(function (p) {
      if (p.l === 'country' || p.l === 'state' || !visible(p.ln, p.la)) return;
      var xy = projection([p.ln, p.la]); if (!xy) return;
      var d = Math.hypot(xy[0] - x, xy[1] - y); if (d < bd) { bd = d; best = p; }
    });
    if (best) { selectPlace(placeFromRow(best)); return; }
    // a Jamaican parish when zoomed in close
    if (state.parishes && state.k >= 10) {
      var hitP = state.parishes.filter(function (f) { return d3.geoContains(f, ll); })[0];
      if (hitP) { selectPlace(parishPlace(hitP)); return; }
    }
    // county / state when zoomed in on the US
    if (state.states && state.k >= 2.2) {
      var hitS = state.states.filter(function (f) { return d3.geoContains(f, ll); })[0];
      if (hitS) {
        var fips = String(hitS.id).padStart(2, '0');
        if (state.sel && state.sel.fips === fips && state.counties && state.k >= 3.5) {
          var hitC = state.counties.filter(function (f) { return String(f.id).padStart(5, '0').slice(0, 2) === fips && d3.geoContains(f, ll); })[0];
          if (hitC) { selectPlace(countyPlace(hitC, hitS)); return; }
        }
        selectPlace(statePlace(hitS)); return;
      }
    }
    var hit = state.land.filter(function (f) { return d3.geoContains(f, ll); })[0];
    if (hit) selectPlace(countryPlace(hit.__c, hit)); else clearSelection();
  }

  /* ───────── places ───────── */
  var STATE_NAMES = null;
  function countryPlace(c, feature) {
    var key = c.iso2 ? 'C-' + c.iso2 : c.k, row = state.byKey[key];
    return { key: key, name: nameOverride(c), level: 'country', lat: row ? row.la : c.lat, lng: row ? row.ln : c.lng, iso2: c.iso2, feature: feature, exists: !!row };
  }
  var NAMEFIX = { US: 'United States', KY: 'Cayman Islands', VG: 'British Virgin Islands', VC: 'St. Vincent & the Grenadines', TC: 'Turks & Caicos', CZ: 'Czech Republic', DO: 'Dominican Republic', SZ: 'Eswatini', AG: 'Antigua and Barbuda', TT: 'Trinidad & Tobago', TR: 'Türkiye' };
  function nameOverride(c) { return (c.iso2 && NAMEFIX[c.iso2]) || c.name; }
  function statePlace(f) {
    var fips = String(f.id).padStart(2, '0'), key = 'US-' + fips, row = state.byKey[key];
    var c = d3.geoCentroid(f);
    return { key: key, name: (row && row.n) || f.properties.name, level: 'state', lat: row ? row.la : c[1], lng: row ? row.ln : c[0], iso2: 'US', fips: fips, feature: f, exists: !!row, parentKey: 'C-US' };
  }
  function countyPlace(f, st) {
    var id = String(f.id).padStart(5, '0'), key = 'US-' + id, row = state.byKey[key], c = d3.geoCentroid(f);
    return { key: key, name: (row && row.n) || f.properties.name, level: 'county', lat: c[1], lng: c[0], iso2: 'US', fips: id.slice(0, 2), feature: f, exists: !!row, parentKey: 'US-' + id.slice(0, 2), parentIso: 'US' };
  }
  function placeFromRow(p) {
    var par = state.byKey[p.p];
    var out = { key: p.k, name: p.n, level: p.l, lat: p.la, lng: p.ln, iso2: p.c, exists: true, parentKey: p.p, parentIso: p.c };
    if (par && par.k && par.k.indexOf('US-') === 0) out.fips = par.k.slice(3, 5);
    return out;
  }

  function selectPlace(p) {
    state.sel = p; J.selected = p; state.auto = false; removeCard();
    var targetK = p.parish ? Math.min(MAXK, 40 / Math.max(0.15, (function (b) { return Math.max(Math.abs(b[1][0] - b[0][0]), Math.abs(b[1][1] - b[0][1]) * 1.5); })(d3.geoBounds(p.feature)))) : p.level === 'country' ? countryZoom(p) : p.level === 'state' ? 6 : 12;
    if (p.iso2 === 'JM') loadParishes();
    var chain = p.iso2 === 'US' ? Promise.all([loadStates(), p.fips ? loadCounties() : Promise.resolve()]) : Promise.resolve();
    function go(tk) {
      // a place far from what is on screen starts from the whole globe; a place close by never zooms out
      var far = d3.geoDistance([-state.rot[0], -state.rot[1]], [p.lng, p.lat]) > 0.2, cur = far ? 1 : state.k;
      goTo(p.lng, p.lat, Math.max(cur < tk ? tk : cur, tk > 2 ? tk : 1.8), function () { showCard(p); });
    }
    // A US state, county or city always zooms until its whole state fills the screen (never less).
    if (p.iso2 === 'US' && p.fips) {
      loadStates().then(function () {
        var sf = state.states.filter(function (f) { return String(f.id).padStart(2, '0') === p.fips; })[0], tk = targetK;
        if (sf) { var b = d3.geoBounds(sf), dx = Math.abs(b[1][0] - b[0][0]); if (dx > 180) dx = 360 - dx; var span = Math.max(dx, Math.abs(b[1][1] - b[0][1]) * 1.6, 2); tk = Math.max(tk, Math.min(40, 70 / span)); }
        go(tk);
      }).catch(function () { go(targetK); });
    } else go(targetK);
    chain.catch(function () { });
    $('view-more').style.display = 'none';
    history.replaceState(null, '', '#' + encodeURIComponent(p.key));
  }
  function countryZoom(p) {
    if (!p.feature) return 2;
    var b = d3.geoBounds(p.feature), dx = Math.abs(b[1][0] - b[0][0]); if (dx > 180) dx = 360 - dx;
    var dy = Math.abs(b[1][1] - b[0][1]); var span = Math.max(dx, dy * 1.6, 2);
    return Math.max(1.5, Math.min(span < 6 ? 60 : 7, (span < 6 ? 115 : 70) / span));
  }
  function clearSelection() { state.sel = null; J.selected = null; removeCard(); $('view-more').style.display = 'none'; state.dirty = true; history.replaceState(null, '', location.pathname + location.search); }

  /* ───────── the card ───────── */
  var card = null;
  function removeCard() { if (card) { card.remove(); card = null; } }
  function flagUrl(p) { return p.iso2 && p.level === 'country' ? 'https://flagcdn.com/w160/' + p.iso2.toLowerCase() + '.png' : (p.iso2 ? 'https://flagcdn.com/w160/' + p.iso2.toLowerCase() + '.png' : ''); }
  function showCard(p) {
    removeCard();
    var a = state.agg[p.key] || { events: 0, confirmed: 0, orgs: 0, places: 0, list: [] };
    var col = a.events ? (a.confirmed ? '#f5c400' : '#25d22b') : '#131313';
    card = document.createElement('div'); card.className = 'earth-overlay';
    var evs = a.list.slice().sort(function (x, y) { return (x.d || '9') < (y.d || '9') ? -1 : 1; }).slice(0, 2);
    var evHtml = evs.map(function (e) { return '<div class="evline"><b>' + esc(J.STATUS_LABEL[e.s] || e.s) + '</b> ' + esc(e.t) + '<br>' + esc(J.fmtRange(e.d, e.de)) + (J.pullN(e.id) ? ' \u00b7 <span class="pu-n">' + J.pullN(e.id) + ' pulling up</span>' : '') + J.calLinks(e) + '</div>'; }).join('') + (a.events ? '<button type="button" class="pu-btn" id="pu-open">I\'m pulling up</button>' : '');
    var summary = a.events ? '<span class="color-cases">' + a.events + '</span> celebration' + (a.events === 1 ? '' : 's') : '<span class="tiny">No celebration listed yet</span>';
    card.innerHTML =
      (flagUrl(p) ? '<img alt="" src="' + flagUrl(p) + '" onerror="this.style.display=\'none\'">' : '') +
      '<div class="title" style="background-color:' + col + ';color:' + (a.confirmed ? '#000' : '#fff') + '">' + esc(p.name) + '</div>' +
      '<div class="info">' + summary + '<div class="changed"><span class="time">' + (a.orgs ? a.orgs + ' organization' + (a.orgs === 1 ? '' : 's') + ' mapped' : '&nbsp;') + '</span></div>' + evHtml + '</div>';
    document.body.appendChild(card);
    var pb = card.querySelector('#pu-open'); if (pb) pb.onclick = function (ev) { ev.stopPropagation(); J.openPullUp({ events: a.list.map(function (e) { var pl = state.byKey[e.pk]; return Object.assign({}, e, { pn: pl ? pl.n : '' }); }), onChange: function () { state.dirty = true; showCard(p); } }); };
    positionCard();
    var vm = $('view-more');
    vm.style.display = 'inline-block';
    vm.textContent = (p.level === 'country' ? 'View this country' : 'View this place') + ' \u00bb';
    vm.onclick = function () { location.href = BASE + 'place/?k=' + encodeURIComponent(p.key) + (p.exists ? '' : '&n=' + encodeURIComponent(p.name) + '&l=' + p.level + '&lat=' + (+p.lat).toFixed(3) + '&lng=' + (+p.lng).toFixed(3) + (p.parentKey ? '&p=' + encodeURIComponent(p.parentKey) : '')); };
    document.title = p.name + ' | Jamaica 65 Globe';
    state.dirty = true;
  }
  function positionCard() {
    if (!card || !state.sel) return;
    var s = state.sel; if (s.lat == null) return;
    if (!visible(s.lng, s.lat)) { card.style.display = 'none'; return; }
    var xy = projection([s.lng, s.lat]); if (!xy) return;
    card.style.display = 'block';
    var r = canvas.getBoundingClientRect();
    card.style.left = Math.max(95, Math.min(W - 95, xy[0] + r.left)) + 'px'; card.style.top = Math.max(150, xy[1] + r.top) + 'px';
  }

  /* ───────── modals, search, list ───────── */
  var openEl = null, lastFocus = null;
  window.openModal = function (id) {
    lastFocus = document.activeElement; openEl = $(id); openEl.classList.add('is-open'); openEl.setAttribute('aria-hidden', 'false');
    var c = openEl.querySelector('.modal__close'); if (c) c.focus();
    if (id === 'more-info') { var d = J.daysToIndependence(); $('days-left').textContent = d > 0 ? d + ' days from today' : d === 0 ? 'today!' : 'celebrated'; }
  };
  function closeModal() { if (!openEl) return; openEl.classList.remove('is-open'); openEl.setAttribute('aria-hidden', 'true'); openEl = null; if (lastFocus) lastFocus.focus(); }
  document.addEventListener('click', function (e) {
    if (!openEl) return;
    var t = e.target;
    if (t.hasAttribute && t.hasAttribute('data-close')) closeModal();
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { if (openEl) closeModal(); else closeSearch(); } });

  window.openLeaderboard = function () {
    var rows = state.snap.places.map(function (p) { return { p: p, s: state.agg[p.k] || { events: 0, score: 0, orgs: 0 } }; });
    state.countries.forEach(function (c) { if (c.iso2 && !state.byKey['C-' + c.iso2] && state.agg['C-' + c.iso2]) rows.push({ p: { k: 'C-' + c.iso2, n: nameOverride(c), l: 'country', c: c.iso2, la: c.lat, ln: c.lng }, s: state.agg['C-' + c.iso2] }); });
    rows.sort(function (a, b) { return b.s.score - a.s.score || b.s.orgs - a.s.orgs || a.p.n.localeCompare(b.p.n); });
    $('place-list').innerHTML = rows.map(function (r, i) {
      var p = r.p, f = p.c ? 'https://flagcdn.com/w80/' + p.c.toLowerCase() + '.png' : '';
      return '<div class="country" role="button" tabindex="0" data-k="' + esc(p.k) + '"><div class="country-flag" style="background-image:url(' + f + ')"></div><div class="country-info"><div class="country-name">' + (i + 1) + '. ' + esc(p.n) + ' <span class="tiny">' + esc(p.l) + '</span></div><div class="country-cases">' + (r.s.events || 0) + ' celebration' + (r.s.events === 1 ? '' : 's') + ' <span class="tiny">&middot; ' + (r.s.orgs || 0) + ' orgs</span></div></div></div>';
    }).join('');
    openModal('all-places');
  };
  $('place-list').addEventListener('click', function (e) {
    var el = e.target.closest('.country'); if (!el) return; flyToKey(el.getAttribute('data-k')); closeModal();
  });
  $('place-list').addEventListener('keydown', function (e) { if (e.key === 'Enter') { var el = e.target.closest('.country'); if (el) { flyToKey(el.getAttribute('data-k')); closeModal(); } } });

  function flyToKey(key) {
    var row = state.byKey[key];
    if (key.indexOf('C-') === 0) {
      var c = state.countries.filter(function (x) { return x.k === key || ('C-' + x.iso2) === key; })[0];
      if (c) { selectPlace(countryPlace(c, state.land[state.countries.indexOf(c)])); return; }
    }
    if (key.indexOf('JM-') === 0) {
      loadParishes().then(function () { var f = state.parishes.filter(function (x) { return parishSlug(x) === key; })[0]; if (f) selectPlace(parishPlace(f)); });
      return;
    }
    if (key.indexOf('US-') === 0 && key.length === 5) {
      loadStates().then(function () { var f = state.states.filter(function (s) { return String(s.id).padStart(2, '0') === key.slice(3); })[0]; if (f) selectPlace(statePlace(f)); });
      return;
    }
    if (row) selectPlace(placeFromRow(row));
  }

  var searchBox = null;
  window.openSearch = function () {
    if (searchBox) { searchBox.input.focus(); return; }
    var h1 = $('title'); h1.dataset.t = h1.textContent;
    h1.innerHTML = '<input type="text" id="search-input" placeholder="SEARCH A PLACE" autocomplete="off" aria-label="Search for a country, state or city">';
    var list = document.createElement('div'); list.style.cssText = 'position:absolute;left:50%;transform:translateX(-50%);top:70px;background:#111;border:1px solid #daa520;border-radius:8px;min-width:260px;max-width:90vw;display:none;text-align:left;z-index:30;overflow:hidden';
    $('header').appendChild(list);
    var input = $('search-input'); searchBox = { input: input, list: list }; input.focus();
    input.addEventListener('input', function () {
      var q = input.value.trim().toLowerCase(); if (!q) { list.style.display = 'none'; return; }
      var pool = [];
      state.countries.forEach(function (c) { pool.push({ k: c.iso2 ? 'C-' + c.iso2 : c.k, n: nameOverride(c), l: 'country', w: 3, extra: c.iso2 || '' }); });
      state.snap.places.forEach(function (p) { if (p.l !== 'country') pool.push({ k: p.k, n: p.n, l: p.l, w: 2, extra: p.c }); });
      var res = pool.map(function (x) { var n = x.n.toLowerCase(), s = n.indexOf(q); return { x: x, s: s === 0 ? 0 : s > 0 ? 1 : (x.extra.toLowerCase() === q ? 2 : 9) }; })
        .filter(function (r) { return r.s < 9; }).sort(function (a, b) { return a.s - b.s || b.x.w - a.x.w || a.x.n.localeCompare(b.x.n); }).slice(0, 8);
      list.innerHTML = res.map(function (r) { return '<div role="option" tabindex="0" data-k="' + esc(r.x.k) + '" style="padding:10px 14px;color:#fff;cursor:pointer;border-bottom:1px solid #222">' + esc(r.x.n) + ' <span class="tiny">' + esc(r.x.l) + '</span></div>'; }).join('') || '<div style="padding:10px 14px;color:#999">No match</div>';
      list.style.display = 'block';
    });
    list.addEventListener('click', function (e) { var el = e.target.closest('[data-k]'); if (el) { flyToKey(el.getAttribute('data-k')); closeSearch(); } });
    list.addEventListener('keydown', function (e) { if (e.key === 'Enter') { var el = e.target.closest('[data-k]'); if (el) { flyToKey(el.getAttribute('data-k')); closeSearch(); } } });
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { var first = list.querySelector('[data-k]'); if (first) { flyToKey(first.getAttribute('data-k')); closeSearch(); } } });
  };
  function closeSearch() {
    if (!searchBox) return;
    var h1 = $('title'); h1.textContent = h1.dataset.t || 'JAMAICA 65'; searchBox.list.remove(); searchBox = null;
  }

  var SUB = '';
  var SUBS = { events: '', network: '', pride: '' };
  window.switchMode = function (mode) {
    if (mode === true) mode = 'network'; else if (mode === false) mode = 'events';
    state.mode = mode; closeStory(); removeCard();
    var net = mode === 'network';
    $('legend-title').textContent = net ? 'Organizations' : 'Celebrations';
    $('legend-start').textContent = net ? 'No contacts yet' : 'No plans yet';
    $('legend-end').textContent = net ? 'Most mapped' : 'Confirmed';
    $('subtitle').textContent = SUBS[mode]; $('subtitle').style.display = SUBS[mode] ? 'block' : 'none'; setTimeout(resize, 0);
    $('gradient').className = net ? 'network' : '';
    $('legend').style.display = (mode === 'pride' || window.innerWidth < 680) ? 'none' : 'block';
    document.body.classList.toggle('pride-on', mode === 'pride');
    state.auto = false;
    if (mode === 'pride') { if (state.k > 1.5 && !state.anim) goTo(-76.79, 17.97, 1); state.sel = null; J.selected = null; $('view-more').style.display = 'none'; if (!state.pride) loadPride(); else renderPrideList(); }
    Array.prototype.forEach.call(document.querySelectorAll('#zoomctl button.mode'), function (b) { var on = b.getAttribute('data-mode') === mode; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
    state.dirty = true;
  };
  Array.prototype.forEach.call(document.querySelectorAll('#zoomctl button.mode'), function (b) { b.onclick = function () { window.switchMode(b.getAttribute('data-mode')); }; });

  /* ───────── Jamaican Pride: stories as lights that travel from Jamaica to the world ───────── */
  var catFilter = 'all';
  function loadPride() {
    fetchJSON(BASE + 'data/pride.json?v=18').then(function (d) { state.pride = d; state.prideSel = null; renderPrideList(); state.dirty = true; })
      .catch(function () { $('pride-list').innerHTML = '<h3>Jamaican Proud</h3><p class="tiny" style="padding:6px">The stories could not load. Please refresh.</p>'; });
  }
  function prideStories() { return (state.pride ? state.pride.stories : []).filter(function (x) { return catFilter === 'all' || x.cat === catFilter; }); }
  function renderPrideList() {
    var P = state.pride; if (!P) return;
    var chips = '<button class="chip' + (catFilter === 'all' ? ' on' : '') + '" data-c="all">All</button>' + Object.keys(P.cats).map(function (k) { return '<button class="chip' + (catFilter === k ? ' on' : '') + '" data-c="' + k + '">' + esc(P.cats[k].name) + '</button>'; }).join('');
    $('pride-list').innerHTML = '<h3>Jamaican Proud</h3><div class="chips">' + chips + '</div>' + prideStories().map(function (x) {
      return '<button class="item' + (state.prideSel === x.id ? ' on' : '') + '" data-id="' + x.id + '"><span class="dot" style="color:' + P.cats[x.cat].color + '"></span><span>' + esc(x.title) + '<small>' + esc(x.when) + '</small></span></button>'; }).join('');
    Array.prototype.forEach.call($('pride-list').querySelectorAll('.chip'), function (c) { c.onclick = function () { catFilter = c.getAttribute('data-c'); renderPrideList(); state.dirty = true; }; });
    Array.prototype.forEach.call($('pride-list').querySelectorAll('.item'), function (i) { i.onclick = function () { openStory(i.getAttribute('data-id')); }; });
  }
  function storyById(id) { return state.pride.stories.filter(function (x) { return x.id === id; })[0]; }
  function artSvg(color, seed) {
    var rays = '', i; for (i = 0; i < 24; i++) { var a = i * 15 * Math.PI / 180, l = 180 + ((i * 37 + seed) % 5) * 22; rays += '<line x1="170" y1="75" x2="' + (170 + Math.cos(a) * l).toFixed(1) + '" y2="' + (75 + Math.sin(a) * l).toFixed(1) + '" stroke="' + color + '" stroke-opacity="' + (i % 2 ? '.22' : '.4') + '" stroke-width="' + (i % 3 ? 1 : 2.4) + '"/>'; }
    return '<svg viewBox="0 0 340 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><radialGradient id="pg" cx="50%" cy="50%" r="70%"><stop offset="0" stop-color="' + color + '" stop-opacity=".55"/><stop offset="1" stop-color="#000" stop-opacity="1"/></radialGradient></defs><rect width="340" height="150" fill="url(#pg)"/>' + rays +
      '<circle cx="170" cy="75" r="22" fill="none" stroke="' + color + '" stroke-width="2"/><circle cx="170" cy="75" r="40" fill="none" stroke="' + color + '" stroke-opacity=".6"/><circle cx="170" cy="75" r="62" fill="none" stroke="' + color + '" stroke-opacity=".35"/><circle cx="170" cy="75" r="7" fill="#fff"/>' +
      '<rect y="140" width="340" height="10" fill="#000"/><rect y="140" width="100" height="10" fill="#009b3a"/><rect x="100" y="140" width="140" height="10" fill="#fed100"/><rect x="240" y="140" width="100" height="10" fill="#009b3a"/></svg>';
  }
  function openStory(id) {
    var x = storyById(id); if (!x) return; var P = state.pride, col = P.cats[x.cat].color;
    state.prideSel = id; document.body.classList.add('story-on'); state.auto = false; state.idleAt = performance.now() + 30000;
    var pts = [[x.origin.lng, x.origin.lat]].concat(x.landed.map(function (l) { return [l.lng, l.lat]; }));
    var c = d3.geoCentroid({ type: 'MultiPoint', coordinates: pts });
    var bb = d3.geoBounds({ type: 'MultiPoint', coordinates: pts }), dx = Math.abs(bb[1][0] - bb[0][0]); if (dx > 180) dx = 360 - dx;
    var span = Math.max(dx, Math.abs(bb[1][1] - bb[0][1]) * 1.6);
    goTo(c[0], c[1], x.landed.length ? Math.max(1, Math.min(8, 70 / Math.max(span, 10))) : 9);
    var card = $('pride-card'), seed = id.length * 7;
    var src = x.src && /^https?:\/\//.test(x.src.u) ? '<div class="src">Source: <a href="' + esc(x.src.u) + '" target="_blank" rel="noopener">' + esc(x.src.t) + '</a></div>' : (x.src && x.src.u ? '<div class="src">Learn more: <a href="' + esc(x.src.u) + '">' + esc(x.src.t) + '</a></div>' : '');
    card.innerHTML = '<button class="x" aria-label="Close story">\u2715</button><div class="art">' + artSvg(col, seed) + '<img alt="AI-made illustration" src="' + BASE + 'pride/' + id + '.jpg" onload="this.nextSibling.style.display=\'block\'" onerror="this.remove()"><span class="ai" style="display:none">AI-made illustration</span></div><div class="body"><div class="when">' + esc(x.when) + ' \u00b7 ' + esc(P.cats[x.cat].name) + '</div><h2>' + esc(x.title) + '</h2><p class="line">' + esc(x.line) + '</p><p>' + esc(x.story) + '</p>' +
      (x.landed.length ? '<div class="landed">Where it landed:<br>' + x.landed.map(function (l) { return '<span>' + esc(l.n) + '</span>'; }).join('') + '</div>' : (x.nohome ? '' : '<div class="landed">Starts and stays here, at home in Jamaica.</div>')) + src + '</div>';
    card.style.display = 'block'; card.querySelector('.x').onclick = closeStory;
    var it = $('pride-list').querySelectorAll('.item'); Array.prototype.forEach.call(it, function (i) { i.classList.toggle('on', i.getAttribute('data-id') === id); });
    state.dirty = true;
  }
  function closeStory() { var c = $('pride-card'); if (c) c.style.display = 'none'; state.prideSel = null; document.body.classList.remove('story-on'); state.dirty = true; Array.prototype.forEach.call(document.querySelectorAll('#pride-list .item.on'), function (i) { i.classList.remove('on'); }); }
  function drawPride(t) {
    var P = state.pride; state.prideHits = []; if (!P) return;
    var list = prideStories(), HUB = [-76.79, 17.97], placed = [];
    var cardEl = $('pride-card'), LIM = W - 20, LEFT = 8, plEl = $('pride-list');
    if (plEl && W > 760 && plEl.offsetWidth) LEFT = plEl.getBoundingClientRect().right + 6;
    if (state.prideSel && cardEl && cardEl.style.display !== 'none') { var cr = cardEl.getBoundingClientRect(); if (cr.left > 200) LIM = cr.left - 10; }
    function putLabel(text, px, py, bold) {
      ctx.font = '600 12px Rubik, sans-serif'; var w = ctx.measureText(text).width, right = px + 11 + w > LIM, x0 = right ? px - 11 - w : px + 11, y0 = py + 4, tries = 0; if (x0 < LEFT) x0 = LEFT;
      function hit() { for (var q = 0; q < placed.length; q++) { var r = placed[q]; if (x0 < r[2] && x0 + w > r[0] && y0 - 12 < r[3] && y0 + 4 > r[1]) return true; } return false; }
      while (hit() && tries++ < 8) y0 += 15;
      placed.push([x0, y0 - 12, x0 + w, y0 + 4]);
      labelQ.push(function () { ctx.font = '600 12px Rubik, sans-serif'; ctx.textAlign = 'left'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.85)'; ctx.strokeText(text, x0, y0); ctx.fillStyle = bold ? '#fff' : 'rgba(255,255,255,.95)'; ctx.fillText(text, x0, y0); });
    }
    list.forEach(function (x, si) {
      var col = P.cats[x.cat].color, sel = state.prideSel === x.id, dim = state.prideSel && !sel;
      if (dim && state.k > 3) return;
      var o = [x.origin.lng, x.origin.lat], atHub = Math.abs(o[0] - HUB[0]) < 0.08 && Math.abs(o[1] - HUB[1]) < 0.08;
      x.landed.forEach(function (l, li) {
        var d = [l.lng, l.lat], interp = d3.geoInterpolate(o, d), N = 36, pts = [], k;
        if (!(visible(o[0], o[1]) || visible(d[0], d[1]) || (function (m) { return visible(m[0], m[1]); })(interp(0.5)))) return;
        for (k = 0; k <= N; k++) { var q = interp(k / N); pts.push(q); }
        function trace(from, to) { var open = false; ctx.beginPath(); for (var j = from; j <= to; j++) { var q2 = pts[j]; if (!visible(q2[0], q2[1])) { open = false; continue; } var xy = projection(q2); if (open) ctx.lineTo(xy[0], xy[1]); else { ctx.moveTo(xy[0], xy[1]); open = true; } } }
        trace(0, N); ctx.strokeStyle = col; ctx.globalAlpha = dim ? .06 : (sel ? .28 : .14); ctx.lineWidth = sel ? 7 : 4; ctx.stroke();
        ctx.globalAlpha = dim ? .18 : (sel ? 1 : .6); ctx.lineWidth = sel ? 2 : 1.2; trace(0, N); ctx.stroke(); ctx.globalAlpha = 1;
        var u = ((t / (3400 + li * 400) + si * .137 + li * .31) % 1), idx = Math.floor(u * N);
        for (var tail = 0; tail < 9; tail++) { var qi = idx - tail; if (qi < 0) break; var qp = pts[qi]; if (!visible(qp[0], qp[1])) continue; var pp = projection(qp); ctx.beginPath(); ctx.arc(pp[0], pp[1], (sel ? 3.6 : 2.6) * (1 - tail / 10), 0, 7); ctx.fillStyle = col; ctx.globalAlpha = (dim ? .25 : 1) * (1 - tail / 9); ctx.fill(); }
        ctx.globalAlpha = 1;
        // the place where it happened: a real bead at the real spot, labelled when its story is open
        if (visible(d[0], d[1]) && inC.apply(null, projection(d).concat([4]))) {
          var dp = projection(d), bl = ((t / 1800 + li * .4 + si * .2) % 1);
          ctx.beginPath(); ctx.arc(dp[0], dp[1], sel ? 5 : 3, 0, 7); ctx.fillStyle = sel ? '#fff' : col; ctx.globalAlpha = dim ? .3 : 1; ctx.fill();
          ctx.beginPath(); ctx.arc(dp[0], dp[1], (sel ? 5 : 3) + bl * 10, 0, 7); ctx.strokeStyle = col; ctx.globalAlpha = (dim ? .2 : .8) * (1 - bl); ctx.lineWidth = 1.2; ctx.stroke(); ctx.globalAlpha = 1;
          state.prideHits.push({ id: x.id, x: dp[0], y: dp[1] });
          if (sel) putLabel(W <= 760 ? l.n.split(':')[0] : l.n, dp[0], dp[1], true);
        }
      });
      // where it began: one shared Kingston bead; a story that began somewhere else has its own bead at that real place
      if (visible(o[0], o[1]) && inC.apply(null, projection(o).concat([4]))) {
        if (!atHub || sel || !x.landed.length) {
          var op = projection(o), pulse = (t / 1400 + si * .21) % 1, r0 = sel ? 6 : (x.landed.length ? 3.2 : 4.5);
          ctx.beginPath(); ctx.arc(op[0], op[1], r0, 0, 7); ctx.fillStyle = '#fff'; ctx.globalAlpha = dim ? .35 : 1; ctx.fill();
          ctx.beginPath(); ctx.arc(op[0], op[1], r0 + pulse * 12, 0, 7); ctx.strokeStyle = col; ctx.globalAlpha = (dim ? .2 : .9) * (1 - pulse); ctx.lineWidth = 1.6; ctx.stroke(); ctx.globalAlpha = 1;
          if (!x.landed.length) state.prideHits.push({ id: x.id, x: op[0], y: op[1] });
          if (sel || (!x.landed.length && state.k >= 14)) putLabel(sel ? x.origin.n : x.title, op[0], op[1], sel);
        }
      }
    });
    if (visible(HUB[0], HUB[1]) && inC.apply(null, projection(HUB).concat([4]))) {
      var hp = projection(HUB), hpulse = (t / 1600) % 1;
      ctx.beginPath(); ctx.arc(hp[0], hp[1], 4.5, 0, 7); ctx.fillStyle = '#fff'; ctx.globalAlpha = state.prideSel ? .6 : 1; ctx.fill();
      ctx.beginPath(); ctx.arc(hp[0], hp[1], 4.5 + hpulse * 16, 0, 7); ctx.strokeStyle = '#f5c400'; ctx.globalAlpha = .8 * (1 - hpulse); ctx.lineWidth = 1.6; ctx.stroke(); ctx.globalAlpha = 1;
      if (!state.prideSel) putLabel('Kingston, Jamaica', hp[0], hp[1], true);
    }
  }

  /* ───────── particles (original, small) ───────── */
  (function particles() {
    if (reduceMotion) return;
    var pc = document.createElement('canvas'), pctx = pc.getContext('2d'); $('particles').appendChild(pc);
    var pts = [], cols = ['#fdcf58', '#757676', '#0a7a35', '#00b04a', '#f5c400'];
    function size() { pc.width = innerWidth; pc.height = innerHeight; }
    size(); addEventListener('resize', size);
    for (var i = 0; i < 70; i++) pts.push({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, r: 1 + Math.random() * 2.2, a: 0.15 + Math.random() * 0.4, c: cols[i % cols.length], vx: (Math.random() - .5) * 0.25, vy: (Math.random() - .5) * 0.25 });
    (function tick() {
      pctx.clearRect(0, 0, pc.width, pc.height);
      pts.forEach(function (p) {
        p.x += p.vx; p.y += p.vy; if (p.x < 0) p.x = pc.width; if (p.x > pc.width) p.x = 0; if (p.y < 0) p.y = pc.height; if (p.y > pc.height) p.y = 0;
        pctx.globalAlpha = p.a; pctx.fillStyle = p.c; pctx.beginPath(); pctx.arc(p.x, p.y, p.r, 0, 7); pctx.fill();
      });
      requestAnimationFrame(tick);
    })();
  })();


  /* ───────── zoom controls and "back to the full globe" ───────── */
  loadParishes().catch(function () { });
  setInterval(function () { if (state.k >= 8 && !state.parishes && !state.parishLoading) { state.parishLoading = true; loadParishes().catch(function () { state.parishLoading = false; }); } }, 1000);
  function zoomBy(f) {
    state.auto = false; state.idleAt = performance.now() + 8000;
    var k1 = Math.max(1, Math.min(MAXK, state.k * f));
    state.anim = { t0: performance.now(), dur: reduceMotion ? 1 : 250, r0: state.rot.slice(), r1: state.rot.slice(), k0: state.k, k1: k1 };
  }
  function homeK() { return W <= 760 ? 39 : 46; }
  var HOME_ROT = [77.3, -18.15];   // Jamaica, enlarged to fill the round globe
  function viewTo(r1, k1) {
    removeCard(); state.sel = null; J.selected = null; $('view-more').style.display = 'none';
    document.title = 'Jamaica 65 Global Outreach Globe | Ras Tafari Inc.';
    history.replaceState(null, '', location.pathname + location.search);
    var r0 = state.rot.slice(), d = ((r1[0] - r0[0]) % 360 + 540) % 360 - 180; r1 = [r0[0] + d, r1[1]];
    state.anim = { t0: performance.now(), dur: reduceMotion ? 1 : 1100, r0: r0, r1: r1, k0: state.k, k1: k1,
      done: function () { state.auto = false; } };
    state.auto = false; state.dirty = true;
  }
  // Opening animation: the page opens on an enlarged Jamaica, holds a moment, then pulls back to the whole globe.
  function intro() {
    if (reduceMotion) return;
    state.k = homeK(); state.rot = HOME_ROT.slice(); state.dirty = true;
    setTimeout(function () {
      if (state.touched || state.drag || state.anim || Object.keys(state.pointers).length || state.sel || state.mode !== 'events' || Math.abs(state.k - homeK()) > 1) return;
      state.auto = false;
      state.anim = { t0: performance.now(), dur: 4600, r0: state.rot.slice(), r1: [76.79, -17.97], k0: state.k, k1: 1, log: true, done: function () { state.auto = true; state.idleAt = 0; } };
    }, 1400);
  }
  function homeView() { viewTo(HOME_ROT, homeK()); }
  function fullGlobe() { viewTo([76.79, -17.97], 1); }
  $('z-in').onclick = function () { zoomBy(1.5); };
  $('z-out').onclick = function () { zoomBy(1 / 1.5); };
  $('z-home').onclick = homeView;
  $('full-globe').onclick = fullGlobe;
  $('title').addEventListener('click', function (e) { if (e.target.tagName !== 'INPUT') homeView(); });
  $('title').style.cursor = 'pointer';
  canvas.addEventListener('dblclick', function (e) { e.preventDefault(); zoomBy(1.6); });
  document.addEventListener('keydown', function (e) {
    if (openEl || (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName))) return;
    if (e.key === '+' || e.key === '=') zoomBy(1.5);
    else if (e.key === '-' || e.key === '_') zoomBy(1 / 1.5);
    else if (e.key === '0' || e.key === 'Escape') homeView();
  });
  setInterval(function () { $('full-globe').style.display = (state.k > 1.15) && $('footer').style.display === 'block' ? 'block' : 'none'; }, 250);

  ['gesturestart', 'gesturechange', 'gestureend'].forEach(function (ev) { document.addEventListener(ev, function (e) { e.preventDefault(); }, { passive: false }); });
  document.addEventListener('touchmove', function (e) { if (e.target === canvas || e.touches.length > 1) e.preventDefault(); }, { passive: false });
  if (window.visualViewport) window.visualViewport.addEventListener('resize', function () { window.scrollTo(0, 0); resize(); });
  addEventListener('orientationchange', function () { setTimeout(resize, 250); });

  /* ───────── start ───────── */
  addEventListener('resize', resize);
  resize();
  requestAnimationFrame(frame);
  load().then(function () {
    $('loader').style.display = 'none';
    ['header', 'footer', 'legend', 'leaderboard', 'search', 'represent', 'zoomctl'].forEach(function (id) { var e = $(id); if (e) e.style.display = id === 'zoomctl' ? 'flex' : 'block'; });
    resize(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(resize);
    if (W <= 760 && !state.anim) state.k = homeK();
    $('header').style.display = 'block';
    if (window.innerWidth < 680) $('legend').style.display = 'none';
    var h = decodeURIComponent((location.hash || '').slice(1));
    if (h.indexOf('pride') === 0) { window.switchMode('pride'); var sid = h.split(':')[1]; if (sid) { var t0 = setInterval(function () { if (state.pride) { clearInterval(t0); openStory(sid); } }, 100); } }
    else if (h) flyToKey(h);
    else {
      // An organization that is linked in starts on its own place: /jamaica65/globe/?from=<place key>
      var from = new URLSearchParams(location.search).get('from');
      if (from && /^[A-Za-z0-9-]{2,60}$/.test(from) && (state.byKey[from] || /^US-\d{2,5}$/.test(from) || /^C-/.test(from) || /^JM-[a-z-]+$/.test(from))) flyToKey(from);
      else intro();
    }
    setInterval(refresh, 120000);
  }).catch(function (err) {
    $('loader').style.display = 'none';
    $('subtitle').textContent = 'The globe could not load its data. Please refresh. (' + err.message + ')';
    $('header').style.display = 'block';
  });
})();
