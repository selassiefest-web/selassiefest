/* Week 6 In-Lab (manual pages 67–78). Text in say / questions is the lab manual's own wording. */
(function () {
  'use strict';
  var R = BK.review;
  // one demonstration or slide station: code, name, page, the manual's instruction, labels, guess, more
  function st(c, n, p, say, labels, g, more) {
    var s = { c: c, n: n, p: p, g: g, a: [['Set up', say, 'I am looking at it']], d: say, l: labels };
    for (var k in more || {}) s[k] = more[k];
    return s;
  }
  var YN = ['Yes', 'No', 'I am not sure'], HD = ['Haploid (n)', 'Diploid (2n)'];

  var MD = ['Monocot', 'Dicot'];
  BK.week(6, '67–78', [
    ['Cycads', [
      st('1.1', '1.1 Cycas', 67, 'Cycas resembles palm trees, but are more related to pine trees. Sketch a representative below.', ['Whole plant (representative)'], ['Before you look: is Cycas closer to palm trees or pine trees?', ['Palm trees', 'Pine trees']]),
      st('1.2', '1.2 Zamia', 67, 'Sketch this living example of a cycad which may or may not be exhibiting cones right now. Cycads are dioecious but without cones it is difficult to distinguish male plants from female plants.', ['Living Zamia', 'Cones, if present'], ['Before you look: can one Zamia plant be both male and female?', YN]),
      st('1.3', '1.3 Zamia cones', 67, 'Find the plastic mount that contains Zamia structures. Make sketches of both a mature male and female cone to emphasize that these plants are gymnosperms and heterosporous.', ['Male cone', 'Female cone'], ['Before you look: why do two kinds of cones matter?', ['Two kinds of spores', 'Two kinds of leaves']])]],
    ['Pine', [
      st('IB1', 'IB1. Pine stem', 68, 'Pinus stem, x.s. (a woody stem) Observe at total magnification of 40X and 100X. Choose the round section to sketch. You only need to sketch a wedge of the ROUND SECTION, and not the whole section.', ['Bark (use bracket)', 'Resin ducts', 'Phloem (use bracket)', 'Vascular cambium', 'Xylem layers (use bracket)', 'Summer wood (late wood)', 'Spring wood (early wood)'], ['Before you look: which wood has the bigger cells?', ['Spring wood', 'Summer wood']], {
        a: [['Look at the stem and the needles', 'You will first observe the vegetative organs of Pinus, its stem and leaves (needles). Pine trees contain resin ducts throughout their stems as well as their needles.', 'I looked at both'], ['Set up', 'Pinus stem, x.s. (a woody stem) Observe at total magnification of 40X and 100X. (This slide has three types of sections on it; choose the round section to sketch)', 'I chose the round section'], ['Plan to ask', 'After you label your sketch, ask the instructor to be sure that you have labeled this stem correctly.', 'I will ask']] }),
      st('IB3-4', 'IB3 and IB4. Pine cones', 68, 'Pinus male staminate cones. Pinus female carpellate cones (mature)', ['Male staminate cone', 'Female carpellate cone (mature)'], ['Before you look: which cones are larger and woodier?', ['Male', 'Female']], {
        a: [['Set up', 'The male cones are smaller and often occur in clusters on the lower branches of the tree. The female cones are larger and more woody; they are found on the upper branches.', 'I have both cones']] }),
      st('IB5', 'IB5. Pine seeds', 69, 'Pinus seeds (with wings)', ['Seed', 'Papery wing'], ['Before you look: what are the wings for?', ['Spreading the seed', 'Catching water']]),
      st('IB6', 'IB6. Male cone section', 69, 'Pinus male staminate cone, l.s. Sketch using the 4X objective; view and sketch pollen with wings using the 40x objective.', ['Microsporophylls', 'Microsporangium', 'Pollen (male gametophyte)', 'Pollen with wings (total mag: 400x)'], ['Before you look: is pollen a gametophyte or a sporophyte?', ['Gametophyte', 'Sporophyte']]),
      st('IB7', 'IB7. Early female cone', 69, 'Pinus early female cone, l.s. Find the demonstration microscope to see an ovule.', ['Ovule (contained in the megasporangium)', 'Megasporophylls'], ['Before you look: where does the female gametophyte develop?', ['In the ovule', 'On a leaf']]),
      R('R1', 'Review: gymnosperms', 70, [
        ['What characteristics distinguish gymnosperms from angiosperms?', '~a8bc8b06f2', 67],
        ['The sperm of seed plants do not require motility. Why?', '~3a81b3da28', '69 and 72'],
        ['Are all the seed plants homosporous or heterosporous?', '~2532c53755', 67],
        ['Discuss three reasons why seeds are reproductively superior to spores:', '~69e3f55ffb', '77 and 78'],
        ['Explain what pollination means:', ''],
        ['The leaves (needles) of a pine tree are not shed before winter, describe two characteristics that help prevent water loss during periods when water is unavailable from the frozen ground:', '']])]],
    ['Flowers', [
      st('IIA1', 'IIA1. Lily flower', 71, 'Genus Lilium - - make a large sketch of the flower', ['Pistil (use a bracket)', 'Stigma', 'Style', 'Ovary', 'Stamen (use a bracket)', 'Filament', 'Anther'], ['Before you look: which part makes the pollen?', ['Anther', 'Stigma', 'Ovary']]),
      st('IIA2', 'IIA2. Geranium flower', 71, 'Geranium flower - - view this small flower with the stereomicroscope on demonstration.', ['Pistil (use a bracket)', 'Stigma', 'Style', 'Ovary', 'Stamen (use a bracket)', 'Filament', 'Anther'], ['Before you look: monocot or dicot?', MD]),
      { c: 'MD', n: 'Monocot or dicot?', p: 72, a: [['Use the flowers as a clue', 'In order to predict whether a plant is a monocot or dicot, flowers can provide a clue; consult the textbook for the general rule of what types of flowers monocots and dicots usually have (Ch 30, pg 649; Fig 30.16 for reference)', 'I checked the rule']],
        q: [['Geranium', 'Is the geranium a monocot or a dicot plant?', ''], ['Geranium: why', 'How did you decide which group the geranium belongs to?', '', 0, 'geraniumwhy'], ['Lily', 'Is the lily a monocot or a dicot plant?', ''], ['Lily: why', 'How did you decide which group the lily belongs to?', '', 0, 'lilywhy'], ['Apple blossom', 'Is the apple blossom (model) a monocot or a dicot plant?', ''], ['Apple blossom: why', 'How did you decide which group the apple blossom (model) belongs to?', '', 0, 'applewhy']],
        t: [] }]],
    ['Pollen and ovary', [
      st('IIB1', 'IIB1. Lilium anther', 72, 'Lilium anther, x.s. View and sketch whole anther using 4x objective; view and sketch pollen grain using either 10x or 40x objective. *Note that slide includes four-chambered anthers surrounding a stigma in the middle. Choose one of the anthers to draw.', ['Whole anther (bracket) (tot mag: 40x)', 'Pollen grains', 'Pollen grain (tot mag: 100x or 400x)'], ['Before you look: how many chambers does one anther have?', ['Two', 'Four', 'Six']]),
      st('IIB2', 'IIB2. Pollen tube', 72, 'Pollen grain with growing pollen tube (on demonstration microscope). The pollen grain contains three nuclei (one tube nucleus and two sperm nuclei). The tube nucleus is not visible in this slide as it has already made the tube and disintegrated.', ['Two sperm nuclei (traveling down the tube—may still see sperm nucleus from tube nucleus)'], ['Before you look: how many sperm nuclei travel down the tube?', ['One', 'Two']]),
      st('IIB6', 'IIB6. Ovary and embryo sac', 73, 'This is a section through the female flower part called the ovary which contains the ovules where the female gametophytes will form. The mature female gametophyte is called the embryo sac and contains 8 haploid nuclei (although only 6 of these nuclei are visible on this slide). Sketch at total magnification of 400X.', ['Egg nuclei (use bracket)'], ['Before you look: how many nuclei are in a mature embryo sac?', ['1', '6', '8']], {
        t: [{ type: 'ask', id: 'nuclei', head: 'Name the nuclei', q: 'Turn to the Angiosperm Life Cycle on lab manual page 78. Name the nuclei in the embryo sac.',
          check: '~e484023d82',
          key: ['~d8dc86619c~78'] },
          { type: 'ask', id: 'nucleib', head: 'Beside the egg', q: 'In the embryo sac, which nuclei sit beside the egg, near the micropyle?',
          check: '~ece7af23f3',
          key: ['~d784b0f539~78'] }] })]],
    ['Bean seed', [
      { c: 'FR', n: 'Fruits on display', p: 73, g: ['Before you look: what is the fruit of a bean plant?', ['The pod', 'The bean seed', 'The flower']],
        a: [['Look at the fruits', 'The surrounding ovary wall enlarges and forms the fruit. Fruit types are numerous (some on display); in the case of the bean, the pod is the fruit and for the peanut, the outer shell is the fruit.', 'I have looked at them']] },
      st('IIC1', 'IIC1. Bean, outside', 73, 'Bean seed anatomy - - external features', ['Seed coat', 'Hilum (white scar)', 'Micropyle (tiny hole ABOVE hilum)'], ['Before you look: what made the white scar?', ['Where the seed was attached', 'Where the pollen landed']], {
        a: [['Set up', 'Locate the demonstration stereomicroscopes to examine the bean and peanut seeds.', 'I have the seed in view']] }),
      st('IIC2', 'IIC2. Bean, inside', 73, 'Bean seed - - internal view', ['Cotyledons (within each half)', 'Radicle', 'Plumule'], ['Before you look: which part becomes the root?', ['Radicle', 'Plumule', 'Cotyledon']], {
        q: [['Bean', 'Is the bean seed a monocot or a dicot?', '~333dd4f2a4', 73, 'q1'], ['Bean: why', 'What did you see in the bean seed that shows its group?', '~f654ef15ee', 73, 'beanwhy'], ['Peanut', 'Is the peanut seed a monocot or a dicot?', '', 73, 'q2'], ['Peanut: why', 'What did you see in the peanut seed that shows its group?', '', 73, 'peanutwhy']] }),
      R('R2', 'Review: angiosperms', 74, [
        ['What specific part of the stamen contains microsporangia in which microspores become pollen grains at maturity?', '~67728810a8', '71 and 72'], ['What specific part of the pistil contains the ovules where the embryo sacs form?', '~5635c4e507', 73],
        ['What is considered the male gametophyte in a flowering plant?', '~6a216e6ec2', "72 and 73"], ['What is considered the female gametophyte in a flowering plant?', '~9b90580a75', "72 and 73", 'r8b'],
        ['After pollination, do the sperm of a flowering plant have flagella to swim to the egg?', '~3be8f51fe0', "72 and 78"], ['Explain in detail how the sperm of a flowering plant reaches the egg after pollination.', '~dbdade8805', "72 and 78", 'r9b'],
        ['Explain in detail the process of double fertilization.', '~3d47c2b013', '73 and 78'],
        ['Following fertilization, what does the ovule become?', '~33c671bdbc', 73], ['What does the fruit develop from?', '~7c0a1df30a', 73, 'r11b'],
        ['Seed dispersal is closely related to characteristics of the fruit (like having hooks, or a fleshy sweet pulp, etc). Name at least three modes of fruit specialization.', ''], ['How does each of your three fruit specializations increase the chance of seed dispersal?', '', 0, 'r12b'],
        ['Why is the relationship between pollinators and plants termed coevolution?', '', null],
        ['How have plants changed the physical environment on a global scale?', ''],
        ['Describe at least three ways in which the lifecycles of gymnosperms and angiosperms differ. (Hint: Differences could include: pollen dispersal mechanisms, pollen formation, single vs. double fertilization, seed morphology)', '~71bdd1e09f', '67, 69, 73, 77 and 78']], [75, 7])]]
  ]);
})();
