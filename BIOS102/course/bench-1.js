/* Week 1 In-Lab, step by step. Text in say / q is the lab manual's own wording (page = printed page number). */
(function () {
  'use strict';
  window.BENCH = window.BENCH || {};
  var P18 = 'The lab manual, p. 18';
  window.BENCH[1] = {
    'II A': [
      { type: 'guess', id: 'g', q: 'Before you look: will these filaments move?', opts: ['Yes, they will move', 'No, they will stay still'] },
      { type: 'act', head: 'Make the wet mount', say: 'Locate the culture and prepare a wet mount to examine these microscopic hairlike filaments of prokaryotic cells.', page: 19, btn: 'My wet mount is ready' },
      { type: 'act', head: 'Find them at 10X', say: ['Since these filamentous colonies are very small, begin by using the 10X lens and adjust the iris diaphragm to the lowest light intensity.', 'Oscillatoria resemble thin pale green threads at this power.'], page: 19, btn: 'I see thin pale green threads' },
      { type: 'draw', head: 'Sketch at 40X', say: 'Once located, observe these organisms with the 40X lens and sketch below.', page: 19 },
      { type: 'ask', id: 'q1', head: 'Question 1: electron microscope', page: 19, card: 'r5',
        q: 'It is extremely difficult to see cellular detail even with the high magnification; if you viewed these cells with an electron microscope (capable of magnifying over 100,000X), would you expect to see the presence of a membrane-bound nucleus and cellular organelles? Explain why or why not.',
        key: ['~a08308f909'], keyFrom: P18 },
      { type: 'ask', id: 'q2', head: 'Question 2: movement', page: 19, open: true,
        q: 'These filaments are capable of movement; watch closely and describe. If you are unable to observe any movement, ask the instructor to assist.',
        key: '~0fcca0ea28', keyFrom: P18 },
      { type: 'cmp', of: 'g' },
      { type: 'ask', id: 'q3', head: 'Question 3: pigment', page: 19, card: 'p2',
        q: 'What particular green pigment do cyanobacteria contain that is also found in plants and algae?',
        key: '~496cd2c4b7', keyFrom: P18 },
      { type: 'look' }
    ],
    'II B': [
      { type: 'guess', id: 'g', q: 'Before you look: will every cell in one chain look the same?', opts: ['Yes, all the same', 'No, some will differ'] },
      { type: 'act', head: 'Make the wet mount', say: ['Locate the culture and prepare a wet mount to examine these microscopic chains of prokaryotic cells.', 'The instructor may have this slide set up on a demonstration scope for you to observe instead of preparing your own.'], page: 20, btn: 'My slide is ready' },
      { type: 'act', head: 'Find them at 10X', say: 'Find the colonies with the 10X lens and then sketch below using the 40X lens.', page: 20, btn: 'I found the colonies' },
      { type: 'draw', head: 'Sketch at 40X', say: 'Find the colonies with the 10X lens and then sketch below using the 40X lens.', page: 20 },
      { type: 'must', id: 'must', head: 'Look for the bigger, clearer cell' },
      { type: 'cmp', of: 'g' },
      { type: 'ask', id: 'q1', head: 'Question: heterocysts', page: 20, card: 'r6',
        q: 'Under certain environmental conditions Anabaena produces larger cells called heterocysts. What is the function of these cells?',
        key: '~97759eabc2', keyFrom: P18 },
      { type: 'ask', id: 'q2', head: 'Question: Archaea', page: 20, note: 'The lab manual does not print this answer. Saved in My Sheet.',
        q: 'The prokaryotes that you viewed today are members of the Domain Bacteria. The other domain that contains prokaryotes is Archaea. Name a defining feature of the domain Archaea. (Hint: Think about where these organisms live).' },
      { type: 'look' }
    ],
    'P1': [
      { type: 'guess', id: 'g', head: 'Your prediction', q: 'Pilobolus will grow in one dish under light and one dish with no light. Where will it shoot its sporangia?', opts: ['Toward the light', 'Away from the light', 'Light will make no difference'] },
      { type: 'act', head: 'What you are testing', page: 36, btn: 'Got it', say: ['It displays many unusual behaviors, one of which is that it is positively phototropic. You will investigate this behavior in this lab.', 'The variable that you will test is: (1) No light (using foil to cover the plates)', 'Every group will incubate one dish under constant fluorescent light conditions (control) and one dish under no light. Cultures take about ten days to two week to grow, so this lab will be done in two lab periods.'] },
      { type: 'act', head: 'Gather your group’s materials', page: 36, btn: 'It is all on the bench', list: ['Two sterile agar plates with rabbit dung', 'Aluminum foil', 'Sterile scalpel', 'Transparency grid', 'Pilobolus crystallinus culture dish (per class)', '95% ethanol (per class)', 'Autoclavable disposal bag (per class)'] },
      { type: 'act', head: '1. Clean', say: 'Disinfect the work surface with 95% ethanol. Wash your hands.', page: 36 },
      { type: 'act', head: '2. Scalpel', say: 'Remove the scalpel from the wrapper, and then remove the protective shield from the blade being careful not to touch the scalpel blade to any surface.', page: 36 },
      { type: 'act', head: '3. First dish', say: 'Lift the petri dish lid just enough to transfer the culture. Hold the lids over the dishes as you work to prevent airborne contamination. Cut a 1 cm cube of the Pilobolus culture containing a mature sporangium and invert it onto the rabbit dung agar dish near a rabbit dung pellet. Replace the lid.', page: 36 },
      { type: 'act', head: '4. Second dish', say: 'Repeat for the second dish making sure to cover with foil for the no light variable.', page: 36 },
      { type: 'act', head: '5. Scalpel away', say: 'Replace the protective shield over the scalpel blade and dispose of the scalpel in the “sharpies” red container located on the sink.', page: 36 },
      { type: 'act', head: '6. Hands', say: 'Wash your hands.', page: 36 },
      { type: 'act', head: '7. Incubate', say: 'Incubate the cultures at constant temperature and humidity under selected light conditions.', page: 36 },
      { type: 'look', say: 'Cultures take about ten days to two week to grow, so this lab will be done in two lab periods.', page: 36 }
    ]
  };
  var B = window.BENCH[1];
  B['TAXA'] = [{ type: 'ask', id: 'q1', head: 'Rank the taxa', page: 16, note: 'The lab manual leaves these blank for you. Saved in My Sheet.',
    q: 'Name the other seven taxa in hierarchical fashion, from the most inclusive to least inclusive.' }, { type: 'look', prompt: 'Say the eight out loud, top to bottom, without looking.' }];
  B['P2'] = [
    { type: 'act', head: 'Read before you predict', page: 38, btn: 'I read it', say: ['Hypothesis/Prediction Worksheet EXTRA CREDIT (up to 2 points). To be done on CANVAS: Due by the beginning of your lab period NEXT WEEK', 'When setting up your predictions, think about what you have learned about Pilobolus crystallinus: the sporangium (capsule with spores) is discharged as a unit when moisture and light conditions are appropriate. The sticky sporangium is propelled as far as 2 meters, reaching and sticking to grass leaves that will be eaten by an animal –horse, cow or rabbit. The intact sporangia pass through the animal’s digestive tract and are excreted, and the spores germinate in the fresh dung, thus completing the life cycle.'] },
    { type: 'ask', id: 'h', head: 'Your hypothesis', q: 'Write one general hypothesis: how does light relate to the growth of Pilobolus? Leave the separate parts for your predictions.' },
    { type: 'ask', id: 'p', head: 'Your prediction: constant light (control)', q: 'What will you see in the dish under constant light? Cover all four: mycelium, sporangiophores, sporangia, and sporangia shot.' },
    { type: 'ask', id: 'p2', head: 'Your prediction: no light (foil)', q: 'What will you see in the dish under foil? Cover the same four: mycelium, sporangiophores, sporangia, and sporangia shot.' },
    { type: 'look', prompt: 'Look back: does your prediction say what you will see in each dish?' }
  ];

  // three ideas the manual does not print; answers researched, sources on each step
  B['IDEAS'] = [
    { type: 'ask', id: 'q1', head: 'Natural selection', q: 'Who worked out natural selection as the way evolution happens? Then say in one line how it works.',
      check: '~5bd9bce63e',
      key: ['~b0f982bda6'],
      src: ['The Linnean Society, 1858 reading', 'https://www.linnean.org/news/2018/07/01/1st-july-2018-160th-anniversary-of-the-presentation-of-on-the-tendency-of-species-to-form-varieties'] },
    { type: 'ask', id: 'q2', head: 'Two kinds of reasoning', q: 'Name the reasoning that builds a general idea from many observations. Then name the reasoning that uses a general idea to predict a result. Which one do you use to test a hypothesis?',
      check: '~5eabc71a99',
      key: ['~4bd0a63bab'],
      src: ['OpenStax Biology 2e, 1.1 The Science of Biology', 'https://openstax.org/books/biology-2e/pages/1-1-the-science-of-biology'] },
    { type: 'ask', id: 'q3', head: 'Hypothesis or prediction?', q: 'Statement 1: Light is related to how Pilobolus shoots its sporangia. Statement 2: If light affects shooting, then more sporangia will land on the lighted side. Which statement is the hypothesis, what is the other one, and how can you tell?',
      check: '~dacfb9d3e8',
      key: ['~f32fc0b442'],
      src: ['OpenStax Biology 2e, 1.1 The Science of Biology', 'https://openstax.org/books/biology-2e/pages/1-1-the-science-of-biology'] },
    { type: 'look', prompt: 'Say out loud: which of the three could you teach to your lab partner?' }
  ];

  // the set-up is a Lab 1 task with nothing to sketch (manual p. 13); its data are collected in the Fungi week
  var W = window.WEEKS[0];
  W.stations.push({ code: 'P1', name: 'Pilobolus set-up', how: 'Set up two dishes for your group. Manual pages 36–37.', labels: [], noDraw: true });
  function words(code, name, how) { return { code: code, name: name, how: how, labels: [], noDraw: true }; }
  W.stations.unshift(words('TAXA', 'Taxa', 'Lab manual p. 16.'), words('IDEAS', 'Science ideas', 'Three questions, checked as you go.'));
  W.stations.push(words('P2', 'Pilobolus hypothesis', 'Lab manual p. 38.'));
  W.pages = '15–20, 36–38';
  window.STEPS[1].unshift(['Taxa', ['TAXA']], ['Science ideas', ['IDEAS']]);
  window.STEPS[1].push(['Pilobolus set-up', ['P1']], ['Pilobolus hypothesis', ['P2']]);
})();
