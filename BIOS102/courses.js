/* My 4-year schedule: a term-by-term sample to 120 credits, built from each student's answers. week-plan.js draws each week.
   Prerequisites, credits and terms offered are from catalog.uwp.edu course descriptions, read Dec 31, 2026.
   The courses are the Biological Sciences major, Pre-Health Professions concentration, plus the physics,
   psychology and sociology on UW–Parkside's pre-medicine list, core general education (35 credits, 11 courses),
   the language requirement and free electives. Kept in bios102v2.courses. */
(function (root) {
  'use strict';
  // c: credits. need: taken in an earlier term. with: may be the same term. in: F fall, S spring, M summer.
  // odd: 1 only odd years, 0 only even years
  var C = {
    M111: { n: 'MATH 111 College Algebra I', c: 5, need: [], 'in': 'FS', off: 1 },
    M114: { n: 'MATH 114 College Algebra II/Trigonometry', c: 5, need: ['M111'], 'in': 'FS' },
    B101: { n: 'BIOS 101 Bioscience', c: 4, need: [], with: ['M111'], 'in': 'FS' },
    B102: { n: 'BIOS 102 Organismal Biology', c: 4, need: [], with: ['M111'], 'in': 'FS' },
    CH101: { n: 'CHEM 101 General Chemistry I', c: 5, need: [], with: ['M111'], 'in': 'FS' },
    CH102: { n: 'CHEM 102 and 104 General Chemistry II with lab', c: 5, need: ['CH101'], 'in': 'FSM' },
    B210: { n: 'BIOS 210 Biostatistics', c: 4, need: ['B101', 'B102', 'M114'], 'in': 'FS' },
    B260: { n: 'BIOS 260 General Genetics', c: 4, need: ['B101', 'B102', 'CH102'], with: ['B210'], 'in': 'FS' },
    CH321: { n: 'CHEM 321 Organic Chemistry I', c: 4, need: ['CH102'], 'in': 'FS' },
    CH322: { n: 'CHEM 322 Organic Chemistry II', c: 4, need: ['CH321'], 'in': 'FS' },
    CH323: { n: 'CHEM 323 Organic Chemistry Lab', c: 2, need: [], with: ['CH322'], 'in': 'FSM' },
    P105: { n: 'PHYS 105 College Physics I', c: 5, need: ['M114'], 'in': 'F' },
    P106: { n: 'PHYS 106 College Physics II', c: 5, need: ['P105'], 'in': 'S' },
    B300: { n: 'BIOS 300 Human Functional Anatomy', c: 4, need: ['B101', 'B102'], 'in': 'FS' },
    B303: { n: 'BIOS 303 Microbiology', c: 4, need: ['B260'], 'in': 'S' },
    B307: { n: 'BIOS 307 Biochemical Metabolism', c: 3, need: ['B101', 'B102', 'CH322'], 'in': 'F' },
    B317: { n: 'BIOS 317 Developmental Biology', c: 3, need: ['B101', 'B102'], 'in': 'S' },
    B341: { n: 'BIOS 341 Human Physiology', c: 4, need: ['B210', 'CH321'], 'in': 'F' },
    B435: { n: 'BIOS 435 Biochemistry Laboratory (instructor’s consent)', c: 2, need: ['B210', 'B260', 'CH322'], 'in': 'FS' },
    PSY: { n: 'PSYC 101 Psychological Science', c: 3, need: [], 'in': 'FS' },
    SOC: { n: 'SOCA 101 Sociology', c: 3, need: [], 'in': 'FSM' },
    // general education, language and writing: placed around the science
    E100: { n: 'ENGL 100 Fundamentals of English', c: 3, need: [], 'in': 'F', g: 1 },
    E101: { n: 'ENGL 101 Composition and Reading', c: 3, need: ['E100'], 'in': 'FS', g: 1, off: 1 },
    L1: { n: 'Language I: SPAN 103, or French or Italian', c: 3, need: [], 'in': 'FS', g: 1 },
    L2: { n: 'Language II: SPAN 104, or French or Italian', c: 3, need: ['L1'], 'in': 'FS', g: 1 },
    CL: { n: 'Communication course, such as COMM 105 Public Speaking', c: 3, need: [], 'in': 'FS', g: 1 },
    MQ: { n: 'Math and quantitative reasoning course above MATH 114', c: 4, need: [], 'in': 'FS', g: 1 },
    HA1: { n: 'Humanities and arts course: you choose', c: 3, need: [], 'in': 'FS', g: 1 },
    HA2: { n: 'Second humanities and arts course: you choose', c: 3, need: [], 'in': 'FS', g: 1 },
    CP1: { n: 'Civics and perspectives course: you choose', c: 3, need: [], 'in': 'FS', g: 1 },
    CP2: { n: 'Second civics and perspectives course: you choose', c: 3, need: [], 'in': 'FS', g: 1 },
    // the six electives the concentration lists; 6 credits are required
    B301: { n: 'BIOS 301 Cell Biology', c: 3, need: ['B260'], with: ['CH322'], 'in': 'S', odd: 1, el: 'cells' },
    B309: { n: 'BIOS 309 Molecular Biology', c: 3, need: ['B260'], with: ['CH322'], 'in': 'S', el: 'genes' },
    B311: { n: 'BIOS 311 Parasitology', c: 4, need: ['B101', 'B102'], 'in': 'F', odd: 1, el: 'germs' },
    B314: { n: 'BIOS 314 Evolutionary Biology', c: 3, need: ['B101', 'B102', 'B260'], 'in': 'S', el: 'change' },
    B351: { n: 'BIOS 351 Virology (offered only now and then)', c: 3, need: ['B260', 'CH321'], 'in': '', el: 'germs' },
    B355: { n: 'BIOS 355 Biology of Cancer', c: 3, need: ['B260'], with: ['CH322'], 'in': 'F', odd: 0, el: 'cancer' }
  };
  var CORE = ['M111', 'M114', 'B101', 'B102', 'CH101', 'CH102', 'B210', 'B260', 'CH321', 'CH322', 'CH323', 'P105', 'P106', 'B300', 'B303', 'B307', 'B317', 'B341', 'B435', 'PSY', 'SOC'];
  var LIKES = { germs: 'Germs and disease', cancer: 'Cancer', genes: 'Genes and molecules', cells: 'How cells work', change: 'How living things change' };
  var PICKS = { germs: ['B311', 'B351'], cancer: ['B355', 'B301'], genes: ['B309', 'B314'], cells: ['B301', 'B309'], change: ['B314', 'B311'] };
  var GEN = ['E100', 'E101', 'L1', 'L2', 'CL', 'MQ', 'HA1', 'CP1', 'HA2', 'CP2'];
  var NAMES = { F: 'Fall', S: 'Spring', M: 'Summer' };
  var MCAT = ['B101', 'B102', 'CH101', 'CH102', 'CH321', 'CH322', 'P105', 'P106', 'B307', 'PSY', 'SOC'];

  // a: { math: 'start'|'111'|'114', load: 'light'|'usual', summers: bool, start: 'S2027'|'F2027'..., done: {id:1}, electives: [ids] }
  function build(a) {
    var done = {}, want, terms = [], cap = a.load === 'light' ? 9 : 12, full = a.load === 'light' ? 12 : 15;
    Object.keys(a.done || {}).forEach(function (k) { if (a.done[k]) done[k] = 1; });
    // math already covered by a course or by placement
    if (a.math === '111') done.M111 = 1;
    if (a.math === '114') { done.M111 = 1; done.M114 = 1; }
    if (a.eng !== '100') done.E100 = 1;
    if (a.eng === 'done') done.E101 = 1;
    // a language finished in high school meets the rule with no credit, so another communication course is needed
    if (a.lang === 'done') { done.L1 = 1; done.L2 = 1; } else done.CL = 1;
    if (!(a.math === '114' && a.placed)) done.MQ = 1;
    // a finished course means the ones it requires are finished too
    function before(id) { (C[id] ? C[id].need.concat(C[id].with || []) : []).forEach(function (n) { if (!done[n]) { done[n] = 1; before(n); } }); }
    Object.keys(done).forEach(before);
    want = CORE.concat(a.electives || []).filter(function (id) { return C[id] && !done[id]; });
    var gen = GEN.filter(function (id) { return !done[id]; });
    // credits already on the transcript: placement and skipped courses carry none
    var ticked = a.done || {}, none = { M111: a.placed, M114: a.placed && a.math === '114', E100: 1, L1: a.lang === 'done', L2: a.lang === 'done', CL: !ticked.CL, MQ: !ticked.MQ };
    var had = Object.keys(done).reduce(function (n, id) { return n + (C[id] && !none[id] ? C[id].c : 0); }, 0) + (+a.other || 0);
    var upper = Object.keys(done).concat(want).reduce(function (n, id) { return n + (/ [34]\d\d /.test(C[id] ? C[id].n : '') ? C[id].c : 0); }, 0);
    var free = Math.max(0, 120 - had - want.concat(gen).reduce(function (n, id) { return n + C[id].c; }, 0)), freeAll = free, regular = 0, most = a.load === 'light' ? 12 : 17;
    // how long a chain still hangs on a course: the longest goes first
    function height(id, seen) {
      return 1 + Math.max.apply(null, [0].concat(want.filter(function (w) {
        return !seen[w] && (C[w].need.indexOf(id) >= 0 || (C[w].with || []).indexOf(id) >= 0);
      }).map(function (w) { seen[w] = 1; var h = height(w, seen); delete seen[w]; return h; })));
    }
    var rank = {};
    want.forEach(function (id) { rank[id] = height(id, {}) + (C[id]['in'].length === 1 ? 0.5 : 0); });
    // no prerequisites, but the MCAT draws on them: not to be left for last
    ['PSY', 'SOC'].forEach(function (id) { if (rank[id]) rank[id] = 2.5; });
    // chemistry is the longest chain to the MCAT, so it wins ties; a course run every other year is taken when it comes
    ['CH101', 'CH102', 'CH321', 'CH322'].forEach(function (id) { if (rank[id]) rank[id] += 0.75; });
    want.forEach(function (id) { if (C[id].odd !== undefined) rank[id] = 3.75; });
    // biology starts in year one, beside chemistry
    if (rank.B101) rank.B101 = Math.max(rank.B101, (rank.CH101 || 0) - 0.1);
    if (rank.B102) rank.B102 = Math.max(rank.B102, (rank.CH102 || 0) - 0.1);
    // a fall-only MCAT course is not pushed back a year by psychology or sociology
    if (rank.B307) rank.B307 = 3;
    var season = String(a.start || 'F2027').charAt(0), year = +String(a.start || 'F2027').slice(1);
    for (var i = 0; i < 48 && (want.length || gen.length || free > 0); i++) {
      if (season !== 'M' || a.summers) {
        var now = {}, credits = 0, max = season === 'M' ? 6 : cap, list = [], added = true;
        var ready = function (id) {
          var x = C[id];
          // psychology asks for ENGL 100 first or at the same time
          if (id === 'PSY' && !terms.length && want.length > 1) return false;
          if (x['in'].indexOf(season) < 0 || (x.odd !== undefined && year % 2 !== x.odd)) return false;
          return x.need.every(function (n) { return done[n]; }) && (x.with || []).every(function (n) { return done[n] || now[n]; });
        };
        while (added) {
          added = false;
          want.filter(function (id) { return !now[id] && ready(id); }).sort(function (p, q) { return rank[q] - rank[p]; }).some(function (id) {
            if (credits + C[id].c > max) return false;
            now[id] = 1; credits += C[id].c; list.push(id); added = true; return true;
          });
        }
        var spare = 0;
        if (season !== 'M') {
          // what is left, spread evenly over the semesters left of eight
          var left = want.concat(gen).reduce(function (n, id) { return n + C[id].c; }, free) , aim = Math.max(full, Math.min(most, Math.ceil(left / Math.max(1, 8 - regular))));
          if (a.load === 'light') aim = most;
          gen.slice().forEach(function (id) {
            if (C[id]['in'].indexOf(season) < 0 || !C[id].need.every(function (n) { return done[n]; })) return;
            // writing and the first language course come first and may go a little over
            if (credits + C[id].c > (id === 'E100' || id === 'E101' ? most : aim)) return;
            now[id] = 1; credits += C[id].c; list.push(id);
          });
          // free electives wait until the required general education has its place
          var waiting = gen.filter(function (id) { return !now[id]; }).length;
          while (free > 0 && !waiting && credits < aim) { var bit = Math.min(3, free, most - credits); if (bit < 1 || (bit < 3 && bit < free && credits >= 12)) break; free -= bit; spare += bit; credits += bit; }
          regular++;
        }
        if (list.length || spare) {
          list.forEach(function (id) { done[id] = 1; });
          want = want.filter(function (id) { return !now[id]; });
          gen = gen.filter(function (id) { return !now[id]; });
          terms.push({ name: NAMES[season] + ' ' + year, key: season + year, ids: list, free: spare, credits: credits, at: year * 3 + 'SMF'.indexOf(season), mcat: MCAT.every(function (m) { return done[m]; }) });
        }
      }
      // spring, summer, fall, then the next year
      if (season === 'S') season = 'M'; else if (season === 'M') season = 'F'; else { season = 'S'; year++; }
    }
    return { terms: terms, left: want.concat(gen), had: had, upper: upper, free: freeAll, total: had + terms.reduce(function (n, t) { return n + t.credits; }, 0) };
  }

  // electives that fit what the student likes without making the plan longer than it has to be
  function suggest(a) {
    var els = Object.keys(C).filter(function (id) { return C[id].el && C[id]['in']; }), best = null, score = null, fast = null, soon = Infinity;
    var likes = a.likes || [];
    for (var m = 1; m < 1 << els.length; m++) {
      var set = els.filter(function (x, i) { return m & 1 << i; }), cr = set.reduce(function (n, x) { return n + C[x].c; }, 0);
      // 6 credits, with nothing in the set that could be left out
      if (cr < 6 || set.some(function (x) { return cr - C[x].c >= 6; })) continue;
      var p = build(mix(a, set));
      if (p.left.length || !p.terms.length) continue;
      var end = p.terms[p.terms.length - 1].at, hit = likes.filter(function (l) { return set.some(function (x) { return PICKS[l].indexOf(x) >= 0; }); }).length;
      var first = set.reduce(function (n, x) { return n + likes.reduce(function (t, l) { return t + (PICKS[l][0] === x ? 1 : 0); }, 0); }, 0);
      // something liked comes first, then the earliest finish, then how much is liked
      var s = [hit ? 0 : 1, end, -hit, -first, cr];
      if (score === null || String(s.map(pad)) < String(score.map(pad))) { score = s; best = set; }
      if (end < soon) { soon = end; fast = set; }
    }
    return { pick: best || ['B309', 'B314'], fast: fast, soon: soon };
  }
  function pad(n) { return ('000000' + (n + 100000)).slice(-7); }
  function mix(a, set) { var o = {}; for (var k in a) o[k] = a[k]; o.electives = set; return o; }

  var api = { courses: C, core: CORE, likes: LIKES, gen: GEN, suggest: suggest, build: build };
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return; }
  root.CoursePlan = api;

  var KEY = 'bios102v2.courses';
  function load() { try { var v = JSON.parse(localStorage.getItem(KEY)); return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; } }
  function save(v) { localStorage.setItem(KEY, JSON.stringify(v)); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  // answers are objects keyed by name, so sync.js can merge two devices
  function answers() {
    var v = load(), likes = Object.keys(v.likes || {}).filter(function (k) { return v.likes[k]; });
    var a = { math: v.math || 'start', placed: !!v.placed, eng: v.eng || '101', lang: v.lang || 'no', other: Math.max(0, Math.min(90, +v.other || 0)), load: v.load || 'usual', summers: !!v.summers, start: v.start || 'F2027', done: v.done || {}, likes: likes, chosen: !!v.own };
    a.best = suggest(a);
    a.electives = a.chosen ? Object.keys(v.el || {}).filter(function (k) { return v.el[k] && C[k]; }) : a.best.pick;
    return a;
  }
  // two semesters make a year; a summer goes with the year before it
  function years(terms) {
    var out = [], n = 0;
    terms.forEach(function (t) {
      if (t.key.charAt(0) !== 'M') { if (n % 2 === 0) out.push([]); n++; t.n = n; }
      (out[out.length - 1] || (out.push([]), out[0])).push(t);
    });
    return out;
  }
  function lines(t) {
    return t.ids.map(function (id) { return { id: id, n: C[id].n, c: C[id].c }; }).concat(t.free ? [{ id: 'FREE', n: 'Free electives: you choose', c: t.free }] : []);
  }
  api.load = load; api.save = save; api.answers = answers; api.years = years; api.lines = lines; api.esc = esc;

  // My Path: the same schedule, short, under "My four years"
  var small = document.getElementById('fourYears');
  if (small) {
    var brief = function () {
      var p = build(answers());
      small.innerHTML = '<ol class="row4">' + years(p.terms).map(function (y, i) {
        return '<li class="card"><span class="tag">Year ' + (i + 1) + '</span>' + y.map(function (t) {
          return '<p><b>' + t.name + ' · ' + t.credits + ' credits</b><br>' + lines(t).map(function (x) { return esc(x.id === 'FREE' ? 'Free electives' : /^[A-Z]{4} \d/.test(x.n) ? x.n.match(/^[A-Z]{4} \d+( and \d+)?/)[0] : x.n.replace(/[:,].*/, '')); }).join(', ') + '</p>';
        }).join('') + '</li>';
      }).join('') + '</ol>' + ({ sci: 1, pharm: 1 }[(document.getElementById('goal') || {}).value] ? '<p>This is the pre-health version of the Biological Sciences major. ' + (document.getElementById('goal').value === 'sci' ? 'A research route can use another concentration' : 'The early pharmacy route has its own course order') + ': ask your adviser.</p>' : '');
    };
    if (document.getElementById('goal')) document.getElementById('goal').addEventListener('change', brief);
    window.addEventListener('mypath-draw', brief);
    window.addEventListener('pageshow', brief);
    brief();
  }

  var box = document.getElementById('plan');
  if (!box) return;
  function choice(name, value, text, on, many) {
    return '<label class="pick"><input type="' + (many ? 'checkbox' : 'radio') + '" name="' + name + '" value="' + value + '"' + (on ? ' checked' : '') + '> ' + esc(text) + '</label>';
  }
  function set(title, inner) { return '<fieldset class="card"><legend>' + title + '</legend>' + inner + '</fieldset>'; }

  function draw() {
    var a = answers(), p = build(a), six = a.electives.reduce(function (n, id) { return n + (C[id]['in'] ? C[id].c : 0); }, 0), mcat = false;
    var was = {}; Array.prototype.forEach.call(box.querySelectorAll('details[id]'), function (d) { was[d.id] = d.open; });
    var q = set('1. Math: where do you start?', choice('math', 'start', 'Not sure, or before college algebra', a.math === 'start') + choice('math', '111', 'MATH 111 is behind me', a.math === '111') + choice('math', '114', 'Algebra and trigonometry are behind me', a.math === '114') +
      (a.math === 'start' ? '' : choice('placed', '1', 'I placed past it, so I have no credits for it', a.placed, true)) +
      '<p>MATH 111 needs MATH 100 or placement. Not there yet? See your adviser first.</p>') +
      set('2. English and language', choice('eng', '100', 'I start in ENGL 100', a.eng === '100') + choice('eng', '101', 'I start in ENGL 101', a.eng === '101') + choice('eng', 'done', 'ENGL 101 is finished', a.eng === 'done') +
        choice('lang', 'done', 'I had two years of one language in high school, C- or better', a.lang === 'done', true)) +
      set('3. How much can you carry each term?', choice('load', 'light', 'Lighter, 12 credits: I work or care for family', a.load === 'light') + choice('load', 'usual', 'Usual, about 15 credits', a.load === 'usual') + choice('summers', '1', 'I can take summer courses', a.summers, true)) +
      set('4. When does your first semester on this plan start?', ['S2027', 'F2027', 'S2028', 'F2028'].map(function (s) { return choice('start', s, NAMES[s.charAt(0)] + ' ' + s.slice(1), a.start === s); }).join('')) +
      set('5. What pulls at you? Tap any.', Object.keys(LIKES).map(function (k) { return choice('likes', k, LIKES[k], a.likes.indexOf(k) >= 0, true); }).join('')) +
      set('6. Biology electives: you choose (6 credits needed)', Object.keys(C).filter(function (id) { return C[id].el; }).map(function (id) {
        var why = a.likes.indexOf(C[id].el) >= 0 ? ' · matches “' + LIKES[C[id].el] + '”' : '';
        return choice('el', id, C[id].n + ' (' + C[id].c + ' cr)' + why + (C[id]['in'] ? '' : ' · not counted: no set term'), a.electives.indexOf(id) >= 0, true);
      }).join('') + '<p>' + (a.chosen ? '' : 'Ticked for you to start with. Change them. ') + six + ' credits ticked; 6 needed.' + (six < 6 ? ' <b>Pick more.</b>' : '') + '</p>' +
        (a.chosen ? '<p><button type="button" id="again">Suggest from my interests again</button></p>' : '')) +
      set('7. Courses I have already finished', CORE.concat(GEN).filter(function (id) { return !C[id].off && ['E100', 'MQ'].indexOf(id) < 0 && (id !== 'CL' || a.lang === 'done') && (C[id].n.indexOf('Language') || a.lang !== 'done'); }).map(function (id) { return choice('done', id, C[id].n, a.done[id], true); }).join('') +
        '<label class="pick">Other credits I have: <input type="number" name="other" min="0" max="90" value="' + (a.other || '') + '"></label>');
    var out = years(p.terms).map(function (y, i) {
      return '<div class="year"><h3 class="yr">Year ' + (i + 1) + '</h3><div class="terms">' + y.map(function (t) {
        var note = '';
        if (t.mcat && !mcat) { mcat = true; var late = t.at > (a.start.charAt(0) === 'S' ? (+a.start.slice(1) + 2) * 3 + 2 : (+a.start.slice(1) + 3) * 3); note = '<p class="mark">After this term the MCAT courses on this plan are done. ' + (late ? 'That is late for starting medical school straight after college. A year in between is normal; ask your adviser about summers or a heavier term.' : 'Plan your test with your adviser.') + '</p>'; }
        return '<section class="card"><h4>' + (t.n ? 'Semester ' + t.n + ' · ' : '') + t.name + '</h4><table>' + lines(t).map(function (x) { return '<tr><td>' + esc(x.n) + '</td><td>' + x.c + '</td></tr>'; }).join('') + '<tr class="sum"><td>Credits</td><td>' + t.credits + '</td></tr></table>' + note +
          '<p class="noprint"><button type="button" data-week="' + t.key + '" aria-label="See a week in ' + t.name + '">See a week in this term</button></p></section>';
      }).join('') + '</div></div>';
    }).join('');
    out = '<div class="years">' + out + '</div>';
    if (p.left.length) out += '<section class="card"><h4>Not placed yet</h4><ul>' + p.left.map(function (id) { return '<li>' + esc(C[id].n) + '</li>'; }).join('') + '</ul><p>Ask your adviser when these run.</p></section>';
    var last = p.terms[p.terms.length - 1], count = p.terms.filter(function (t) { return t.n; }).length, soon = '';
    if (last && last.at > a.best.soon) soon = '<p>With ' + a.best.fast.map(function (id) { return esc(C[id].n); }).join(' and ') + ' you could finish sooner. Your choice.</p>';
    var told = '<p class="printonly">My answers: ' + esc((a.math === '114' ? 'algebra and trigonometry behind me' : a.math === '111' ? 'MATH 111 behind me' : 'starting at or before college algebra') + (a.placed && a.math !== 'start' ? ' by placement' : '') + '; ' + (a.eng === 'done' ? 'ENGL 101 finished' : 'starting in ENGL ' + a.eng) + '; language ' + (a.lang === 'done' ? 'met in high school' : 'still to do') + '; ' + (a.load === 'light' ? 'lighter load' : 'usual load') + (a.summers ? '; summers' : '; no summers') + '; finished: ' + (Object.keys(a.done).filter(function (k) { return a.done[k] && C[k]; }).map(function (k) { return C[k].n; }).join(', ') || 'none ticked')) + '</p>';
    box.innerHTML = told + '<h2>' + (last ? count + ' semesters, ' + NAMES[a.start.charAt(0)] + ' ' + a.start.slice(1) + ' to ' + last.name : 'Nothing left to place') + '</h2>' +
      '<p><b>' + p.total + ' of 120 credits.</b>' + (p.had ? ' You already have ' + p.had + '.' : '') + ' ' + p.upper + ' of the 36 credits needed at the 300 level or above' + (p.upper < 36 ? ': <b>choose upper-level free electives for the rest</b>' : '') + '.' + (count > 8 ? ' <b>This is longer than four years.</b> A lighter load does that. Summers can shorten it.' : '') + '</p>' + soon +
      '<details class="card noprint" id="mine"' + (was.mine ? ' open' : '') + '><summary>Make it mine: answer 7 short questions</summary><div class="qs">' + q + '</div></details>' + out;
    if (root.WeekPlan) root.WeekPlan.draw(p);
  }

  box.addEventListener('change', function (e) {
    var t = e.target, v = load(), n = t.name;
    if (n === 'likes' || n === 'done') { v[n] = v[n] || {}; v[n][t.value] = t.checked ? 1 : 0; }
    else if (n === 'el') {
      v.el = v.el || {};
      v.own = 1;
      // the box is already in its new state
      Array.prototype.forEach.call(box.querySelectorAll('input[name=el]'), function (x) { v.el[x.value] = x.checked ? 1 : 0; });
    } else if (n === 'summers' || n === 'placed') v[n] = t.checked ? 1 : 0;
    else if (n === 'lang') v.lang = t.checked ? 'done' : 'no';
    else v[n] = t.value;
    save(v);
    draw();
    var again = box.querySelector(n === 'other' ? 'input[name=other]' : 'input[name="' + n + '"][value="' + t.value + '"]');
    if (again) again.focus();
  });
  box.addEventListener('click', function (e) {
    var w = e.target.getAttribute('data-week');
    if (w && root.WeekPlan) { root.WeekPlan.show(w); return; }
    if (e.target.id !== 'again') return;
    var v = load(); v.own = 0; save(v);
    draw();
    var first = box.querySelector('input[name="el"]'); if (first) first.focus();
  });
  window.addEventListener('pageshow', draw);
  document.addEventListener('DOMContentLoaded', draw);
  draw();
})(typeof window !== 'undefined' ? window : this);
