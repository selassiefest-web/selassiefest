/* Week 11 In-Lab (manual pages 135–145). Text in say / questions is the lab manual's own wording. */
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

  function film(q) { return [q[0], q[1]]; }
  var CHAMBERS = ['2', '3', '4'];
  BK.week(11, '135–145', [
    ['Echinoderms', [
      st('A1', 'A1. Sea lily', 135, 'Class Crinoidea. This class includes the sea lilies and feather stars. Make a sketch of this specimen (can be drawn horizontally).', ['Sea lily'], ['Before you look: what does a sea lily look like?', ['A flower', 'A cucumber', 'A ball']]),
      st('A2', 'A2. Sea cucumber', 135, 'Class Holothuroidea. The sea cucumbers have a flexible elongated body wall with many tiny embedded calcareous ossicles but with no spines or arms. The five-sided body is evident in the five rows of tube feet. Sketch a specimen on display (can be drawn horizontally).', ['Five rows of tube feet'], ['Before you look: does a sea cucumber have arms?', YN]),
      st('A3', 'A3. Sea star', 136, 'Class Asteroidea. The sea stars (starfish) typically have five arms and a flexible skeleton of many calcareous plates. Their tube feet bear suckers. Sketch a specimen on display.', ['Five arms', 'Tube feet'], ['Before you look: do sea star tube feet have suckers?', YN]),
      st('A4', 'A4. Brittle star', 136, 'Class Ophiuroidea. The brittle stars and basket stars have long arms that are distinct of the central disc unlike the sea stars. The members usually lack tube feet. Sketch a specimen.', ['Central disc', 'Long arms'], ['Before you look: how are the arms different from a sea star’s?', ['Distinct from the disc', 'Blended into the disc']]),
      st('A5', 'A5. Sea urchin or sand dollar', 136, 'Class Echinoidea. The sea urchins and sand dollars have fused skeletal plates and are covered with movable spines. Sketch a representative.', ['Fused plates', 'Movable spines'], ['Before you look: can the spines move?', YN]),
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
          ['Open the stomach', 'The frog’s stomach should be cut longitudinally to observe the internal folds called rugae. Also look for the urinary bladder. It is usually very difficult to see in the preserved specimen: a small, thin-walled sac located medially and ventral to the large intestine.', 'I see the rugae'],
          ['Look at the heart', 'The amphibian heart has three chambers, a single ventricle and two atria or auricles. Because the ventricle is a single chamber, there is some mixing of oxygen-rich blood that has returned from the lungs; there is a ridge present, however, that helps lessen the mixing.', 'I found the heart'],
          ['Sex your frog', 'Make sure to sex your frog and look at a frog of the opposite sex to see the reproductive organs.', 'I saw both sexes']],
        d: 'Make a sketch of your dissection. Label and have the instructor check and initial.', dh: 'Sketch your dissection', l: ['Liver', 'Gall bladder', 'Spleen', 'Kidney', 'Urinary bladder', 'Stomach', 'Lung', 'Small intestine', 'Fat body', 'Heart', 'Pancreas', 'Large intestine (colon)', 'Testes (if male)', 'Ovaries (if female)', 'Cloaca'],
        t: [T('Optional study table', ['Shape, color and location'], ['Tongue (attachment) and Glottis', 'Teeth (two types)', 'Liver & Gall Bladder', 'Heart (Number of chambers)', 'Stomach', 'Pancreas', 'Small intestine', 'Large intestine (colon)', 'Lungs', 'Spleen', 'Urinary Bladder', 'Ovaries (oviducts)', 'Testes', 'Kidneys', 'Cloaca', 'Fat bodies'], 'Below is an OPTIONAL table for you to fill out as you dissect your frog. It is a good study aid for the exam. Be as specific as possible (use terms such as caudal, ventral).', 142, 'Organ'),
          { type: 'act', head: 'Initials', say: 'Label and have the instructor check and initial.', btn: 'My sketch is initialed' }] }]],
    ['Frog tissues', [
      st('B4a', 'B4a. Frog skin', 143, 'Make a sketch of a frog skin set up on demonstration: Frog skin, x.s.', ['Epidermis (use a bracket)', 'Dermis (use a bracket)', 'Poison glands', 'Mucus glands', 'Pigment cells'], ['Before you look: which glands lie deeper?', ['Poison glands', 'Mucus glands']], {
        a: [['Go to the side counter', 'You will now examine three slides of frog tissues from the microscopes set-up on the side counter.', 'I am at the counter'], ['Find the skin layers', 'The upper layer is the epidermis. Pigment cells are at the bottom of it. Mucus glands are in the dermis. Poison glands are larger and located deep in the dermis.', 'I found them']],
        q: [['Poison glands', 'Why would poison glands be located so much deeper in the skin than mucous glands? (Hint: Think about usage and energy spent by the organism).', '~1de85e7592', 143]] }),
      st('B4b', 'B4b. Frog lung', 143, 'Make a sketch of a frog lung set up on demonstration:', ['Outer respiratory surface', 'Large air chambers (formed by internal partitions)'], ['Before you look: does a frog lung have alveoli?', YN], { a: [['Check the lung facts', 'Frog lungs are small sacs. The outer surface is the primary respiratory surface. Internal partitions form large air chambers. They do not have alveoli (microscopic air sacs), which mammalian lungs have.', 'I am looking at it']] }),
      st('B4c', 'B4c. Frog blood', 144, 'Make a sketch of a frog blood set up on demonstration:', ['Erythrocytes (RBCs)', 'Leukocytes (WBCs)'], ['Before you look: do frog red blood cells have a nucleus?', YN], { a: [['Check the blood facts', 'Frog red blood cells differ from mammalian ones because they are nucleated. White blood cells (leukocytes) function in immunity.', 'I am looking at it']] })]],
    ['Chordates', [
      { c: 'C1', n: 'C1. Urochordata', p: 144, a: [['Observe the tunicates', 'These tunicates exhibit chordate characteristics in their simplest form. Their common name is “sea squirts” because they expel water from their siphons when disturbed. The larval tunicate has the chordate form but loses these features as an adult. Observe the specimens on display.', 'I saw them']] },
      { c: 'C2', n: 'C2. Vertebrata', p: 144, g: ['Before you look: which class has seven gill slits near the head?', ['Agnatha', 'Chondrichthyes', 'Osteichthyes']], a: [['Find all seven classes', 'Observe the seven classes on display on the side counter. You do not need to sketch them. Recognize any specimen on display as a chordate.', 'Found all seven', ['Agnatha - sea lampreys; they have seven gill slits near head', 'Chondrichthyes - cartilaginous fish; the sharks, skates, rays', 'Osteichthyes - bony fish; most fish belong in this class', 'Amphibia - includes frogs, toads, salamanders, newts', 'Reptilia - includes turtles, lizards, snakes, alligators, crocodiles', 'Aves - birds', 'Mammalia - members show great diversity']]] },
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
