// Speech to text for the Challenge, using the browser's own speech recognition.
// Where a browser has none (some in-app browsers), the mic buttons are not shown
// and the phone keyboard's microphone still works.
(function () {
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  let current = null;

  function stop() { if (current) { current.abort(); current = null; } }

  // Listens for one answer. Resolves with the words heard ('' for silence).
  function listen(onPartial) {
    stop();
    return new Promise((resolve, reject) => {
      const r = new Recognition();
      current = r;
      r.lang = navigator.language || 'en-US';
      r.interimResults = true;
      r.continuous = false;
      let heard = '';
      r.onresult = (e) => {
        heard = Array.from(e.results).map((x) => x[0].transcript).join(' ').trim();
        if (onPartial) onPartial(heard);
      };
      r.onerror = (e) => {
        if (e.error === 'no-speech' || e.error === 'aborted') return;
        reject(new Error(e.error === 'not-allowed' || e.error === 'service-not-allowed'
          ? 'Allow the microphone to talk, or type instead.' : 'The microphone did not work. Try again or type.'));
      };
      r.onend = () => { if (current === r) current = null; resolve(heard); };
      try { r.start(); } catch (e) { reject(new Error('The microphone is busy. Try again.')); }
    });
  }

  const tidy = {
    name: (s) => s.replace(/^(my name is|i am|i'm|it's|call me)\s+/i, '').replace(/[.!?]+$/, '').replace(/\b\w/g, (c) => c.toUpperCase()),
    place: (s) => s.replace(/^(i am |i'm )?(from|in|dancing from)\s+/i, '').replace(/[.!?]+$/, '').replace(/\b\w/g, (c) => c.toUpperCase()),
    email: (s) => s.toLowerCase().replace(/\s+at\s+/g, '@').replace(/\s+dot\s+/g, '.').replace(/\s+underscore\s+/g, '_').replace(/\s+(dash|hyphen)\s+/g, '-').replace(/\s+/g, '').replace(/\.$/, ''),
    plain: (s) => s,
  };

  const norm = (s) => s.toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, ' ').trim();
  function similarity(a, b) {
    const pairs = (s) => { const t = s.replace(/ /g, ''); return Array.from({ length: Math.max(0, t.length - 1) }, (_, i) => t.slice(i, i + 2)); };
    const x = pairs(a), y = pairs(b);
    const total = x.length + y.length;
    let hit = 0;
    x.forEach((p) => { const i = y.indexOf(p); if (i >= 0) { hit++; y.splice(i, 1); } });
    return total ? (2 * hit) / total : 0;
  }

  // Finds the dance moves named in a sentence, in the order they were said.
  function findMoves(sentence, moves) {
    const names = [];
    moves.forEach((m) => m.name.split(/[/()]/).map(norm).filter(Boolean).forEach((n) => names.push([n, m])));
    names.sort((a, b) => b[0].length - a[0].length);
    let rest = ' ' + norm(sentence) + ' ';
    const found = [];
    names.forEach(([n, m]) => {
      const at = rest.indexOf(' ' + n + ' ');
      if (at < 0 || found.some((f) => f.move === m)) return;
      found.push({ move: m, at });
      rest = rest.slice(0, at + 1) + '|'.repeat(n.length) + rest.slice(at + 1 + n.length);
    });
    // Close matches for what is left (speech engines often respell patois names).
    rest.split(/\|+| then | next | and | also /).map((s) => s.trim()).filter((s) => s.length > 3).forEach((chunk) => {
      let best = null, score = 0.55;
      names.forEach(([n, m]) => { const s = similarity(chunk, n); if (s > score) { best = m; score = s; } });
      if (best && !found.some((f) => f.move === best)) found.push({ move: best, at: rest.indexOf(chunk) });
    });
    return found.sort((a, b) => a.at - b.at).map((f) => f.move);
  }

  // Puts a mic button next to a text box.
  function attach(input, how, onError, after) {
    if (!Recognition || input.dataset.mic) return;
    input.dataset.mic = '1';
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'mic';
    button.textContent = '🎤';
    button.setAttribute('aria-label', 'Say it');
    const row = document.createElement('span');
    row.className = 'microw';
    input.replaceWith(row);
    row.append(input, button);
    button.addEventListener('click', async (e) => {
      e.preventDefault();
      if (button.classList.contains('on')) { stop(); return; }
      button.classList.add('on');
      try {
        const heard = await listen((t) => { input.value = tidy[how](t); });
        if (heard) { input.value = tidy[how](heard); if (after) after(); input.dispatchEvent(new Event('input', { bubbles: true })); }
      } catch (err) { onError(err.message); }
      button.classList.remove('on');
    });
  }

  window.rgVoice = { supported: !!Recognition, listen, stop, attach, findMoves, tidy };
})();
