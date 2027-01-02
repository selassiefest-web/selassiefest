/* One thing per screen, on every BIOS102 page (Stephen, Dec 31, 2026: our students have ADHD; never this much on one page).
   The page keeps all of its content and its own code. This only hides every part but one, and puts Back and Next under it.
   A part is one idea: at most about 45 words, or 3 list items, or one question, one picture, one form. Printing gives the whole page.
   Words used below:  sep  = always a part of its own (split again if it is long)
                      atom = never split (a question with its answers, a small tool)
                      ctx  = a title that stays above every part under it
                      keep = always on the screen      hide = never on the screen      after = waits for the last part
   Deck.to(element) opens the part that holds it. */
(function () {
  'use strict';
  if (window.Deck) return;
  var MAX = 45, ITEMS = 3;
  var SEP = '.tile,.ask1,.card,.one,article,section,.rm-card,.box,.q,.mq-q,.fn,.qcard,.morph-card,.term-card,.organism-card,.gallery figure,.shots figure';
  var ATOM = 'form,dialog,figure,svg,canvas,video,iframe,fieldset,.ask1,.one,.q,.mq-q,.fn,.qcard,.morph-card,.term-card,.organism-card,[data-atom]';
  // what differs from page to page
  var PAGES = {
    lab: { root: '#app', keep: '.top,.tally,.about', ctx: '.allwords', atom: '.sc,.more,#vq,#words .card,.onlylab,.must,.flow,.card:has(#ans)', own: '.more', next: '.top>a.btn', start: '.sc li.next', off: function (q) { var s = q.get('s'); return !q.get('at') || s === 'in' || (s !== 'pre' && s !== 'post'); } },   // the week page is one whole screen, as in BIOS101 (Stephen, Jan 1, 2027)
    review: { root: '#app', keep: '.top,.about', atom: '.card' },
    plan: { root: '#app', keep: '.top' }, map: { root: '#app', keep: '.top' }, slides: { root: '#app', keep: '.top' }, keep: { root: '#app', keep: '.top' },
    'mock-exam-3': { root: '#app', keep: '.top' },
    index: { sep: '.how>div,.pills,#me', atom: '#me,.lab' },
    // word parts and sounds: one word on a screen; the finder stays
    morphemes: { root: '.wrap', ctx: '.term-section-head' }, 'morphemes-ex4': { root: '.wrap', ctx: '.term-section-head' }, 'morphemes-ex7': { root: '.wrap', ctx: '.term-section-head' },
    pronounce: { root: '.wrap', ctx: '.term-section-head', keep: '.term-controls' },
    exercise: { root: '.wrap', atom: '#table-area' },
    fish: { keep: 'p.tabs:has([data-part]),p.tabs:has([data-mode])', hide: '.toplinks', next: '.fishnext' },
    'site-map': { ctx: '.head', keep: '.hero' },
    'worm-lab-makeup': { ctx: '.meta' },
    'mock-exam-2': { root: '.wrap', ctx: '.keyline', keep: '#score' },
    'mock-quiz-2': { root: '.wrap', keep: '.mq-hud' }, 'mock-quiz-3': { root: '.wrap', keep: '.mq-hud' },
    'sponge-systems': { root: '.wrap', ctx: '.thread-label', sep: '.thread .step,.loop>div', atom: '.board' },
    'cnidaria-video-quiz': { root: '.wrap', sep: '.top-grid>div', atom: '.top-grid>div' },
    'follow-the-sperm': { root: '.wrap', atom: '.para', own: '.panel' },
    pilobolus: { root: '.wrap', ctx: 'tr.cond-head,.section-head' },
    'Studio_vs._Duplex__Homosporous_vs._Heterosporous': { atom: '.plan,.toggle' },
    // pages that already go step by step: a long step is split, and the page's own buttons wait for its last part
    'porifera-cnidaria': { root: 'section.step.on', after: '#nav', live: 'main' }, 'homosporous-heterosporous': { root: 'section.step.on', after: '#nav', live: 'main' },
    game: { off: true }, swipe: { off: true }, 'mock-exam': { off: true }, search: { off: true }, 'grant-studio': { off: true },
    // My Path pages: one.js picks the view, this splits a long one
    path: { after: '#one', keep: '.bar' }, courses: { after: '#one', keep: '.bar' }, week: { after: '#one', keep: '.bar' }, step: { after: '#one', keep: '.bar' }, exams: { keep: '.bar,#one' },
    apply: { root: '.sd-main', spa: true }, 'research-match': { root: '.sd-main', spa: true }, summer: { root: '.sd-main', spa: true }
  };
  var page = location.pathname.split('/').pop().replace('.html', '') || 'index', q = new URLSearchParams(location.search);
  var P = PAGES[page] || {}, root, bar, sheet, units = [], at = 0, view = '', obs, moving = false;
  window.Deck = { to: to, pages: PAGES };
  if (P.off === true || (typeof P.off === 'function' && P.off(q))) return;

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function is(e, s) { return !!s && e.matches(s); }
  function seen(e) { return e.getClientRects().length > 0 || (getComputedStyle(e).display === 'contents'); }
  function words(e) {
    var n = 0, t, w = document.createTreeWalker(e, 4), p, d;
    while ((t = w.nextNode())) {
      if (!t.nodeValue.trim()) continue;
      p = t.parentElement;
      if (p.closest('script,style,option,noscript,[hidden]')) continue;
      d = p.closest('details');
      if (d && !d.open && !p.closest('summary')) continue;
      if (p !== e && !seen(p)) continue;
      n += t.nodeValue.trim().split(/\s+/).length;
    }
    return n + 12 * e.querySelectorAll('textarea').length + 20 * e.querySelectorAll('img,canvas,video,iframe').length + (/^(IMG|CANVAS|VIDEO|IFRAME|SVG)$/i.test(e.tagName) ? 20 : 0);
  }
  var FIELD = 'textarea,select,input:not([type=hidden])', CTL = FIELD + ',button';
  function has(e, s) { return e.matches(s) || !!e.querySelector(s); }
  function loose(e) { return [].some.call(e.childNodes, function (n) { return n.nodeType === 3 && n.nodeValue.trim(); }); }
  // a long paragraph: a few sentences at a time. The words, links and bold stay as they are.
  function loosen(e) {
    var piece = null, n = 0, next;
    function open() { piece = document.createElement('span'); piece.className = 'dkp'; e.insertBefore(piece, next); n = 0; }
    [].slice.call(e.childNodes).forEach(function (k) {
      next = k;
      if (k.nodeType === 1 && /^(block|flex|grid|table)$/.test(getComputedStyle(k).display)) { piece = null; return; }
      if (k.nodeType !== 3) { if (k.nodeType === 1) { if (!piece) open(); n += words(k); piece.appendChild(k); } return; }
      (k.nodeValue.match(/[\s\S]*?[.!?]["”’)]*\s+(?=["“(]?[A-Z])|[\s\S]+$/g) || []).forEach(function (t) {
        var w = t.trim() ? t.trim().split(/\s+/).length : 0, end = /[.!?]["”’)]*\s+$/.test(t);
        if (!piece && !w) return;
        if (!piece) open();
        piece.appendChild(document.createTextNode(t)); n += w;
        if (end && n >= 22) piece = null;
      });
      k.remove();
    });
  }
  // small print goes with what it is about, never on a screen alone
  var QUIET = '[role=status],[aria-live],.key,.wsay,.pages,.hint,.say,.note,.mark,.page-note,.source,.lede,.sub,.who,.eyebrow,.kicker,.sd-kicker,small';
  function light(u) { return !u.ctl && u.w <= 26 && u.els.every(function (e) { return !seen(e) || e.matches(QUIET); }); }
  function settle(list) {
    var out = [];
    list.forEach(function (u, i) {
      if (!light(u)) return out.push(u);
      var p = out[out.length - 1], n = list[i + 1], c = function (x) { return x && x.ctx.length ? x.ctx[x.ctx.length - 1].e : null; };
      if (p && c(p) === c(u)) { p.els = p.els.concat(u.els); p.w += u.w; }
      else if (n) { n.els = u.els.concat(n.els); n.w += u.w; n.ctx = u.ctx.filter(function (x) { return n.ctx.every(function (y) { return y.e !== x.e; }); }).concat(n.ctx); }
      else out.push(u);
    });
    return out;
  }
  function level(e) { return /^H[1-6]$/.test(e.tagName) ? +e.tagName.charAt(1) : is(e, P.ctx) ? 5 : 0; }

  // ---- the parts of the page ----
  function build() {
    var out = [];
    function unit(ctx) { var u = { els: [], w: 0, n: 0, ctl: false, field: false, ctx: ctx.slice() }; ctx.forEach(function (c) { c.used = true; }); out.push(u); return u; }
    function add(u, e, w) { u.els.push(e); u.w += w; if (w && has(e, CTL)) u.ctl = true; if (w && has(e, FIELD)) u.field = true; }
    // lists and tables: a few rows at a time
    function rows(list, ctx, max) {
      var cur = null, prev = null;
      list.forEach(function (li, k) {
        if (li.tagName === 'LI' && li.parentElement.tagName === 'OL' && !li.hasAttribute('value')) li.value = k + 1;
        if (!seen(li)) { if (cur) add(cur, li, 0); return; }
        var w = words(li);
        var top = li.tagName === 'TR' && !li.querySelector('td') ? 4.5 : 5;
        if (is(li, P.ctx) || top < 5) { ctx = ctx.filter(function (c) { return c.lv < top; }).concat({ lv: top, e: li }); cur = prev = null; return; }
        if (!cur || cur.n >= max || cur.w + w > MAX) { prev = cur; cur = unit(ctx); }
        add(cur, li, w); cur.n++;
      });
      // never one lonely line at the end
      if (cur && prev && cur.n === 1 && prev.n >= 3) { var e = prev.els.pop(), m = words(e); prev.w -= m; cur.els.unshift(e); cur.w += m; }
    }
    function walk(box, ctx) {
      var cur = null, lone = function () { ctx.forEach(function (c) { if (!c.used && c.mine === box) { c.used = true; var u = unit([]); add(u, c.e, 1); } }); };
      [].forEach.call(box.children, function (c) {
        if (/^(SCRIPT|STYLE|LINK|TEMPLATE|NOSCRIPT|BR)$/.test(c.tagName) || c === bar || is(c, P.keep) || is(c, P.hide) || is(c, P.after)) return;
        if (!seen(c)) { if (cur) { add(cur, c, 0); if (!c.__deck && words(c) < 90 && !/^(SECTION|ARTICLE|MAIN)$/.test(c.tagName)) c.__deck = 1; } return; }
        // something that was hidden and has now opened stays with the part that opened it
        if (c.__deck && cur) { add(cur, c, 0); return; }
        var lv = level(c);
        if (lv === 1) { ctx = []; return; }   // the page's title is always there
        if (lv) {
          ctx.filter(function (x) { return x.lv >= lv && !x.used && x.mine === box; }).forEach(function (x) { x.used = true; add(unit([]), x.e, 1); });
          ctx = ctx.filter(function (x) { return x.lv < lv; }).concat({ lv: lv, e: c, mine: box }); cur = null; return;
        }
        var w = words(c), sep = is(c, SEP) || is(c, P.sep), atom = is(c, ATOM) || is(c, P.atom), kids = c.children.length;
        if (!w && !has(c, CTL + ',svg')) { if (cur) add(cur, c, 0); return; }
        if (atom && c.tagName === 'FORM' && w > 80) atom = false;
        if (!atom && w > MAX + 12 && loose(c) && /^(P|DIV|LI|BLOCKQUOTE|DD)$/.test(c.tagName) && !has(c, CTL) && !c.id) loosen(c);
        var deeper = !atom && kids && !loose(c) && (w > MAX || c.querySelector(SEP + (P.sep ? ',' + P.sep : '') + (P.keep ? ',' + P.keep : '')) || c.querySelector('h1') || c.querySelectorAll('details').length > ITEMS || (c.querySelectorAll(FIELD).length > 1 && !/^(UL|OL|TABLE)$/.test(c.tagName)));
        if (deeper) {
          cur = null;
          if (/^(UL|OL|DL)$/.test(c.tagName) && c.tagName !== 'DL') return rows([].slice.call(c.children), ctx, ITEMS);
          if (c.tagName === 'TABLE') return rows([].slice.call(c.rows), ctx, 4);
          return walk(c, ctx);
        }
        if (sep || atom) { cur = null; add(unit(is(c, P.own) ? [] : ctx), c, w); return; }
        var quiet = is(c, QUIET) || (!has(c, FIELD) && c.querySelector('button') && words(c) < 25);
        if (cur && ((cur.w + w > MAX && !(quiet && cur.ctl)) || (cur.ctl && !quiet) || (c.tagName === 'DETAILS' && cur.n >= ITEMS))) cur = null;
        if (!cur) cur = unit(ctx);
        add(cur, c, w); if (c.tagName === 'DETAILS') cur.n++;
      });
      lone();
    }
    walk(root, []);
    return settle(out.filter(function (u) { return u.w > 0 || u.ctl; }));
  }
  function title(u) {
    var h = u.ctx.filter(function (c) { return c.lv < 7; }).pop(), e = h ? h.e : u.els[0].querySelector('h2,h3,h4,legend,summary') || u.els[0];
    var t = (e.textContent || '').replace(/\s+/g, ' ').trim();
    if (!t) t = (e.querySelector && e.querySelector('[aria-label]') || { getAttribute: function () { return 'Next part'; } }).getAttribute('aria-label');
    return t.length > 38 ? t.slice(0, 36).replace(/\s\S*$/, '') + '…' : t;
  }

  // ---- what is on the screen ----
  function draw(keepAt) {
    if (!root) return;
    if (obs) obs.disconnect();
    if (P.live) {
      var now = document.querySelector(P.root);
      if (now && now !== root) { root.querySelectorAll('[data-off]').forEach(function (e) { e.removeAttribute('data-off'); }); root = now; at = 0; keepAt = false; }
      if (bar.parentElement !== root) root.appendChild(bar);
    }
    var held = keepAt && units[at] && units[at].els[0];
    sheet.disabled = true;
    units = build();
    if (held && held.isConnected) units.some(function (u, i) { if (u.els.indexOf(held) >= 0) { at = i; return true; } return false; });
    at = Math.min(Math.max(at, 0), Math.max(units.length - 1, 0));
    var on = units[at], names = units.map(title), last = at >= units.length - 1;
    root.querySelectorAll('[data-off],[data-on],[data-solo]').forEach(function (e) { e.removeAttribute('data-big'); e.removeAttribute('data-off'); e.removeAttribute('data-on'); e.removeAttribute('data-solo'); });
    var show = [];
    if (on) { show = on.els.concat(on.ctx.map(function (c) { return c.e; })); }
    units.forEach(function (u) { u.els.concat(u.ctx.map(function (c) { return c.e; })).forEach(function (e) { if (show.indexOf(e) < 0) e.setAttribute('data-off', ''); }); });
    if (on && units.length > 1) {
      on.els.forEach(function (e) { e.setAttribute('data-on', ''); if (!has(e, 'canvas,svg,video,iframe,[draggable],img,table')) e.setAttribute('data-big', ''); for (var x = e.parentElement; x && x !== root; x = x.parentElement) if (/grid|flex/.test(getComputedStyle(x).display)) x.setAttribute('data-solo', ''); });
      // empty frames: a box whose parts are all somewhere else
      root.querySelectorAll('*').forEach(function (e) {
        if (e.hasAttribute('data-off') || !e.querySelector(':scope>[data-off]') || e.closest('[data-on]')) return;
        if (!show.some(function (s) { return e.contains(s); }) && !(P.keep && e.querySelector(P.keep)) && !e.querySelector('h1')) e.setAttribute('data-off', '');
      });
    }
    if (P.after) document.querySelectorAll(P.after).forEach(function (e) { e.toggleAttribute('data-off', !last); });
    if (P.hide) document.querySelectorAll(P.hide).forEach(function (e) { e.setAttribute('data-off', ''); });
    root.querySelectorAll('[data-off] video,[data-off] audio,video[data-off]').forEach(function (v) { if (!v.paused) v.pause(); });
    sheet.disabled = false;
    document.body.toggleAttribute('data-later', at > 0);
    controls(names, last);
    if (obs) watch();
  }
  function controls(names, last) {
    var link = P.next && document.querySelector(P.next), n = units.length;
    if (link) link.setAttribute('data-off', '');
    var h = '';
    if (n > 1 || link) {
      h = '<div class="dk"><button type="button" data-dk="' + (at - 1) + '"' + (at ? '' : ' disabled') + '>‹ Back</button>' +
        (n > 1 ? '<span class="dkn"><b>' + (at + 1) + ' of ' + n + '</b><i><u style="width:' + Math.round(100 * (at + 1) / n) + '%"></u></i></span>' : '<span class="dkn"></span>') +
        (!last ? '<button type="button" class="dkgo" data-dk="' + (at + 1) + '">Next ›</button>' : link ? '<a class="dkgo" href="' + esc(link.getAttribute('href')) + '">' + esc(link.textContent) + ' ›</a>' : P.after ? '' : '<button type="button" class="dkgo" disabled>Last one ✓</button>') + '</div>';
      if (n > 3) {
        var was = '';
        h += '<details class="dkall"><summary>All parts</summary><div>' + names.map(function (t, i) { if (t === was) return ''; was = t; return '<button type="button" data-dk="' + i + '"' + (names[at] === t ? ' aria-current="true"' : '') + '>' + esc(t) + '</button>'; }).join('') + '</div></details>';
      }
    }
    if (bar.__h !== h) { var open = bar.querySelector('details[open]') && false; bar.__h = h; bar.innerHTML = h; if (open) bar.querySelector('details').open = true; }
    bar.hidden = !h;
  }
  function go(i, quiet) {
    if (i === at || !units[i]) return;
    at = i; draw();
    if (!quiet && !P.spa) history.pushState({ deck: at }, '');
    remember();
    window.scrollTo(0, 0);
    var u = units[at], h = u && (u.ctx.length ? u.ctx[u.ctx.length - 1].e : u.els[0]);
    if (h) { if (!h.hasAttribute('tabindex') && !h.matches(CTL + ',a')) h.setAttribute('tabindex', '-1'); nativeFocus.call(h, { preventScroll: true }); }
  }
  function remember() { try { sessionStorage.setItem('deck:' + key(), at); } catch (e) { /* private window */ } }
  function key() { return location.pathname + location.search + (P.spa ? location.hash : ''); }
  // open the part that holds this element
  function to(e) {
    if (!root || !e || !root.contains(e)) return false;
    for (var i = 0; i < units.length; i++) if (units[i].els.concat(units[i].ctx.map(function (c) { return c.e; })).some(function (x) { return x === e || x.contains(e) || e.contains(x); })) { if (i !== at) go(i); return true; }
    return false;
  }
  // the page's own code scrolls to or focuses something on another part: open that part
  var nativeFocus = HTMLElement.prototype.focus, nativeScroll = Element.prototype.scrollIntoView;
  Element.prototype.scrollIntoView = function () { if (this.closest('[data-off]')) to(this); return nativeScroll.apply(this, arguments); };
  HTMLElement.prototype.focus = function () { if (this.closest('[data-off]')) to(this); return nativeFocus.apply(this, arguments); };

  function watch() { obs.observe(P.live ? document.querySelector(P.live) : root, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'class', 'open'] }); }
  function changed(list) {
    // a tick, a pressed button, a typed letter: nothing new to lay out
    if (list.every(function (m) { return m.type === 'attributes' && m.attributeName === 'class' && m.target.matches('button,li,label,a,input'); })) return;
    if (P.spa && view !== location.hash) { view = location.hash; at = 0; draw(); window.scrollTo(0, 0); return; }
    draw(true);
  }
  function start() {
    root = document.querySelector(P.root || 'main') || document.querySelector('.wrap') || document.body;
    if (!root) return;
    sheet = document.createElement('style');
    sheet.textContent = '@media screen{[data-off]{display:none!important}[data-solo]{display:block!important}}';
    var look = document.createElement('style');
    look.textContent = '#deck{position:sticky;bottom:0;z-index:20;background:#f3f0e8;padding:8px 4px;margin-top:8px;font:700 1.1rem/1.2 "Source Sans 3",system-ui,sans-serif;color:#17241f}#deck[hidden]{display:none}' +
      '.dkp{display:block}#deck .dk{display:flex;align-items:center;gap:12px}#deck button,#deck a{display:inline-flex;align-items:center;justify-content:center;min-height:48px!important;padding:6px 20px!important;border:2px solid #1b4d3e;border-radius:8px;background:#fff;color:#1b4d3e;font:inherit;text-decoration:none;cursor:pointer;width:auto;box-sizing:border-box;margin:0}' +
      '#deck .dkgo{background:#1b4d3e;color:#fff;min-width:130px}#deck button:disabled{opacity:.45;cursor:default}#deck .dkn{flex:1;text-align:center;font-weight:700}#deck .dkn i{display:block;height:6px;border-radius:3px;background:#ddd5c4;margin-top:5px;overflow:hidden}#deck .dkn u{display:block;height:100%;background:#a24b28}' +
      '#deck .dkall summary{display:inline-flex;align-items:center;min-height:44px;cursor:pointer;text-decoration:underline;color:#1b4d3e}#deck .dkall div{display:flex;flex-wrap:wrap;gap:6px;max-height:45vh;overflow:auto}#deck .dkall button{font-size:1rem;min-height:44px!important;padding:4px 12px!important}#deck [aria-current]{background:#1b4d3e;color:#fff}' +
      '#deck :focus-visible{outline:3px solid #edbb2e;outline-offset:2px}[tabindex="-1"]:focus{outline:none}' +
      '@media screen and (min-width:900px){[data-big]{zoom:1.25}}@media screen{.lab[data-on] img{max-height:28vh!important}[data-on] img{max-height:52vh!important;width:auto;max-width:100%;object-fit:contain}[data-on] svg{max-height:52vh}}' +
      '@media screen{.lab[data-on]{width:100%;max-width:380px;margin:0 auto}.lab[data-on] .lab-img{aspect-ratio:auto;height:28vh}body.landing[data-later] .hero-top,body.landing[data-later] .banner{display:none}.aside[data-on],[data-on] .aside,.aside:has([data-on]){height:48vh!important;min-height:0!important}}' +
      '@media(max-width:600px){#deck button,#deck a{padding:6px 12px!important}#deck .dkgo{min-width:96px}}@media print{#deck{display:none}}';
    document.head.appendChild(look); document.head.appendChild(sheet);
    bar = document.createElement('div'); bar.id = 'deck'; bar.className = 'sp noprint'; bar.setAttribute('role', 'navigation'); bar.setAttribute('aria-label', 'Parts of this page');
    root.appendChild(bar);
    bar.addEventListener('click', function (e) { var b = e.target.closest('[data-dk]'); if (b && !b.disabled) go(+b.getAttribute('data-dk')); });
    view = location.hash;
    var nav = (performance.getEntriesByType('navigation')[0] || {}).type, was = null;
    try { was = sessionStorage.getItem('deck:' + key()); } catch (e) { /* private window */ }
    draw();
    var first = P.start && root.querySelector(P.start), link = location.hash.length > 1 && !P.spa && document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (link) to(link);
    else if (was !== null && (nav === 'reload' || nav === 'back_forward')) { at = +was; draw(); }
    else if (first) units.some(function (u, i) { if (u.els.some(function (x) { return x.contains(first); })) { at = i; draw(); return true; } return false; });
    if (!P.spa) history.replaceState({ deck: at }, '');
    obs = new MutationObserver(function (l) { if (!bar.isConnected && !P.live) root.appendChild(bar); changed(l); });
    watch();
    window.addEventListener('popstate', function (e) { if (e.state && e.state.deck !== undefined && e.state.deck !== at) { at = e.state.deck; draw(); window.scrollTo(0, 0); } });
    window.addEventListener('hashchange', function () { var t = !P.spa && location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1))); if (t) to(t); });
    // a required box on another part
    root.addEventListener('invalid', function (e) { if (e.target.closest('[data-off]')) to(e.target); }, true);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
