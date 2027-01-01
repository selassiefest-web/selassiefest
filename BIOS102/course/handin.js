/* Write-up hand-in. The worksheet page calls HandIn({host, week, collect}); the instructor page uses WriteUp.html and WriteUp.when.
   Signed in: the hand-in is a copy kept on the account, so it shows on any device the student signs in on.
   Not signed in: the write-up downloads as a text file, which the student uploads to Canvas. */
(function () {
  'use strict';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function when(t) { return new Date(t).toLocaleString([], { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }); }
  function table(rows) {
    return rows && rows.length ? '<div class="tblwrap"><table>' + rows.map(function (r, i) {
      return '<tr>' + r.map(function (c, j) { var t = !i || !j ? 'th' : 'td'; return '<' + t + '>' + esc(c) + '</' + t + '>'; }).join('') + '</tr>';
    }).join('') + '</table></div>' : '';
  }
  function html(doc) {
    return ((doc && doc.sections) || []).map(function (s) {
      return '<h3>' + esc(s.head) + '</h3>' + (s.fields || []).map(function (f) {
        return '<p><b>' + esc(f[0]) + '</b><br><span style="white-space:pre-wrap">' + (String(f[1] || '').trim() ? esc(f[1]) : '<i>(empty)</i>') + '</span></p>';
      }).join('') + (s.lines || []).map(function (l) { return '<p style="white-space:pre-wrap">' + esc(l) + '</p>'; }).join('') + table(s.table);
    }).join('');
  }
  function text(doc, week) {
    var out = ['BIOS102 write-up, week ' + week, 'Downloaded ' + new Date().toLocaleString()];
    ((doc && doc.sections) || []).forEach(function (s) {
      out.push('', '== ' + s.head + ' ==');
      (s.fields || []).forEach(function (f) { out.push('', String(f[0]), String(f[1] || '').trim() ? String(f[1]) : '(empty)'); });
      (s.lines || []).forEach(function (l) { out.push(String(l)); });
      (s.table || []).forEach(function (r) { out.push(r.join('\t')); });
    });
    return out.join('\n').replace(/\r?\n/g, '\r\n') + '\r\n';
  }
  window.WriteUp = { html: html, when: when, esc: esc };

  function forCanvas(o) {
    var host = o.host, sure = false;
    host.innerHTML = '<p><button type="button" class="go" data-file>Download for Canvas</button></p><p>Upload the file to your Canvas assignment. Your writing stays on this device.</p><p class="say" role="status"></p>';
    host.querySelector('[data-file]').onclick = function () {
      var doc = o.collect(), fields = [], status = host.querySelector('.say');
      doc.sections.forEach(function (s) { fields = fields.concat(s.fields || []); });
      var empty = fields.filter(function (f) { return !String(f[1] || '').trim(); }).length;
      if (fields.length && empty === fields.length) { status.textContent = 'Write your answers first.'; return; }
      if (empty && !sure) { sure = true; status.textContent = empty + (empty === 1 ? ' box is' : ' boxes are') + ' empty. Tap again to download anyway.'; return; }
      var a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([text(doc, o.week)], { type: 'text/plain' })); a.download = 'bios102-week-' + o.week + '-write-up.txt';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
      sure = false; status.textContent = 'Downloaded. Now upload it in Canvas.';
    };
  }

  window.HandIn = function (o) {
    var me;
    try { me = JSON.parse(localStorage.getItem('bios102_session') || 'null'); } catch (e) { me = null; }
    var host = o.host, sure = false;
    if (!me || !me.sessionToken) return forCanvas(o);
    function rpc(fn, args) { args.p_session = me.sessionToken; args.p_week = o.week; return window.sfSupabase.bios102Rpc(fn, args); }
    function draw(r, say) {
      var done = r && r.status === 'done';
      var state = !r ? '<p><b>Not handed in yet.</b></p>'
        : done ? '<p><b>Done.</b> Your instructor has your write-up.</p>'
        : r.status === 'returned' ? '<p><b>Sent back to you.</b> Fix it, then hand it in again.</p>'
        : '<p><b>Handed in ' + esc(when(r.submitted_at)) + '.</b> You can hand it in again until your instructor marks it done.</p>';
      host.innerHTML = state + (r && r.note ? '<p class="key"><b>Instructor note:</b> ' + esc(r.note) + '</p>' : '') +
        (done ? '' : '<p><button type="button" class="go" data-handin>' + (r ? 'Hand in again' : 'Hand in') + '</button></p>') +
        '<p class="say" role="status">' + esc(say || '') + '</p>' +
        (r ? '<details><summary>What I handed in</summary>' + html(r.doc) + '</details>' : '');
      var b = host.querySelector('[data-handin]');
      if (b) b.onclick = function () {
        var doc = o.collect(), fields = [], status = host.querySelector('.say');
        doc.sections.forEach(function (s) { fields = fields.concat(s.fields || []); });
        var empty = fields.filter(function (f) { return !String(f[1] || '').trim(); }).length;
        if (empty === fields.length) { status.textContent = 'Write your answers first.'; return; }
        if (empty && !sure) { sure = true; status.textContent = empty + (empty === 1 ? ' box is' : ' boxes are') + ' empty. Tap again to hand it in anyway.'; return; }
        b.disabled = true; status.textContent = 'Handing in...';
        rpc('bios102_writeup_submit', { p_doc: doc }).then(function (now) { sure = false; draw(now, 'Handed in.'); }, function (e) {
          b.disabled = false;
          status.textContent = /session/.test(e.message) ? 'Your sign-in ran out. Sign in again, then hand it in. Your writing is saved on this device.' : 'Not handed in: ' + e.message;
        });
      };
    }
    function load() {
      host.innerHTML = '<p>Checking...</p>';
      // the server script comes after the page's own scripts: wait for it
      if (!window.sfSupabase) { window.addEventListener('load', load, { once: true }); return; }
      rpc('bios102_writeup_mine', {}).then(function (r) { draw(r); }, function () {
        host.innerHTML = '<p>Could not check your hand-in.</p><p><button type="button">Try again</button></p>';
        host.querySelector('button').onclick = load;
      });
    }
    load();
  };
})();
