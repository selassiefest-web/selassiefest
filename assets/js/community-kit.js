// Shared by the Reggaerobics Challenge and Spoken Word: share menu and the
// "are you a person" check. Needs supabase-client.js for SF_TURNSTILE_SITE_KEY.
(function () {
  const el = (tag, props, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) {
      if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
      else if (v !== null && v !== undefined && v !== false) n.setAttribute(k, v === true ? '' : v);
    }
    n.append(...kids.filter((x) => x !== null && x !== undefined && x !== false));
    return n;
  };

  async function copy(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch (e) { return false; }
  }

  // opts: dialog, title, text, url, and either image (a picture address) or
  // file (a clip or picture made on this device).
  function share({ dialog: d, title, text, url, image, fileName, file }) {
    let media = file || null;
    const source = file ? URL.createObjectURL(file) : image;
    const name = fileName || (file && file.name) || 'selassiefest.jpg';
    // Fetched now so the phone share sheet can open straight from the tap.
    if (!media && image) fetch(image).then((r) => r.blob()).then((b) => { media = new File([b], name, { type: b.type || 'image/jpeg' }); }).catch(() => {});
    const what = file && file.type.startsWith('video') ? 'clip' : 'picture';
    const caption = text + ' ' + url;
    const msg = el('p', { class: 'msg', role: 'status' });
    const link = (label, href) => el('a', { class: 'btn', href, target: '_blank', rel: 'noopener noreferrer' }, label);
    const save = () => el('a', { href: source, download: name }).click();
    const toApp = async (app, home) => {
      if (matchMedia('(pointer: coarse)').matches && media && navigator.canShare?.({ files: [media] })) {
        copy(caption);
        msg.textContent = 'Choose ' + app + '. Your caption is copied: paste it in.';
        try { await navigator.share({ files: [media], text: caption }); }
        catch (e) { if (e.name !== 'AbortError') msg.textContent = 'Use "Save ' + what + '", then post it in ' + app + '.'; }
        return;
      }
      if (source) save();
      const copied = await copy(caption);
      msg.replaceChildren((source ? 'The ' + what + ' is saved' : 'Ready') + (copied ? ' and the caption is copied. ' : '. '),
        el('a', { href: home, target: '_blank', rel: 'noopener noreferrer' }, 'Open ' + app), ', add it and paste.');
    };
    const enc = encodeURIComponent;
    const close = () => el('button', { type: 'button', 'aria-label': 'Close', onclick: () => d.close() }, '✕');
    const top = close();
    top.className = 'close';
    d.replaceChildren(...[
      top,
      el('h2', {}, 'Share ' + title),
      what === 'clip' ? el('video', { class: 'preview', src: source, controls: true, playsinline: true }) : null,
      el('div', { class: 'sharegrid' },
        el('button', { type: 'button', onclick: () => toApp('Instagram', 'https://www.instagram.com/') }, '📸 Instagram'),
        el('button', { type: 'button', onclick: () => toApp('TikTok', 'https://www.tiktok.com/upload') }, '🎵 TikTok'),
        link('📘 Facebook', 'https://www.facebook.com/sharer/sharer.php?u=' + enc(url)),
        link('💬 WhatsApp', 'https://wa.me/?text=' + enc(caption)),
        link('✖️ X', 'https://twitter.com/intent/tweet?text=' + enc(text) + '&url=' + enc(url)),
        el('button', { type: 'button', onclick: async () => { msg.textContent = (await copy(url)) ? 'Link copied.' : url; } }, '🔗 Copy link'),
        source ? el('a', { class: 'btn', href: source, download: name }, '⬇️ Save ' + what) : null,
        navigator.share ? el('button', { type: 'button', onclick: () => navigator.share(media && navigator.canShare?.({ files: [media] }) ? { files: [media], text: caption } : { title, text, url }).catch(() => {}) }, '… More apps') : null),
      msg,
      el('div', { class: 'closerow' }, close())].filter(Boolean));
    d.showModal();
  }

  // The check is drawn inside the form itself, so it stays clickable in a pop-up.
  async function token(host) {
    if (!window.turnstile && !document.querySelector('script[src*="turnstile/v0/api.js"]')) {
      const s = document.createElement('script');
      s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      s.async = true;
      document.head.appendChild(s);
    }
    for (let i = 0; !window.turnstile?.render; i++) {
      if (i > 150) throw new Error('Could not load the security check.');
      await new Promise((r) => setTimeout(r, 100));
    }
    const box = el('div', {});
    host.appendChild(box);
    try {
      return await new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error('The security check timed out.')), 60000);
        window.turnstile.render(box, {
          sitekey: SF_TURNSTILE_SITE_KEY,
          appearance: 'interaction-only',
          callback: (t) => { clearTimeout(timer); resolve(t); },
          'error-callback': () => { clearTimeout(timer); reject(new Error('The security check failed.')); },
        });
      });
    } finally {
      setTimeout(() => box.remove(), 500);
    }
  }

  window.sfKit = { el, copy, share, token };
})();
