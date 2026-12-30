/* The BIOS101-style top bar on the pages outside the weekly course (loaded by fit.js).
   It reuses course.css's .nav rules and nav.js, and takes the place of each page's own header. */
(function () {
  'use strict';
  var page = location.pathname.split('/').pop().replace('.html', '');
  if (document.querySelector('nav.nav') || page === 'live' || page === 'signin' || page === 'verify') return;   // the slide show keeps the whole screen

  function load(src) {
    return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
  }
  // only the bar's own rules, so course.css cannot restyle the page
  function barRules(rules) {
    return [].map.call(rules, function (r) {
      if (r.media) { var inner = barRules(r.cssRules); return inner ? '@media ' + r.media.mediaText + '{' + inner + '}' : ''; }
      return r.selectorText && /^\.nav\b/.test(r.selectorText) ? r.cssText : '';
    }).join('');
  }
  function tidyOld() {
    var nav = document.querySelector('nav.nav');
    // Log out lives in the old header: keep the button, move it into the bar
    var out = document.getElementById('bios-logout-btn');
    if (out && !nav.contains(out)) nav.querySelector('.bar1').appendChild(out);
    [].forEach.call(document.querySelectorAll('.topbar'), function (t) { if (t.style.display !== 'none') t.style.display = 'none'; });
    [].forEach.call(document.querySelectorAll('a[href="/BIOS102/"]'), function (a) {
      if (nav.contains(a) || !/Weekly course/.test(a.textContent)) return;
      var p = a.parentElement, gone = p.tagName === 'P' && p.textContent.trim() === a.textContent.trim() ? p : a;
      if (gone.style.display !== 'none') gone.style.display = 'none';
    });
  }

  fetch('/BIOS102/course/course.css').then(function (r) { return r.text(); }).then(function (text) {
    var sheet = new CSSStyleSheet(); sheet.replaceSync(text);
    var st = document.createElement('style');
    st.textContent = '.nav{--line:#e3d9c8;--ink:#17241f;--forest:#1b4d3e;--rust:#a24b28;--rustsoft:#f8eadf;--bg:#f3f0e8;--soft:#e8efe9;box-sizing:border-box;margin:0 -4px;text-align:left}' +
      '.nav *{box-sizing:border-box;margin-top:0;margin-bottom:0}' + barRules(sheet.cssRules) +
      '.nav #bios-logout-btn{order:3;flex:none;width:auto;border:0;background:none;color:#1b4d3e;font:700 14px/1.2 Inter,system-ui,sans-serif;cursor:pointer;padding:0 8px}' +
      // a page's own .search or .stage (the video quiz) must not stretch the bar's buttons
      '.nav .search{width:auto}.nav .stage{position:static;aspect-ratio:auto;flex:0 0 auto}' +
      '.sd-nav,.gs-nav{top:46px!important}' +
      // the plain white study pages take the cream ground and the course font
      (/^(mock-exam|mock-exam-2|study-guide|exam-3-study-guide|search)$/.test(page) ? 'html,body{background:#f3f0e8!important}body{font-family:"Source Sans 3",system-ui,sans-serif!important;color:#17241f}' : '') +
      // the few pages with a dark green title block
      'body>main>header,body>header{background:#fffcf6!important;color:#17241f!important;border:1px solid #e3d9c8}body>header p,body>main>header p{color:#17241f!important}';
    document.head.appendChild(st);
    var link = document.createElement('link'); link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap'; document.head.appendChild(link);
    var mine = window.STEPS;   // two study pages have their own STEPS
    var nav = document.createElement('nav'); nav.className = 'nav'; nav.setAttribute('aria-label', 'Course weeks');
    // a page that already has the weeks (the Site Map) must not get them twice
    var weeks = window.WEEKS && window.WEEKS.length ? Promise.resolve() : load('/BIOS102/course/weeks-1-6.js').then(function () { return load('/BIOS102/course/weeks-7-11.js'); });
    return weeks
      .then(function () {
        document.body.insertBefore(nav, document.body.firstChild);
        return load('/BIOS102/course/nav.js');
      }).then(function () {
        window.drawNav(0);
        if (mine !== undefined) window.STEPS = mine;
        tidyOld();
        new MutationObserver(tidyOld).observe(document.body, { childList: true, subtree: true });
      });
  });
})();
