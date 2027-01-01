/* Words to Know, on BIOS101's pattern (101Labs shared/lab/words.js): say it, take it apart, put it together, then pick it from memory.
   Not every word gets every box (Stephen, Dec 29, 2026): pronunciation only for the hard ones, word parts only where the parts help.
   WORDPARTS[term] = [how to say it or '', [[part, meaning], ...] or nothing]. */
(function () {
  'use strict';
  window.WORDPARTS = {
    'Taxonomy': ['tak-SON-uh-mee', [['taxo-', 'arrangement'], ['-nomy', 'rules']]],
    'Phylogeny': ['fy-LOJ-uh-nee', [['phylo-', 'tribe'], ['-geny', 'origin']]],
    'Homologous structures': ['huh-MOL-uh-gus', [['homo-', 'the same'], ['-logous', 'in relation']]],
    'Prokaryote': ['pro-KAIR-ee-oat', [['pro-', 'before'], ['karyon', 'kernel, the nucleus']]],
    'Cyanobacteria': ['sy-AN-oh-bak-TEER-ee-uh', [['cyano-', 'blue'], ['bacteria', 'little rods']]],
    'Heterocyst': ['HET-er-uh-sist', [['hetero-', 'different'], ['-cyst', 'sac, a cell']]],
    'Protist': ['', [['protos', 'first']]],
    'Chlorophytes': ['KLOR-uh-fytes', [['chloro-', 'green'], ['-phyte', 'plant']]],
    'Pyrenoid': ['PY-ruh-noyd', [['pyren-', 'fruit stone'], ['-oid', 'like']]],
    'Alveoli': ['al-VEE-uh-ly'],
    'Macronucleus': ['', [['macro-', 'large'], ['nucleus', 'kernel']]],
    'Micronucleus': ['', [['micro-', 'small'], ['nucleus', 'kernel']]],
    'Endosymbiosis': ['EN-doh-sim-by-OH-sis', [['endo-', 'within'], ['sym-', 'together'], ['bio-', 'life']]],
    'Syngamy': ['SING-uh-mee', [['syn-', 'together'], ['-gamy', 'marriage']]],
    'Sporozoite': ['spor-uh-ZOH-ite', [['sporo-', 'seed, spore'], ['zo-', 'animal']]],
    'Plankton': ['', [['planktos', 'wandering']]],
    'Euglenozoans': ['yoo-GLEE-nuh-ZOH-unz', [['eu-', 'true'], ['glene', 'eyeball'], ['zo-', 'animal']]],
    'Chitin': ['KY-tin'],
    'Ascus': ['AS-kus', [['ascus', 'bag']]],
    'Ascocarp': ['AS-kuh-karp', [['asco-', 'bag'], ['-carp', 'fruit']]],
    'Basidiomycota': ['buh-SID-ee-oh-my-KOH-tuh', [['basidi-', 'little pedestal'], ['myco-', 'fungus']]],
    'Lichen': ['LY-ken'],
    'Hypha': ['HY-fuh', [['hypha', 'web']]],
    'Mycelium': ['my-SEE-lee-um', [['myco-', 'fungus']]],
    'Saprobe': ['SAP-robe', [['sapro-', 'rotten'], ['-be', 'life']]],
    'Coprophilous': ['kuh-PROF-uh-lus', [['copro-', 'dung'], ['-philous', 'loving']]],
    'Phototropic': ['foh-toh-TROH-pik', [['photo-', 'light'], ['-tropic', 'turning']]],
    'Sporangiophore': ['spuh-RAN-jee-uh-for', [['spor-', 'seed, spore'], ['angio-', 'vessel'], ['-phore', 'carrier']]],
    'Thallus': ['THAL-us', [['thallus', 'green shoot']]],
    'Rhizoids': ['RY-zoydz', [['rhiz-', 'root'], ['-oid', 'like']]],
    'Gemmae cup': ['JEM-ee', [['gemma', 'bud']]],
    'Gametophyte': ['guh-MEE-tuh-fyte', [['gamet-', 'spouse, a sex cell'], ['-phyte', 'plant']]],
    'Sporophyte': ['SPOR-uh-fyte', [['sporo-', 'seed, spore'], ['-phyte', 'plant']]],
    'Antheridium': ['an-thuh-RID-ee-um'],
    'Archegonium': ['ar-kuh-GOH-nee-um', [['arche-', 'beginning'], ['-gonium', 'offspring']]],
    'Protonema': ['proh-tuh-NEE-muh', [['proto-', 'first'], ['-nema', 'thread']]],
    'Dioecious': ['dy-EE-shus', [['di-', 'two'], ['-oecious', 'house']]],
    'Elaters': ['EL-uh-terz', [['elater', 'one that drives or throws']]],
    'Xylem': ['ZY-lum', [['xylo-', 'wood']]],
    'Phloem': ['FLOH-um', [['phloios', 'bark']]],
    'Lignin': ['LIG-nin', [['lign-', 'wood']]],
    'Strobilus': ['STROH-buh-lus', [['strobilos', 'pine cone']]],
    'Sporophyll': ['SPOR-uh-fil', [['sporo-', 'seed, spore'], ['-phyll', 'leaf']]],
    'Homosporous': ['hoh-MOS-puh-rus', [['homo-', 'the same'], ['spor-', 'seed, spore']]],
    'Heterosporous': ['het-uh-ROS-puh-rus', [['hetero-', 'different'], ['spor-', 'seed, spore']]],
    'Sorus': ['SOR-us', [['sorus', 'heap']]],
    'Prothallus': ['pro-THAL-us', [['pro-', 'before'], ['thallus', 'green shoot']]],
    'Gymnosperm': ['JIM-nuh-sperm', [['gymno-', 'naked'], ['-sperm', 'seed']]],
    'Angiosperm': ['AN-jee-uh-sperm', [['angio-', 'vessel'], ['-sperm', 'seed']]],
    'Ovule': ['OH-vyool', [['ov-', 'egg'], ['-ule', 'small']]],
    'Stamen': ['STAY-mun'],
    'Pistil': ['', [['pistil', 'pestle, its shape']]],
    'Cotyledon': ['kot-uh-LEE-dun', [['cotyle', 'cup']]],
    'Choanocyte': ['koh-AN-uh-syte', [['choano-', 'funnel, collar'], ['-cyte', 'cell']]],
    'Spongocoel': ['SPUN-juh-seel', [['spongo-', 'sponge'], ['-coel', 'hollow']]],
    'Osculum': ['OS-kyuh-lum', [['os-', 'mouth'], ['-culum', 'little']]],
    'Mesohyl': ['MEZ-oh-hile', [['meso-', 'middle'], ['-hyl', 'material']]],
    'Spicules': ['SPIK-yoolz', [['spic-', 'point'], ['-ule', 'small']]],
    'Gemmule': ['JEM-yool', [['gemm-', 'bud'], ['-ule', 'small']]],
    'Cnidocyte': ['NY-duh-syte', [['cnido-', 'nettle, sting'], ['-cyte', 'cell']]],
    'Polyp': ['POL-ip', [['poly-', 'many'], ['-p', 'foot']]],
    'Medusa': ['muh-DOO-suh'],
    'Gastrovascular cavity': ['', [['gastro-', 'stomach'], ['vascul-', 'little vessel']]],
    'Cephalization': ['sef-uh-lih-ZAY-shun', [['cephal-', 'head']]],
    'Acoelomate': ['ay-SEE-luh-mayt', [['a-', 'without'], ['coelom', 'hollow']]],
    'Pseudocoelomate': ['soo-doh-SEE-luh-mayt', [['pseudo-', 'false'], ['coelom', 'hollow']]],
    'Coelomate': ['SEE-luh-mayt', [['coelom', 'hollow']]],
    'Scolex': ['SKOH-leks'],
    'Cuticle': ['', [['cut-', 'skin'], ['-icle', 'small']]],
    'Metamerism': ['muh-TAM-uh-riz-um', [['meta-', 'one after another'], ['-mer', 'part']]],
    'Setae': ['SEE-tee', [['seta', 'bristle']]],
    'Nephridia': ['nuh-FRID-ee-uh', [['nephr-', 'kidney']]],
    'Clitellum': ['kly-TEL-um', [['clitellae', 'pack saddle']]],
    'Visceral mass': ['VIS-er-ul', [['viscera', 'inner organs']]],
    'Umbo': ['UM-boh', [['umbo', 'knob on a shield']]],
    'Adductor muscles': ['', [['ad-', 'toward'], ['duct-', 'pull, lead']]],
    'Labial palps': ['LAY-bee-ul palps', [['labi-', 'lip'], ['palp', 'touch']]],
    'Incurrent siphon': ['', [['in-', 'into'], ['curr-', 'run']]],
    'Excurrent siphon': ['', [['ex-', 'out of'], ['curr-', 'run']]],
    'Coelom': ['SEE-lum', [['coel-', 'hollow']]],
    'Protostome': ['PROH-tuh-stome', [['proto-', 'first'], ['-stome', 'mouth']]],
    'Exoskeleton': ['', [['exo-', 'outside'], ['skeleton', 'dried body']]],
    'Spiracle': ['SPEER-uh-kul', [['spira-', 'breathe']]],
    'Tympanum': ['TIM-puh-num', [['tympan-', 'drum']]],
    'Ocelli': ['oh-SEL-eye', [['ocell-', 'little eye']]],
    'Hemolymph': ['HEE-muh-limf', [['hemo-', 'blood'], ['lymph', 'clear water']]],
    'Malpighian tubules': ['mal-PIG-ee-un'],
    'Telson': ['TEL-sun', [['telson', 'end, limit']]],
    'Null hypothesis': ['', [['null', 'none']]],
    'Deuterostome': ['DOO-tuh-roh-stome', [['deutero-', 'second'], ['-stome', 'mouth']]],
    'Notochord': ['NOH-tuh-kord', [['noto-', 'back'], ['-chord', 'cord']]],
    'Pharyngeal slits': ['fair-IN-jee-ul', [['pharyng-', 'throat']]],
    'Post-anal tail': ['', [['post-', 'behind'], ['anal', 'of the anus']]],
    'Dorsal': ['', [['dors-', 'back']]],
    'Ventral': ['', [['ventr-', 'belly']]],
    'Cloaca': ['kloh-AY-kuh', [['cloaca', 'sewer']]],
    'Glottis': ['GLOT-is', [['glott-', 'tongue']]],
    'Endothermic': ['', [['endo-', 'within'], ['therm-', 'heat']]],
    'Medial': ['', [['medi-', 'middle']]],
    'Lateral': ['', [['later-', 'side']]],
    'Anterior': ['', [['ante-', 'before']]],
    'Posterior': ['', [['post-', 'behind']]],
    'Superficial': ['', [['super-', 'above'], ['fici-', 'face, surface']]]
  };

  // Week 1 is the only lab with prokaryotes (Stephen, Dec 29, 2026): the whole semester in one row, one box lit
  window.OnlyLab = function () {
    var labs = '';
    for (var i = 1; i <= 11; i++) labs += '<li' + (i === 1 ? ' class="lit"' : '') + '><b>Lab ' + i + '</b><span>' + (i === 1 ? 'PROKARYOTES' : 'eukaryotes') + '</span></li>';
    return '<section class="onlylab"><h2>Lab 1 is your only look at prokaryotes</h2><ol>' + labs + '</ol>' +
      '<p><b>Oscillatoria</b> and <b>Anabaena</b> are the only two you will put under the microscope. Look twice, photograph both.</p>' +
      '<details><summary>Look away and say it: your two prokaryotes, and what their cells lack. Then check.</summary><p>Oscillatoria and Anabaena. No membrane-bound nucleus and no membrane-bound organelles.</p></details></section>';
  };

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function mix(list) { var a = list.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  // the right one and others that are not it
  function choices(right, pool, n) {
    var other = pool.filter(function (x, i) { return x !== right && pool.indexOf(x) === i; });
    return mix([right].concat(mix(other).slice(0, n - 1)));
  }
  function say(text) {
    if (!window.speechSynthesis) return;
    speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = 0.8; speechSynthesis.speak(u);
  }

  // o: { host, cards: [{word, clue}], done(card) -> bool, got(card), missed(card), next: html of the link to the next step }
  window.WordStudy = function (o) {
    var cards = o.cards, at = Math.max(0, cards.findIndex(function (c) { return !o.done(c); })), stage = 0, memory = null;
    var allMeanings = cards.map(function (c) { return c.clue; });
    var allParts = [].concat.apply([], cards.map(function (c) { return ((WORDPARTS[c.word] || [])[1] || []).map(function (p) { return p[1]; }); }));
    var spare = ['two', 'green', 'within', 'seed, spore', 'mouth', 'outside', 'small', 'hollow'];

    function chips() {
      return '<details class="allwords"><summary>' + (memory ? 'From memory' : 'Word ' + (at + 1) + ' of ' + cards.length) + ' · see all words</summary><p class="wchips">' + cards.map(function (c, i) {
        return '<button type="button" data-word="' + i + '"' + (i === at && !memory ? ' aria-current="true"' : '') + '>' + (o.done(c) ? '✓ ' : '') + esc(c.word) + '</button>';
      }).join('') + '<button type="button" data-mem>🧠 From memory</button></p></details>';
    }
    function pickRow(list, right, data) {
      return '<p class="wpick" data-right="' + esc(right) + '" ' + data + '>' + list.map(function (x) { return '<button type="button" data-v="' + esc(x) + '">' + esc(x) + '</button>'; }).join('') + '</p><p class="wsay" role="status"></p>';
    }
    // the boxes this word has, in order
    function boxes(c) {
      var w = WORDPARTS[c.word] || [], out = [];
      if (w[0]) out.push({ name: 'Say it aloud', html: '<p><b>' + esc(w[0]) + '</b></p><p><button type="button" data-hear>🔊 Hear it</button> <button type="button" class="go" data-said>I said it aloud</button></p>', doneHtml: '<p>' + esc(w[0]) + ' <button type="button" data-hear>🔊 Hear it</button></p>' });
      (w[1] || []).forEach(function (p) {
        out.push({ name: 'Take it apart: ' + p[0], html: '<p>What does <mark>' + esc(p[0]) + '</mark> mean?</p>' + pickRow(choices(p[1], allParts.concat(spare), 3), p[1], 'data-hint="Think of other words with ' + esc(p[0]) + ' in them."'), doneHtml: '<p><b>' + esc(p[0]) + '</b> = ' + esc(p[1]) + '</p>' });
      });
      out.push({ name: w[1] ? 'Put it together' : 'What does it mean?', html: '<p>What does <mark>' + esc(c.word) + '</mark> mean?</p>' + pickRow(choices(c.clue, allMeanings, 3), c.clue, 'data-hint="' + esc(w[1] ? 'Use the parts: ' + w[1].map(function (p) { return p[1]; }).join(' + ') + '.' : 'Read each one again, slowly.') + '"'), doneHtml: '<p>' + esc(c.clue) + '.</p>' });
      return out;
    }
    function wordCard() {
      var c = cards[at], list = boxes(c), finished = stage >= list.length;
      return '<section class="card"><h2>' + esc(c.word) + '</h2><div class="wboxes">' + list.map(function (b, i) {
        return '<div class="wbox' + (i === stage ? ' now' : '') + '"><h3>' + (i < stage ? '✓ ' : i + 1 + '. ') + esc(b.name) + '</h3>' + (i < stage ? b.doneHtml : i === stage ? b.html : '') + '</div>';
      }).join('') + '</div>' + (finished ? '<p><b>Now say the word and its meaning aloud, without looking.</b></p><p>' + (at < cards.length - 1 ? '<button type="button" class="go" data-word="' + (at + 1) + '">Next: ' + esc(cards[at + 1].word) + '</button>' : '<button type="button" class="go" data-mem>Now from memory</button>') + '</p>' : '') + '</section>' + (c.word === 'Prokaryote' ? OnlyLab() : '');
    }
    function memCard() {
      if (!memory.queue.length) return '<section class="card"><h2>All ' + cards.length + ' words, from memory</h2><p>' + (memory.missed.length ? 'Practice again: ' + memory.missed.map(function (i) { return '<button type="button" data-word="' + i + '">' + esc(cards[i].word) + '</button>'; }).join(' ') : 'No misses.') + '</p><p>' + o.next + '</p></section>';
      var c = cards[memory.queue[0]];
      return '<section class="card"><h2>From memory · ' + memory.queue.length + ' left</h2><p class="q">' + esc(c.clue) + '</p>' + pickRow(choices(c.word, cards.map(function (x) { return x.word; }), 4), c.word, 'data-hint="Say the meaning again, then picture the word."') + '</section>';
    }
    function draw() {
      o.host.innerHTML = chips() + (memory ? memCard() : wordCard());
    }
    o.host.onclick = function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-word')) { at = +b.dataset.word; stage = 0; memory = null; return draw(); }
      if (b.hasAttribute('data-mem')) { memory = { queue: mix(cards.map(function (c, i) { return i; })), missed: [] }; return draw(); }
      if (b.hasAttribute('data-hear')) return say(cards[at].word);
      if (b.hasAttribute('data-said')) { stage++; return draw(); }
      var row = b.closest('.wpick'); if (!row) return;
      var ok = b.dataset.v === row.dataset.right, note = row.nextElementSibling;
      if (!ok) {
        b.disabled = true; note.textContent = 'Not yet. ' + row.dataset.hint;
        if (memory && memory.missed.indexOf(memory.queue[0]) < 0) { memory.missed.push(memory.queue[0]); o.missed(cards[memory.queue[0]]); memory.queue.push(memory.queue[0]); }
        return;
      }
      if (memory) { var i = memory.queue.shift(); if (memory.missed.indexOf(i) < 0) o.got(cards[i]); return draw(); }
      stage++;
      if (stage >= boxes(cards[at]).length) o.got(cards[at]);
      draw();
    };
    draw();
  };
})();
