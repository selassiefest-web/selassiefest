/* "Who helps" and "I'm struggling", on every screen after the neurons. Offices and public lines only. */
(function () {
  'use strict';
  var U = 'https://www.uwp.edu/';
  function link(href, text) { return '<a href="' + href + '" target="_blank" rel="noopener">' + text + '</a>'; }
  function tel(n) { return '<a href="tel:' + n.replace(/-/g, '') + '">' + n + '</a>'; }
  var PARC = link(U + 'learn/academicsupport/parc/', 'PARC tutoring'), SAS = link(U + 'live/offices/accessibility-services/', 'Accessibility Services'),
    NAV = link(U + 'learn/student-success/navigate/', 'Navigate'), HEALTH = link(U + 'departments/center-for-health-sciences/', 'Center for Health Sciences');
  var HELP = [
    ['In danger right now', 'Call ' + tel('911') + ' (2911 on campus), or call or text ' + tel('988') + ', any hour.'],
    ['Study help', PARC + ', free, Wyllie D110, ' + tel('262-595-2044') + '. Book biology, chemistry and physics tutoring in ' + NAV + '.'],
    ['Feeling low or anxious', 'Counseling at the Student Health and Counseling Center, ' + tel('262-595-2366') + '.'],
    ['ADHD and test accommodations', SAS + ', ' + tel('262-595-2366') + '.'],
    ['Money', 'Financial Aid, Wyllie D150, ' + tel('262-595-2574') + '.'],
    ['Pre-health questions', HEALTH + '. Academic and Career Advising, ' + tel('262-595-2040') + '.']
  ];
  var STUCK = [
    ['I’m behind', 'Do one 25-minute round on the newest lecture first, not the oldest. Then tell your professor or go to ' + PARC + '.'],
    ['I failed a test', 'Bring the test to office hours this week. Mark: did not know it, mixed it up, or ran out of time.'],
    ['I can’t start', 'Do five minutes only. Open the notes, write the title, stop if you want to.'],
    ['I’m anxious or overwhelmed', 'Breathe out slowly five times. Then call counseling, ' + tel('262-595-2366') + ', or ' + tel('988') + '.']
  ];
  /* the next place to go for each fear */
  var FEAR = { 'Not knowing the rules': 'Ask in ' + NAV + '.', 'Studying alone': 'Study groups: ' + PARC + '.', 'Math': 'Drop in at ' + PARC + '.', 'Chemistry': 'Book tutoring in ' + NAV + '.', 'Physics': 'Book tutoring in ' + NAV + '.',
    'Timed tests': SAS + ' can add time.', 'No time': 'Open "Your real week" and drag a bar.', 'Speaking up': 'Go to one office hour with one question.', 'Writing about myself': 'Writing help at ' + PARC + '.', 'Sitting still': SAS + ' can offer breaks.', 'Getting started': 'Tap a study block and press Start.' };
  function sheet(title, rows) {
    var old = document.getElementById('sheet'); if (old) old.remove();
    var s = document.createElement('div'); s.id = 'sheet'; s.setAttribute('role', 'dialog'); s.setAttribute('aria-label', title);
    s.innerHTML = '<h3>' + title + '</h3>' + rows.map(function (r) { return '<details' + (rows.length < 5 ? '' : ' open') + '><summary>' + r[0] + '</summary><p>' + r[1] + '</p></details>'; }).join('') + '<button type="button">Close</button>';
    s.querySelector('button').onclick = function () { s.remove(); };
    document.body.append(s); s.querySelector('button').focus();
  }
  var bar = document.createElement('div'); bar.id = 'helpbar'; bar.hidden = true;
  [['Who helps', HELP], ['I’m struggling', STUCK]].forEach(function (p) { var b = document.createElement('button'); b.type = 'button'; b.textContent = p[0]; b.onclick = function () { sheet(p[0], p[1]); }; bar.append(b); });
  document.body.append(bar);
  window.NHELP = {
    show: function () { bar.hidden = false; var s = document.getElementById('sheet'); if (s) s.remove(); },
    fear: function (f) { return FEAR[f] || ''; },
    course: function (code) {
      return link('https://catalog.uwp.edu/search/?P=' + encodeURIComponent(code), 'Catalog') + ' · ' + PARC + ' · ' + NAV + (code === 'BIOS 102' ? ' · ' + link('/BIOS102/exams.html', 'BIOS102 study tools') : '');
    },
    /* words in a to-do become the place that helps with them */
    todo: function (text) {
      var map = [[/advisor/i, U + 'departments/center-for-health-sciences/'], [/shadow/i, U + 'departments/center-for-health-sciences/'], [/hours log/i, '/BIOS102/tools.html'], [/club/i, U + 'live/offices/studentengagementandconnection/'], [/office hours|tutor/i, U + 'learn/academicsupport/parc/'], [/volunteer/i, U + 'departments/center-for-health-sciences/']];
      var m = map.filter(function (x) { return x[0].test(text); })[0];
      return m ? m[1] : '';
    }
  };
})();
