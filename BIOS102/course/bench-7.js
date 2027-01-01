/* Weeks 7, 8 and 9 In-Lab (manual pages 81–116). Text in say / questions is the lab manual's own wording. */
(function () {
  'use strict';
  var R = BK.review;
  function st(c, n, p, say, labels, g, more) {
    var s = { c: c, n: n, p: p, g: g, a: [['Set up', say, 'I am looking at it']], d: say, l: labels };
    for (var k in more || {}) s[k] = more[k];
    return s;
  }
  var YN = ['Yes', 'No', 'I am not sure'];
  var CLASS = 'What sponge class (Calcarea, Hexactinellida or Demospongiae) would have ';

  BK.week(7, '81–92', [
    ['Sponge body', [
      st('A1a', 'A1. Grantia, 40X and 100X', 82, 'Grantia, x.s. Observe at total magnification of 40X and 100X and sketch the overall shape.', ['Spongocoel', 'Incurrent canals', 'Inner lining of collar cells'], ['Before you look: does a sponge have a mouth?', YN]),
      st('A1b', 'A1. Grantia, 400X', 82, 'Then select a good radial canal and sketch a portion of the circular wall at a total magnification of 400X to see better detail of the collar cells.', ['Radial canal with collar cell'], ['Before you look: what do the collar cells do?', ['Move water and catch food', 'Digest rock']]),
      st('A2', 'A2. Calcium carbonate spicules', 82, 'Calcium carbonate spicules w.m. Locate the prepared slide and sketch at a total magnification of 100x. (You will need to decrease the light intensity to see these spicules).', ['Monaxons (pointed at both ends)', 'Triradiates (Y-shaped)'], ['Before you look: what are spicules for?', ['Skeleton', 'Feeding']], {
        q: [['Which class?', CLASS + 'calcium carbonate for its exoskeleton? (Hint: It’s all in the name....)', '~c7116b88ef', 83]] }),
      st('A3', 'A3. Spongin', 82, 'Spongin (protein fibers teased apart). Find the demonstration microscope with this slide and sketch specimen.', ['Spongin fibers'], ['Before you look: is spongin mineral or protein?', ['Mineral', 'Protein']], {
        q: [['Which class?', CLASS + 'spongin for its exoskeleton? (Hint: It’s all in the name....)', '~71d4138712', 82]] })]],
    ['Sponge classes', [
      st('A4', 'A4. Class Calcarea', 83, 'Sketch a specimen for each class; only one example of each class is required but you should be able to recognize any of the specimens on display as members of this phylum.', ['Calcarea specimen'], ['Before you look: what is its skeleton made of?', ['Calcium carbonate', 'Glass', 'Spongin']]),
      st('A5', 'A5. Class Hexactinellida', 83, 'Sketch the entire sponge shape as well as a view through the stereomicroscope. This sponge class has silica (glass) as the material that primarily composes its exoskeleton.', ['Entire sponge shape', 'View through the stereomicroscope'], ['Before you look: what is its skeleton made of?', ['Calcium carbonate', 'Glass', 'Spongin']]),
      st('A6', 'A6. Class Demospongiae', 83, 'Sketch a specimen for each class; only one example of each class is required.', ['Demospongiae specimen'], ['Before you look: which class holds most bath sponges?', ['Demospongiae', 'Calcarea']]),
      R('R1', 'Review: sponges', 84, [
        ['Contrast the terms Parazoa and Eumetazoa.', '~18f771baaa', 81],
        ['Explain how the two types of symmetry can be advantageous for various animals.', '~654e0aaee8'],
        ['Name the three germ layers.', '~53e0ed4e2b', "87 and 135"], ['Give an example of an organ or system derived from each germ layer.', '~1aa391a212', "87 and 135", 'r2b'],
        ['What is the importance of having a body cavity?', '~f48a1a86c7', '157 (Frog Guide)'],
        ['Where are the choanocytes (or collar cells) located? Discuss the important functions of these cells for the sponge.', '~ffc770fc9d', 81],
        ['What are the functions of the amoebocytes?', '~b889a40138', 81],
        ['Describe sexual reproduction in sponges. Include in your answer how cross fertilization is accomplished.', '~2e6287e9ca', 81],
        ['Are sponges capable of asexual reproduction?', '~05663a33b5', 81], ['How do sponges reproduce asexually?', '~3a2ed7c773', 81, 'r7b'],
        ['How do sponges perceive stimuli?', '~22f103ad49', 81]], [85, 5])]],
    ['Hydra', [
      st('7.2.1', '7.2.1 Relaxed Hydra', 86, 'A relaxed Hydra with tentacles outstretched.', ['Gastrovascular cavity', 'Mouth', 'Tentacles', 'Basal disc'], ['Before you look: is Hydra a polyp or a medusa?', ['Polyp', 'Medusa']], {
        a: [['Do not bump the scope', 'Find the stereomicroscopes with living Hydra. Go to the scope for C1. Do not bump it, as this will startle the animal.', 'I am at C1 and did not bump it']] }),
      { c: '7.2.2', n: '7.2.2 Startled Hydra', p: 86, pal: 'hydra', g: ['Before you move the dish: what will Hydra do?', ['Shorten and pull in', 'Stretch longer', 'Nothing']],
        a: [['Gently disturb it', 'Gently move the dish for C2 to disturb the Hydra.', 'I moved the dish gently']],
        d: 'A startled Hydra; sketch and describe how it reacts.', l: ['Startled Hydra'], q: [['Describe it', 'A startled Hydra; sketch and describe how it reacts.']] },
      st('7.2.3', '7.2.3 Hydra cross section', 87, 'Hydra x.s. Sketch the overall shape at low power and then a portion of the wall at 400X.', ['Epidermis (from ectoderm)', 'Mesoglea', 'Gastrodermis (from endoderm)', 'Gastrovascular cavity'], ['Before you look: how many germ layers does a cnidarian have?', ['Two', 'Three']]),
      st('7.2.4', '7.2.4 Hydra budding', 87, 'Hydra budding, w.m. Locate the demonstration stereomicroscope that shows a formed bud.', ['Parent', 'Bud'], ['Before you look: is budding sexual or asexual?', ['Sexual', 'Asexual']]),
      st('7.2.5a', '7.2.5a Male Hydra', 87, 'Locate the slide that has a mount of both a female and male Hydra x.s. Male Hydra, x.s.', ['Gastrovascular cavity', 'Body wall', 'Testis'], ['Before you look: what does the testis make?', ['Sperm', 'Eggs']]),
      st('7.2.5b', '7.2.5b Female Hydra', 87, 'Female Hydra, x.s.', ['Gastrovascular cavity', 'Body wall', 'Ovary'], ['Before you look: how many eggs does the ovary produce?', ['One', 'Hundreds']])]],
    ['Obelia', [
      st('7.2.6', '7.2.6 Obelia polyps', 88, 'Obelia polyps (colony with two types of polyps). Locate both types of polyps and sketch one good example of each type. (100X magnification)', ['Feeding polyp (hydranth) (use bracket)', 'Tentacles', 'Reproductive polyp (gonangium) (use bracket)', 'Medusa buds'], ['Before you look: will the two kinds of polyp look alike?', YN]),
      st('7.2.7', '7.2.7 Obelia medusa', 88, 'Obelia medusa 100X. Slide shows side-view of this jellyfish type form.', ['Tentacles', 'Mouth (shown pulled away from body)', 'Gastrovascular cavity (GVC)'], ['Before you look: does the medusa reproduce sexually?', YN])]],
    ['Jellies and anemones', [
      st('7.2.8', '7.2.8 Physalia', 88, 'A third example (besides Hydra and Obelia) from the Class Hydrozoa is the well known Physalia (Portuguese Man-of-War). Study the jars available and sketch one of these small representatives.', ['Gas-filled sac', 'Tentacles'], ['Before you look: is it one animal or a colony?', ['One animal', 'A colony']]),
      st('7.2.9', '7.2.9 Aurelia', 89, 'Class Scyphozoa - - these members are called jellyfish because they have primarily the medusa body form and very few polyp forms. The genus Aurelia is the representative animal. Sketch below.', ['Aurelia'], ['Before you look: which body form is main here?', ['Medusa', 'Polyp']]),
      st('7.2.10', '7.2.10 Class Anthozoa', 89, 'Class Anthozoa - - these members are polyps (no medusa forms); some are colonial like the corals and some are solitary like the sea anemones. Sketch a representative animal below.', ['Anthozoan polyp'], ['Before you look: does this class have a medusa?', YN]),
      R('R2', 'Review: cnidarians', 90, [
        ['How does Hydra feed? (Make sure to include nematocysts in answer)', '~fe32fd56aa', 86],
        ['What type of body symmetry does this phylum have?', '~03be49e14f', 79], ['Describe locomotion in the medusa body plan.', '~654e0aaee8'],
        ['Describe asexual reproduction in Hydra.', '~2aa05961c4', 87],
        ['What triggers sexual reproduction?', '~654e0aaee8'],
        ['What are the two functions of the gastrovascular cavity in Cnidarians?', '~d429c846c3', 86],
        ['How does a hydrostatic skeleton function?', '~db88c6d9d2', 86], ['How can Hydra elongate its body?', '~f27fdee805', 86, 'r15b'],
        ['Describe the nervous system in Hydra.', '~9aa716259d', 86]], [91, 6])]],
    ['Film worksheet', [{ c: 'FILM', n: '“Shape of Life”: Cnidaria', p: 92, note: 'Check your answer against the film. Saved in My Sheet.',
      a: [['Read first, then watch', '“Shape of Life” Movie Worksheet: Phylum Cnidaria', 'Start the film']],
      q: [['1', 'The first animal phyla to do movement was Cnidaria. (TRUE or FALSE)?'], ['2', 'A medusa form of a Cnidaria is (FREE-FLOATING or STATIONARY)'], ['2, polyp', 'A polyp form of a Cnidarian is (FREE-FLOATING or STATIONARY)', '', 0, 'q2polyp'],
        ['3', 'What are the structures that Cnidarian have that allow them to contract/constrict their muscles?'], ['4', 'Cnidarians were the first animals to develop ______ that could reach out and perceive the world.'],
        ['5', 'The Cnidarian, Praya is made up of the two basic shapes-medusa and polyp. (TRUE or FALSE)?'], ['6', 'Animals don’t have to be near the predator/prey/competitor to release their nematocysts. (TRUE or FALSE)?'],
        ['7', 'How many sets of muscles do Cnidarian have?'], ['8', 'Cnidarians were the first animals to swim in the ocean? (TRUE or FALSE)?'],
        ['9', 'What is the function of the nematocysts?\na) They are projectiles loaded with poison that pierce their target full of poison.\nb) They are used for sensation.\nc) They are used to fight off predators by changing to warning colors.\nd) They are used to contract muscles.'],
        ['10', 'How did Stomphia (sea anemone) get away from its predator—the starfish?\na) It burrows itself in the sand to hide.\nb) It tickles the starfish to distract it.\nc) It blows area in the direction of the starfish to distract it.\nd) It frees itself from the rock and swims away.']] }]]
  ]);

  var CUT = [
    ['Get a worm, look outside', 'Obtain an earthworm from the instructor and examine the external features.', 'I have my worm', null, 102]
  ];
  BK.week(8, '95–107', [
    ['Planaria', [
      { c: 'A1a', n: 'A1a. Living Planaria', p: 95, g: ['Before you watch: will it move faster with the light on or off?', ['Light on', 'Light off']],
        a: [['Get one', 'With your partner, obtain a living Dugesia (Planaria) in a Petri dish and take it back to your desk.', 'It is at my desk'], ['Watch it move', 'Using the dissecting microscope, notice their morphology and how they move by positioning the animal in the center of the dish and following its movement.', 'I watched it move']],
        d: 'Next, make a sketch of this animal.', l: ['Eyespots', 'Auricles (lateral lobes of head)', 'Pharynx region (bracket)'],
        q: [['1. Movement', 'Describe how does the Planaria moves.'], ['2. Light', 'Does it move faster or slower with the light on? (circle one).'], ['2. Light: why', 'What is a possible reason the light changed how the Planaria moved?', '', 0, 'q2why'], ['4. Feeding', 'Finally put a pinch of boiled egg in with the Planaria. Does it eat?'], ['4. Feeding: how', 'If your Planaria ate the egg, how did it feed?', '', 0, 'q3how']],
        t: [{ type: 'act', head: 'Return it', say: 'When done with this section, please return the Planaria to the appropriate jar labeled “Used Planaria.”', btn: 'Planaria returned' }] },
      st('A1b', 'A1b. Stained Planaria', 96, 'Use a stereoscope to examine a slide of a Planaria, w.m. which has been stained to show the branches of the gastrovascular cavity (GVC).', ['Head region (use a bracket)', 'Eye spots', 'Branches of GVC', 'Auricle', 'Pharynx region (bracket)', 'Mouth opening'], ['Before you look: is the mouth on the head?', YN])]],
    ['Tapeworms', [
      st('A2a', 'A2a. Echinococcus', 96, 'Echinococcus, w.m. - - an adult miniature tapeworm (an intestinal parasite of dogs). Find the four regions (they develop in order)', ['Scolex (head region with suckers)', 'One immature segment', 'One mature segment', 'One gravid segment (with ripe eggs)'], ['Before you look: does a tapeworm have a mouth?', YN], {
        a: [['Choose the lens', 'For the following two slides, use the 4X lens of the compound microscope or the highest magnification of the stereoscope.', 'Lens is set'], ['Find the regions', 'Find the four regions (they develop in order)', 'I found all four']] }),
      st('A2b', 'A2b. Taenia scolex', 96, 'A scolex of Taenia (intestinal parasites of humans who ingest infected meat)', ['Suckers', 'Rostellum with hooks'], ['Before you look: what are the hooks for?', ['Holding on to the gut', 'Chewing food']]),
      R('R1', 'Review: flatworms', 97, [
        ['Planarians are carnivorous. How do they feed?', '~8c3b733df8'], ['Where are the mouth and pharynx of a planarian located?', '~8c3b733df8', 0, 'r0b'], ['Why is the location of the planarian mouth unusual for a bilaterally symmetrical animal?', '~8c3b733df8', 0, 'r0c'],
        ['Describe gas exchange in flatworms.', '~d731d65573'], ['Describe circulation in flatworms.', '~d731d65573', 0, 'r1b'], ['Why is it important for flatworms to be flat?', '~d731d65573', 0, 'r1c'],
        ['Describe how flatworms dispose of nitrogenous waste.', '~aeefa197e1'],
        ['Describe the reproductive capabilities of tapeworms (include number of offspring).', '~cf8cfbf3bf', 96],
        ['Describe the nervous system of flatworms.', '~b45959bad1'], ['Why is it advantageous to have a head or an anterior end (cephalization)?', '~b45959bad1', 0, 'r4b'],
        ['Describe the “eyes” of Planaria.', '~a1418a38df'], ['Do planarians actually see images?', '~a1418a38df', 0, 'r5b'],
        ['What is the function of the auricles (lateral flaps) seen in the anterior end of Planaria?', '~a4be8959b4'],
        ['Why is there a dichotomy (contrast) between the number of germ layers and acoelomate characteristics of Platyhelminthes?', '~fa926e056a', 95],
        ['For what evolutionary purpose is the Planarian mouth located in the middle of its body?', '']], [98, 5])]],
    ['Roundworms', [
      st('B1', 'B1. Trichinella', 99, 'Trichinella - causes trichinosis; the larvae are encysted in skeletal muscle. Look at 100X for coiled larvae which haven’t been cut up into pieces and then sketch at 400X.', ['Infected muscle tissue', 'Coiled larvae (encysted)'], ['Before you look: which tissue hides the larvae?', ['Muscle', 'Blood', 'Skin']]),
      st('B2', 'B2. Hookworm', 99, 'Ancylostoma - hookworm (only anterior end on demonstration)', ['Mouth', 'Cutting plates (teeth) - focus to see clearly'], ['Before you look: what is the main risk of hookworm?', ['Anemia', 'Fever']], {
        t: [{ type: 'ask', id: 'hook', head: 'Where hookworm lives', q: 'Which organ of the host does hookworm live in?',
          check: '~9e47865651',
          key: ['~c4308f6260~99'] },
          { type: 'ask', id: 'hookb', head: 'Why anemic', q: 'Why does hookworm make the host anemic?',
          check: '~477e256a1e',
          key: ['~5fd2ebb982~99'] }] }),
      st('B3', 'B3. Whipworm', 100, 'Trichuris trichiura — Human whipworm. Intestine is located adjacent to uterus with eggs. Look at total magnification of 40x. (Skinny whip end is the “head”)', ['Head', 'Intestine', 'Eggs', 'Tail'], ['Before you look: which end is the head?', ['The skinny end', 'The thick end']], {
        t: [{ type: 'ask', id: 'whip', head: 'How whipworm feeds', q: 'Which organ does whipworm infect?',
          check: '~83cc0d5ba8',
          key: ['~25a0095e95~100'] },
          { type: 'ask', id: 'whipb', head: 'What it eats', q: 'What does whipworm feed on instead of blood?',
          check: '~142b1ffc44',
          key: ['~e25e455647~100'] }] }),
      st('B4', 'B4. Pinworm', 100, 'Enterobius vermicularis — Human pinworm. Look at total magnification of 40x (Pointy “pin” is the tail end)', ['Head', 'Tail'], ['Before you look: which end is pointed?', ['Tail', 'Head']], {
        t: [{ type: 'ask', id: 'pin', head: 'Where pinworm goes', q: 'Where does a female pinworm full of eggs go to release them?',
          check: '~404cfc0061',
          key: ['~bb8659fe20~100'] },
          { type: 'ask', id: 'pinb', head: 'What the eggs get', q: 'What do pinworm eggs get where the female releases them?',
          check: '~710a5cb65d',
          key: ['~ebaaa81590~100'] }] }),
      R('R2', 'Review: roundworms', 100, [
        ['What are the advantages of a complete digestive tract with a separate entrance and exit?', ''],
        ['Roundworms have a body cavity called a pseudocoel. How does it differ from a true coelom?', '~468708603f', "86, 99 and 111"], ['What does a hydrostatic skeleton mean?', '~72d83f3dc8', "86, 99 and 111", 'r10b'],
        ['Why do these worms move by thrashing, whip-like motions instead of like earthworms that have the ability to lengthen and shorten their body?', ''],
        ['Nematodes lack a circulatory system. How are nutrients transported in this organism?', ''],
        ['Discuss reasons why members of this phylum are of great ecological importance.', '~afb45af19e', 99],
        ['Describe how humans become infected with Trichinella spiralis.', '~9837a3a688', 99]], [101, 2])]],
    ['Earthworm', [
      { c: 'C-I', n: 'I. Earthworm outside', p: 102, pal: 'pear', g: ['Before you touch it: where will you feel bristles?', ['Ventral side', 'Dorsal side']],
        a: CUT.concat([['Look and feel', 'Note the segmentation and the smooth epidermis and cuticle (no parapodia). Gently rub your fingers on the ventral surface to feel the short bristle-like setae. Examine these setae as well as the mouth and the preceding fleshy lobe called the prostomium. The anus is at the posterior end; note the absence of a distinct head.', 'I felt the setae'], ['Find the ducts', 'Also locate the male sperm ducts on the ventral surface of segment XV and the less conspicuous female oviducts located in segment XIV.', 'I found the ducts']]),
        d: 'Sketch the external morphology of the earthworm, Lumbricus', l: ['Prostomium', 'Mouth', 'Clitellum (if present)', 'Anus', 'Sperm ducts', 'Oviducts'] },
      { c: 'C-D', n: 'Earthworm dissection', p: 103, pal: 'blood', g: ['Before you cut: which side goes up?', ['Dorsal (darker)', 'Ventral (lighter)']],
        a: [['Pin it', 'To begin the dissection, place the earthworm off-center in your dissecting tray and pin the specimen with the dorsal side up (usually the darker colored side). Place one pin as far anteriorly as possible to avoid the tiny brain and another at the posterior end.', 'Two pins are in'],
          ['Cut shallow', 'Starting in the middle of the length, puncture the body wall slightly to one side of the dorsal midline with the tip of your scissors. Make a long incision toward the mouth and also toward the anus. Be very careful to keep the scissors shallow to avoid damaging the internal organs. Cut to the side of the large dorsal blood vessel to avoid severing it.', 'The cut is made'],
          ['Open the wall', 'Hold the epidermis up with forceps to avoid cutting too deeply, especially in the region of the five aortic arches in the anterior third of the worm. Use your sharp probe to gently break the septa from the body wall and pin (45° angle) the wall open. Note the large body cavity, the coelom that is divided into compartments by the septa.', 'It is pinned open'],
          ['Circulatory', 'The earthworm has red blood due to the presence of hemoglobin. If you didn’t accidentally cut too deeply, you should see blood within the hearts (five aortic arches) that loop around the esophagus. Use the dissecting microscope to observe.', 'I found the hearts'],
          ['Digestive', 'The digestive tract is a straight tube that begins at the mouth and buccal cavity. This connects to the muscular pharynx and then the esophagus which passes under the hearts and seminal vesicles to connect with the crop, a food storage area. The crop connects to the muscular gizzard which grinds the food before it is passed to the long intestine for digestion and absorption. Undigested materials pass out the anus.', 'I traced the gut'],
          ['Excretory', 'Each segment except the first three or four and the last contain a pair of tubular excretory organs, the nephridia. Look in the compartments lateral to the intestine to see these tiny whitish tubes floating in the watery fluid. Use a probe and the dissecting microscope to help locate these small structures.', 'I found nephridia'],
          ['Reproductive', 'Find the large seminal vesicles (storage sacs in which the sperm mature and are stored until copulation) and the smaller, round seminal receptacles (these receive sperm from another earthworm during copulation and later are used to fertilize the eggs.)', 'I found both'],
          ['Nervous', 'Start by looking dorsal and anterior to the pharynx. You may need to pin it open more to be able to see the two large ganglia that constitute the bi-lobed brain. Use the dissecting microscope to examine the ganglia. There are nerves called the circumpharyngeal connectives (which are difficult to see) that pass laterally and ventrally to join beneath the pharynx to form the ventral nerve cord. Locate the ventral nerve cord beneath the intestine where it extends posteriorly close to the ventral blood vessel.', 'I found brain and cord', null, 104]],
        d: 'Make a detailed sketch of your dissection and label. Have the instructor check and initial your finished sketch.', dh: 'Sketch your dissection', l: ['Mouth', 'Pharynx', 'Esophagus', 'Crop', 'Intestine', 'Aortic arches (5) or hearts', 'Nephridia (in each segment)', 'Intersegmental septa', 'Anus', 'Seminal vesicles', 'Seminal receptacles', 'Brain (two ganglia)', 'Gizzard', 'Ventral nerve cord'],
        t: [{ type: 'act', head: 'Initials', say: 'Have the instructor check and initial your finished sketch.', page: 104, btn: 'My sketch is initialed' }] },
      st('C-II', 'II. Earthworm cross section', 105, 'Locate a slide of an earthworm, x.s. and observe with a microscope at your desk. Be sure to adjust the mirror of the scope for a white background. Make sure that the dorsal side of the worm is up (look for the dark red circle—dorsal blood vessel).', ['Intestine', 'Lumen of intestine', 'Nephridia', 'Circular muscles (found in body cavity; not just intestinal)', 'Longitudinal muscles', 'Dorsal blood vessel'], ['Before you look: what is the dark red circle at the top?', ['Dorsal blood vessel', 'Nerve cord']]),
      { c: 'C-III', n: 'III. Earthworm model', p: 105, g: ['Before you touch the model: can you point to the gizzard?'],
        a: [['Find each number: digestive', 'You should know the following parts of the earthworm model:', 'Found them all', ['#6 Mouth', '#8 Pharynx', '#9 Esophagus', '#11 Crop', '#12 Gizzard', '#13 Intestine', '#15 Anus']],
          ['Vessels, nerves and more', null, 'Found them all', ['#16 Nephridium', '#18 Dorsal vessel', '#19 Ventral vessel', '#23 Hearts (showing 2 of 5)', '#25 “Brain”', '#26 Circumpharyngeal connectives', '#27 Nerve Cord', '#34 Clitellum']]] }]],
    ['Leech and marine worm', [
      st('C-IV', 'IV. Leech', 105, 'These are the leeches. They are not as distinctly segmented and have suckers at both ends that hold prey. Sketch a specimen on display.', ['Sucker at each end'], ['Before you look: how many suckers?', ['One', 'Two']]),
      st('C-V', 'V. Marine worm', 106, 'All the segments have a pair of lateral appendages called parapodia that are absent in the other classes; they also have a large number of setae. Carefully observe the parapodia. Sketch a specimen on display.', ['Parapodia', 'Setae'], ['Before you look: which class has parapodia?', ['Polychaeta (Errantians)', 'Earthworms']]),
      R('R3', 'Review: annelids', 106, [
        ['Discuss the two evolutionary adaptations that are present in this phylum.', '~91760920e7', 102],
        ['Explain how locomotion occurs for earthworms.', '~1b42573fff', '102 and 105'],
        ['Why is the earthworm’s blood red while a clam’s blood is clear?', '~7c077e6006', 103], ['How does blood circulate in the earthworm’s closed circulatory system?', '~95a20bc08d', 103, 'r17b'],
        ['Describe reproduction in the earthworm.', '~26dab12a59', 102],
        ['In class Errantians, you observed parapodia in marine worms. Discuss the functions of these structures.', ''],
        ['Describe gas exchange (respiration) in the earthworm.', ''],
        ['Leeches (Class Sedentarian) secrete a substance called hirudin after biting their host. What is the purpose of hirudin?', ''],
        ['Why can leeches go unnoticed while feeding on a host?', '']], [107, 2])]]
  ]);

  BK.week(9, '111–116', [
    ['Clam', [
      { c: 'A1', n: 'A1. Clam outside', p: 111, pal: 'pear', g: ['Before you look: is the umbo nearer the front or the back?', ['Anterior', 'Posterior']],
        a: [['Get a clam', 'Obtain a preserved freshwater clam from the instructor. Locate the dorsal hinge and umbo, which is the oldest part of the shell.', 'I found the umbo'], ['Estimate its age', 'The concentric lines are lines of growth. Try to predict the age of your clam. Not every single line represents a year; you must look and feel for ridges that separate groups of lines.', 'I have a guess']],
        d: 'Make a sketch of the external features of the clam.', l: ['Umbo', 'Ventral and dorsal edges', 'Anterior and posterior ends'],
        q: [['The umbo', 'Is the umbo located closer to the posterior or anterior end?', '']] },
      { c: 'A2', n: 'A2. Clam dissection', p: 112, pal: 'blood', g: ['Before you open it: what holds the two valves shut?', ['Adductor muscles', 'The foot', 'The mantle']],
        a: [['Cut the adductor muscles', 'Open the shell by carefully inserting the scalpel into the edge of the shell to cut the anterior adductor muscle. Refer to pictures to see the location of this muscle that holds the valves closed. You will also need to cut the posterior adductor muscle in the same way.', 'Both are cut'],
          ['Open and remove one half', 'As you carefully pry the shell open, loosen the mantle from one of the valves. After examining the thin mantle, remove the top half to expose the internal organs.', 'It is open'],
          ['Gills and visceral mass', 'The striated gills lie on either side of the visceral mass. Lift one set of gills to see the hump referred to as the visceral mass. This mass contains portions of the digestive tract including the stomach and part of the intestine; it also contains a digestive gland and gonadal tissue.', 'I lifted the gills'],
          ['Palps, siphons, foot', 'At the anterior end of the visceral mass, there is a pair of labial palps on each side. The mouth opening lies on the midline where the labial palps meet. At the posterior end are two siphons. On the ventral side of the visceral mass is the muscular foot that can be used for locomotion and for burrowing.', 'I found them'],
          ['Find the heart', 'You must locate the heart in the area dorsal to the visceral mass. The heart is located within a pericardial cavity (the reduced coelom) and sits along the intestine. Carefully use the sharp probe to open the cavity to expose the heart.', 'I see the heart']],
        d: 'Make a detailed sketch of your dissection and label. Have the instructor check and initial your finished sketch.', dh: 'Sketch your dissection', l: ['Visceral mass (know what it contains)', 'Foot', 'Gills', 'Labial palps', 'Intestine', 'Anterior and posterior adductor muscles', 'Mantle', 'Incurrent siphon', 'Excurrent siphon', 'Heart'],
        t: [{ type: 'act', head: 'Initials', say: 'Have the instructor check and initial your finished sketch.', btn: 'My sketch is initialed' }] },
      { c: 'A3', n: 'A3. Clam model', p: 113, g: ['Before you touch the model: can you point to the labial palps?'],
        a: [['Find these', 'Study the model of the clam and locate the following labels:', 'Found them all', ['Anterior and posterior ends (labels)', 'Dorsal and ventral sides (labels)', 'Anterior adductor muscle #5', 'Posterior adductor muscle #6', 'Gills #21', 'Incurrent and excurrent siphons #22, #23']],
          ['And these', null, 'Found them all', ['Umbo #4', 'Foot #9', 'Labial palps #11', 'Mantle #8', 'Anus #17', 'Heart #28']]] }]],
    ['Chiton', [st('B', 'B. Chiton', 113, 'The chitons have an oval body shape with eight dorsal calcareous plates. Sketch an example from the available specimens.', ['Eight dorsal plates'], ['Before you look: how many shell plates?', ['One', 'Two', 'Eight']], {
      q: [['Habitat', 'What habitat do chitons inhabit? Be specific!', ''], ['Shell', 'What is characteristic about the chiton’s shell?', '~5b179b0ce4', 113], ['Head and nerves', 'Can you distinguish a head region from an external view of the chiton shell?', ''], ['Head and nerves: why', 'What did you see that tells you whether the chiton shell has a head region?', '', 0, 'q3why'], ['Nerves', 'Does the chiton’s nervous system indicate cephalization? (See figure 49.2 on pg 1086)', '', 0, 'q3ceph'], ['Nerves: why', 'What about the chiton’s nervous system shows whether it has cephalization?', '', 0, 'q3cephwhy']] })]],
    ['Tooth shell', [st('C', 'C. Tooth shell', 114, 'The tooth shells have an elongated body encased in a tapered shell. Sketch the shell on demonstration.', ['Tapered shell'], ['Before you look: what shape is the shell?', ['A tusk', 'A spiral', 'Two halves']])]],
    ['Snail and slug', [st('D', 'D. Gastropods', 114, 'The snails, slugs, whelks, and limpets have a long flat foot, a head with tentacles, and are usually housed in a spiral shell. You are required to sketch one example but you should recognize any of the specimens on display as molluscs.', ['Foot', 'Head with tentacles', 'Shell (if present)'], ['Before you look: do all gastropods have shells?', YN], {
      q: [['Habitats', 'What habitat(s) do gastropods live in?', '']] })]],
    ['Bivalves', [st('E', 'E. Bivalves', 114, 'The clams are in this class as well as mussels, oysters, and scallops. The body is contained in a bivalve shell (two sides). There is no head. Sketch one but recognize all specimens as molluscs.', ['Two-part shell'], ['Before you look: does a bivalve have a head?', YN], {
      q: [['How a clam feeds', 'Explain how a clam feeds. Be specific. (Use such terms as incurrent and excurrent siphons)', '~241c62a42e', 112]] })]],
    ['Cephalopods', [st('F', 'F. Cephalopods', 115, 'The squids, nautili, and octopi are members of this class. This group is the most advanced of all the mollusc classes. Sketch one but recognize all specimens as molluscs.', ['Head', 'Arms or tentacles'], ['Before you look: which class is the most advanced?', ['Cephalopoda', 'Bivalvia']]),
      R('R1', 'Review: molluscs', 115, [
        ['Describe several advantages of having a coelom.', '~b6fc772a9f', '157 (Frog Guide)'],
        ['Describe the circulatory system of molluscs.', ''],
        ['What structure contains glands that secrete the shell?', '~af12ae7777', 111], ['What structure forms the incurrent and excurrent siphons?', ''],
        ['Describe the nervous system of the chiton and compare with the nervous system of the squid.', ''],
        ['Describe the characteristics of the class Cephalopoda that make them successful predators:', ''],
        ['Discuss the advantages / disadvantages of the exoskeleton of mollusks.', '']], [116, 4])]]
  ]);
})();
