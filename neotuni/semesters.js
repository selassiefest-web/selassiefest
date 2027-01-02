/* NOETUNI: what to think about and do, semester by semester. The base is pre-med; the other directions
   change only what differs. Application timing: the application opens in May and offers start in the fall. */
(function () {
  'use strict';
  var KINDS = {
    shadow: ['user-doctor', 'Shadow'], serve: ['hand-holding-heart', 'Volunteer'], care: ['heart-pulse', 'Patient care'],
    grow: ['flask', 'Research and lead'], goal: ['flag', 'Toward medical school'], self: ['spa', 'Take care of you'], summer: ['sun', 'Summer']
  };
  var SEM = {
    F2026: { form: 'One cell', think: 'Can I do this? What does a doctor really do all day?',
      shadow: 'Not yet. Ask two people about their week in health care.', serve: 'Try one place once. Notice whether you would go back.', care: 'Look up what a CNA, EMT and medical scribe do.',
      grow: 'Join one pre-health or biology club.', goal: 'Start a log now: date, place, hours, and one moment you remember.', self: 'Fix your sleep and one weekly study block.' },
    S2027: { form: 'Dividing', think: 'What helps me learn? Do I like being around sick people?',
      shadow: 'Ask to follow one doctor for half a day. A family doctor is a good first ask.', serve: 'Choose one place and go weekly. Staying matters more than collecting.', care: 'Decide whether to take a CNA or EMT course this summer.',
      grow: 'Visit office hours. Let one professor learn your name.', goal: 'Read one real admissions page. See what they ask for besides grades.', self: 'Find one person to study with.',
      summer: 'CNA, EMT or scribe training. Or a paid job, logged honestly: work counts.' },
    F2027: { form: 'A cluster', think: 'Why medicine and not another helping job?',
      shadow: 'A second specialty, to compare. Write what surprised you.', serve: 'Keep the same place. Take on a little more.', care: 'Start paid or volunteer work that puts you near patients.',
      grow: 'Ask faculty about research. Read one paper from their lab.', goal: 'Write half a page: why medicine. Keep it and revise it every term.', self: 'Organic chemistry starts. Book tutoring in week one.' },
    S2028: { form: 'DNA', think: 'What am I curious enough to chase?',
      shadow: 'Try a setting you have not seen: rural, emergency or a clinic for people with little money.', serve: 'Serve a community unlike your own. Listen more than you talk.', care: 'Keep your shifts steady, even a few hours a week.',
      grow: 'Join a lab or a project. Take a small role in a club.', goal: 'Draw your MCAT year on a calendar: content, then full practice tests.', self: 'Protect one day a week with no studying.',
      summer: 'Apply early (January and February) for summer research or health programs. Apply to several.' },
    F2028: { form: 'A neuron', think: 'Who knows me well enough to vouch for me?',
      shadow: 'Return to the specialty that stayed with you.', serve: 'Lead something small: train a new volunteer.', care: 'Keep it. Note one patient story each month, with no names or details that identify anyone.',
      grow: 'Carry your own piece of a project. Present it once.', goal: 'List possible letter writers. Begin light MCAT review.', self: 'Say no to one thing.' },
    S2029: { form: 'A heart', think: 'Am I ready? What will I say about myself?',
      shadow: 'A few visits to keep it current.', serve: 'Stay. Admissions notices what you kept doing.', care: 'Cut hours for the MCAT if you can afford to.',
      grow: 'Finish or hand over your project well.', goal: 'Take the MCAT by April or May. Ask for letters early. Draft your personal statement and activities. Submit when the application takes it, late May or June.', self: 'Sleep through MCAT season. Rest is part of the plan.',
      summer: 'Send secondary applications within about two weeks. Check the fee assistance program before you pay.' },
    F2029: { form: 'A brain', think: 'How do I explain what changed in me?',
      shadow: 'Keep one thread, so you can speak about it today.', serve: 'Keep going. Interviewers ask about now.', care: 'Work or serve, and stay current.',
      grow: 'Teach: tutor or mentor a first-year.', goal: 'Interviews. Practice out loud. Send updates where a school welcomes them.', self: 'Make a second plan you would be proud of, in case.' },
    S2030: { form: 'You, whole', think: 'What kind of doctor, and what kind of person, will I be?',
      shadow: 'Thank everyone who let you watch.', serve: 'Hand your role to someone new.', care: 'Finish well and ask for a reference.',
      grow: 'Senior project or seminar. Tell the story of your work.', goal: 'Choose your school. File financial aid forms. If not this year, ask why, strengthen it and apply again.', self: 'Celebrate. Then rest before medical school.' }
  };
  var OTHER = {
    pa: { goalName: 'Toward PA school', F2026: { think: 'What does a physician assistant do that a doctor or nurse does not?' },
      S2027: { shadow: 'Ask to follow a physician assistant for half a day.', summer: 'CNA, EMT or phlebotomy training, so your patient-care hours are paid.' },
      F2027: { care: 'Start counting patient-care hours. Many programs ask for hundreds, so begin now.' },
      F2028: { goal: 'Compare programs: each sets its own courses, hours and tests.' },
      S2029: { goal: 'Ask for letters, including one from a PA. Apply when the application opens in spring.' } },
    dent: { goalName: 'Toward dental school', S2027: { shadow: 'Ask to follow a dentist for half a day.' }, F2027: { think: 'Do I enjoy careful work with my hands?', shadow: 'Visit a second practice, such as pediatric or oral surgery.' },
      S2028: { goal: 'Plan your DAT study. Do something weekly that trains fine hand work.' }, S2029: { goal: 'Take the DAT. Ask for letters, including one from a dentist. Apply early in summer.', care: 'Keep dental assisting or shadowing steady.' } },
    pharm: { goalName: 'Toward pharmacy school', S2027: { shadow: 'Spend an afternoon with a pharmacist.', summer: 'Pharmacy technician training or a pharmacy job.' }, F2027: { think: 'Why medicines? What do I like about them?' },
      S2028: { goal: 'List five schools and their required courses.' }, S2029: { goal: 'Ask for letters. Check each school for tests and dates, then apply.' } },
    nurs: { goalName: 'Toward the nursing major', F2026: { think: 'Do I want to be the person at the bedside?', shadow: 'Ask a nurse about a real shift.' },
      F2027: { goal: 'Check your science GPA. Learn the date and rules for applying to the major.' },
      S2028: { goal: 'Apply to the nursing major. Admission is not automatic. Take medical terminology.' },
      F2028: { think: 'Can I stay calm when it matters?', shadow: 'Your clinicals begin. Ask your preceptor one question each shift.', goal: 'Get your CPR card and health records in before the first clinical.' },
      S2029: { goal: 'Keep at least a C in every nursing course.', care: 'Clinicals and, if you can, a nurse aide job.' },
      F2029: { goal: 'Learn how the licensing exam works. Start practice questions.' },
      S2030: { think: 'What kind of nurse will I be?', goal: 'Finish clinicals, apply for your license and look for your first job.', self: 'Celebrate. Then rest before the licensing exam.' } }
  };
  window.Semesters = function (track, key) {
    var base = SEM[key], over = (OTHER[track] || {})[key] || {}, out = { form: base.form, think: over.think || base.think, rows: [] };
    Object.keys(KINDS).forEach(function (k) {
      var text = over[k] || base[k];
      if (text) out.rows.push({ id: k, icon: KINDS[k][0], name: k === 'goal' && OTHER[track] ? OTHER[track].goalName : KINDS[k][1], text: text });
    });
    return out;
  };
})();
