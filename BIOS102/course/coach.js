/* The student's side of the coach queue, shown as one step of an In-Lab station.
   CoachStep(el, { week, code, saved, keep(status) }) */
(function () {
  'use strict';
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function session() { try { var s = JSON.parse(localStorage.getItem('bios102_session') || 'null'); return s && s.sessionToken ? s : null; } catch (e) { return null; } }

  window.CoachStep = function (el, o) {
    var cp = (window.CHECKPOINTS || {})[o.week + ':' + o.code], me = session(), now = null, timer = null, down = false, draft = '';
    function rpc(fn, args) { args.p_session = me.sessionToken; return window.sfSupabase.bios102Rpc(fn, args); }
    function draw() {
      var h = '<p class="q">' + esc(cp.q) + '</p><p>Try it yourself first. Have your sketch or specimen ready to show.</p>';
      if (cp.cut) h += '<p class="wsay">Dissection is done live in the lab with your instructor. Do not cut unless your instructor is with you.</p>';
      if (!me || !window.sfSupabase || down) h += '<p role="status"><b>The queue is not available. Raise your hand for your coach.</b></p>';
      else if (now && now.status === 'passed') h += '<p role="status"><b>Your coach passed this ✓</b> ' + esc(now.coach_note) + '</p>';
      else if (now && now.status === 'with_coach') h += '<p role="status"><b>Your coach is coming to you now.</b></p>';
      else if (now && now.status === 'waiting') h += '<p role="status"><b>You are in line. ' + (now.ahead ? now.ahead + ' ahead of you.' : 'You are next.') + '</b> Keep working: tap Next.</p><p><button type="button" data-cancel>Take me out of the line</button></p>';
      else h += (now && now.status === 'again' ? '<p role="status"><b>Not yet.</b> ' + esc(now.coach_note || 'Look again, then ask your coach back.') + '</p>' : '') +
        '<textarea data-note aria-label="Note for your coach" maxlength="500" placeholder="What do you want to show, or where are you stuck?">' + esc(draft) + '</textarea><p><button type="button" class="go" data-ask>Ask for the coach</button></p>';
      el.innerHTML = h;
      var t = el.querySelector('[data-note]'), a = el.querySelector('[data-ask]'), c = el.querySelector('[data-cancel]');
      if (t) t.oninput = function () { draft = t.value; };
      if (a) a.onclick = function () { a.disabled = true; rpc('bios102_coach_ask', { p_week: o.week, p_code: o.code, p_note: draft }).then(load, fail); };
      if (c) c.onclick = function () { rpc('bios102_coach_cancel', { p_week: o.week, p_code: o.code }).then(load, fail); };
    }
    function fail() { down = true; draw(); }
    function load() {
      return rpc('bios102_coach_mine', {}).then(function (rows) {
        var found = (rows || []).filter(function (r) { return r.week === o.week && r.code === o.code; })[0] || null;
        var changed = down || JSON.stringify(found) !== JSON.stringify(now);
        down = false; now = found;
        if (found) o.keep(found.status);
        if (changed) draw();
      }, fail);
    }
    function start() {
      if (!el.isConnected) return;
      draw();
      if (me && window.sfSupabase) {
        load();
        timer = setInterval(function () { if (!el.isConnected) clearInterval(timer); else if (!document.hidden) load(); }, 8000);
      }
    }
    // opened or reloaded on this very step: supabase-client.js comes later in the page, so wait for it
    if (window.sfSupabase || document.readyState !== 'loading') start(); else document.addEventListener('DOMContentLoaded', start);
  };
})();
