/* The one switch for open access. Loaded first in <head>, so nothing is drawn.
   false: signed out, every BIOS102 page goes to the sign-in screen.
   true:  students do not sign in. Change only the next line. */
window.BIOS102_OPEN = true;
(function () {
  'use strict';
  function session() {
    try { var s = JSON.parse(localStorage.getItem('bios102_session') || 'null'); return s && s.sessionToken ? s : null; } catch (e) { return null; }
  }
  if (window.BIOS102_OPEN) {
    // a sign-in that has run out counts as signed out; it is set aside until "Forget this sign-in" in the menu removes it
    window.addEventListener('load', function () {
      var s = session();
      if (!s) return;
      var ready = window.sfSupabase ? Promise.resolve() : new Promise(function (ok, no) {
        var x = document.createElement('script'); x.src = '/assets/js/supabase-client.js'; x.onload = ok; x.onerror = no; document.head.appendChild(x);
      });
      // after the page's own loaders (the navbar loads the same client)
      setTimeout(function () {
        ready.then(function () { return window.sfSupabase.bios102Rpc('bios102_course_get', { p_session: s.sessionToken }); }).catch(function (e) {
          if (!/invalid or expired BIOS102 session/.test((e && e.message) || '')) return;
          return window.sfSupabase.bios102GradesIsInstructor(s.sessionToken).then(function (yes) {
            if (yes) return;
            localStorage.setItem('bios102_old_signin', JSON.stringify(s));
            localStorage.removeItem('bios102_session');
            location.reload();
          });
        }).catch(function () { /* server unreachable: nothing changes */ });
      }, 0);
    });
    return;
  }
  // the sign-in screen itself reads the switch too
  if (/\/(signin|verify)(\.html)?$/.test(location.pathname)) return;
  function check() {
    if (!session()) {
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

// every page: genus and species names in italics
(function () { var s = document.createElement('script'); s.src = '/BIOS102/course/sci.js?v=1'; document.head.appendChild(s); })();
