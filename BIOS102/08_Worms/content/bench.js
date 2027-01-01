/* Week 8 In-Lab (manual pages 95–107). Text in say / questions is the lab manual's own wording. */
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
})();
