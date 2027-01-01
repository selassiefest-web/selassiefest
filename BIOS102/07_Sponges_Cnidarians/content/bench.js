/* Week 7 In-Lab (manual pages 81–92). Text in say / questions is the lab manual's own wording. */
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
})();
