/* Signed out, every BIOS102 page goes to the sign-in screen. Loaded first in <head>, so nothing is drawn. */
(function () {
  'use strict';
  function check() {
    var s = null;
    try { s = JSON.parse(localStorage.getItem('bios102_session') || 'null'); } catch (e) {}
    if (!s || !s.sessionToken) {
      document.documentElement.style.display = 'none';
      location.replace('/BIOS102/signin.html');
    }
  }
  check();
  // Back button after logging out: the browser may show the saved page without reloading it
  window.addEventListener('pageshow', check);
  // logged out in another tab
  window.addEventListener('storage', function (e) { if (e.key === 'bios102_session') check(); });
})();
