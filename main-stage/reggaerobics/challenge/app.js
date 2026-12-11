// The Reggaerobics Challenge. Moves come from data/moves.json (always works) and are
// extended with community moves, posts and counts from Supabase when reachable.
(function () {
  'use strict';
  const BASE = '/main-stage/reggaerobics/challenge/';
  const FN = SUPABASE_URL + '/functions/v1/rg-community';
  const $ = (id) => document.getElementById(id);
  const KINDS = [['fav', '❤️', 'Favorite'], ['fire', '🔥', 'Fire'], ['cando', '✅', 'I can do it']];

  let moves = [], posts = [], extras = { art: [], story: [] };
  const counts = {};

  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private window */ } },
  };
  let mine = store.get('rgMine', {});
  let voter = store.get('rgVoter', null);
  if (!voter) {
    voter = crypto.randomUUID ? crypto.randomUUID()
      : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (c) => (c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (c / 4)))).toString(16));
    store.set('rgVoter', voter);
  }

  function el(tag, props, ...kids) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) {
      if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
      else if (k === 'class') node.className = v;
      else if (v !== null && v !== undefined && v !== false) node.setAttribute(k, v === true ? '' : v);
    }
    node.append(...kids.filter((x) => x !== null && x !== undefined && x !== false));
    return node;
  }

  let toastTimer;
  function toast(msg) {
    document.querySelector('.toast')?.remove();
    const t = el('div', { class: 'toast', role: 'status' }, msg);
    (document.querySelector('dialog[open]') || document.body).appendChild(t);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.remove(), 3500);
  }

  async function call(body) {
    const res = await fetch(FN, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const out = await res.json().catch(() => ({}));
    if (!out.ok) throw new Error(out.error || 'Something went wrong. Please try again.');
    return out;
  }

  // ---- images ----
  function logoNode(move, cls) {
    if (move.stem) return el('img', { class: cls, src: BASE + 'img/logo/' + move.stem + '.webp', alt: move.name + ' logo', loading: 'lazy' });
    const canvas = el('canvas', { class: cls, role: 'img', 'aria-label': move.name + ' logo' });
    canvas.style.maxWidth = '100%';
    window.rgLogo.draw(canvas, move.name, move.frame);
    return canvas;
  }
  const poseSrc = (m) => (m.stem ? BASE + 'img/pose/' + m.stem + '.webp' : '/assets/images/placeholder.svg');

  // ---- reactions ----
  const count = (target, kind) => counts[target + '|' + kind] || 0;
  const has = (target, kind) => !!mine[target + '|' + kind];

  function paint(button) {
    const { target, kind } = button.dataset;
    const k = KINDS.find((x) => x[0] === kind);
    const n = count(target, kind);
    button.setAttribute('aria-pressed', has(target, kind));
    button.textContent = k[1] + ' ' + k[2] + (n ? ' · ' + n : '');
  }
  function repaint(target) {
    document.querySelectorAll('[data-target="' + CSS.escape(target) + '"]').forEach(paint);
    progress();
    if (!$('mine').closest('section').hidden) renderMine();
  }

  async function toggleReaction(target, kind) {
    const key = target + '|' + kind;
    const on = !mine[key];
    const apply = (state) => {
      if (state) mine[key] = 1; else delete mine[key];
      counts[key] = Math.max(0, (counts[key] || 0) + (state ? 1 : -1));
      store.set('rgMine', mine);
      repaint(target);
    };
    apply(on);
    try { await call({ action: 'react', target, kind, voter, on }); }
    catch (e) { apply(!on); toast(e.message); }
  }

  function reactBar(target, kinds, extra) {
    const bar = el('div', { class: 'react' });
    KINDS.filter((k) => kinds.includes(k[0])).forEach(([kind]) => {
      const b = el('button', { type: 'button', 'data-target': target, 'data-kind': kind, onclick: () => toggleReaction(target, kind) });
      paint(b);
      bar.appendChild(b);
    });
    if (extra) bar.append(...extra);
    return bar;
  }

  function progress() {
    const done = moves.filter((m) => has(m.slug, 'cando')).length;
    $('progressText').textContent = done ? 'You can do ' + done + ' of ' + moves.length + ' moves.' : 'Tap "I can do it" on any move to track how many you know.';
    $('progressBar').style.width = (moves.length ? (100 * done) / moves.length : 0) + '%';
  }

  // ---- our own share menu (the computer's share box has no Instagram) ----
  async function copy(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch (e) { return false; }
  }
  function share(title, text, url, stem) {
    const d = $('shareDialog');
    const image = BASE + 'img/card/' + (stem || '001-air-force-one') + '.jpg';
    const fileName = (stem || 'reggaerobics') + '.jpg';
    const caption = text + ' ' + url;
    // Fetched now so the phone share sheet can open straight from the tap.
    let file = null;
    fetch(image).then((r) => r.blob()).then((blob) => { file = new File([blob], fileName, { type: 'image/jpeg' }); }).catch(() => {});
    const msg = el('p', { class: 'msg', role: 'status' });
    const link = (label, href) => el('a', { class: 'btn', href, target: '_blank', rel: 'noopener noreferrer' }, label);
    const toApp = async (appName, home) => {
      const phone = matchMedia('(pointer: coarse)').matches;
      if (phone && file && navigator.canShare?.({ files: [file] })) {
        copy(caption);
        msg.textContent = 'Choose ' + appName + '. Your caption is copied: paste it in.';
        try { await navigator.share({ files: [file], text: caption }); } catch (e) { if (e.name !== 'AbortError') msg.textContent = 'Use "Save picture", then post it in ' + appName + '.'; }
        return;
      }
      el('a', { href: image, download: fileName }).click();
      const copied = await copy(caption);
      msg.replaceChildren('Picture saved' + (copied ? ' and caption copied' : '') + '. ', el('a', { href: home, target: '_blank', rel: 'noopener noreferrer' }, 'Open ' + appName), ', add the picture and paste.');
    };
    const enc = encodeURIComponent;
    d.replaceChildren(...[
      el('button', { class: 'close', type: 'button', 'aria-label': 'Close', onclick: () => d.close() }, '✕'),
      el('h2', {}, 'Share ' + title),
      el('div', { class: 'sharegrid' },
        el('button', { type: 'button', onclick: () => toApp('Instagram', 'https://www.instagram.com/') }, '📸 Instagram'),
        el('button', { type: 'button', onclick: () => toApp('TikTok', 'https://www.tiktok.com/upload') }, '🎵 TikTok'),
        link('📘 Facebook', 'https://www.facebook.com/sharer/sharer.php?u=' + enc(url)),
        link('💬 WhatsApp', 'https://wa.me/?text=' + enc(caption)),
        link('✖️ X', 'https://twitter.com/intent/tweet?text=' + enc(text) + '&url=' + enc(url)),
        el('button', { type: 'button', onclick: async () => { msg.textContent = (await copy(url)) ? 'Link copied.' : url; } }, '🔗 Copy link'),
        el('a', { class: 'btn', href: image, download: fileName }, '⬇️ Save picture'),
        navigator.share ? el('button', { type: 'button', onclick: () => navigator.share({ title, text, url }).catch(() => {}) }, '… More apps') : null),
      msg,
      el('div', { class: 'closerow' }, el('button', { type: 'button', 'aria-label': 'Close', onclick: () => d.close() }, '✕'))].filter(Boolean));
    d.showModal();
  }
  const moveUrl = (m) => location.origin + BASE + (m.stem ? 'm/' + m.slug + '/' : '?move=' + encodeURIComponent(m.slug));
  const shareMove = (m) => share(m.name, 'Can you do the ' + m.name + '? #ReggaerobicsChallenge', moveUrl(m), m.stem);

  // ---- showcase player ----
  const layers = [...document.querySelectorAll('.pose')];
  const visual = document.querySelector('.visual');
  const auraStyles = ['beat', 'breathe', 'double'];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let index = 0, beat = 0, active = 0, revision = 0, timer, playing = !reduced.matches;

  function renderBeats() {
    $('beats').replaceChildren(...Array.from({ length: Number($('hold').value) }, (_, i) => el('span', { class: i === beat ? 'active' : '' })));
  }
  function show(next, direction = 1) {
    index = (next + moves.length) % moves.length;
    const move = moves[index];
    const pending = ++revision;
    $('jump').value = index;
    $('count').textContent = String(move.number).padStart(2, '0') + ' / ' + moves.length;
    $('name').textContent = move.name;
    let mark = $('wordmark');
    const fresh = logoNode(move, 'wordmark');
    fresh.id = 'wordmark';
    fresh.removeAttribute('loading');
    mark.replaceWith(fresh);
    $('status').textContent = move.status || 'Community move';
    $('next').textContent = 'Up next · ' + moves[(index + 1) % moves.length].name;
    $('stageReact').replaceChildren(reactBar(move.slug, ['fav', 'fire', 'cando'], [
      el('button', { type: 'button', onclick: () => shareMove(move) }, '↗ Share'),
      el('button', { type: 'button', onclick: () => openDetail(move) }, '💬 Open'),
    ]));
    const incoming = layers[1 - active];
    const outgoing = layers[active];
    incoming.classList.remove('leaving');
    incoming.classList.add('queued');
    incoming.style.setProperty('--entry', direction * 10 + 'px');
    outgoing.style.setProperty('--exit', direction * -10 + 'px');
    incoming.src = poseSrc(move);
    incoming.alt = move.name;
    incoming.decode().catch(() => {}).then(() => {
      if (pending !== revision) return;
      incoming.getBoundingClientRect();
      incoming.classList.remove('queued');
      outgoing.classList.replace('current', 'leaving');
      incoming.classList.add('current');
      visual.dataset.aura = auraStyles[index % auraStyles.length];
      active = 1 - active;
    });
  }
  function restart() {
    clearInterval(timer);
    beat = 0;
    const duration = 60000 / Number($('tempo').value);
    $('stage').style.setProperty('--beat', duration + 'ms');
    $('stage').classList.toggle('playing', playing);
    $('play').textContent = playing ? 'Pause' : 'Play';
    renderBeats();
    if (playing) {
      timer = setInterval(() => {
        if (document.querySelector('dialog[open]') || $('showcase').hidden || document.hidden) return;
        beat = (beat + 1) % Number($('hold').value);
        if (beat === 0) show(index + 1);
        renderBeats();
      }, duration);
    }
  }
  function advance(next) { show(next, next < index ? -1 : 1); restart(); }
  function toggle() { playing = !playing; restart(); }

  // ---- grids ----
  const loves = (m) => count(m.slug, 'fav') + count(m.slug, 'fire') + count(m.slug, 'cando');

  function moveCard(m) {
    return el('article', { class: 'card' },
      el('button', { class: 'pic', type: 'button', 'aria-label': 'Open ' + m.name, onclick: () => openDetail(m) },
        el('img', { src: poseSrc(m), alt: m.name, loading: 'lazy' })),
      logoNode(m, 'mark'),
      el('div', { class: 'num' }, 'No. ' + m.number),
      el('h3', {}, m.name),
      reactBar(m.slug, ['fav', 'fire', 'cando'], [el('button', { type: 'button', 'aria-label': 'Share ' + m.name, onclick: () => shareMove(m) }, '↗')]));
  }
  function renderGrid() {
    const q = $('search').value.trim().toLowerCase();
    const list = moves.filter((m) => !q || m.name.toLowerCase().includes(q) || String(m.number) === q);
    const sort = $('sort').value;
    list.sort((a, b) => (sort === 'name' ? a.name.localeCompare(b.name) : sort === 'love' ? loves(b) - loves(a) || a.number - b.number : a.number - b.number));
    $('grid').replaceChildren(...(list.length ? list.map(moveCard)
      : [el('p', { class: 'empty' }, 'Not on the list yet. Use "Submit a Move" to add it.')]));
  }
  function renderMine() {
    const list = moves.filter((m) => has(m.slug, 'fav'));
    $('mine').replaceChildren(...(list.length ? list.map(moveCard)
      : [el('p', { class: 'empty' }, 'No favorites yet. Tap ❤️ on a move.')]));
  }
  function renderTop() {
    const kind = $('topKind').value;
    const list = moves.filter((m) => count(m.slug, kind) > 0).sort((a, b) => count(b.slug, kind) - count(a.slug, kind) || a.number - b.number).slice(0, 25);
    $('top').replaceChildren(...(list.length ? list.map((m, i) => el('div', { class: 'rank' },
      el('b', {}, String(i + 1)),
      el('img', { src: poseSrc(m), alt: '', loading: 'lazy' }),
      el('button', { type: 'button', onclick: () => openDetail(m) }, m.name),
      el('span', {}, KINDS.find((k) => k[0] === kind)[1] + ' ' + count(m.slug, kind))))
      : [el('p', { class: 'empty' }, 'No votes yet. Be the first.')]));
  }

  // ---- community posts ----
  function embed(url) {
    let m = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:[^#]*&)?v=|embed\/|shorts\/))([\w-]{6,})/i);
    if (m) return el('iframe', { class: /shorts/i.test(url) ? '' : 'wide', src: 'https://www.youtube-nocookie.com/embed/' + m[1], allowfullscreen: true, loading: 'lazy', title: 'Dance video' });
    m = url.match(/tiktok\.com\/@[\w.-]+\/video\/(\d+)/i);
    if (m) return el('iframe', { src: 'https://www.tiktok.com/embed/v2/' + m[1], allowfullscreen: true, loading: 'lazy', title: 'Dance video' });
    m = url.match(/instagram\.com\/(p|reel)\/([\w-]+)/i);
    if (m) return el('iframe', { src: 'https://www.instagram.com/' + m[1] + '/' + m[2] + '/embed', loading: 'lazy', title: 'Dance video' });
    return /^https:\/\//i.test(url) ? el('p', {}, el('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, '▶ Watch the video')) : null;
  }
  const nameOf = (slug) => moves.find((m) => m.slug === slug)?.name || slug;

  function postCard(p) {
    const title = p.kind === 'challenge' ? 'took the challenge' : p.kind === 'move' ? 'shared the ' + (p.move_name || 'new move') : 'on ' + nameOf(p.move_slug);
    const card = el('article', { class: 'post' },
      el('header', {}, el('span', {}, el('b', {}, p.dancer_name), ' ' + title), el('span', {}, new Date(p.created_at).toLocaleDateString())),
      p.country ? el('div', { class: 'hint' }, p.country) : null);
    if (p.picks?.length) card.appendChild(el('div', { class: 'chips' }, ...p.picks.map((s) => el('span', { class: 'chip' }, nameOf(s)))));
    if (p.creator_credit || p.crew) card.appendChild(el('p', { class: 'hint' }, 'Credit: ' + [p.creator_credit, p.crew].filter(Boolean).join(' · ')));
    if (p.song) card.appendChild(el('p', { class: 'hint' }, 'Song: ' + p.song));
    if (p.note) card.appendChild(el('p', {}, p.note));
    if (p.video_url) { const v = embed(p.video_url); if (v) card.appendChild(v); }
    if (p.has_upload) {
      const play = el('button', { type: 'button' }, '▶ Play video');
      play.addEventListener('click', async () => {
        play.disabled = true;
        try { const out = await call({ action: 'media', id: p.id }); play.replaceWith(el('video', { src: out.url, controls: true, autoplay: true, playsinline: true })); }
        catch (e) { play.disabled = false; toast(e.message); }
      });
      card.appendChild(play);
    }
    card.appendChild(reactBar('p:' + p.id, ['fav', 'fire']));
    return card;
  }
  function renderFeed() {
    $('feed').replaceChildren(...(posts.length ? posts.map(postCard)
      : [el('p', { class: 'empty' }, 'The feed opens with the first approved clip. Take the Challenge and be first.')]));
  }

  // ---- move detail with comments ----
  function openDetail(m) {
    const d = $('detail');
    const related = posts.filter((p) => p.move_slug === m.slug || p.picks?.includes(m.slug));
    const msg = el('p', { class: 'msg', role: 'status' });
    const form = el('form', { class: 'rg', novalidate: true },
      el('label', {}, 'Your name', el('input', { name: 'dancer_name', maxlength: 60 })),
      el('label', {}, 'Say something about this move', el('textarea', { name: 'note', maxlength: 600 })),
      el('input', { class: 'hp', name: 'website', tabindex: -1, 'aria-hidden': 'true' }),
      el('button', { type: 'submit' }, 'Post comment'), msg);
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const data = new FormData(form);
      await send({ kind: 'comment', move_slug: m.slug, dancer_name: data.get('dancer_name'), note: data.get('note') },
        null, data.get('website'), msg, form, 'Thanks. Your comment shows after a quick review.');
    });
    d.replaceChildren(...[
      el('button', { class: 'close', type: 'button', 'aria-label': 'Close', onclick: () => d.close() }, '✕'),
      el('h2', {}, 'No. ' + m.number + ' · ' + m.name),
      m.stem ? el('img', { class: 'full', src: BASE + 'img/card/' + m.stem + '.jpg', alt: m.name + ' with Lady Sol' }) : logoNode(m, 'mark'),
      m.video ? embed(m.video) : null,
      m.credit ? el('p', { class: 'hint' }, 'Credit: ' + m.credit) : null,
      reactBar(m.slug, ['fav', 'fire', 'cando'], [el('button', { type: 'button', onclick: () => shareMove(m) }, '↗ Share')]),
      el('div', { class: 'cta' },
        el('button', { class: 'primary', type: 'button', onclick: () => { d.close(); openForm('challenge', m.slug); } }, 'Challenge a friend with this'),
        m.stem ? el('a', { class: 'btn', href: BASE + 'img/card/' + m.stem + '.jpg', download: m.stem + '-lady-sol.jpg' }, 'Save card') : null,
        m.stem ? el('a', { class: 'btn', href: BASE + 'img/logo-png/' + m.stem + '.png', download: m.stem + '.png' }, 'Save logo') : null),
      el('h3', {}, 'Clips and comments'),
      ...(related.length ? related.map(postCard) : [el('p', { class: 'empty' }, 'Nothing here yet.')]),
      form,
      el('div', { class: 'closerow' }, el('button', { type: 'button', 'aria-label': 'Close', onclick: () => d.close() }, '✕'))].filter(Boolean));
    window.rgVoice.attach(form.elements.dancer_name, 'name', toast);
    window.rgVoice.attach(form.elements.note, 'plain', toast);
    form.elements.dancer_name.value = store.get('rgWho', {}).dancer_name || '';
    d.showModal();
    d.scrollTop = 0;
  }

  // ---- submissions ----
  async function send(record, file, website, msg, form, done) {
    const button = form.querySelector('[type=submit]');
    msg.className = 'msg';
    msg.textContent = 'Sending…';
    button.disabled = true;
    try {
      const token = await sfTurnstileToken();
      const out = await call({ action: 'submit', token, website, record, file: file ? { type: file.type, size: file.size } : null });
      if (out.upload && file) {
        msg.textContent = 'Uploading your video. Keep this page open…';
        const res = await fetch(out.upload, { method: 'PUT', headers: { 'Content-Type': file.type }, body: file });
        if (!res.ok) throw new Error('The video did not upload. Please try again, or send a link instead.');
      }
      form.reset();
      msg.textContent = done;
    } catch (e) {
      msg.className = 'msg err';
      msg.textContent = e.message;
    }
    button.disabled = false;
  }

  let formKind = 'challenge';
  function openForm(kind, preset) {
    formKind = kind;
    $('formTitle').textContent = kind === 'move' ? 'Submit a Move' : 'Take the Challenge';
    $('pickBox').hidden = kind !== 'challenge';
    $('moveBox').hidden = kind !== 'move';
    $('formMsg').textContent = '';
    if (preset) document.querySelector('[data-pick]').value = preset;
    const who = store.get('rgWho', {});
    ['dancer_name', 'country', 'email'].forEach((k) => { const box = $('form').elements[k]; if (!box.value && who[k]) box.value = who[k]; });
    $('talkQ').textContent = '';
    $('formDialog').showModal();
  }

  // ---- talk instead of type ----
  let chosen = null, talking = 0;
  function setFile(file) {
    chosen = file || null;
    $('fileName').textContent = chosen ? '✅ Video ready: ' + chosen.name : 'Up to 50 MB.';
  }
  function stopTalking() {
    talking++;
    window.rgVoice.stop();
    $('talk').classList.remove('on');
    $('talk').textContent = '🎤 Just talk. No typing.';
  }
  function setPicks(found) {
    const slots = [...document.querySelectorAll('[data-pick]')];
    const list = [...new Set([...found.map((m) => m.slug), ...picks()])].slice(0, 3);
    slots.forEach((s, i) => { s.value = list[i] || ''; });
  }
  async function guidedTalk() {
    if ($('talk').classList.contains('on')) { stopTalking(); $('talkQ').textContent = ''; return; }
    const run = ++talking;
    const box = (k) => $('form').elements[k];
    const field = (key, question, how) => ({ question, filled: () => box(key).value.trim(), take: (t) => { box(key).value = window.rgVoice.tidy[how](t); return box(key).value; } });
    const steps = [];
    if (formKind === 'challenge') {
      steps.push({ question: 'Which 3 moves did you do?', filled: () => picks().length === 3, take: (t) => { setPicks(window.rgVoice.findMoves(t, moves)); return picks().map(nameOf).join(', '); }, until: () => picks().length === 3 });
    } else {
      steps.push(field('move_name', 'What is the move called?', 'name'), field('creator_credit', 'Who created it? Say skip if you do not know.', 'name'), field('song', 'Which song or riddim goes with it?', 'plain'));
    }
    steps.push(field('dancer_name', 'What is your name or dancer name?', 'name'), field('country', 'Which country are you dancing from?', 'place'));
    $('talk').classList.add('on');
    $('talk').textContent = '⏹ Stop';
    try {
      for (const step of steps) {
        if (step.filled()) continue;
        for (let attempt = 0; attempt < (step.until ? 3 : 2); attempt++) {
          $('talkQ').textContent = step.question;
          const heard = await window.rgVoice.listen((t) => { $('talkHeard').textContent = '“' + t + '”'; });
          if (run !== talking) return;
          if (/^(skip|next|pass)\.?$/i.test(heard)) break;
          if (!heard) continue;
          $('talkHeard').textContent = 'Got: ' + (step.take(heard) || 'I did not catch a move name. Say it again.');
          if (!step.until || step.until()) break;
        }
      }
      stopTalking();
      $('talkQ').textContent = chosen || box('video_url').value ? 'Now tick the two boxes and tap Send it.' : 'Now tap 🎥 Record my dance.';
    } catch (e) {
      stopTalking();
      $('talkQ').textContent = e.message;
    }
  }
  const picks = () => [...document.querySelectorAll('[data-pick]')].map((s) => s.value).filter(Boolean);
  function roll() {
    const pool = [...moves];
    document.querySelectorAll('[data-pick]').forEach((s) => { s.value = pool.splice(Math.floor(Math.random() * pool.length), 1)[0].slug; });
  }

  function fillSelects() {
    $('jump').replaceChildren(...moves.map((m, i) => new Option(String(m.number).padStart(2, '0') + ' · ' + m.name, i)));
    document.querySelectorAll('[data-pick]').forEach((s) => {
      const value = s.value;
      s.replaceChildren(new Option('Choose a move', ''), ...moves.map((m) => new Option(m.name, m.slug)));
      s.value = value;
    });
    document.querySelectorAll('.total').forEach((n) => { n.textContent = moves.length; });
    $('nextNo').textContent = Math.max(...moves.map((m) => m.number)) + 1;
  }

  function tab(name) {
    document.querySelectorAll('[data-tab]').forEach((b) => b.setAttribute('aria-selected', b.dataset.tab === name));
    document.querySelectorAll('[data-panel]').forEach((p) => { p.hidden = p.dataset.panel !== name; });
    if (name === 'moves') renderGrid();
    if (name === 'feed') renderFeed();
    if (name === 'top') renderTop();
    if (name === 'mine') renderMine();
  }

  function wire() {
    $('back').onclick = () => advance(index - 1);
    $('forward').onclick = () => advance(index + 1);
    $('play').onclick = toggle;
    $('tempo').onchange = restart;
    $('hold').onchange = restart;
    $('jump').onchange = () => advance(Number($('jump').value));
    $('fullscreen').hidden = !document.fullscreenEnabled;
    $('fullscreen').onclick = async () => {
      try { if (document.fullscreenElement) await document.exitFullscreen(); else await $('showcase').requestFullscreen(); }
      catch (e) { $('fullscreen').hidden = true; }
    };
    document.addEventListener('fullscreenchange', () => { $('fullscreen').textContent = document.fullscreenElement ? 'Exit full screen' : 'Full screen'; });
    document.addEventListener('keydown', (e) => {
      if ($('showcase').hidden || document.querySelector('dialog[open]') || e.target.closest('button,select,input,textarea,a') || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); advance(index + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); advance(index - 1); }
      if (e.code === 'Space') { e.preventDefault(); toggle(); }
    });
    document.querySelectorAll('[data-tab]').forEach((b) => b.addEventListener('click', () => tab(b.dataset.tab)));
    document.querySelectorAll('[data-open]').forEach((b) => b.addEventListener('click', () => openForm(b.dataset.open)));
    document.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => b.closest('dialog').close()));
    $('search').addEventListener('input', renderGrid);
    $('sort').addEventListener('change', renderGrid);
    $('topKind').addEventListener('change', renderTop);
    $('random').addEventListener('click', () => openDetail(moves[Math.floor(Math.random() * moves.length)]));
    $('roll').addEventListener('click', roll);
    ['file', 'fileCam'].forEach((id) => {
      $(id).addEventListener('change', () => setFile($(id).files[0]));
      $(id).nextElementSibling.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $(id).click(); } });
    });
    $('talkBox').hidden = !window.rgVoice.supported;
    $('talk').addEventListener('click', guidedTalk);
    $('formDialog').addEventListener('close', stopTalking);
    $('detail').addEventListener('close', () => window.rgVoice.stop());
    const complain = (t) => { $('formMsg').className = 'msg err'; $('formMsg').textContent = t; };
    [['move_name', 'name'], ['aliases', 'plain'], ['creator_credit', 'name'], ['crew', 'name'], ['song', 'plain'], ['dancer_name', 'name'], ['country', 'place'], ['email', 'email'], ['note', 'plain']]
      .forEach(([k, how]) => window.rgVoice.attach($('form').elements[k], how, complain));
    window.rgVoice.attach($('search'), 'plain', toast, () => {
      const hit = window.rgVoice.findMoves($('search').value, moves)[0];
      if (hit) $('search').value = hit.name;
    });
    $('sharePage').addEventListener('click', () => share('The Reggaerobics Challenge', 'How many dancehall moves can you do? Pick 3. One take. #ReggaerobicsChallenge', location.origin + BASE));
    $('form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const data = new FormData(e.target);
      const msg = $('formMsg');
      const fail = (t) => { msg.className = 'msg err'; msg.textContent = t; };
      const record = { kind: formKind, age_ok: data.has('age_ok'), permission: data.has('permission') };
      ['move_name', 'aliases', 'creator_credit', 'crew', 'song', 'dancer_name', 'country', 'email', 'video_url', 'note'].forEach((k) => { record[k] = String(data.get(k) || '').trim(); });
      const file = chosen;
      store.set('rgWho', { dancer_name: record.dancer_name, country: record.country, email: record.email });
      if (formKind === 'challenge') {
        record.picks = picks();
        record.move_name = '';
        if (new Set(record.picks).size !== 3) return fail('Pick three different moves.');
      } else if (!record.move_name) return fail('Name the move.');
      if (!record.dancer_name) return fail('Add your name or dancer name.');
      if (!record.video_url && !file) return fail('Add a video link or a video file.');
      if (file && file.size > 50 * 1024 * 1024) return fail('That video is over 50 MB. Trim it or send a link.');
      if (!record.age_ok || !record.permission) return fail('Please tick both boxes.');
      stopTalking();
      await send(record, file, data.get('website'), msg, e.target, 'Got it! It shows in the feed after review. Now tag a friend.');
      if (msg.textContent.startsWith('Got it')) setFile(null);
    });
  }

  async function loadCommunity() {
    const db = await window.sfSupabaseReady;
    const [m, p, c] = await Promise.all([
      db.from('rg_moves_public').select('*').eq('source', 'community').order('number'),
      db.from('rg_posts_public').select('*').order('created_at', { ascending: false }).limit(200),
      db.from('rg_reaction_counts').select('*').limit(1000),
    ]);
    (m.data || []).forEach((r) => moves.push({
      number: r.number, slug: r.slug, name: r.name, frame: r.frame_text, video: r.video_url,
      credit: [r.creator_credit, r.crew].filter(Boolean).join(' · '),
    }));
    posts = p.data || [];
    (c.data || []).forEach((r) => { counts[r.target + '|' + r.kind] = r.n; });
  }

  async function init() {
    const data = await (await fetch(BASE + 'data/moves.json')).json();
    moves = data.moves;
    extras = data;
    wire();
    fillSelects();
    $('gallery').replaceChildren(...[...extras.story.map((f) => 'story/' + f), ...extras.art.map((f) => 'art/' + f)].map((f) =>
      el('a', { href: BASE + 'img/' + f, target: '_blank', rel: 'noopener' }, el('img', { src: BASE + 'img/' + f, alt: 'Reggaerobics art', loading: 'lazy' }))));
    const wanted = new URLSearchParams(location.search).get('move');
    const start = moves.findIndex((m) => m.slug === wanted);
    show(start < 0 ? 0 : start);
    restart();
    progress();
    try {
      await loadCommunity();
      fillSelects();
      show(index);
      progress();
      const active = document.querySelector('[data-tab][aria-selected="true"]').dataset.tab;
      if (active !== 'showcase') tab(active);
    } catch (e) { console.warn('Community data unavailable', e); }
    const linked = moves.find((m) => m.slug === wanted);
    if (linked) openDetail(linked);
  }

  init().catch((e) => { console.error(e); $('name').textContent = 'The moves did not load. Please refresh.'; });
})();
