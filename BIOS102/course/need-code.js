/* When a graded answer needs a class code, show the link to get one. Loaded right after keys.js. */
(function () {
  'use strict';
  var real = window.openKey;
  if (!real) return;
  window.openKey = function (m, answer) {
    return real(m, answer).then(null, function (e) { if (e && e.needCode) show(); throw e; });
  };
  function show() {
    if (document.getElementById('need-code-link')) return;
    var box = document.createElement('p'), a = document.createElement('a');
    box.id = 'need-code-link';
    box.setAttribute('role', 'alert');
    box.style.cssText = 'position:fixed;left:8px;right:8px;bottom:8px;margin:0;padding:12px;background:#17241f;color:#fff;border-radius:6px;z-index:1000;text-align:center;font:700 18px system-ui,sans-serif';
    a.href = '/BIOS102/code.html?back=' + encodeURIComponent(location.pathname + location.search + location.hash);
    a.style.cssText = 'color:#fff;text-decoration:underline;display:inline-block;padding:8px';
    a.textContent = 'Get a class code';
    box.appendChild(document.createTextNode('This answer is graded. '));
    box.appendChild(a);
    document.body.appendChild(box);
  }
})();
