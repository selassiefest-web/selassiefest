/* My Path: the four years on one screen, for the goal and year chosen above (read from bios102v2.goal). */
(function () {
  'use strict';
  var MAP = {
    md: ['Meet your adviser. Protect science grades. Start clinical and service experience.',
      'Keep the same experiences going. Shadow. Do research. Get known by two faculty.',
      'Take the MCAT and ask for letters. To start right after college, apply in the summer after this year.',
      'Interview. If you wait to apply, plan the extra year on purpose. Name your second route.'],
    dent: ['Meet your adviser. Protect science grades. Shadow a dentist and start service.',
      'Keep shadowing and service. Build hand skills. Get known by two faculty.',
      'Take the DAT and ask for letters. To start right after college, apply in the summer after this year.',
      'Interview. Keep your grades up. Name your second route.'],
    pharm: ['Meet your adviser now about the Rosalind Franklin route. See pharmacy work up close.',
      'Finish the required courses. Biological Sciences majors can apply after this year for the early route.',
      'Start the Pharm.D. if accepted. If not, keep building toward other pharmacy schools.',
      'On the regular route: apply and interview. Name your second route.'],
    pa: ['Meet your adviser. Protect science grades. Start patient care hours.',
      'Keep adding hours. Shadow a physician assistant. Get known by two faculty.',
      'Finish prerequisites and any required test. Count your hours against each program.',
      'Apply when your hours qualify you. A year of patient care work is a plan, not a failure.'],
    sci: ['Read what faculty study. Ask to help in a lab or in the field.',
      'Take on your own part of a project. Apply for summer research.',
      'Do a second summer, ideally somewhere new. Present your work.',
      'Apply to graduate programs or research jobs. Ask your mentors for letters.'],
    unsure: ['Try things. Talk with people in two careers. Protect your grades so every door stays open.',
      'Choose a direction, then switch your goal above.',
      'Build depth in the direction you chose.',
      'Apply, or take a job that moves you toward it.']
  };
  var box = document.getElementById('road'), goal = document.getElementById('goal'), year = document.getElementById('year');
  function draw() {
    box.innerHTML = '<ol class="row4">' + MAP[goal.value || 'unsure'].map(function (text, i) {
      var now = String(i + 1) === year.value;
      return '<li class="card' + (now ? ' now' : '') + '"><span class="tag">Year ' + (i + 1) + (now ? ' · you are here' : '') + '</span><p>' + text + '</p></li>';
    }).join('') + '</ol>';
  }
  goal.addEventListener('change', draw);
  year.addEventListener('change', draw);
  // goal or year changed somewhere else (another tab, the Back button)
  window.addEventListener('mypath-draw', draw);
  draw();
})();
