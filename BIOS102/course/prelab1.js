/* Week 1 Pre-Lab: the online activities that come before Lab 1 (scientific method, tree thinking, evolution, the coelacanth).
   Written in our own words. Readings and videos stay with their owners: we link or embed, never copy.
   steps: [key, label, at, title]. tiles: [heading, html]. asks: [id, question, answer key]. */
window.PRELAB1 = (function () {
  'use strict';
  // linkOnly: the owner does not let the video play inside another page
  function video(id, title, linkOnly) {
    if (linkOnly) return '<p><b>' + title + '</b></p><p><a class="btn" href="https://www.youtube.com/watch?v=' + id + '" target="_blank" rel="noopener">Watch on YouTube</a></p>';
    return '<p><b>' + title + '</b></p><iframe src="https://www.youtube-nocookie.com/embed/' + id + '" title="' + title + '" loading="lazy" allowfullscreen allow="fullscreen; encrypted-media; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin" style="width:100%;aspect-ratio:16/9;border:0"></iframe>' +
      '<p><a href="https://www.youtube.com/watch?v=' + id + '" target="_blank" rel="noopener">Open on YouTube</a></p>';
  }
  function list(items) { return '<ul>' + items.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul>'; }
  // our own drawing of the three-animal cladogram in the reading
  var TREE = '<svg viewBox="0 0 300 210" role="img" aria-label="Cladogram. Lizards branch off first, after the amniotic egg. Bears and cats share a later ancestor with body hair." style="width:100%;max-width:420px;height:auto">' +
    '<g fill="none" stroke="#1b4d3e" stroke-width="4"><path d="M45 40V150H180M180 150V100H135V40M180 100H225V40M110 150V200"/></g>' +
    '<g stroke="#8a3d1f" stroke-width="6"><path d="M98 180H122M168 125H192"/></g>' +
    '<g font-size="16" font-weight="700" fill="#000" text-anchor="middle"><text x="45" y="28">lizards</text><text x="135" y="28">bears</text><text x="225" y="28">cats</text></g>' +
    '<g font-size="14" fill="#000"><text x="128" y="185">amniotic egg</text><text x="198" y="130">body hair</text></g></svg>';

  // ---- the two cladograms of the phylogeny quiz, drawn here. a: [x, height] ----
  function cladogram(bars, links, name) {
    var X = { A: 20, B: 70, C: 120, D: 170, E: 220, F: 270, G: 320, H: 370 };
    return '<svg viewBox="0 0 395 250" role="img" aria-label="' + name + '" style="width:100%;max-width:340px;height:auto;display:block;background:#fff"><g fill="none" stroke="#222" stroke-width="3">' + links.map(function (d) { return '<path d="' + d + '"/>'; }).join('') + '</g>' +
      '<g stroke="#222" stroke-width="6">' + bars.map(function (b) { return '<path d="M' + (b[0] - 9) + ' ' + b[1] + 'h18"/>'; }).join('') + '</g><g font-size="17" fill="#000">' +
      bars.map(function (b) { return '<text x="' + (b[0] + 12) + '" y="' + (b[1] + 6) + '">' + b[2] + '</text>'; }).join('') + Object.keys(X).map(function (k) { return '<text x="' + X[k] + '" y="20" text-anchor="middle" font-size="20">' + k + '</text>'; }).join('') + '</g></svg>';
  }
  var ONE = cladogram([[245, 108, 2], [208, 138, 6], [164, 164, 5], [45, 190, 9], [242, 192, 3], [144, 214, 1], [257, 238, 7]],
    ['M20 30V90H70V30', 'M220 30V90H270V30', 'M170 30V123H245V90', 'M120 30V150H208V123', 'M320 30V176H164V150', 'M45 90V200H242V176', 'M370 30V226H144V200', 'M257 226V248'], 'Cladogram one, taxa A to H');
  var TWO = cladogram([[195, 108, 8], [232, 134, 4], [176, 162, 1], [248, 190, 7], [45, 214, 5], [309, 214, 9], [177, 238, 3]],
    ['M20 30V90H70V30', 'M170 30V90H220V30', 'M270 30V121H195V90', 'M120 30V148H232V121', 'M320 30V176H176V148', 'M370 30V202H248V176', 'M45 90V226H309V202', 'M177 226V248'], 'Cladogram two, taxa A to H');

  // q, right answer, wrong answers, why, second
  function I(q, opts, at, from) { return { q: q, opts: opts, at: at, from: from }; }
  
  function fig(tree, items) { items.forEach(function (i) { i.fig = tree; }); return items; }

  var TREES = [
    { id: 'w', label: 'Warm up', key: '~f5ffd96d42', items: fig(TREE, [
      I("Which two are a sister group?", ["Bears and cats", "Lizards and bears", "Lizards and cats"]),
      I("Why do all three have an amniotic egg?", ["It evolved three times", "One common ancestor had it", "They live in the same places"]),
      I("Is “reptiles, leaving out birds” a clade?", ["No", "Yes"])]) },
    { id: 'a', label: 'Tree 1', key: '~394554fb1f', items: fig(ONE, [
      I("Which taxa belong to the clade that possessed character 5?", ["B, C, D, E, F", "B, C, D, E, F, G", "C, D, E, F", "C, D, E, F, G"]),
      I("Do Taxon A and Taxon B form a clade?", ["No", "Yes"]),
      I("Do Taxon E and Taxon F form a sister group?", ["No", "Yes"]),
      I("Do Taxon G and Taxon H form a sister group?", ["No", "Yes"]),
      I("Do the taxa A, B, C, D, E and F form a clade?", ["No", "Yes"]),
      I("Do taxa F, G and H form a clade?", ["No", "Yes"]),
      I("Do the taxa C, D, E and F form a clade?", ["No", "Yes"]),
      I("Which taxa belong to the clade that possessed character 3?", ["A, B, C, D, E, F, G", "B, C, D, E, F, G", "C, D, E, F, G", "C, D, E, F, G, H"])]) },
    { id: 'b', label: 'Tree 2', key: '~19de6a57ad', items: fig(TWO, [
      I("Taxon D is more closely related to Taxon F than to Taxon C.", ["False", "True"]),
      I("Taxon G is more closely related to Taxon H than to Taxon E.", ["False", "True"]),
      I("Taxon C is more closely related to Taxon F than to Taxon H.", ["False", "True"]),
      I("Is (D + (E + F)) a valid 3-taxon statement?", ["No", "Yes"]),
      I("Is (C + ((D + E) + F)) a valid 3-taxon statement?", ["No", "Yes"]),
      I("What numbered character did Taxon D and Taxon E have at their closest related point?", ["1", "3", "4", "7", "8", "9"]),
      I("Taxon A is more closely related to Taxon C than to Taxon B.", ["False", "True"])]) }
  ];

  // Tiktaalik on our own page: our drawing, animated, so nothing waits on another site. Facts from the course reading.
  var TIKS = [['fins', 'Fins with rays', 'fish'], ['scales', 'Scales', 'fish'], ['gills', 'Gills', 'fish'], ['head', 'Flat head, eyes on top', 'tetrapod'],
    ['neck', 'A neck', 'tetrapod'], ['ribs', 'Sturdy ribs', 'tetrapod'], ['bones', 'Strong bones in the front fin', 'tetrapod']];
  var BODY = 'M40 212 Q60 188 120 184 Q150 196 180 180 Q270 160 380 188 Q450 202 500 208 L500 220 Q430 232 350 234 Q250 244 170 232 Q110 232 40 222 Z';
  var TIKSVG = '<svg class="tik" viewBox="0 0 600 300" role="img" aria-label="Animated drawing of Tiktaalik pushing itself up on its front fins in shallow water">' +
    '<rect width="600" height="300" fill="#dbeaf0"/><path class="wave" d="M-60 100 q30 -10 60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0 t60 0" fill="none" stroke="#2F6AC0" stroke-width="3"/>' +
    '<path d="M0 272 Q150 262 300 272 T600 270 V300 H0Z" fill="#c9b48a"/>' +
    '<g class="lift"><g class="tail"><path class="p p-fins" d="M492 208 Q540 180 572 188 Q548 214 574 242 Q536 240 492 220Z" fill="#8a7a55"/><path class="p p-fins" d="M498 212 L560 192 M498 214 L562 214 M498 217 L560 236" stroke="#4d4330" stroke-width="2" fill="none"/></g>' +
    '<path d="' + BODY + '" fill="#a99a6c" stroke="#4d4330" stroke-width="3"/>' +
    '<path class="p p-scales" d="' + [0, 1, 2].map(function (r) { return Array.apply(null, Array(13)).map(function (x, i) { return 'M' + (215 + i * 20 + r * 8) + ' ' + (190 + r * 13) + 'q8 7 0 13'; }).join(''); }).join('') + '" fill="none" stroke="#6d6142" stroke-width="2"/>' +
    '<path class="p p-ribs" d="M222 190q14 20 4 40M246 188q14 21 4 42M270 188q14 21 4 42M294 190q14 20 4 40M318 192q13 19 4 37" fill="none" stroke="#f3ead2" stroke-width="3" stroke-linecap="round"/>' +
    '<path class="p p-gills gill" d="M140 200q8 12 0 25M150 199q8 12 0 27M160 198q8 13 0 29" fill="none" stroke="#7a2f24" stroke-width="3" stroke-linecap="round"/>' +
    '<g class="p p-head"><path d="M40 212 Q60 188 120 184 L132 190 L132 230 Q90 231 40 222Z" fill="#b7a878" stroke="#4d4330" stroke-width="3"/><circle cx="84" cy="186" r="9" fill="#EDE6D0" stroke="#4d4330" stroke-width="3"/><circle cx="84" cy="184" r="3.5"/><path d="M42 218 Q75 222 108 216" fill="none" stroke="#4d4330" stroke-width="2"/></g>' +
    '<path class="p p-neck" d="M124 185 Q150 201 176 181 L176 190 Q150 209 124 194Z" fill="#8a7a55"/>' +
    '<path d="M362 226 q26 14 44 36 q-30 0 -52 -26z" fill="#8a7a55" stroke="#4d4330" stroke-width="2"/></g>' +
    '<g class="arm"><path d="M186 216 Q214 224 196 252 Q190 266 150 270 L142 262 Q170 256 174 240 Q166 222 186 216Z" fill="#97875c" stroke="#4d4330" stroke-width="3"/>' +
    '<path class="p p-bones" d="M188 222 L190 238 M188 243 L180 254 M195 242 L190 256" fill="none" stroke="#f3ead2" stroke-width="6" stroke-linecap="round"/>' +
    '<path class="p p-fins" d="M176 260 L148 268 M182 262 L160 271 M188 260 L176 271" fill="none" stroke="#4d4330" stroke-width="2"/></g></svg>';
  var TIKSTEPS = [['1. Find the gap', 'Lobe-finned fish are in rocks 390 to 380 million years old. The first four-legged animals show up about 363 million years ago. The in-between animal should be between them.'],
    ['2. Pick rocks of that age', 'They needed Devonian rock from freshwater streams, not the ocean.'],
    ['3. Find it bare at the surface', 'Geologic maps showed one unexplored place: the Canadian Arctic.'],
    ['4. Go and dig', 'The search started in 1999 and Tiktaalik turned up in 2004. It was predicted before it was found.']];
  var TIK = '<div class="tikbox">' + TIKSVG + '<p><button type="button" data-tikmove aria-pressed="false">⏸ Pause the motion</button></p>' +
    '<p><b>Tap a feature. It lights up. Then decide: fish or tetrapod?</b></p><p class="wpick">' + TIKS.map(function (t) { return '<button type="button" data-tik="' + t[0] + '">' + t[1] + '</button>'; }).join(' ') + '</p>' +
    '<p class="tikask" hidden><button type="button" data-kind="fish">🐟 Fish</button> <button type="button" data-kind="tetrapod">🦎 Tetrapod</button></p><p class="tiksay" role="status"></p>' +
    '<p><b>How did they know where to look? Guess, then tap.</b></p>' + TIKSTEPS.map(function (s) { return '<details class="peek"><summary>' + s[0] + '</summary><p>' + s[1] + '</p></details>'; }).join('') +
    '<p><small>About 375 million years old, 3 to 9 feet long. It could prop itself up in shallow water but not walk. Source: University of Chicago, Meet Tiktaalik roseae.</small></p></div>' +
    '<style>.tik{width:100%;height:auto;border-radius:10px}.tikbox button{min-height:44px}.tikbox .on{background:#1b4d3e;color:#fff}.peek summary{min-height:44px;cursor:pointer;font-weight:700}' +
    '.tik .lift{animation:tiklift 4s ease-in-out infinite}.tik .arm{animation:tikarm 4s ease-in-out infinite;transform-origin:170px 270px}.tik .tail{animation:tiktail 1.6s ease-in-out infinite;transform-origin:495px 214px}.tik .wave{animation:tikwave 5s linear infinite}.tik .gill{animation:tikgill 2s ease-in-out infinite}' +
    '@keyframes tiklift{0%,100%{transform:translateY(12px)}50%{transform:translateY(-22px)}}@keyframes tikarm{0%,100%{transform:scaleY(.77)}50%{transform:scaleY(1.45)}}@keyframes tiktail{0%,100%{transform:rotate(-7deg)}50%{transform:rotate(7deg)}}@keyframes tikwave{to{transform:translateX(60px)}}@keyframes tikgill{50%{opacity:.45}}' +
    '.tik.still *{animation-play-state:paused}.tik[data-on] .p{opacity:.25;animation:none}' +
    TIKS.map(function (t) { return '.tik[data-on=' + t[0] + '] .p-' + t[0] + '{opacity:1;filter:drop-shadow(0 0 5px #EDBB2E) drop-shadow(0 0 3px #D2292D)}'; }).join('') +
    '@media (prefers-reduced-motion:reduce){.tik *{animation:none!important}}</style>';
  if (typeof document !== 'undefined') document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.tikbox button'); if (!b) return;
    var box = b.closest('.tikbox'), svg = box.querySelector('.tik'), say = box.querySelector('.tiksay');
    if (b.hasAttribute('data-tikmove')) { var off = svg.classList.toggle('still'); b.textContent = off ? '▶ Play the motion' : '⏸ Pause the motion'; return; }
    var t = TIKS.filter(function (x) { return x[0] === (b.dataset.tik || svg.getAttribute('data-on')); })[0]; if (!t) return;
    if (b.dataset.tik) {
      svg.setAttribute('data-on', t[0]); box.querySelectorAll('[data-tik]').forEach(function (x) { x.classList.toggle('on', x === b); });
      box.querySelector('.tikask').hidden = false; say.textContent = t[1] + ': fish or tetrapod?';
    } else say.textContent = (b.dataset.kind === t[2] ? '✔ Yes. ' : '✘ Not quite. ') + t[1] + ' is ' + (t[2] === 'fish' ? 'like a fish.' : 'like a tetrapod (four-legged animal).');
  });

  var EVOLUTION = [
    { id: 'e', label: 'Evolution 101', yt: 'JUM6NOARlO4', file: '/BIOS102/course/video/evolution-101.mp4', key: '~ef0230f6d4', items: [
      I("What are the two key ingredients of natural selection?", ["Predation and the environment", "Reproduction and predation", "Reproduction and variation", "The environment and variation"], 112, 78),
      I("A bird eats the insects it can see. How does this illustrate evolution?", ["Camouflaged insects survive more often", "Insects the bird picks survive more often", "The bird survives more often", "The plant is selecting the bird"], 155, 132),
      I("What does “the fittest” mean in an evolutionary sense?", ["The best at avoiding being eaten", "The longest lived", "The most reproductively successful", "The strongest"], 168, 157),
      I("Evolution is:", ["Completely random", "Fixed in one direction", "Neither entirely fixed nor entirely random"], 200, 184),
      I("What is the goal of the tree of life?", ["To be a library of all life that has ever lived", "To describe how natural selection works", "To explain how all species are related to each other", "To summarize the fossil record"], 262, 249)] },
    { id: 'f', label: 'A fossil talks', yt: 'JnIdWdIKmVE', file: '/BIOS102/course/video/fossil.mp4', key: '~26a757f210', items: [
      I("A paleontologist studies:", ["Dead animals", "Fossils", "Living fishes", "Pollen"], 57, 45),
      I("How might a scientist learn about an animal’s behavior from its fossil?", ["By examining other fossils or artifacts found with it", "By examining the size of its braincase", "By sequencing its DNA", "By studying the rock strata"], 186, 148),
      I("Isotopes are:", ["Different forms of the same element", "Different molecules of the same atoms", "Made entirely of neutrons", "Molecules of two of the same atom"], 266, 236),
      I("Different bones of one animal have different 18O/16O ratios. It was an ectotherm because:", ["The bones were made or remodeled at different temperatures", "The bones were only made at different times", "There is more 18O than 16O", "There is very little of either isotope"], 303, 256),
      I("What is an endotherm?", ["A tissue layer lining organs", "An animal that produces its heat internally", "An animal with three tissue layers", "The imprint of a long-dead animal"], 314, 297)] },
    { id: 'k', label: 'Tiktaalik', read: TIK, key: '~f371c27936', items: [
      I("Fish-like characteristics of Tiktaalik include:", ["A flat head", "A neck", "Ear notches", "Scales"]),
      I("Tetrapod-like characteristics of Tiktaalik include:", ["A strong fin skeleton", "Gills", "Lungs", "Scales"]),
      I("Which features helped Tiktaalik breathe out of water?", ["A flat head", "Fins", "Gills", "Ribs"]),
      I("Why is Tiktaalik a “fishapod”?", ["It has features of fish and of tetrapods", "It has features of neither", "It has lungs and gills", "It has ribs and a flat head"]),
      I("The head of Tiktaalik is more similar to:", ["A crocodile than a fish", "A crocodile than an alligator", "A fish than a mammal", "A fish than a tetrapod"])] },
    { id: 'c', label: 'Coelacanth', yt: '4jl_txxYQEA', file: '/BIOS102/course/video/coelacanth.mp4', key: '~232fea219f', items: [
      I("How do the coelacanth’s paired fins move?", ["Both sides beat up and down like wings", "Much as if it were walking through the water", "Only the tail moves", "They stay folded flat"], 169, 139),
      I("What is special about its tail?", ["It has no fin", "It has three lobes", "It is one long whip", "It is split like a tuna’s"], 178, 165)] },
    { id: 'x', label: 'Never extinct', yt: 'LhyQ5z5f-m8', file: '/BIOS102/course/video/extinction.mp4', key: '~5a74045671', items: [
      I("What is a Lazarus taxon?", ["A group thought to be extinct that turns up again", "A species found in Biblical times", "A species killed by a catastrophe", "A species only recently found as fossils"], 52, 22),
      I("Which fossil wonderland did Charles Walcott discover?", ["Badlands National Park", "Burgess Shale", "Draa Valley", "Hagerman Fossil Beds"], 120, 89),
      I("Animals thought to have died out in the Cambrian were later found as fossils from the ___ Period.", ["Carboniferous", "Devonian", "Ordovician", "Silurian"], 278, 231),
      I("Why is the coelacanth a Lazarus taxon?", ["It lives where fossils rarely form, so it seemed to be extinct", "It survived the asteroid that ended the dinosaurs", "Its limbs decay easily on land", "Its limbs were only recently understood"], 326, 300)] }
  ];

  return [
    { key: 'preMethod', at: 'method', label: 'Method', title: 'Scientific Method',
      lead: 'Watch both short videos, then answer from memory.',
      tiles: [
        ['Watch', video('r_oKpNYRyKc', 'Scientific Method Made Easy (about 9 minutes)', true) + video('BVfI1wat2y8', 'Scientific Method: Steps, Terms and Examples (about 4 minutes)')],
        ['The loop', list(['Observe something and ask a question about it.', 'Propose a hypothesis: a possible explanation that could be shown wrong.', 'Predict: if the hypothesis is right, what should you see?', 'Test it. Change one thing, measure another, keep the rest the same.', 'Compare the results with the prediction. Support, reject or revise, and test again.'])]
      ],
      asks: [
        ['m1', 'What makes a hypothesis scientific?', '~c04b3a625e'],
        ['m2', 'You grow Pilobolus under red light and under blue light. Which is the independent variable, and which is the dependent variable?', '~933d3d697a'],
        ['m3', 'What is a control for?', '~7dfeee0f39'],
        ['m4', 'Your results match your prediction. Is the hypothesis proven?', '~17bfd42bb9']
      ] },
    { key: 'preTrees', at: 'trees', label: 'Trees', title: 'Tree Thinking', parts: TREES,
      lead: 'Predict, answer, say how sure you are. From Novick, Catley and Schreiber, <i>An Introduction to Tree Thinking</i> (2012): read your course copy too.',
      tiles: [
        ['Read a cladogram', '<p>Time runs from the bottom up. Each fork is a common ancestor. Each bar is a new trait.</p>'],
        ['The words', list(['<b>Taxon</b> (plural taxa): any named group.', '<b>Cladistics</b>: grouping by shared derived traits.', '<b>Synapomorphy</b>: a shared derived trait, new in their most recent common ancestor.', '<b>Clade</b>: an ancestor and all of its descendants.', '<b>Sister group</b>: two taxa that are each other’s closest relatives.', '<b>3-taxon statement</b>: (A + (B + C)) says B and C are the closest pair.'])]
      ] },
    { key: 'preEvo', at: 'evolution', label: 'Evolution', title: 'Evolution and Fossils', parts: EVOLUTION,
      lead: 'One part at a time. The video stops when there is a question.' },
    { key: 'preFish', at: 'fish', label: 'Strange Fish', title: 'A Strange Fish Indeed',
      lead: 'A three-part case by Robert H. Grant (National Center for Case Study Teaching in Science). Read each part in your course copy, then answer. The diary entries in it are mostly imagined by the author.',
      tiles: [
        ['Part I · The catch', '<p>December 1938, East London, South Africa. Museum curator Marjorie Courtenay-Latimer checks a trawler’s catch and finds a large blue fish with unusual fins.</p>'],
        ['Part II · The name', '<p>She sends a sketch to the fish expert J.L.B. Smith. He identifies a coelacanth, a group then known only from fossils and thought to have died out with the dinosaurs.</p>'],
        ['Part III · What came after', list(['The species was named <i>Latimeria chalumnae</i>.', 'The next one was found 14 years later, in the Comoros Islands.', 'A second species was found in Indonesia.', 'Local fishers already knew the fish.', 'Lungfishes, not coelacanths, are the closest living fish relatives of land vertebrates.'])]
      ],
      asks: [
        ['f1', 'Part I: describe at least two features that might have told her this fish was special.', '~02af6b46c8'],
        ['f2', 'Part I: she is not a fish expert. What should she do next?', '~e022f1480f'],
        ['f3', 'Part II: why was there a gap of about 70 million years in its fossil record?', '~35e50a1f54'],
        ['f4', 'Part II: did they capture the last coelacanth? What should scientists do, and why does it matter?', '~17d362105a'],
        ['f5', 'Part II: why would someone studying evolution be so excited?', '~7dd8e6498d'],
        ['f6', 'Part III: why might “discovery” be in quotation marks?', '~e89ef85595'],
        ['f7', 'Part III: are coelacanths the direct ancestors of the first amphibians?', '~33b5573793'],
        ['f8', 'Part III: give reasons no second living one was found for 14 years.', '~5b66d6bd27'],
        ['f9', 'Part III: on the case’s tree, what is the most likely path to birds?', '~0cb7b97661']
      ] }
  ];
})();
