/* The gold Search button, only for a page that did not get the top bar (the bar has its own Search). */
window.addEventListener('load', function () { setTimeout(function () {
  if (document.querySelector('nav.nav') || document.getElementById('bios-search') || /verify|signin/.test(location.pathname)) return;
  var a = document.createElement('a');
  a.id = 'bios-search'; a.href = '/BIOS102/search.html'; a.textContent = '🔍 Search';
  a.style.cssText = 'position:fixed;right:12px;bottom:12px;z-index:9999;min-height:48px;display:flex;align-items:center;padding:0 18px;border:2px solid #111;border-radius:24px;background:#FFD100;color:#111;font:800 16px/1 system-ui,sans-serif;text-decoration:none;box-shadow:0 3px 10px rgba(0,0,0,.35)';
  var css = document.createElement('style'); css.textContent = '@media print{#bios-search{display:none!important}}body{padding-bottom:70px}';
  document.head.appendChild(css); document.body.appendChild(a);
  // some pages redraw the whole screen: put the button back
  new MutationObserver(function () { if (!a.isConnected && document.body) document.body.appendChild(a); if (!css.isConnected) document.head.appendChild(css); }).observe(document.documentElement, { childList: true, subtree: true });
}, 4000); });
