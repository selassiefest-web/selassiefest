/* Weeks 10 and 11 In-Lab (manual pages 119–145). Text in say / questions is the lab manual's own wording. */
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
      { c: 'A1', n: 'A1. Grasshopper', p: 119, pal: 'tube', g: ['Before you look: how many pairs of legs and wings?', ['3 pairs of legs, 2 of wings', '4 pairs of legs, 1 of wings']],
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
      st('D', 'D. Centipede', 120, 'These are the centipedes; they live in soil under logs and stones. Note that each segment bears a pair of legs. They hunt small arthropods and can move very rapidly. Centipedes are flattened dorsoventrally while millipedes are more round. Sketch a specimen.', ['One pair of legs per segment'], ['Before you look: legs per segment?', ['One pair', 'Two pairs']]),
      st('E', 'E. Millipede', 120, 'They live in the same environment as centipedes but they feed mainly on decaying plant material. Each apparent segment is actually two fused segments, so millipedes can be distinguished by having two pairs of legs per segment. These animals are not as agile as centipedes and usually crawl slowly. Sketch a specimen.', ['Two pairs of legs per segment'], ['Before you look: legs per apparent segment?', ['One pair', 'Two pairs']])]],
    ['Crustacean', [
      st('F', 'F. Crustacea', 120, 'In addition to the crayfish, this class also includes crabs, shrimp, and lobsters. These members are mostly aquatic, have two pairs of antennae, and a pair of mandibles. Sketch one specimen on display but be able to recognize any of them as arthropods.', ['Two pairs of antennae', 'Mandibles'], ['Before you look: how many pairs of antennae?', ['One', 'Two']]),
      R('R2', 'Review: arthropods', 122, [
        ['What are the excretory organs in aquatic arthropods?', '~d66f043dfe', '150 (isopod reading, numbered 743)'],
        ['Compare gas exchange in an aquatic VS a terrestrial arthropod.', '~b6e6d1798f', '152 (isopod reading, numbered 745)'],
        ['Describe the circulatory system of arthropods.', '']])]],
    ['Isopod predictions', [
      { c: 'H', n: 'Hypotheses and predictions', p: 125, note: 'There is no single right answer. Saved in My Sheet.',
        a: [['What you know about isopods', 'When setting up your hypotheses/predictions for the investigations, think about what you have learned about terrestrial isopods: they live in decaying debris on the moist forest floor where they receive little sunlight. The independent variable is the variable that is changed by the scientist. The dependent variable is the variable that the scientist focuses on to see how it changes in response to the independent variable.', 'Got it']],
        q: ivdv(1, 'Investigation 1: Habitat Preference').concat(ivdv(2, 'Investigation 2: pH Preference'), ivdv(3, 'Investigation 3: Light Preference'), [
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
          { type: 'chi', head: 'Chi-square on the class data', say: ['Determine degrees of freedom and χ² table value. Assume p = 0.05.', 'Degrees of freedom can be calculated as the number of categories in the problem minus one.', 'If X² (calculated) is GREATER THAN X² (table), then we can REJECT the null hypothesis. If X² (calculated) is LESS THAN X² (table), then we ACCEPT the null hypothesis.'], page: 130 },
          { type: 'act', head: 'When you are finished', say: 'When finished with all tests: Place isopods in location determined by instructor for “used isopods”. We will not use the same isopods for more than one lab period per day.', btn: 'Isopods are put away' },
          { type: 'act', head: 'The write-up', say: 'Animal Behavior Lab Write-Up: (20 points) To be done on CANVAS: Due by the beginning of your lab period next week.', page: 131, btn: 'I know when it is due' }] }]]
  ]);

  function film(q) { return [q[0], q[1]]; }
  var CHAMBERS = ['2', '3', '4'];
  BK.week(11, '135–145', [
    ['Echinoderms', [
      st('A1', 'A1. Sea lily', 135, 'This class includes the sea lilies and feather stars. Make a sketch of this specimen (can be drawn horizontally).', ['Sea lily'], ['Before you look: what does a sea lily look like?', ['A flower', 'A cucumber', 'A ball']]),
      st('A2', 'A2. Sea cucumber', 135, 'The sea cucumbers have a flexible elongated body wall with many tiny embedded calcareous ossicles but with no spines or arms. The five-sided body is evident in the five rows of tube feet. Sketch a specimen on display (can be drawn horizontally).', ['Five rows of tube feet'], ['Before you look: does a sea cucumber have arms?', YN]),
      st('A3', 'A3. Sea star', 136, 'The sea stars (starfish) typically have five arms and a flexible skeleton of many calcareous plates. Their tube feet bear suckers. Sketch a specimen on display.', ['Five arms', 'Tube feet'], ['Before you look: do sea star tube feet have suckers?', YN]),
      st('A4', 'A4. Brittle star', 136, 'The brittle stars and basket stars have long arms that are distinct of the central disc unlike the sea stars. The members usually lack tube feet. Sketch a specimen.', ['Central disc', 'Long arms'], ['Before you look: how are the arms different from a sea star’s?', ['Distinct from the disc', 'Blended into the disc']]),
      st('A5', 'A5. Sea urchin or sand dollar', 136, 'The sea urchins and sand dollars have fused skeletal plates and are covered with movable spines. Sketch a representative.', ['Fused plates', 'Movable spines'], ['Before you look: can the spines move?', YN]),
      R('R1', 'Review: echinoderms', 137, [
        ['How does an endoskeleton differ from an exoskeleton with regard to growth?', ''],
        ['What type of symmetry does the larval form have?', '~4a7b7bfcd9', 135], ['What type of symmetry does the adult echinoderm have?', '~4b1d67585f', 135],
        ['Describe the water vascular system of echinoderms.', '~61e132e086', 135],
        ['Do echinoderms have cephalization?', ''], ['Do echinoderms have a brain?', '', 0, 'r4b'], ['Describe the nervous system of echinoderms.', '', 0, 'r4c'],
        ['Explain how a starfish can kill and eat a clam.', '']])]],
    ['Film worksheet', [{ c: 'FILM', n: '“Shape of Life”: Echinodermata', p: 138, note: 'Check your answer against the film. Saved in My Sheet.',
      a: [['Read first, then watch', '“Shape of Life” Movie Worksheet: Phylum Echinodermata', 'Start the film']],
      q: [['1', 'Which of the following Echinoderms has a 5-part tube?\na) Sea urchin\nb) Sea star\nc) Brittle star\nd) Pycnopodia\ne) Sea cucumber'], ['2', 'Which Echinoderm has a 5-part sphere?'],
        ['3', 'Instead of a brain, Echinoderms have a ______ that coordinates their five part plan.'], ['4', 'Sea urchins eat ______ not using their eyes but their sensory tube feet.'],
        ['5', 'Which of the below is the smallest echinoderm that catches prey by waving its feathery arms?\na) Brittle stars\nb) Sea stars\nc) Pycnopodia\nd) Sea cucumbers\ne) Sea urchins'],
        ['6', 'What is the name of the canals that help to push water through the arms of sea stars?'], ['7', '(TRUE or FALSE)? Sea stars have specialized tube feet to sense light and see images.'],
        ['8', 'What structure does a sea star insert into a mussel once it is able to find a gap?'], ['9', 'What ecological service does a sea cucumber provide?'],
        ['10', 'Which of the following set of characteristics best describes Pycnopodia?\na) Herbivore; <10 arms\nb) Predator; >10 arms\nc) Predator; > 20 arms\nd) Herbivore; > 20 arms\ne) Filter feeder; > 20 arms\nf) Filter feeder; < 10 arms']].map(film) }]],
    ['Frog outside', [{ c: 'B1', n: 'B1. Frog, outside', p: 139, g: ['Before you pick it up: how will you tell a male?', ['Swollen thumb pads', 'Longer legs', 'Darker skin']],
      a: [['Get a frog', 'Obtain a frog (Rana sp) from the instructor and complete the table that follows by observing the external features of this amphibian.', 'I have my frog'],
        ['Directional words', 'DORSAL: near or toward the back. VENTRAL: near or toward the belly. MEDIAL: near or toward the midline. LATERAL: near or toward the sides. ANTERIOR or CEPHALIC: near or toward the head end. POSTERIOR or CAUDAL: near or toward the tail end. SUPERFICIAL: on or near the surface. DEEP: away from the surface.', 'I can use them']],
      t: [T('External features', ['DESCRIPTION'], ['FRONT AND HIND FEET (Number of digits, webbing etc.)', 'EARS: What is the location?', 'EARS: What type do frogs have? outer pinna or tympanic membrane', 'MALE OR FEMALE? (predict—males have swollen thumb pads)', 'FROG SKIN (texture, thickness etc.)'], null, 139, 'CHARACTERISTIC')] }]],
    ['Frog organs', [
      { c: 'B2', n: 'B2. Frog mouth', p: 140, pal: 'tongue', g: ['Before you open the mouth: where is the tongue attached?', ['At the front', 'At the back']],
        a: [['Cut the jaw', ['Open the mouth by cutting directly back through the angle of the jaw on each side. Extend the cut caudally nearly to the shoulder. Pull the floor of the mouth ventrally, thereby exposing the buccal cavity and the pharynx (Figs. 3-1 and 3-2).', 'Walker, Dissection of the Frog, © 1967 and 1981 W. H. Freeman and Company'], 'The mouth is open', undefined, '155 (Frog Guide)'], ['Feel the teeth', 'Be sure to see and feel the vomerine and maxillary teeth of the frog. The buccopharyngeal cavity is kept free of debris by the continual movement of a sheet of mucus back in the esophagus.', 'I felt both kinds']],
        d: 'Make a sketch of your dissection. Label and have the instructor check and initial.', dh: 'Sketch your dissection', l: ['Vomerine teeth (if Rana spp.)', 'Esophagus', 'Glottis', 'Tongue', 'Maxillary teeth (if Rana spp.)', 'Eustachian tubes (auditory tubes)', 'Internal nostril', 'Opening to vocal sacs (if mature male; won’t see in young males or females)'],
        q: [['Teeth', 'What is the function of the teeth in Rana spp?', '~491969341b', '155 and 157 (Frog Guide)'], ['Glottis', 'What is the function of the glottis?', '~629766e6cc', '157 (Frog Guide)'], ['Tongue', 'How does the tongue function in obtaining food?', '~2298898071', '155 (Frog Guide)']],
        t: [{ type: 'act', head: 'Initials', say: 'Label and have the instructor check and initial.', btn: 'My sketch is initialed' }] },
      { c: 'B3', n: 'B3. Frog organs', p: 141, pal: 'blood', g: ['Before you open it: how many chambers does the frog heart have?', CHAMBERS],
        a: [['Open the body cavity', ['If the trunk has not been already skinned for the study of the muscles, make a longitudinal incision that is slightly to the left of the midventral line and extends from the pectoral to the pelvic girdle (Fig. 3-4). Now cut through the muscle layers of the abdominal wall in the same manner. Lift up the wall, find the large ventral abdominal vein on its inner surface, and carefully pull it away from the midventral line. Small tributaries draining the body wall will have to be destroyed. Cut across the middle of the ventral abdominal vein so that it can be pushed aside.', 'Walker, Dissection of the Frog, © 1967 and 1981 W. H. Freeman and Company'], 'The first cuts are made', undefined, '157 (Frog Guide)'], ['Open the flaps and pin them', ['Next, make transverse incisions through the skin and muscle just cranial to each hind leg, and caudal to each front leg. Continue the cuts to the back, and turn back the flaps of the body wall. The flaps may be pinned down in a dissecting pan. Finally, lift up the pectoral girdle, carefully free the structures that adhere to it, and make a longitudinal cut forward through it.', 'Walker, Dissection of the Frog, © 1967 and 1981 W. H. Freeman and Company'], 'It is open and pinned', undefined, '157 (Frog Guide)'],
          ['Open the stomach', 'The frog has a urinary bladder, but it is usually very difficult to see in the preserved specimen; it is a small, thin-walled sac located medially and ventral to the large intestine. The frog’s stomach should be cut longitudinally to observe the internal folds called rugae.', 'I see the rugae'],
          ['Look at the heart', 'The amphibian heart has three chambers, a single ventricle and two atria or auricles. Because the ventricle is a single chamber, there is some mixing of oxygen-rich blood that has returned from the lungs; there is a ridge present, however, that helps lessen the mixing.', 'I found the heart'],
          ['Sex your frog', 'Make sure to sex your frog and look at a frog of the opposite sex to see the reproductive organs.', 'I saw both sexes']],
        d: 'Make a sketch of your dissection. Label and have the instructor check and initial.', dh: 'Sketch your dissection', l: ['Liver', 'Gall bladder', 'Spleen', 'Kidney', 'Urinary bladder', 'Stomach', 'Lung', 'Small intestine', 'Fat body', 'Heart', 'Pancreas', 'Large intestine (colon)', 'Testes (if male)', 'Ovaries (if female)', 'Cloaca'],
        t: [T('Optional study table', ['Shape, color and location'], ['Tongue (attachment) and Glottis', 'Teeth (two types)', 'Liver & Gall Bladder', 'Heart (Number of chambers)', 'Stomach', 'Pancreas', 'Small intestine', 'Large intestine (colon)', 'Lungs', 'Spleen', 'Urinary Bladder', 'Ovaries (oviducts)', 'Testes', 'Kidneys', 'Cloaca', 'Fat bodies'], 'Below is an OPTIONAL table for you to fill out as you dissect your frog. It is a good study aid for the exam.', 142, 'Organ'),
          { type: 'act', head: 'Initials', say: 'Label and have the instructor check and initial.', btn: 'My sketch is initialed' }] }]],
    ['Frog tissues', [
      st('B4a', 'B4a. Frog skin', 143, 'Make a sketch of a frog skin set up on demonstration: Frog skin, x.s.', ['Epidermis (use a bracket)', 'Dermis (use a bracket)', 'Poison glands', 'Mucus glands', 'Pigment cells'], ['Before you look: which glands lie deeper?', ['Poison glands', 'Mucus glands']], {
        a: [['Go to the side counter', 'You will now examine three slides of frog tissues from the microscopes set-up on the side counter.', 'I am at the counter']],
        q: [['Poison glands', 'Why would poison glands be located so much deeper in the skin than mucous glands? (Hint: Think about usage and energy spent by the organism).', '~1de85e7592', 143]] }),
      st('B4b', 'B4b. Frog lung', 143, 'Make a sketch of a frog lung set up on demonstration:', ['Outer respiratory surface', 'Large air chambers (formed by internal partitions)'], ['Before you look: does a frog lung have alveoli?', YN]),
      st('B4c', 'B4c. Frog blood', 144, 'Make a sketch of a frog blood set up on demonstration:', ['Erythrocytes (RBCs)', 'Leukocytes (WBCs)'], ['Before you look: do frog red blood cells have a nucleus?', YN])]],
    ['Chordates', [
      { c: 'C1', n: 'C1. Urochordata', p: 144, a: [['Observe the tunicates', 'These tunicates exhibit chordate characteristics in their simplest form. Their common name is “sea squirts” because they expel water from their siphons when disturbed. The larval tunicate has the chordate form but loses these features as an adult. Observe the specimens on display.', 'I saw them']] },
      { c: 'C2', n: 'C2. Vertebrata', p: 144, g: ['Before you look: which class has seven gill slits near the head?', ['Agnatha', 'Chondrichthyes', 'Osteichthyes']], a: [['Find all seven classes', 'Observe the seven classes on display.', 'Found all seven', ['Agnatha - sea lampreys; they have seven gill slits near head', 'Chondrichthyes - cartilaginous fish; the sharks, skates, rays', 'Osteichthyes - bony fish; most fish belong in this class', 'Amphibia - includes frogs, toads, salamanders, newts', 'Reptilia - includes turtles, lizards, snakes, alligators, crocodiles', 'Aves - birds', 'Mammalia - members show great diversity']]] },
      R('R2', 'Review: chordates', 145, [
        ['How many chambers does the fish heart have?', ''], ['How many chambers does the frog heart have?', '~645f5c43a2', 141], ['How many chambers does the bird heart have?', ''], ['How many chambers does the mammal heart have?', ''],
        ['Which two vertebrate classes are considered to be endothermic?', ''], ['What does it mean for an animal to be endothermic?', '', 0, 'r10b'],
        ['Regarding circulation and gas exchange, compare and contrast double circulation VS single circulation.', ''],
        ['Why are gills unsuitable for an animal living on land?', ''],
        ['Name the two types of teeth of the frog:', '~b16f425be2', 140],
        ['Are frogs considered herbivores or carnivores?', '~4879e57ba3', "155 and 157 (Frog Guide)"], ['Are a frog’s teeth used for ripping and tearing?', '~1dd359635f', "155 and 157 (Frog Guide)", 'r14b'], ['How does a frog eat?', '~29bf0a3c7c', "155 and 157 (Frog Guide)", 'r14c'],
        ['What is the function of the gall bladder?', '~6d00bf4299', '160 (Frog Guide)'],
        ['What four surfaces does the frog utilize for gas exchange?', '~47cedfbe35', 143],
        ['The poison glands and pigment cells can provide the same function for the frog. What is this function?', '~5e4dada326', 143]])]]
  ]);
})();
