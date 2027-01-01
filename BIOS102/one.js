/* One thing per page: shows a single part of a page, then one link to what comes next. Everything else waits behind "Other things".
   One.setup({ views: [[id, title, [selectors]]] or a function that returns them, hide: [selectors], links: [[text, url]], start: fn, tabs: true })
   A title may be '' : the part's own heading is used. "Show everything on one page" is kept in bios102v2.view. Printing always gives the whole page. */
(function () {
  'use strict';
  var KEY = 'bios102v2.view', O = null, cur = '', nav, css, list = [], api = window.One = {};
  function all() { try { return !!(JSON.parse(localStorage.getItem(KEY)) || {}).all; } catch (e) { return false; } }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function find(v) { return [].slice.call(document.querySelectorAll(v[2].join(','))); }
  // only the parts that are on the page now
  function views() {
    return (typeof O.views === 'function' ? O.views() : O.views).filter(function (v) { return find(v).some(function (e) { return e.textContent.trim(); }); }).map(function (v) {
      var h = v[1] ? null : find(v)[0].querySelector('h2,h3,h4');
      return [v[0], v[1] || (h ? h.textContent.trim() : v[0]), v[2]];
    });
  }
  function view(id) { return list.filter(function (v) { return v[0] === id; })[0]; }
  function hash() { return (location.hash.match(/^#one=([\w-]+)/) || [])[1] || ''; }

  function draw() {
    if (!O) return;
    list = views();
    if (!list.length) return;
    if (all()) {
      document.body.removeAttribute('data-one'); css.textContent = '';
      put('<button type="button" data-one-all="0">Show one thing at a time</button>');
      return;
    }
    if (!view(cur)) cur = (view(O.start && O.start()) || list[0])[0];
    var v = view(cur), keep = v[2], off = (O.hide || []).slice();
    list.forEach(function (x) { off = off.concat(x[2]); });
    off = off.filter(function (s) { return keep.indexOf(s) < 0; });
    document.body.setAttribute('data-one', cur);
    var rule = off.length ? '@media screen{' + off.map(function (s) { return 'body[data-one] ' + s; }).join(',') + '{display:none!important}}' : '';
    if (css.textContent !== rule) css.textContent = rule;
    // a part inside a closed section
    find(v).forEach(function (e) { var d = e.closest('details'); if (d && !d.open) d.open = true; });
    var i = list.indexOf(v), then = list[(i + 1) % list.length];
    var link = function (x, c) { return '<a href="#one=' + x[0] + '"' + (c || '') + (x[0] === cur ? ' aria-current="true"' : '') + '>' + esc(x[1]) + '</a>'; };
    var out = (O.links || []).map(function (l) { return '<a href="' + l[1] + '">' + esc(l[0]) + '</a>'; }).join('');
    var whole = '<button type="button" data-one-all="1">Show everything on one page</button>';
    put(O.tabs ? '<div class="onerow">' + list.map(function (x) { return link(x); }).join('') + out + whole + '</div>'
      : (list.length > 1 ? '<a class="onenext" href="#one=' + then[0] + '">Then: ' + esc(then[1]) + ' ›</a>' : '') +
        '<details><summary>Other things</summary><div class="onerow">' + list.filter(function (x) { return x !== v && x !== then; }).map(function (x) { return link(x); }).join('') + out + whole + '</div></details>');
  }
  // always in sight: the course home page and, inside My Path, the way back to its first screen
  function way() {
    var first = O.back && !all() ? (view(O.start()) || list[0])[0] : '', b = document.getElementById('oneback');
    if (!b) return;
    b.hidden = !first || first === cur; b.href = '#one=' + first;
  }
  function put(h) { way(); if (nav.__h !== h) { nav.__h = h; nav.innerHTML = h; } }

  function show(id, quiet) {
    cur = id; draw();
    if (all() || quiet || !view(cur)) return;
    window.scrollTo(0, 0);
    var h = null;
    find(view(cur)).some(function (e) { h = /^H\d$/.test(e.tagName) ? e : e.querySelector('h2,h3,h4'); return h; });
    if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
  }
  // for a page's own buttons: open the part they lead to
  api.go = function (id) {
    if (!O || all()) return;
    list = views();
    if (id === cur) { draw(); return; }
    history.pushState(null, '', location.pathname + location.search + '#one=' + id);
    show(id, true); window.scrollTo(0, 0);
  };
  api.on = function () { return !!O && !all(); };

  function moved() {
    var id = hash(), t;
    // an ordinary #link to something on this page
    if (!id && location.hash.length > 1 && (t = document.getElementById(location.hash.slice(1)))) {
      list = views();
      var v = list.filter(function (x) { return x[2].some(function (s) { return t.closest(s); }); })[0];
      if (v) id = v[0];
    }
    show(id || (O.start && O.start()) || '');
  }

  api.setup = function (o) {
    O = o; cur = hash();
    css = document.createElement('style'); document.head.appendChild(css);
    var look = document.createElement('style');
    look.textContent = '#onehome,#oneback{display:inline-flex;align-items:center;min-height:44px;padding:0 12px;border-radius:8px;background:#fffcf6!important;color:#1b4d3e!important;font-weight:700;text-decoration:none}#oneback[hidden]{display:none}#one{margin:10px 0}#one a,#one button{display:inline-flex;align-items:center;min-height:44px;padding:0 14px;border:1px solid #1b4d3e;border-radius:8px;background:#fffcf6;color:#1b4d3e;font:700 1rem "Source Sans 3",system-ui,sans-serif;text-decoration:none;cursor:pointer;width:auto;box-sizing:border-box}' +
      '#one .onenext,#one [aria-current]{background:#1b4d3e;color:#fffcf6}#one details{margin-top:6px}#one summary{display:inline-flex;align-items:center;min-height:44px;font-weight:700;cursor:pointer;color:#1b4d3e;text-decoration:underline}#one .onerow{display:flex;flex-wrap:wrap;gap:6px}' +
      '#one a:focus-visible,#one button:focus-visible,#one summary:focus-visible{outline:3px solid #edbb2e;outline-offset:2px}[tabindex="-1"]:focus{outline:none}@media print{#one{display:none}}';
    document.head.appendChild(look);
    nav = document.createElement('div'); nav.id = 'one'; nav.className = 'sp noprint'; nav.setAttribute('role', 'navigation'); nav.setAttribute('aria-label', 'Parts of this page');
    var main = document.querySelector('main'), bar = main.querySelector('.bar');
    bar.insertAdjacentHTML('afterbegin', '<a id="onehome" href="/BIOS102/">⌂ BIOS102 home</a>' + (o.back ? '<a id="oneback" href="#" hidden>← ' + o.back + '</a>' : ''));
    if (o.tabs) main.insertBefore(nav, main.children[1]); else main.appendChild(nav);
    nav.addEventListener('click', function (e) {
      var b = e.target.closest('[data-one-all]');
      if (!b) return;
      localStorage.setItem(KEY, JSON.stringify({ all: +b.getAttribute('data-one-all') }));
      draw(); window.dispatchEvent(new Event('one')); window.scrollTo(0, 0);
      var n = nav.querySelector('button,a,summary'); if (n) n.focus({ preventScroll: true });
    });
    window.addEventListener('hashchange', moved);
    window.addEventListener('popstate', moved);
    draw();
    if (location.hash && !hash()) moved();
    window.dispatchEvent(new Event('one'));
    // parts are drawn again by their own pages
    var t; new MutationObserver(function () { clearTimeout(t); t = setTimeout(draw, 30); }).observe(main, { childList: true, subtree: true });
  };
})();
