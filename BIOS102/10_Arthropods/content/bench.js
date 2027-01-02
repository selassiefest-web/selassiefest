/* Week 10 In-Lab (manual pages 119–131). Text in say / questions is the lab manual's own wording. */
(function () {
  'use strict';
  var T = BK.table, R = BK.review;
  function st(c, n, p, say, labels, g, more) {
    var s = { c: c, n: n, p: p, g: g, a: [['Set up', say, 'I am looking at it']], d: say, l: labels };
    for (var k in more || {}) s[k] = more[k];
    return s;
  }
  var YN = ['Yes', 'No', 'I am not sure'];
  var GROUP = ['Our group: observed #'], CLASS = ['Class data: observed #', 'Class data: expected #'];
  var COUNT = GROUP.concat(CLASS);
  function ivdv(k, name) {
    return [['Null hypothesis', name + '. Null Hypothesis (Ho):'], ['Hypothesis', name + '. Hypothesis (H1):'], ['Prediction', name + '. Prediction:'], ['Independent variable', name + '. What is the independent variable?'], ['Dependent variable', name + '. What is the dependent variable?']];
  }

  BK.week(10, '119–131', [
    ['Grasshopper', [
      { c: 'A1', n: 'A1. Grasshopper (Class Insecta)', p: 119, pal: 'tube', g: ['Before you look: how many pairs of legs and wings?', ['3 pairs of legs, 2 of wings', '4 pairs of legs, 1 of wings']],
        a: [['Locate these', 'View a large preserved grasshopper and locate the following structures and regions. You are not required to make a sketch; it is optional for your own review purposes.', 'Found them all', ['head', 'thorax', 'abdomen', 'antennae', 'two pairs of wings', 'three pairs of legs', 'spiracles', 'tympanum (sound receptor)', 'compound eyes', 'ocelli (simple eyes)']]],
        d: 'You are not required to make a sketch; it is optional for your own review purposes.', dh: 'Sketch (optional)', l: ['Head, thorax, abdomen', 'Antennae, wings, legs', 'Spiracles and tympanum', 'Compound eyes and ocelli'] },
      R('R1', 'Review: insects', 121, [
        ['How do you distinguish a male from a female grasshopper (as seen in lab)?', ''],
        ['What structures do grasshoppers use for gas exchange?', ''], ['What do grasshoppers use for excretory organs?', ''],
        ['Describe the circulatory system of the grasshopper.', ''], ['What is the hemolymph of a grasshopper?', '', 0, 'r3b'],
        ['Why is the compound eye selectively advantageous for insects?', ''],
        ['Hearing structures have been extensively studied in terrestrial insects. Describe how insects detect sounds.', '~c40f4301d0', 119],
        ['What are some of the current hypotheses for how insect wings evolved?', '', null], ['How does the ability to fly differ between dragonflies and bees?', '', null, 'r6b'],
        ['The success of animals on land required the conservation of water. What system is mostly involved with water conservation in terrestrial insects?', ''], ['How does the main water-conserving system of terrestrial insects work?', '', 0, 'r7b']], [122, 6])]],
    ['Horseshoe crab', [st('B', 'B. Horseshoe crab', 119, 'Horseshoe crabs have a large plate of exoskeleton covering both the cephalothorax and the abdomen. The telson is a long spine. Sketch a representative of this class.', ['Exoskeleton plate', 'Telson'], ['Before you look: is a horseshoe crab a crustacean?', YN])]],
    ['Arachnids', [st('C', 'C. Arachnida', 120, 'This group includes scorpions, spiders, ticks, mites, and daddy longlegs. Spiders and scorpions have four pairs of walking legs along with other appendages. Some spiders have poison fangs to kill or paralyze the prey. Scorpions have a poisonous sting attached to the last segment of the abdomen. Sketch a specimen on display.', ['Four pairs of walking legs'], ['Before you look: how many pairs of walking legs?', ['3', '4', '5']])]],
    ['Centipede and millipede', [
      st('D', 'D. Centipede (Class Chilopoda)', 120, 'Class Chilopoda: these are the centipedes; they live in soil under logs and stones. Note that each segment bears a pair of legs. They hunt small arthropods and can move very rapidly. Centipedes are flattened dorsoventrally while millipedes are more round. Sketch a specimen.', ['One pair of legs per segment'], ['Before you look: legs per segment?', ['One pair', 'Two pairs']]),
      st('E', 'E. Millipede (Class Diplopoda)', 120, 'Class Diplopoda: these are the millipedes; they live in the same environment as centipedes but they feed mainly on decaying plant material. Each apparent segment is actually two fused segments, so millipedes can be distinguished by having two pairs of legs per segment. These animals are not as agile as centipedes and usually crawl slowly. Sketch a specimen.', ['Two pairs of legs per segment'], ['Before you look: legs per apparent segment?', ['One pair', 'Two pairs']])]],
    ['Crustacean', [
      st('F', 'F. Crustacea', 120, 'Examine the crayfish, the aquatic example (p. 119). In addition to the crayfish, this class also includes crabs, shrimp, and lobsters. These members are mostly aquatic, have two pairs of antennae, and a pair of mandibles. Sketch one specimen on display but be able to recognize any of them as arthropods.', ['Two pairs of antennae', 'Mandibles'], ['Before you look: how many pairs of antennae?', ['One', 'Two']]),
      R('R2', 'Review: arthropods', 122, [
        ['What are the excretory organs in aquatic arthropods?', '~d66f043dfe', '150 (isopod reading, numbered 743)'],
        ['Compare gas exchange in an aquatic VS a terrestrial arthropod.', '~b6e6d1798f', '150 and 152 (isopod reading, numbered 743 and 745)'],
        ['Describe the circulatory system of arthropods.', '']])]],
    ['Isopod predictions', [
      { c: 'H', n: 'Hypotheses and predictions', p: 125, note: 'There is no single right answer. Saved in My Sheet.',
        a: [['What you know about isopods', 'When setting up your hypotheses/predictions for the investigations, think about what you have learned about terrestrial isopods: they live in decaying debris on the moist forest floor where they receive little sunlight. The independent variable is the variable that is changed by the scientist. The dependent variable is the variable that the scientist focuses on to see how it changes in response to the independent variable.', 'Got it']],
        q: ivdv(1, 'Investigation 1: Habitat Preference').concat(ivdv(2, 'Investigation 2: pH Preference'), ivdv(3, 'Investigation 3: Light Preference (p. 126)'), [
          ['Your own test', 'Investigation 4: Preference Test of Own Design. There is no chi-square test for this one, so it needs no null hypothesis (p. 126). Give a short description of what preference you plan to investigate:'], ['Hypothesis', 'Investigation 4. Hypothesis:'], ['Prediction', 'Investigation 4. Prediction:'], ['Independent variable', 'Investigation 4. What is the independent variable?'], ['Dependent variable', 'Investigation 4. What is the dependent variable?']]) }]],
    ['Isopod behavior', [
      { c: 'II', n: 'Isopod tests', p: 124, g: ['Before any test: which habitat will the isopods choose most?', ['Sand', 'Bark mulch', 'Moss', 'Pine shavings']],
        a: [['Collect your materials', 'Materials for Investigation (per group of 4 students):', 'All on the bench', ['Isopods (approximately 15/group)', '5-chamber choice tray', '2-chamber choice tray (for light test only)', 'acrylic lid for tray', 'cotton balls', 'tweezers', '2 petri dishes', 'Habitat test: sand, bark mulch, moss, pine shavings', 'Acidity test: water (neutral), grapefruit juice (acid), ammonia (base)', 'Light test: black construction paper', 'For your own test, you may also use: milk of magnesia, lemon juice, blue and yellow acetate paper, lettuce, mushrooms or other vegetables, apples or other fruit, silk, sandpaper, filter paper, burlap'], 123],
          ['Three tests', ['Habitat preference [sand, bark mulch, moss, pine shavings] -eliminate humidity differences between substrates by making all habitats moist', 'pH preference [water, grapefruit juice, ammonia] -since only 3 side-chambers will be used, put a piece of tape in front of the 4th side chamber to keep isopods from entering it.', 'Light preference [no light, visible light] -put half of isopods in light chamber and half of isopods in dark chamber to begin test'], 'I know the three'],
          ['1. Load the chambers', 'Put materials to be tested in the side chambers.', 'Loaded'],
          ['2. Move the isopods', ['Use tweezers to move isopods from original container to center chamber.', 'Place a petri dish cover over the isopods.'], 'They are in the center'],
          ['3. Two minutes dark', 'Place a piece of black construction paper over dish with isopods for two minutes to allow isopods to acclimate without distraction.', 'Two minutes are up'],
          ['4. Run 15 minutes', ['Each test should run for 15 minutes. When ready to begin, remove paper and petri dish cover and place acrylic lid over chamber and watch isopods make their preference.', 'While test is running: keep movement and talking to a minimum to lessen effect on isopods.'], '15 minutes are up'],
          ['5. Record and return', 'When test is complete: (1) record on data sheet the number of isopods in each side chamber (2) remove isopods and place back in original container. The data tables are further on, after the Trial timer.', 'Recorded'],
          ['6. Rest, then the next test', ['Allow for at least 5 minutes between tests: It has been determined that repeated use of the same isopods does not influence their preference in subsequent tests.', 'Every group will conduct ONE preference test of their own design: For this test, think about the results that you receive from your other tests to decide which variable(s) you want to test further.', 'Repeat steps 1 to 5 for each of your four tests.'], 'All four tests are done']],
        t: [{ type: 'timer', id: 'timer', head: 'Trial timer', page: 124, times: [['Acclimate (dark)', 2], ['Run the test', 15], ['Rest before the next test', 5]] }, T('Investigation 1: Habitat preference', COUNT, ['Sand', 'Bark mulch', 'Moss', 'Pine shavings', 'TOTAL'], 'To determine expected number in class data, take total number observed for class data and divide by 4', 127, 'Habitat'),
          T('Investigation 2: pH preference', ['pH'].concat(COUNT), ['Water', 'Grapefruit Juice', 'Ammonia', 'TOTAL'], 'To determine expected number in class data, take total number observed for class data and divide by 3', 127, 'Substance'),
          T('Investigation 3: Light preference', COUNT, ['No light', 'Visible light', 'TOTAL'], 'To determine expected number in class data, take total number observed for class data and divide by 2', 128, 'Light variable'),
          T('Investigation 4: Your own design', ['What was in the chamber', 'Number of isopods (our group)'], ['Choice 1', 'Choice 2', 'Choice 3', 'Choice 4', 'TOTAL'], 'Preference test of own design (no Chi-square test will be done—you will summarize qualitatively in results section)', 128, 'Variable'),
          { type: 'chi', head: 'Chi-square on the class data', say: ['Determine degrees of freedom and χ² table value. Assume p = 0.05.', 'Degrees of freedom can be calculated as the number of categories in the problem minus one.', 'If χ² (calculated) is GREATER THAN χ² (table), then we can REJECT the null hypothesis. If χ² (calculated) is LESS THAN χ² (table), then we ACCEPT the null hypothesis.'], page: 130 },
          { type: 'act', head: 'When you are finished', say: 'When finished with all tests: Place isopods in location determined by instructor for “used isopods”. We will not use the same isopods for more than one lab period per day.', btn: 'Isopods are put away' },
          { type: 'act', head: 'The write-up', say: 'Animal Behavior Lab Write-Up: (20 points). Due by the beginning of your lab period next week.', page: 131, btn: 'I know when it is due' }] }]]
  ]);
})();
