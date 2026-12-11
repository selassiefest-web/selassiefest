// Social layer for Spoken Word: favorites, clips and pictures to post, readings,
// new poems from the public, comments. The poems themselves are not changed.
(function () {
  'use strict';
  const { el } = window.sfKit;
  const FN = SUPABASE_URL + '/functions/v1/rg-community';
  const PAGE = location.origin + '/main-stage/spoken-word.html';
  // Poems with their own link-preview page in /main-stage/poems/<id>/.
  const PREVIEWS = ['poem-rock-where-she-stood', 'poem-until', 'poem-water', 'poem-elders', 'poem-kingston', 'poem-empress', 'poem-ital', 'poem-live-forever'];
  // Recordings that no longer match the printed words: no clips until re-recorded.
  const STALE_AUDIO = ['/main-stage/audio/spoken-word/water.mp3'];
  const KINDS = [['fav', '❤️', 'Favorite'], ['fire', '🔥', 'Fire']];

  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private window */ } },
  };
  const mine = store.get('swMine', {});
  let voter = store.get('rgVoter', null);
  if (!voter) { voter = crypto.randomUUID(); store.set('rgVoter', voter); }
  const counts = {};
  let posts = [], onlyFavorites = false;

  const poems = [...document.querySelectorAll('article.sw-poem')].map((a) => {
    const lines = a.querySelector('.text');
    const player = a.querySelector('.sw-player');
    const img = a.querySelector('.sw-fig img');
    return {
      id: a.id,
      node: a,
      title: a.querySelector('h3').textContent.trim(),
      lines: a.querySelector('.ln') ? [...a.querySelectorAll('.ln')].map((l) => l.textContent.trim())
        : lines ? lines.innerText.split(/\n+|(?<=[.?!])\s+/).map((s) => s.trim()).filter(Boolean) : [],
      timed: [...a.querySelectorAll('.ln')].map((l) => ({ t: parseFloat(l.dataset.t), text: l.textContent.trim() })),
      audio: player && !STALE_AUDIO.includes(player.dataset.audio) ? player.dataset.audio : null,
      voiceLabel: player ? (player.querySelector('.sw-meta span:last-child')?.textContent.split('·')[0].trim() || 'AI-narrated voice') : '',
      image: img ? img.getAttribute('src') : a.dataset.image || null,
      video: a.querySelector('.sw-fig video')?.getAttribute('src') || null,
    };
  });

  const urlOf = (p) => (PREVIEWS.includes(p.id) ? location.origin + '/main-stage/poems/' + p.id + '/' : PAGE + '#' + p.id);

  const dialog = (id) => { const d = el('dialog', { class: 'swx', id }); document.body.appendChild(d); return d; };
  const formDialog = dialog('swxForm'), clipDialog = dialog('swxClip'), shareDialog = dialog('swxShare');

  function toast(text) {
    document.querySelector('.swx-toast')?.remove();
    const t = el('div', { class: 'swx-toast', role: 'status' }, text);
    (document.querySelector('dialog[open]') || document.body).appendChild(t);
    setTimeout(() => t.remove(), 3500);
  }
  const closer = (d, top) => {
    const b = el('button', { type: 'button', 'aria-label': 'Close', onclick: () => d.close() }, '✕');
    if (top) { b.className = 'close'; return b; }
    return el('div', { class: 'closerow' }, b);
  };

  async function call(body) {
    const res = await fetch(FN, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const out = await res.json().catch(() => ({}));
    if (!out.ok) throw new Error(out.error || 'Something went wrong. Please try again.');
    return out;
  }

  // ---- favorites ----
  function paint(b) {
    const { target, kind } = b.dataset;
    const k = KINDS.find((x) => x[0] === kind);
    const n = counts[target + '|' + kind] || 0;
    b.setAttribute('aria-pressed', !!mine[target + '|' + kind]);
    b.textContent = k[1] + ' ' + k[2] + (n ? ' · ' + n : '');
  }
  const repaint = () => { document.querySelectorAll('[data-target][data-kind]').forEach(paint); filter(); };
  async function react(target, kind) {
    const key = target + '|' + kind;
    const on = !mine[key];
    const apply = (state) => {
      if (state) mine[key] = 1; else delete mine[key];
      counts[key] = Math.max(0, (counts[key] || 0) + (state ? 1 : -1));
      store.set('swMine', mine);
      repaint();
    };
    apply(on);
    try { await call({ action: 'react', target, kind, voter, on }); } catch (e) { apply(!on); toast(e.message); }
  }
  const reactButtons = (target) => KINDS.map(([kind]) => {
    const b = el('button', { type: 'button', 'data-target': target, 'data-kind': kind, onclick: () => react(target, kind) });
    paint(b);
    return b;
  });
  function filter() {
    poems.forEach((p) => { p.node.style.display = onlyFavorites && !mine['sw:' + p.id + '|fav'] ? 'none' : ''; });
  }

  // ---- clips and pictures ----
  function wrap(ctx, text, width) {
    const out = [];
    let line = '';
    text.split(/\s+/).forEach((w) => {
      const next = line ? line + ' ' + w : w;
      if (ctx.measureText(next).width > width && line) { out.push(line); line = w; } else line = next;
    });
    if (line) out.push(line);
    return out;
  }
  async function loadImage(src) {
    if (!src) return null;
    const i = new Image();
    i.src = src;
    try { await i.decode(); return i; } catch (e) { return null; }
  }
  // One frame of the poster: picture, title, the given lines (one highlighted), footer.
  function frame(canvas, poem, art, lines, active, credit) {
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    ctx.fillStyle = '#0d0b08';
    ctx.fillRect(0, 0, W, H);
    if (art) {
      const s = Math.max(W / art.width, H / art.height);
      ctx.drawImage(art, (W - art.width * s) / 2, (H - art.height * s) / 2, art.width * s, art.height * s);
    }
    const shade = ctx.createLinearGradient(0, 0, 0, H);
    shade.addColorStop(0, 'rgba(5,4,2,.82)');
    shade.addColorStop(0.5, 'rgba(5,4,2,.66)');
    shade.addColorStop(1, 'rgba(5,4,2,.9)');
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, W, H);
    ['#D2292D', '#EDBB2E', '#2F6AC0'].forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(i * W / 3, 0, W / 3 + 1, 14); });
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#EDBB2E';
    ctx.font = '600 32px Georgia, serif';
    ctx.fillText('SHORELINE VERSES', W / 2, 60);
    ctx.fillStyle = '#fff';
    ctx.font = '700 60px Georgia, serif';
    let y = 112;
    wrap(ctx, poem.title, W - 140).forEach((l) => { ctx.fillText(l, W / 2, y); y += 70; });
    ctx.font = '500 44px Georgia, serif';
    const blocks = lines.map((t, i) => ({ rows: wrap(ctx, t, W - 150), on: i === active }));
    const height = blocks.reduce((h, b) => h + b.rows.length * 56 + 26, 0);
    y = Math.max(y + 30, (H - height) / 2 + 40);
    blocks.forEach((b) => {
      ctx.fillStyle = active < 0 || b.on ? '#fff' : 'rgba(255,255,255,.42)';
      if (b.on) ctx.fillStyle = '#ffd27a';
      b.rows.forEach((r) => { ctx.fillText(r, W / 2, y); y += 56; });
      y += 26;
    });
    ctx.fillStyle = '#fff';
    ctx.font = '600 34px Georgia, serif';
    ctx.fillText('SelassieFest 2027 · Sat, July 24 · Rainbow Beach', W / 2, H - 150);
    ctx.font = '400 28px Georgia, serif';
    ctx.fillStyle = '#EDBB2E';
    ctx.fillText('selassiefest.com', W / 2, H - 100);
    ctx.fillStyle = 'rgba(255,255,255,.6)';
    ctx.font = '400 24px Georgia, serif';
    ctx.fillText(credit, W / 2, H - 55);
  }

  const fileFrom = (canvas, name) => new Promise((resolve) => canvas.toBlob((b) => resolve(new File([b], name, { type: 'image/jpeg' })), 'image/jpeg', 0.9));
  const shareFile = (poem, file) => window.sfKit.share({
    dialog: shareDialog, title: poem.title, url: urlOf(poem), file,
    text: '“' + poem.title.replace(/[“”]/g, '') + '” from Shoreline Verses #ShorelineVerses #SelassieFest',
  });

  let stopClip = () => {};
  async function makeClip(poem) {
    const art = await loadImage(poem.image);
    const canvas = el('canvas', { class: 'stage', width: 1080, height: 1920 });
    const msg = el('p', { class: 'msg', role: 'status' });
    const credit = [art ? 'AI-generated illustration' : '', poem.audio ? poem.voiceLabel : ''].filter(Boolean).join(' · ');
    const lineBox = el('select', { 'aria-label': 'Start at line', style: 'width:100%;min-height:44px;background:#17140f;color:#f7f2e6;border-radius:10px;padding:8px' },
      ...poem.lines.map((t, i) => new Option(t.slice(0, 70), i)));
    const start = () => Number(lineBox.value) || 0;
    const still = () => frame(canvas, poem, art, poem.lines.slice(start(), start() + 6), -1, art ? 'AI-generated illustration' : '');
    lineBox.addEventListener('change', still);

    const picture = el('button', { type: 'button', class: poem.audio ? '' : 'primary' }, '🖼️ Make a picture to post');
    picture.addEventListener('click', async () => {
      still();
      shareFile(poem, await fileFrom(canvas, poem.id + '.jpg'));
    });

    const record = async (seconds, button) => {
      const type = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'].find((t) => window.MediaRecorder?.isTypeSupported(t));
      if (!type || !canvas.captureStream) { msg.textContent = 'This browser cannot make video clips. Try Chrome or Safari, or make a picture.'; return; }
      const audio = new Audio(poem.audio);
      const ac = new (window.AudioContext || window.webkitAudioContext)();
      await ac.resume();
      const out = ac.createMediaStreamDestination();
      const node = ac.createMediaElementSource(audio);
      node.connect(out);
      node.connect(ac.destination);
      const stream = canvas.captureStream(30);
      out.stream.getAudioTracks().forEach((t) => stream.addTrack(t));
      const recorder = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 3500000 });
      const chunks = [];
      recorder.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
      let timer, cancelled = false;
      const finish = () => { clearInterval(timer); audio.pause(); if (recorder.state !== 'inactive') recorder.stop(); };
      stopClip = () => { cancelled = true; finish(); };
      recorder.onstop = () => {
        ac.close();
        button.disabled = false;
        if (cancelled) return;
        const base = type.split(';')[0];
        msg.textContent = 'Your clip is ready.';
        shareFile(poem, new File([new Blob(chunks, { type: base })], poem.id + (base === 'video/mp4' ? '.mp4' : '.webm'), { type: base }));
      };
      (window.swAudios || []).forEach((a) => a.pause());
      await new Promise((resolve) => { audio.addEventListener('loadedmetadata', resolve, { once: true }); audio.load(); });
      const from = poem.timed[start()] ? poem.timed[start()].t : 0;
      audio.currentTime = from;
      const until = seconds ? from + seconds : Infinity;
      const draw = () => {
        let now = 0;
        poem.timed.forEach((l, i) => { if (l.t <= audio.currentTime + 0.05) now = i; });
        const first = Math.max(0, now - 1);
        frame(canvas, poem, art, poem.timed.slice(first, first + 4).map((l) => l.text), now - first, credit);
        msg.textContent = 'Recording… ' + Math.round(audio.currentTime - from) + ' seconds. Keep this open.';
        if (audio.currentTime >= until || audio.ended) finish();
      };
      button.disabled = true;
      await audio.play();
      draw();
      recorder.start(1000);
      timer = setInterval(draw, 100);
    };
    const clipButton = (label, seconds) => {
      const b = el('button', { type: 'button', class: 'primary' }, label);
      b.addEventListener('click', () => record(seconds, b).catch((e) => { b.disabled = false; msg.textContent = 'The clip did not record: ' + e.message; }));
      return b;
    };

    const whole = el('button', { type: 'button', class: 'primary' }, '🎬 Post the video');
    whole.addEventListener('click', async () => {
      whole.disabled = true;
      msg.textContent = 'Getting the video…';
      try {
        const blob = await (await fetch(poem.video)).blob();
        msg.textContent = '';
        shareFile(poem, new File([blob], poem.id + '.mp4', { type: 'video/mp4' }));
      } catch (e) { msg.textContent = 'The video did not load. Try again.'; }
      whole.disabled = false;
    });
    if (poem.video) picture.className = '';

    clipDialog.replaceChildren(...[
      closer(clipDialog, true),
      el('h2', {}, 'Post “' + poem.title.replace(/[“”]/g, '') + '”'),
      canvas,
      el('p', { class: 'hint' }, 'Start at this line:'),
      lineBox,
      el('div', { class: 'swx-bar' },
        poem.audio ? clipButton('🎬 30-second video clip', 30) : null,
        poem.audio ? clipButton('🎬 Whole poem', 0) : null,
        poem.video ? whole : null,
        picture),
      msg,
      closer(clipDialog)].filter(Boolean));
    still();
    clipDialog.showModal();
  }
  clipDialog.addEventListener('close', () => stopClip());

  // ---- send us a poem, a reading or a comment ----
  async function send(record, file, website, msg, form, done) {
    const button = form.querySelector('[type=submit]');
    msg.className = 'msg';
    msg.textContent = 'Sending…';
    button.disabled = true;
    let ok = false;
    try {
      const token = await window.sfKit.token(form);
      const out = await call({ action: 'submit', token, website, record: { ...record, board: 'sw' }, file: file ? { type: file.type.split(';')[0], size: file.size } : null });
      if (out.upload && file) {
        msg.textContent = 'Uploading. Keep this page open…';
        const res = await fetch(out.upload, { method: 'PUT', headers: { 'Content-Type': file.type.split(';')[0] }, body: file });
        if (!res.ok) throw new Error('The recording did not upload. Try again, or send a link.');
      }
      form.reset();
      msg.textContent = done;
      ok = true;
    } catch (e) {
      msg.className = 'msg err';
      msg.textContent = e.message;
    }
    button.disabled = false;
    return ok;
  }

  let dictating = false;
  function stopDictation(button) {
    dictating = false;
    window.rgVoice.stop();
    if (button) { button.classList.remove('on'); button.textContent = '🎤 Speak your poem'; }
  }
  async function dictate(button, box, msg) {
    if (dictating) { stopDictation(button); return; }
    dictating = true;
    button.classList.add('on');
    button.textContent = '⏹ Stop. I am listening.';
    let quiet = 0;
    try {
      while (dictating && quiet < 3) {
        const before = box.value ? box.value.replace(/\s+$/, '') + '\n' : '';
        const heard = await window.rgVoice.listen((t) => { box.value = before + t; });
        if (heard) { box.value = before + heard; quiet = 0; } else quiet++;
      }
    } catch (e) { msg.textContent = e.message; }
    stopDictation(button);
  }

  function openForm(kind, poem) {
    const who = store.get('rgWho', {});
    const msg = el('p', { class: 'msg', role: 'status' });
    const fileName = el('p', { class: 'hint' }, 'Video or voice recording, up to 50 MB.');
    let chosen = null;
    const pick = (label, attrs, cls) => {
      const input = el('input', { type: 'file', ...attrs });
      input.addEventListener('change', () => { chosen = input.files[0] || null; fileName.textContent = chosen ? '✅ Ready: ' + chosen.name : 'Video or voice recording, up to 50 MB.'; });
      return el('label', {}, input, el('span', { class: 'btn ' + cls, tabindex: 0, onkeydown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.click(); } } }, label));
    };
    const box = (name, label, props) => el('label', {}, label, el('input', { name, maxlength: 120, ...(props || {}) }));
    const words = el('textarea', { name: 'body', rows: 8, maxlength: 5000, 'aria-label': 'Your poem' });
    const speak = el('button', { type: 'button', class: 'speak primary' }, '🎤 Speak your poem');
    speak.addEventListener('click', () => dictate(speak, words, msg));
    const form = el('form', { novalidate: true },
      kind === 'poem' ? box('title', 'Title') : null,
      kind === 'poem' && window.rgVoice.supported ? speak : null,
      kind === 'poem' ? el('label', {}, 'Your poem', words) : null,
      el('div', { class: 'pick' }, pick('🎥 Record me', { accept: 'video/*', capture: 'user' }, kind === 'poem' ? '' : 'primary'), pick('📁 Choose a recording', { accept: 'video/*,audio/*' }, '')),
      fileName,
      box('video_url', 'Or paste a link (YouTube, TikTok or Instagram)', { type: 'url', maxlength: 500, placeholder: 'https://' }),
      box('dancer_name', 'Your name or poet name', { maxlength: 60 }),
      box('country', 'City or country', { maxlength: 60 }),
      box('email', 'Email (private, only so we can reach you)', { type: 'email', maxlength: 160 }),
      el('label', { class: 'tick' }, el('input', { type: 'checkbox', name: 'age_ok' }), 'I am 18 or older, or I am the parent or guardian of the poet and I am sending this.'),
      el('label', { class: 'tick' }, el('input', { type: 'checkbox', name: 'permission' }), kind === 'poem'
        ? 'This poem is mine. Ras Tafari Inc. / SelassieFest may show it on its website and social pages with my name.'
        : 'Ras Tafari Inc. / SelassieFest may show this recording on its website and social pages with my name. Everyone in it agreed.'),
      el('input', { class: 'hp', name: 'website', tabindex: -1, autocomplete: 'off', 'aria-hidden': 'true' }),
      el('button', { type: 'submit', class: 'primary' }, 'Send it'),
      msg);
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      stopDictation(speak);
      const data = new FormData(form);
      const value = (k) => String(data.get(k) || '').trim();
      const fail = (t) => { msg.className = 'msg err'; msg.textContent = t; };
      const record = { kind, piece: poem ? poem.id : '', title: kind === 'poem' ? value('title') : poem.title, body: value('body'),
        dancer_name: value('dancer_name'), country: value('country'), email: value('email'), video_url: value('video_url'),
        age_ok: data.has('age_ok'), permission: data.has('permission') };
      if (kind === 'poem' && !record.title) return fail('Give your poem a title.');
      if (kind === 'poem' && !record.body && !record.video_url && !chosen) return fail('Speak or type your poem, or add a recording.');
      if (kind === 'reading' && !record.video_url && !chosen) return fail('Record yourself, choose a file, or paste a link.');
      if (!record.dancer_name) return fail('Add your name or poet name.');
      if (chosen && chosen.size > 50 * 1024 * 1024) return fail('That file is over 50 MB. Trim it or send a link.');
      if (!record.age_ok || !record.permission) return fail('Please tick both boxes.');
      store.set('rgWho', { dancer_name: record.dancer_name, country: record.country, email: record.email });
      const sent = chosen;
      if (await send(record, sent, data.get('website'), msg, form, 'Got it! It shows here after review.')) {
        chosen = null;
        // Their own recording can go straight to their social pages too.
        if (sent && poem) {
          msg.append(' ', el('button', { type: 'button', onclick: () => shareFile(poem, sent) }, '↗ Post it to my pages too'));
        }
      }
    });
    formDialog.replaceChildren(...[
      closer(formDialog, true),
      el('h2', {}, kind === 'poem' ? 'Submit your poem' : 'Read “' + poem.title.replace(/[“”]/g, '') + '”'),
      form,
      closer(formDialog)]);
    ['title', 'dancer_name', 'country', 'email'].forEach((k) => {
      const input = form.elements[k];
      if (!input) return;
      if (who[k]) input.value = who[k];
      window.rgVoice.attach(input, k === 'email' ? 'email' : k === 'country' ? 'place' : k === 'dancer_name' ? 'name' : 'plain', toast);
    });
    formDialog.showModal();
  }
  formDialog.addEventListener('close', () => stopDictation());

  function openComments(poem) {
    const msg = el('p', { class: 'msg', role: 'status' });
    const related = posts.filter((x) => x.piece === poem.id);
    const form = el('form', { novalidate: true },
      el('label', {}, 'Your name', el('input', { name: 'dancer_name', maxlength: 60, value: store.get('rgWho', {}).dancer_name || '' })),
      el('label', {}, 'What did this poem say to you?', el('textarea', { name: 'note', maxlength: 600, rows: 3 })),
      el('input', { class: 'hp', name: 'website', tabindex: -1, 'aria-hidden': 'true' }),
      el('button', { type: 'submit', class: 'primary' }, 'Post comment'), msg);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = new FormData(form);
      send({ kind: 'comment', piece: poem.id, title: poem.title, dancer_name: data.get('dancer_name'), note: data.get('note') },
        null, data.get('website'), msg, form, 'Thanks. Your comment shows after a quick review.');
    });
    formDialog.replaceChildren(...[
      closer(formDialog, true),
      el('h2', {}, poem.title),
      ...(related.length ? related.map(postCard) : [el('p', { class: 'hint' }, 'No readings or comments yet. Be first.')]),
      form,
      closer(formDialog)]);
    window.rgVoice.attach(form.elements.dancer_name, 'name', toast);
    window.rgVoice.attach(form.elements.note, 'plain', toast);
    formDialog.showModal();
  }

  // ---- community posts ----
  function embed(url) {
    let m = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:[^#]*&)?v=|embed\/|shorts\/))([\w-]{6,})/i);
    if (m) return el('iframe', { src: 'https://www.youtube-nocookie.com/embed/' + m[1], allowfullscreen: true, loading: 'lazy', title: 'Reading' });
    m = url.match(/tiktok\.com\/@[\w.-]+\/video\/(\d+)/i);
    if (m) return el('iframe', { src: 'https://www.tiktok.com/embed/v2/' + m[1], allowfullscreen: true, loading: 'lazy', title: 'Reading' });
    m = url.match(/instagram\.com\/(p|reel)\/([\w-]+)/i);
    if (m) return el('iframe', { src: 'https://www.instagram.com/' + m[1] + '/' + m[2] + '/embed', loading: 'lazy', title: 'Reading' });
    return /^https:\/\//i.test(url) ? el('p', {}, el('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, '▶ Watch or listen')) : null;
  }
  function postCard(x) {
    const what = x.kind === 'poem' ? 'a new poem' : x.kind === 'reading' ? 'a reading' : 'a comment';
    const card = el('article', { class: 'swx-post' },
      el('div', { class: 'who' }, x.dancer_name + ' · ' + what + (x.country ? ' · ' + x.country : '')),
      x.title ? el('h3', {}, x.title) : null,
      x.body ? el('div', { class: 'words' }, x.body) : null,
      x.note ? el('p', {}, x.note) : null,
      x.video_url ? embed(x.video_url) : null);
    if (x.has_upload) {
      const play = el('button', { type: 'button' }, '▶ Play');
      play.addEventListener('click', async () => {
        play.disabled = true;
        try {
          const out = await call({ action: 'media', id: x.id });
          play.replaceWith(el(x.is_audio ? 'audio' : 'video', { src: out.url, controls: true, autoplay: true, playsinline: true }));
        } catch (e) { play.disabled = false; toast(e.message); }
      });
      card.appendChild(play);
    }
    card.appendChild(el('div', { class: 'swx-bar' }, ...reactButtons('p:' + x.id)));
    return card;
  }

  // ---- wire into the page ----
  poems.forEach((p) => {
    p.node.appendChild(el('div', { class: 'swx swx-bar' },
      ...reactButtons('sw:' + p.id),
      el('button', { type: 'button', class: 'primary', onclick: () => makeClip(p) }, p.audio || p.video ? '🎬 Make a clip' : '🖼️ Make a post'),
      el('button', { type: 'button', onclick: () => openForm('reading', p) }, '🎤 Read it yourself'),
      el('button', { type: 'button', onclick: () => openComments(p) }, '💬 Comments'),
      el('button', { type: 'button', onclick: () => window.sfKit.share({ dialog: shareDialog, title: p.title, url: urlOf(p), image: p.image || '/main-stage/images/spoken-word/mic.jpg', fileName: p.id + '.jpg', text: p.title + ' #ShorelineVerses #SelassieFest' }) }, '↗ Share')));
  });

  // A poem video and the audio players never talk over each other.
  document.querySelectorAll('.sw-fig video').forEach((v) => {
    v.addEventListener('play', () => (window.swAudios || []).forEach((a) => a.pause()));
    (window.swAudios || []).forEach((a) => a.addEventListener('play', () => v.pause()));
  });

  const feed = document.getElementById('swxFeed');
  document.querySelectorAll('[data-swx=submit]').forEach((b) => b.addEventListener('click', () => openForm('poem')));
  const favButton = document.querySelector('[data-swx=favorites]');
  favButton.addEventListener('click', () => {
    if (!onlyFavorites && !poems.some((p) => mine['sw:' + p.id + '|fav'])) { toast('Tap ❤️ on a poem first.'); return; }
    onlyFavorites = !onlyFavorites;
    favButton.setAttribute('aria-pressed', onlyFavorites);
    filter();
    document.getElementById('poems').scrollIntoView({ behavior: 'smooth' });
  });

  async function load() {
    const db = await window.sfSupabaseReady;
    const [p, c] = await Promise.all([
      db.from('rg_posts_public').select('*').eq('board', 'sw').order('created_at', { ascending: false }).limit(100),
      db.from('rg_reaction_counts').select('*').limit(1000),
    ]);
    posts = p.data || [];
    (c.data || []).forEach((r) => { counts[r.target + '|' + r.kind] = r.n; });
    const shown = posts.filter((x) => x.kind !== 'comment');
    feed.replaceChildren(...(shown.length ? shown.map(postCard) : [el('p', { class: 'hint' }, 'Community poems and readings show here after review. Be the first.')]));
    repaint();
  }
  load().catch((e) => console.warn('Community data unavailable', e));
})();
