/* My Path step kits: one working page for each line of the checklist (step.html?s=ID).
   Records: bios102v2.kit (by step), hours: bios102v2.log, done ticks: bios102v2.goal. All follow the account through sync.js. */
(function () {
  'use strict';

  // t: title, why, how: steps, say: words to copy, tool, links: inside this site, src: where a rule comes from
  var K = {
    adviser: { t: 'Meet your pre-health adviser', why: 'One early meeting keeps you from finding a missing course in year 4.',
      how: ['UW–Parkside lists Dr. Bryan Lewis as the contact for pre-medicine, pre-dental and pre-pharmacy. Email to ask for a meeting. For physician assistant, ask who advises.', 'Bring your goal, your courses so far and this dashboard.', 'Ask: what must I take, and in which order?', 'Ask: what do strong applicants from here have by year 3?', 'Write down the answers before you leave.'],
      say: 'Greetings Dr. ____,\nI am a first-year student and my goal is ____. Could we meet for 20 minutes to plan my courses and experiences? I am free ____.\nThank you,\n____',
      tool: 'journal', prompts: ['What I will ask', 'What I was told', 'What I will do'], src: [['UW–Parkside pre-medicine contact', 'https://www.uwp.edu/learn/programs/premedicine/', 1], ['pre-dental contact', 'https://www.uwp.edu/learn/programs/dental/', 1], ['pre-pharmacy contact', 'https://www.uwp.edu/learn/programs/pharmacy.cfm', 1]] },
    gpa: { t: 'Protect your science grades', why: 'Early low grades take many later credits to lift. Watch the number every semester.',
      how: ['Put your transcript GPA and credits in first. Check it every semester.', 'Enter each course as you finish it.', 'Tick “science” for biology, chemistry, physics and math.', 'Before a term, ask what you can drop or move if the load is too heavy.', 'Get tutoring in week 3, not week 12.'],
      tool: 'gpa', links: [['My Grades for this course', 'my-grades.html']] },
    faculty: { t: 'Get known by two faculty members', why: 'Letters come from people who have watched you work.',
      how: ['Pick two courses or research areas you care about.', 'Go to office hours with one real question.', 'Go back. Tell them what you tried.', 'Ask for a letter only after they know your work.'],
      say: 'Greetings Professor ____,\nI am in your ____ course. I have a question about ____ and would like to hear how you came to study it. May I come to office hours on ____?\nThank you,\n____',
      tool: 'people', who: 'Faculty member (initials)', links: [['Research Match', 'research-match.html']] },
    record: { t: 'Your résumé and hours', why: 'Applications ask for places, dates and hours. Rebuilding them from memory loses them.',
      how: ['Log each experience the same week.', 'Say what you did, not only where you were.', 'Keep a supervisor’s initials with each entry.', 'Print this page when someone asks for a résumé.'], tool: 'resume' },
    story: { t: 'Why you want this career', why: 'Personal statements are built from moments you wrote down when they happened.',
      how: ['Write five lines after something that moved or surprised you.', 'Describe what you saw and did before what it meant.', 'Reread each semester. Keep what is still true.', 'No patient names or details.'],
      tool: 'journal', prompts: ['A moment that made me want this', 'Something hard I worked through', 'Who I want to serve and why', 'What changed my mind about something'] },
    summer: { t: 'Summer research programs', why: 'A summer in a lab gives you work to show and someone to write for you.',
      how: ['Open the Application Hub and fill in your profile once.', 'Pick programs you can do in your year.', 'Note each deadline and what it asks for.', 'Submit only when you are ready.'],
      tool: 'people', who: 'Program', links: [['Application Hub', 'apply.html'], ['Summer Plan, once accepted', 'summer.html']] },
    clin: { t: 'Clinical experience', why: 'It shows you, and schools, that you want to work with patients. AAMC says admissions officers look for depth and a long commitment.',
      how: ['List three nearby places: a hospital volunteer office, a free clinic, a hospice or care home. Paid options include nursing assistant, scribe or emergency medical technician.', 'Ask about training, health checks and the shortest commitment.', 'Choose one you can keep for a semester or more.', 'Log your hours each week.'],
      say: 'Greetings,\nI am a student at UW–Parkside preparing for a health career. Do you accept student volunteers? I can commit ____ hours a week for at least one semester.\nThank you,\n____',
      tool: 'people', who: 'Place', hours: 'clinical', src: [['AAMC: gaining experience', 'https://students-residents.aamc.org/aspiring-docs-fact-sheets-get-experience/five-ways-gain-experience-without-shadowing', 1]] },
    shadow: { t: 'Shadowing', why: 'You see a normal working day before you commit years to it.',
      how: ['Start with people you know: your own clinic, family, faculty, the adviser.', 'Ask for one half day. Expect forms and privacy training.', 'Watch how they speak with people and what fills the day.', 'Send thanks the same day. Log the hours.'],
      say: 'Greetings,\nMy name is ____ and I am a first-year student at UW–Parkside exploring a career as a ____. I would like to observe one at work to understand patient care and the daily job. I understand someone may need to agree to host me. How can an undergraduate find that person at your location, and what are the next steps? I can work around their schedule.\nThank you,\n____',
      tool: 'people', who: 'Professional or office', hours: 'shadow' },
    service: { t: 'Community service', why: 'Health careers are service. One long commitment says more than many single days.',
      how: ['Choose a need you care about: food, youth, elders, health education.', 'Pick one group and a regular time.', 'Stay at least a year if you can.', 'Take on a small responsibility.'],
      say: 'Greetings,\nI would like to volunteer regularly. I can give ____ hours a week on ____. What do you need most?\nThank you,\n____',
      tool: 'people', who: 'Group', hours: 'service' },
    hours: { t: 'Patient care hours', why: 'Physician assistant programs differ: PAEA listings show 160 hours at Augusta University and 1,000 at UNC–Chapel Hill, both requiring paid patient care.',
      how: ['Look at three programs and note each one’s hours and whether they must be paid.', 'Get a certificate if the job needs it: nursing assistant, medical assistant, emergency medical technician.', 'Work part time in school and more in summers.', 'Log every shift.'],
      tool: 'people', who: 'Employer or program', hours: 'clinical', src: [['PAEA: Augusta University', 'https://paeaonline.org/program/augusta-university', 1], ['PAEA: UNC–Chapel Hill', 'https://paeaonline.org/program/university-of-north-carolina-chapel-hill', 1]] },
    see: { t: 'See pharmacy work up close', why: 'Community, hospital and research pharmacy are very different days.',
      how: ['Ask a pharmacist what they did today and what they wish they had known.', 'Look for a pharmacy technician job or a volunteer role.', 'Note which kind of pharmacy suits you.'],
      say: 'Greetings,\nI am a pre-pharmacy student. Could I ask a pharmacist a few questions about the work, for 15 minutes at a quiet time?\nThank you,\n____',
      tool: 'people', who: 'Pharmacy', hours: 'work' },
    hands: { t: 'Fine hand skill', why: 'Dentistry is precise work with your hands.',
      how: ['Pick one: drawing, sculpting, sewing, model building, an instrument.', 'Practice on a regular day.', 'Keep photos of your work and note what improved.'], tool: 'journal', prompts: ['What I practiced and what improved'], hours: 'other' },
    early: { t: 'The Rosalind Franklin pharmacy route', why: 'For Biological Sciences majors, UW–Parkside’s agreement lets you apply to Rosalind Franklin’s Pharm.D. after year 2 and, if accepted, start after year 3. The courses must start now.',
      how: ['Check that your major is Biological Sciences.', 'Ask the pre-health adviser which courses must be done by the end of year 2.', 'Ask the GPA and interview requirements.', 'Put the application date in your next step.', 'Keep a regular route as your second plan.'],
      tool: 'journal', prompts: ['Requirements I was told', 'My dates'], src: [['UW–Parkside pre-pharmacy', 'https://www.uwp.edu/learn/programs/pharmacy.cfm', 1]] },
    lab: { t: 'Join a lab or field project', why: 'Research is learned by doing part of one.',
      how: ['Use Research Match to find a fit.', 'Read one page about their work before writing.', 'Ask what a first-year can do, and how many hours a week.', 'Keep your promised hours.'],
      say: 'Greetings Professor ____,\nI read about your work on ____. I am a first-year student and can give ____ hours a week. Is there a task where I could start?\nThank you,\n____',
      tool: 'people', who: 'Lab (faculty initials)', hours: 'research', links: [['Research Match', 'research-match.html']] },
    notebook: { t: 'Lab notebook', why: 'A dated record is your evidence of what you did.',
      how: ['Write the same day.', 'Record what you did, what you saw, what went wrong.', 'Never erase. Strike through and note why.', 'Follow your lab’s rules about data.'], tool: 'journal', prompts: ['What I did', 'What I saw', 'What went wrong', 'What is next'] },
    poster: { t: 'Poster or talk', why: 'Explaining your work shows you understand it.',
      how: ['State one question.', 'Show the method in a picture.', 'Show one or two results.', 'Say what it means and what you would do next.', 'Practice aloud for two minutes.'], tool: 'journal', prompts: ['Title', 'Question', 'Method', 'Result', 'What it means'] },
    mentor: { t: 'Letters for graduate school', why: 'People who supervised your research can describe it, and writers need time.',
      how: ['Choose people who supervised your work.', 'Ask at least six weeks before the date.', 'Send your résumé, statement draft and deadlines.', 'Thank them, and tell them the result.'],
      say: 'Greetings Professor ____,\nI am applying to ____ and the letter is due ____. Would you be able to write a strong letter about my work on ____?\nThank you,\n____', tool: 'people', who: 'Writer (initials)' },
    two: { t: 'Try two careers', why: 'Choosing from real days beats choosing from a title.',
      how: ['Talk with or shadow people in two health or science careers.', 'Ask what a normal day is, what training took, and what they would change.', 'Write what you liked and did not.', 'Choose a goal at the top of My Path when ready.'],
      tool: 'journal', prompts: ['Career one', 'Career two', 'What I think now'] }
  };
  var SUBJECT = { adviser: 'Meeting to plan my courses', faculty: 'Office hours question', clin: 'Student volunteer question', shadow: 'Request to observe', service: 'Volunteering', see: 'Questions about pharmacy work', lab: 'Research question', mentor: 'Letter request' };
  // physician shadowing near Kenosha. Checked on each organization's own page Dec 30, 2026, except those marked "not checked".
  var PLACES = [
    ['Froedtert South, Kenosha and Pleasant Prairie', 'Closest. We found no shadowing page: call the Kenosha Clinic, 262-656-2011, and ask who arranges student observers. The job shadow form on froedtert.com is headed Froedtert ThedaCare Health South Region and does not mention Kenosha.', 'https://www.froedtertsouth.com/locations/', 1, 'https://www.froedtert.com/health-care-professionals/education/job-shadow-observer'],
    ['Aurora Health Care, Kenosha and Racine', 'Its page says to ask Volunteer Services about shadowing: volunteer.services@aah.org. It gives no observerships for academic credit and does not say who is eligible.', 'https://www.aurorahealthcare.org/education/clinician-student-services/shadows-and-observerships', 1],
    ['MCW Orthopaedic Surgery, Milwaukee', 'Welcomes college students. Find a provider who agrees to host you, then apply at least 4 weeks ahead: orthojobshadow@mcw.edu. Operating rooms are 18 and over.', 'https://www.mcw.edu/departments/orthopaedic-surgery/education/observers-and-shadowers', 1],
    ['MCW Radiology, Milwaukee', 'Welcomes college students 16 and over to observe faculty. Background check and immunization records: radiology@mcw.edu.', 'https://www.mcw.edu/departments/radiology-medical-imaging/education/medical-observers', 1],
    ['Lovell Federal Health Care Center, North Chicago', 'We found no student shadowing information on its page. Ask for the education or volunteer office.', 'https://www.va.gov/lovell-federal-health-care-va/', 1],
    ['Advocate Condell, Libertyville', 'We found no student shadowing information on its pages. Call 847-362-2900 and ask for volunteer services.', 'https://www.advocatehealth.com/condell/', 1]
  ];
  // only on sources opened and found to say what is claimed beside them
  var CHECKED = ' <span class="src">Checked Dec 31, 2026</span>';
  function placesCard() {
    if (id !== 'shadow' || ['md', 'pa', 'unsure'].indexOf(g) < 0) return '';
    return card('Places near Kenosha', '<ul>' + PLACES.map(function (p, i) {
      return '<li><b>' + esc(p[0]) + '</b><br>' + esc(p[1]) + '<br><a href="' + p[2] + '" target="_blank" rel="noopener" aria-label="Their page: ' + esc(p[0]) + '">Their page</a>' + (p[4] ? ' · <a href="' + p[4] + '" target="_blank" rel="noopener">froedtert.com form</a>' : '') + (p[3] ? CHECKED : '') + ' <button type="button" data-place="' + i + '" aria-label="Add to my contacts: ' + esc(p[0]) + '">Add to my contacts</button></li>';
    }).join('') + '</ul><p>Being welcome to apply is not a promised place.</p>');
  }
  var COURSES = {
    md: ['Biology I and II with lab', 'General chemistry I and II with lab', 'Organic chemistry I and II with lab', 'Physics I and II with lab', 'Biochemistry (often recommended)', 'Statistics (often recommended)', 'English or writing', 'Psychology (often recommended)', 'Sociology (often recommended)'],
    dent: ['Biology I and II with lab', 'General chemistry I and II with lab', 'Organic chemistry I and II with lab', 'Physics I and II with lab', 'Biochemistry', 'Anatomy and physiology', 'English or writing'],
    pharm: ['Biology I and II with lab', 'General chemistry I and II with lab', 'Organic chemistry I and II with lab', 'Physics', 'Biochemistry', 'Anatomy and physiology', 'Microbiology', 'Calculus', 'Statistics', 'English or writing'],
    pa: ['Anatomy', 'Physiology', 'General biology', 'Microbiology', 'Biochemistry', 'General chemistry', 'Organic chemistry', 'Statistics', 'Psychology', 'Genetics', 'Medical terminology', 'English or writing']
  };
  var TEST = {
    md: { name: 'MCAT', how: ['Finish the science courses it draws on first.', 'It has four parts: chemistry and physics; critical analysis and reading; biology and biochemistry; psychology and sociology.', 'Take a full practice test to find your start.', 'Set a study schedule in weekly hours, then pick the test date.'], src: [['AAMC: the four MCAT sections', 'https://students-residents.aamc.org/whats-mcat-exam/publication-chapters/whats-mcat-exam', 1]] },
    dent: { name: 'DAT', how: ['The ADA says to take it in spring of junior year or the summer right after.', 'Take it after the courses it covers.', 'Plan your first try early enough for a second: wait 60 days between tries, no more than four in 12 months, and after three tries you must apply for permission.', 'Set weekly study hours, then pick the date.'], src: [['ADA: when to take the DAT and retest rules', 'https://www.ada.org/en/education-careers/dental-admission-test', 1]] },
    pa: { name: 'GRE, PA-CAT or none', how: ['List your programs and the test each asks for.', 'Some ask for none (UNC–Chapel Hill lists none); some ask for others, such as CASPer (Augusta University).', 'Set weekly study hours, then pick the date.'], src: [['PAEA: UNC–Chapel Hill', 'https://paeaonline.org/program/university-of-north-carolina-chapel-hill', 1], ['PAEA: Augusta University', 'https://paeaonline.org/program/augusta-university', 1]] }
  };

  function load(k) { try { var v = JSON.parse(localStorage.getItem(k)); return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; } }
  function el(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function today() { var d = new Date(); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); }
  function uid() { return Date.now().toString(36) + Math.floor(Math.random() * 1000); }

  // Items every career goal has: kept as "all.<step>" so they survive a change of goal. Same rule in goal.js and kit.js.
  var SHARED = ['adviser', 'gpa', 'faculty', 'record', 'story', 'summer'];
  var ONGOING = ['clin', 'shadow', 'service', 'hours', 'hands', 'lab', 'record', 'story', 'notebook'];
  var TERMLY = ['gpa', 'faculty'];
  function kindOf(step) { return ONGOING.indexOf(step) >= 0 ? 'ongoing' : TERMLY.indexOf(step) >= 0 ? 'term' : 'once'; }
  function keyOf(step, goal) { return (SHARED.indexOf(step) >= 0 ? 'all' : goal || 'unsure') + '.' + step; }
  // Jan to May spring, Jun to Aug summer, Sep to Dec fall
  function term() { var d = new Date(), m = d.getMonth(); return (m < 5 ? 'spring' : m < 8 ? 'summer' : 'fall') + d.getFullYear(); }
  function termName() { return term().replace(/(\d+)$/, ' $1'); }
  // copies old "<goal>.<step>" marks of shared items to "all.<step>"; the old ones are left in place. True if anything changed.
  function migrate(v) {
    var changed = false, done = v.done = v.done || {}, due = v.due || {}, names = v.dueName || {};
    var goals = [v.goal || 'unsure', 'md', 'dent', 'pharm', 'pa', 'sci', 'unsure'];
    SHARED.forEach(function (step) {
      var all = 'all.' + step;
      if (done[all] === undefined && goals.some(function (g) { return done[g + '.' + step]; })) { done[all] = 1; changed = true; }
      if (due[all] === undefined) {
        var from = goals.map(function (g) { return g + '.' + step; }).filter(function (k) { return due[k]; });
        // the date under the goal now chosen, otherwise the earliest
        var k = from[0] === goals[0] + '.' + step ? from[0] : from.sort(function (a, b) { return due[a].localeCompare(due[b]); })[0];
        if (k) { v.due = due; due[all] = due[k]; if (names[k]) { v.dueName = names; names[all] = names[k]; } changed = true; }
      }
    });
    // a term item: the tick belongs to one term. done["all.gpa"] only mirrors this term, for pages that read it.
    TERMLY.forEach(function (step) {
      var all = 'all.' + step, has = Object.keys(done).some(function (k) { return k.indexOf(all + '@') === 0; });
      // a tick saved before terms were stamped was made in fall 2026, whenever it is first read
      if (!has) { if (!done[all]) return; done[all + '@fall2026'] = 1; changed = true; }
      var now = done[all + '@' + term()] ? 1 : 0;
      if (done[all] !== now) { done[all] = now; changed = true; }
    });
    return changed;
  }
  // written a few seconds late, so sync.js can first bring down a newer copy from the account
  setTimeout(function () {
    try { var v = JSON.parse(localStorage.getItem('bios102v2.goal')); if (v && migrate(v)) localStorage.setItem('bios102v2.goal', JSON.stringify(v)); } catch (e) {}
  }, 5000);
  function goalData() { var v = load('bios102v2.goal'); migrate(v); return v; }
  function keepGoal(v) { localStorage.setItem('bios102v2.goal', JSON.stringify(v)); }

  var goal = load('bios102v2.goal'), g = goal.goal || 'unsure';
  var id = (location.search.match(/[?&]s=([a-z]+)/) || [])[1];
  var kit = K[id];
  if (id === 'prereq') kit = { t: 'Plan your required courses', why: 'Courses come in chains. One missed term can move your application a year.',
    how: ['Mark each course: planned, taking or done.', 'Put a term beside each one.', 'Check the order with your adviser.', 'Check each school’s own list: they differ.'], tool: 'courses' };
  if (id === 'prereq' && g === 'dent') kit.src = [['ADEA: usually at least a year each of biology, general and organic chemistry, and physics', 'https://www.adea.org/GoDental/health-professions-advisors/preparing-to-apply/application-timeline', 1]];
  if (id === 'prereq' && g === 'pharm') kit.src = [['PharmCAS: the PCAT is no longer used', 'https://www.pharmcas.org/application-instructions/standardized-tests', 1]];
  if (id === 'test') { var tt = TEST[g] || TEST.md; kit = { t: 'Entrance test: ' + tt.name, why: 'A test date chosen early sets your study plan and your application date.', how: tt.how, tool: 'test', src: tt.src }; }
  if (!kit) { location.replace('/neotuni/path.html'); return; }

  var all, rows, f;
  // re-read before every use: all steps share one record, and another tab may have saved since this page opened
  function fresh() { all = load('bios102v2.kit'); all[id] = all[id] || {}; rows = all[id].rows = all[id].rows || {}; f = all[id].f = all[id].f || {}; }
  fresh();
  function save() { localStorage.setItem('bios102v2.kit', JSON.stringify(all)); }
  function live(o) { return Object.keys(o).map(function (k) { var r = o[k]; r.id = k; return r; }).filter(function (r) { return !r.del; }).sort(function (a, b) { return String(b.date).localeCompare(a.date) || b.id.localeCompare(a.id); }); }
  function card(title, body, idAttr) { return '<div class="card"' + (idAttr ? ' id="' + idAttr + '"' : '') + '><h3>' + title + '</h3>' + body + '</div>'; }
  function options(list, sel) { return list.map(function (o) { return '<option' + (o === sel ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join(''); }
  function remove(rid) { return ' <button type="button" class="noprint" data-del="' + esc(rid) + '">Remove</button>'; }

  var STATUS = ['To contact', 'Contacted', 'Waiting', 'Yes', 'No'];
  var GRADES = { 'A': 4, 'A-': 3.67, 'B+': 3.33, 'B': 3, 'B-': 2.67, 'C+': 2.33, 'C': 2, 'C-': 1.67, 'D+': 1.33, 'D': 1, 'D-': 0.67, 'F': 0 };

  // finished credits in the student's 4-year plan, once they have said those semesters are right
  var planned = 0;
  // what the average still to be earned must be; from the transcript numbers if given, else the courses entered
  function forecast() {
    var c = 0, p = 0;
    live(rows).forEach(function (r) { c += +r.credits; p += r.credits * GRADES[r.grade]; });
    var credits = +f.sofarC || c, gpa = +f.sofarC && f.sofarG !== '' && f.sofarG !== undefined ? +f.sofarG : (c ? p / c : null);
    var target = +f.target || 3, total = +f.total || 120, out = '';
    if (gpa !== null && credits) {
      var left = total - credits, need = left > 0 ? (target * total - gpa * credits) / left : null;
      var then = function (g4) { return ((gpa * credits + g4 * 15) / (credits + 15)).toFixed(2); };
      out = '<p>Now <b>' + gpa.toFixed(2) + '</b> after ' + credits + ' credits.</p>' +
        (need === null ? '<p>No credits left before ' + total + '.</p>' :
          need > 4 ? '<p class="warn">' + target.toFixed(2) + ' is out of reach by ' + total + ' credits, even with all A’s. See your adviser now about your options. <a href="/BIOS102/help.html">One step today ›</a></p>' :
          need <= 0 ? '<p>You will finish above ' + target.toFixed(2) + ' if you keep passing.</p>' :
          '<p' + (need > gpa ? ' class="warn"' : '') + '>To finish at ' + target.toFixed(2) + ' you need <b>' + need.toFixed(2) + '</b> on average for the other ' + left + ' credits.' + (need > gpa ? ' <a href="/BIOS102/help.html">One step today ›</a>' : '') + '</p>') +
        '<ul><li>Next 15 credits all A: <b>' + then(4) + '</b></li><li>All B: <b>' + then(3) + '</b></li><li>All C: <b>' + then(2) + '</b></li><li>All D: <b>' + then(1) + '</b></li></ul>';
    } else out = '<p>Enter your GPA and credits from your transcript, or add courses.</p>';
    var box = function (k, label, value, step, max) { return '<label>' + label + '<input data-f="' + k + '" type="number" min="0" max="' + max + '" step="' + step + '" value="' + esc(value) + '"></label>'; };
    return card('What it will take', '<form>' + box('sofarG', 'My GPA now', f.sofarG, '0.01', 4) + box('sofarC', 'Credits so far', f.sofarC, '0.5', 250) +
      box('target', 'GPA I want', f.target || 3, '0.05', 4) + box('total', 'Credits to graduate', f.total || 120, '1', 250) + '</form>' + (planned && +f.sofarC !== planned ? '<p>My 4-year plan has ' + planned + ' finished credits. <button type="button" class="noprint" data-planned="1">Use ' + planned + '</button></p>' : '') + out);
  }

  var TOOLS = {
    people: function () {
      return card('My contacts', '<form data-add><input class="wide" name="who" required maxlength="80" placeholder="' + esc(kit.who) + '" aria-label="' + esc(kit.who) + '"><select name="status" aria-label="Status">' + options(STATUS) + '</select><input name="date" type="date" value="' + today() + '" aria-label="Date"><input class="wide" name="note" maxlength="200" placeholder="Note or follow-up" aria-label="Note"><button class="wide">Add</button></form><ul>' +
        live(rows).map(function (r) { return '<li><b>' + esc(r.who) + '</b> · ' + esc(r.date) + ' <select data-status="' + esc(r.id) + '">' + options(STATUS, r.status) + '</select>' + (r.note ? '<br>' + esc(r.note) : '') + remove(r.id) + '</li>'; }).join('') + '</ul>');
    },
    journal: function () {
      return card('My notes', '<form data-add><select class="wide" name="prompt" aria-label="About">' + options(kit.prompts) + '</select><textarea class="wide" name="note" rows="5" required maxlength="3000" aria-label="Note"></textarea><input name="date" type="date" value="' + today() + '" aria-label="Date"><button>Save note</button></form><ul>' +
        live(rows).map(function (r) { return '<li><b>' + esc(r.prompt) + '</b> · ' + esc(r.date) + '<br>' + esc(r.note).replace(/\n/g, '<br>') + remove(r.id) + '</li>'; }).join('') + '</ul>');
    },
    courses: function () {
      var list = COURSES[g] || COURSES.md;
      return card('My course plan', '<ul>' + list.map(function (name, i) {
        var r = f['c' + i] || {};
        return '<li class="course"><span>' + esc(name) + '</span><select data-course="c' + i + '" data-k="s" aria-label="Status">' + options(['Not yet', 'Planned', 'Taking', 'Done'], r.s) + '</select><input data-course="c' + i + '" data-k="term" value="' + esc(r.term) + '" maxlength="20" placeholder="Term" aria-label="Term"></li>';
      }).join('') + '</ul><p>A usual list. Each school sets its own.</p><p><a href="/BIOS102/courses.html?s=mine">Plan these term by term in my 4-year plan</a></p>');
    },
    gpa: function () {
      var list = live(rows), sum = function (l) { var c = 0, p = 0; l.forEach(function (r) { c += +r.credits; p += r.credits * GRADES[r.grade]; }); return c ? (p / c).toFixed(2) + ' (' + c + ' credits)' : 'none yet'; };
      return forecast() + card('My GPA', '<p>All courses: <b>' + sum(list) + '</b></p><p>Science: <b>' + sum(list.filter(function (r) { return r.sci; })) + '</b></p><form data-add><input class="wide" name="course" required maxlength="60" placeholder="Course" aria-label="Course"><input name="credits" type="number" min="0.5" max="8" step="0.5" required placeholder="Credits" aria-label="Credits"><select name="grade" aria-label="Grade">' + options(Object.keys(GRADES)) + '</select><label class="wide"><input type="checkbox" name="sci"> science</label><button class="wide">Add course</button></form><ul>' +
        list.map(function (r) { return '<li>' + esc(r.course) + ' · ' + esc(r.credits) + ' cr · <b>' + esc(r.grade) + '</b>' + (r.sci ? ' · science' : '') + remove(r.id) + '</li>'; }).join('') + '</ul><p>An estimate. Application services calculate their own.</p>');
    },
    test: function () {
      return card('My test plan', '<form><label>Test date<input data-f="date" type="date" value="' + esc(f.date) + '"></label><label>Study hours a week<input data-f="hrs" type="number" min="0" max="60" value="' + esc(f.hrs) + '"></label><label>Practice score<input data-f="score" maxlength="12" value="' + esc(f.score) + '"></label><label class="wide">My study schedule<textarea data-f="plan" rows="5" maxlength="2000">' + esc(f.plan) + '</textarea></label></form>');
    },
    resume: function () {
      var log = load('bios102v2.log').entries || {}, KINDS = { clinical: 'Clinical or patient care', shadow: 'Shadowing', research: 'Research', service: 'Community service', work: 'Work or leadership', other: 'Other' };
      var list = live(log).filter(function (e) { return !e.done; });
      return card('My résumé', Object.keys(KINDS).map(function (k) {
        var l = list.filter(function (e) { return e.kind === k; });
        if (!l.length) return '';
        var h = l.reduce(function (n, e) { return n + (+e.hours || 0); }, 0);
        return '<p><b>' + KINDS[k] + ' · ' + Math.round(h * 10) / 10 + ' h</b></p><ul>' + l.map(function (e) { return '<li>' + esc(e.date) + ' · ' + esc(e.what) + (e.who ? ' · ' + esc(e.who) : '') + '</li>'; }).join('') + '</ul>';
      }).join('') || '<p>Add entries to your experience log and they appear here.</p>') +
        card('Also list', '<textarea data-f="also" aria-label="Also list" rows="5" maxlength="2000" placeholder="Education, skills, awards, certificates">' + esc(f.also) + '</textarea>') +
        card('Add an experience', hoursForm(Object.keys(KINDS), KINDS));
    }
  };
  function hoursForm(kinds, names) {
    return '<form data-log>' + (kinds.length > 1 ? '<select class="wide" name="kind" aria-label="What kind">' + kinds.map(function (k) { return '<option value="' + k + '">' + names[k] + '</option>'; }).join('') + '</select>' : '<input type="hidden" name="kind" value="' + kinds[0] + '">') +
      '<input name="date" type="date" value="' + today() + '" aria-label="Date"><input name="hours" type="number" min="0" max="999" step="0.5" placeholder="Hours" aria-label="Hours"><textarea class="wide" name="what" rows="2" required maxlength="600" placeholder="What I did. No patient names." aria-label="What I did"></textarea><input name="who" maxlength="12" placeholder="Supervisor initials" aria-label="Supervisor initials"><button>Add to log</button></form>';
  }
  function hoursCard() {
    if (!kit.hours) return '';
    var l = live(load('bios102v2.log').entries || {}).filter(function (e) { return e.kind === kit.hours; });
    var h = l.reduce(function (n, e) { return n + (+e.hours || 0); }, 0);
    return card('My hours · ' + Math.round(h * 10) / 10, hoursForm([kit.hours]) + '<ul>' + l.map(function (e) { return '<li>' + esc(e.date) + (+e.hours ? ' · ' + esc(e.hours) + ' h' : '') + ' · ' + esc(e.what) + '</li>'; }).join('') + '</ul>');
  }

  var kind = kindOf(id), key = keyOf(id, g);
  var ics = document.createElement('button');
  ics.type = 'button'; ics.className = 'noprint'; ics.textContent = 'Add to phone calendar';
  el('due').parentNode.parentNode.appendChild(ics);
  function showIcs() { ics.style.display = el('due').value ? '' : 'none'; }
  ics.addEventListener('click', function () { if (window.ICS && el('due').value) window.ICS.download(kit.t, el('due').value); });

  // once: tick. term: tick for this term. ongoing: no tick, except to show or undo an old one.
  function showDone(v) {
    var box = el('done'), label = box.parentNode;
    box.checked = !!v.done[kind === 'term' ? key + '@' + term() : key];
    if (kind === 'term') label.lastChild.textContent = ' Done for ' + termName();
    if (kind === 'ongoing') {
      label.lastChild.textContent = ' You said so';
      label.style.display = box.checked ? '' : 'none';
    }
  }
  function doneCard(v) {
    if (kind !== 'once') return '';
    return card('What happened (optional)', '<form><label>Date<input data-at type="date" value="' + esc((v.at || {})[key]) + '"></label><label class="wide">Who you met, what was agreed<input data-agreed maxlength="160" value="' + esc((v.note || {})[key]) + '"></label></form>');
  }

  // a term step's date from before this term is finished if that term was ticked
  function dueNow(v) {
    var d = (v.due || {})[key] || '';
    if (kind !== 'term' || !d) return d;
    var n = new Date(), m = n.getMonth(), start = n.getFullYear() + (m < 5 ? '-01-01' : m < 8 ? '-06-01' : '-09-01');
    return d < start && Object.keys(v.done || {}).some(function (k) { return k.indexOf(key + '@') === 0 && v.done[k]; }) ? '' : d;
  }

  function draw() {
    fresh();
    var v = goalData();
    el('title').textContent = kit.t;
    showDone(v);
    el('due').value = dueNow(v);
    showIcs();
    document.title = kit.t + ' | BIOS102';
    var how = '<p>' + esc(kit.why) + '</p><ol>' + kit.how.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>';
    var links = (kit.links || []).map(function (l) { return '<a href="/BIOS102/' + l[1] + '">' + esc(l[0]) + '</a>'; }).join('');
    var src = (kit.src || []).map(function (l) { return '<a href="' + l[1] + '" target="_blank" rel="noopener">' + esc(l[0]) + '</a>' + (l[2] ? CHECKED : ''); }).join(' · ');
    el('cards').innerHTML = '<div class="col">' + card('How to do it', how + (links ? '<p class="links">' + links + '</p>' : '') + (src ? '<p class="src">Source: ' + src + '</p>' : '')) +
      (kit.say ? card('Words you can use', '<textarea id="say" rows="8" aria-label="Words you can use">' + esc(f.say || kit.say) + '</textarea><p class="links"><button type="button" id="copy">Copy</button><button type="button" id="mail">Open in email</button></p>') : '') + doneCard(v) + '</div>' +
      '<div class="col">' + placesCard() + (TOOLS[kit.tool] ? TOOLS[kit.tool]() : '') + '</div>' + (kit.hours ? '<div class="col">' + hoursCard() + '</div>' : '');
  }

  var main = el('cards');
  function all$(sel) { return Array.prototype.slice.call(main.querySelectorAll(sel)); }
  function focus(x) { if (x) x.focus(); }
  function field(n) { var f = all$('form')[n]; return f && f.querySelector('input:not([type=hidden]),select,textarea'); }
  main.addEventListener('submit', function (e) {
    e.preventDefault();
    fresh();
    var form = e.target, v = {}, n = all$('form').indexOf(form);
    // spaces alone do not fill a required box
    var blank = Array.prototype.filter.call(form.elements, function (x) { return x.required && !x.value.trim(); })[0];
    if (blank) { blank.value = ''; blank.focus(); return; }
    Array.prototype.forEach.call(form.elements, function (x) { if (x.name) v[x.name] = x.type === 'checkbox' ? (x.checked ? 1 : 0) : x.value.trim(); });
    if (form.hasAttribute('data-log')) {
      var log = load('bios102v2.log'); log.entries = log.entries || {}; log.entries[uid()] = v;
      localStorage.setItem('bios102v2.log', JSON.stringify(log));
    } else if (form.hasAttribute('data-add')) { v.date = v.date || today(); rows[uid()] = v; save(); }
    draw();
    focus(field(n));
  });
  main.addEventListener('change', function (e) {
    var t = e.target;
    fresh();
    if (t.hasAttribute('data-at') || t.hasAttribute('data-agreed')) {
      var v = goalData(), field = t.hasAttribute('data-at') ? 'at' : 'note';
      v[field] = v[field] || {}; v[field][key] = t.value.trim(); keepGoal(v);
      return;
    }
    if (t.dataset.f) f[t.dataset.f] = t.value;
    else if (t.dataset.course) { var r = f[t.dataset.course] = f[t.dataset.course] || {}; r[t.dataset.k] = t.value; }
    else if (t.dataset.status) (rows[t.dataset.status] || {}).status = t.value;
    else if (t.id === 'say') f.say = t.value;
    else return;
    save();
    // after Tab has moved on, redraw and go back to wherever the focus is
    if (kit.tool === 'gpa' && t.dataset.f) setTimeout(function () {
      var at = all$('input,select,textarea,button,a').indexOf(document.activeElement);
      draw();
      focus(all$('input,select,textarea,button,a')[at]);
    }, 0);
  });
  main.addEventListener('click', function (e) {
    var t = e.target;
    fresh();
    if (t.id === 'copy') { el('say').select(); (navigator.clipboard ? navigator.clipboard.writeText(el('say').value) : Promise.reject()).then(function () { t.textContent = 'Copied'; }, function () { t.textContent = document.execCommand('copy') ? 'Copied' : 'Select and copy'; }); }
    if (t.id === 'mail') window.location.href = 'mailto:?subject=' + encodeURIComponent(SUBJECT[id] || kit.t) + '&body=' + encodeURIComponent(el('say').value.replace(/\r?\n/g, '\r\n'));
    if (t.hasAttribute('data-planned')) { f.sofarC = String(planned); save(); draw(); focus(main.querySelector('[data-f="sofarC"]')); return; }
    var p = t.getAttribute('data-place');
    if (p !== null) { rows[uid()] = { who: PLACES[p][0], status: 'To contact', date: today(), note: '' }; save(); draw(); focus(main.querySelector('[data-place="' + p + '"]')); }
    var d = t.getAttribute('data-del');
    if (d && window.confirm('Remove this entry?')) {
      var at = all$('[data-del]').indexOf(t);
      rows[d] = { del: 1 }; save(); draw();
      var left = all$('[data-del]');
      if (left.length) focus(left[Math.min(at, left.length - 1)]); else focus(main.querySelector('form[data-add] input, form[data-add] select'));
    }
  });
  window.addEventListener('pageshow', function (e) { if (e.persisted) draw(); });
  el('due').addEventListener('change', function () {
    var v = goalData(); v.due = v.due || {}; v.dueName = v.dueName || {};
    v.due[key] = this.value; v.dueName[key] = kit.t;
    keepGoal(v);
    showIcs();
  });
  el('done').addEventListener('change', function () {
    var v = goalData(), on = this.checked ? 1 : 0;
    if (kind === 'term') v.done[key + '@' + term()] = on;
    v.done[key] = on;
    keepGoal(v);
  });
  draw();
  if (kit.tool === 'gpa' && window.CoursePlan) window.CoursePlan.my(function (d) { if (d && !d.unsure && d.had) { planned = d.had; draw(); } });
})();
