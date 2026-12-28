// "Draw here" or "On paper": a student who sketches on paper taps off what is on the paper instead.
// photo: element = a third button "My photo" shows this element in place of the drawing (saved.photo).
// PaperSketch({ pad: [elements of the screen drawing], list: <ul>, only: true = the list is for paper only, title: <p>, get: () => saved, set: s => save }) saved = { on, ticks: [] }
(function () {
  'use strict';
  document.head.insertAdjacentHTML('beforeend', '<style>.ps-pick{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}' +
    'body .ps-pick button{min-height:44px!important;margin:0!important;padding:4px 14px!important;border:2px solid #1b4d3e!important;border-radius:8px!important;background:#fff;color:#000;font:inherit;font-weight:700;cursor:pointer}' +
    'body .ps-pick button[aria-pressed="true"]{background:#1b4d3e;color:#fff}' +
    'ul.ps-list{list-style:none;display:flex;flex-wrap:wrap;gap:6px;margin:6px 0;padding:0}ul.ps-list[hidden]{display:none}.ps-list li{display:flex;align-items:center;box-sizing:border-box;min-height:44px;margin:0;padding:4px 12px;border:2px solid #1b4d3e;border-radius:8px;background:#fff;color:#000;cursor:pointer}' +
    '.ps-list li::before{content:"○";margin-right:8px}.ps-list li.done{background:#1b4d3e;color:#fff}.ps-list li.done::before{content:"✓"}</style>');
  window.PaperSketch = function (o) {
    var items = [].slice.call(o.list.children), said = o.title && o.title.innerHTML, pick = document.createElement('div');
    pick.className = 'ps-pick'; pick.setAttribute('role', 'group'); pick.setAttribute('aria-label', 'Where will you draw?');
    pick.innerHTML = '<button type="button" data-paper="">✏️ Draw here</button><button type="button" data-paper="1">📄 On paper</button>' + (o.photo ? '<button type="button" data-paper="photo">📷 My photo</button>' : '');
    o.pad[0].parentNode.insertBefore(pick, o.pad[0]);
    function now() { var s = o.get() || {}; return { on: !!s.on, photo: !!(o.photo && s.photo && !s.on), ticks: items.map(function (x, i) { return !!(s.ticks && s.ticks[i]); }) }; }
    function show() {
      var s = now();
      pick.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.paper === (s.on ? '1' : s.photo ? 'photo' : '')); });
      o.pad.forEach(function (e) { e.style.display = s.on || s.photo ? 'none' : ''; });
      if (o.photo) { o.photo.hidden = !s.photo; o.list.style.display = s.photo ? 'none' : ''; if (o.title) o.title.style.display = s.photo ? 'none' : ''; }
      if (o.only) o.list.hidden = !s.on;
      if (o.title) o.title.innerHTML = s.on ? '<strong>Draw and label it on your paper.</strong> Tap each one when it is on your paper:' : said;
      o.list.classList.toggle('ps-list', s.on);
      items.forEach(function (li, i) {
        if (s.on) { li.setAttribute('role', 'checkbox'); li.tabIndex = 0; li.setAttribute('aria-checked', s.ticks[i]); li.classList.toggle('done', s.ticks[i]); }
        else { li.removeAttribute('role'); li.removeAttribute('tabindex'); li.removeAttribute('aria-checked'); }
      });
    }
    function tick(li) { var s = now(); if (!s.on) return; s.ticks[items.indexOf(li)] = !s.ticks[items.indexOf(li)]; o.set(s); show(); }
    items.forEach(function (li) {
      li.addEventListener('click', function () { tick(li); });
      li.addEventListener('keydown', function (e) { if (e.key === ' ' || e.key === 'Enter') { if (now().on) e.preventDefault(); tick(li); } });
    });
    pick.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; var s = now(); s.on = b.dataset.paper === '1'; s.photo = b.dataset.paper === 'photo'; o.set(s); show(); });
    show();
    return { show: show };
  };
})();
