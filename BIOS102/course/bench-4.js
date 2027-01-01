/* Weeks 4, 5 and 6 In-Lab (manual pages 43–75). Text in say / questions is the lab manual's own wording. */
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

  BK.week(4, '43–52', [
    ['Life cycle', [{ c: 'Start', n: 'Alternation of generations', p: 43, g: ['Before you draw: which generation makes the gametes?', ['Gametophyte', 'Sporophyte']],
      a: [['Get the handouts', 'The instructor will provide life cycle handouts for both mosses and liverworts which you should study and relate to the specimens and slides that you sketch. You are expected to be able to recognize the various reproductive life cycle stages of these plant groups.', 'I have both handouts']],
      d: 'Sketch a generalized scheme of alternation of generations:', l: ['Gametophyte (n)', 'Gametes (n)', 'Zygote (2n)', 'Sporophyte (2n)', 'Meiosis', 'Spores (n)', 'Fertilization'],
      t: [] }]],
    ['Marchantia', [
      st('A1a', 'A1a. Dorsal cells', 44, 'Magnified cells of the dorsal surface (demonstration microscopes)', ['Pores (hole in center of each cell)'], ['Before you look: why does the top of the thallus look shiny?', ['A waxy cuticle', 'Water on the slide', 'Spores']]),
      st('A1b', 'A1b. Ventral surface', 44, 'Ventral surface of thallus (demonstration microscopes)', ['Rhizoids'], ['Before you look: are the rhizoids true roots?', YN], {
        t: [] })]],
    ['Gemmae cups', [
      st('A1c', 'A1c. Gemmae cups', 44, 'Dorsal surface with asexual reproductive structures present', ['Gemmae cup', 'Gemmae (inside the cup)', 'Thallus surface'], ['Before you look: is a gemmae cup sexual or asexual?', ['Sexual', 'Asexual']]),
      st('A1d', 'A1d. Gemmae cup slide', 44, 'Slide of gemmae cup, l.s. (sketch w/ 4x objective)', ['Gemmae cup', 'Gemmae', 'Thallus'], ['Before you look: are gemmae haploid or diploid?', HD])]],
    ['Liverwort sex organs', [
      st('A1e', 'A1e. Thallus cross section', 45, 'Thallus, x.s. (observe at all powers to understand and see each layer in detail) Sketch using 10x objective.', ['Upper epidermis', 'Pore (look along the upper epidermis for an opening)', 'Photosynthetic cells (cells containing chloroplasts)', 'Parenchyma cells (large cells that store starch)', 'Lower epidermis', 'Rhizoids'], ['Before you look: where will the starch be stored?', ['Large parenchyma cells', 'The pore', 'The rhizoids']]),
      st('A1f', 'A1f. Antheridium', 46, 'Antheridium, l.s. (observe using both 4X and 10X objective, sketch at 10X objective). Use your liverwort life cycle handout. Live demos of preserved antheridia and archegonia are available.', ['One antheridium (indicate with a bracket)', 'Sperm (inside antheridium)'], ['Before you look: does an antheridium make eggs or sperm?', ['Eggs', 'Sperm']]),
      st('A1g', 'A1g. Archegonia', 46, 'Archegonia, l.s. (set up on demonstration) also called “female rosette”', ['One archegonium (use a bracket to indicate)', 'Neck of this archegonium (a small canal that allows sperm to reach egg)', 'Egg (neck hangs below egg)'], ['Before you look: which way do the archegonia point?', ['Up', 'Down']]),
      st('A1h', 'A1h. Mature sporophyte', 46, 'Mature sporophyte, l.s. (observe with 4X and 10X objective; sketch with 10X objective) (choose a sporophyte that has its foot still attached to the archegonial receptacle). View the labeled image on the liverwort life cycle.', ['Foot', 'Seta', 'Capsule', 'Spores', 'Elators (diploid cells in capsule that give support; threadlike appearance)'], ['Before you look: is the sporophyte haploid or diploid?', HD]),
      R('R1', 'Review: liverworts', 47, [
        ['Does the thallus contain vascular tissues?', '~3be8f51fe0', 44], ['Is the thallus the gametophyte or the sporophyte generation?', '~561489ae10', 45],
        ['Where are the rhizoids of a liverwort located?', '~9d382692ec', 44], ['What is the function of liverwort rhizoids?', '~1931263526', 44, 'r2b'],
        ['Where is the pore of a liverwort thallus located?', '~ad8dbd8bf1', "45 and 47"], ['What is the function of the pore in a liverwort thallus? (similar to stoma in higher plants)', '~c56691cdb8', "45 and 47", 'r3b'],
        ['Is the gemmae cup a sexual or asexual reproductive structure?', '~28c8064f55', 44], ['Are gemmae haploid or diploid?', '~3e55db2171', '44 and 45'],
        ['When rain splashes the gemmae out of the cup, what do they grow into?', '~e2a78e9c44'],
        ['Are archegonia and antheridia sexual or asexual reproductive structures?', '~33f3615661', 45],
        ['Are the gametes (eggs and sperm) of these plants formed by mitosis or meiosis?', '~89a73adaed', '51 and 52'],
        ['Following fertilization to form a zygote, what does the embryo become?', '~12ffb02448', 45],
        ['Is the sporophyte haploid or diploid?', '~46f4d18ff8', '45 and 51'], ['Do the spore mother cells form spores by mitosis or meiosis?', '~cfb8c71b26', 45],
        ['Are the released spores haploid or diploid?', '~43b9c6dde8', 45], ['What does a released spore become?', '~df37af48cd', 45],
        ['Why are liverworts, like most bryophytes, restricted to moist habitats?', '~e852d764ae', 43], ['Why are liverworts always small?', '~cd467e50d1', 43, 'r14b']])]],
    ['Mosses', [
      st('B1a', 'B1a. Moss protonema', 48, 'Moss protonema, w.m. (sketch using 40X objective)', ['Germinating spore (round shape still visible)', 'Protonema (very early filaments, resembles filamentous green algae)'], ['Before you look: what will the young moss look like?', ['Green threads', 'A tiny leafy stem']]),
      st('B1b', 'B1b. Mnium female rosette', 48, 'Mnium female rosette, l.s. (observe with both 4X and 10X objective). It is set up on a demonstration microscope.', ['Archegonium (indicate with a bracket)', 'Egg within archegonium'], ['Before you look: does the moss egg swim out to meet the sperm?', YN]),
      st('B1c', 'B1c. Mnium antherids', 48, 'Mnium antherids, l.s. (observe with both 4X and 10X objective)', ['Antheridium', 'Sperm within antheridium'], ['Before you look: will one plant tip hold both eggs and sperm?', YN])]],
    ['Polytrichum', [
      st('B1d', 'B1d. Polytrichum with sporophyte', 49, 'A living Polytrichum gametophyte with attached sporophyte. It is on a demonstration stereomicroscope. Gently move the petri dish to see and sketch both generations. Draw and label with the sporophyte plant ATTACHED to the gametophyte plant.', ['Gametophyte plant (use bracket)', '“Leafy” blades', 'Rhizoids', 'Sporophyte plant (use bracket)', 'Capsule', 'Seta (stalk)'], ['Before you look: which grows on top of which?', ['Sporophyte on gametophyte', 'Gametophyte on sporophyte']]),
      st('B1e', 'B1e. Polytrichum capsule', 49, 'Polytrichum capsule, l.s. (set up on demonstration stereomicroscope)', ['Capsule (use bracket to indicate capsule)', 'Spore mother cells (will divide by meiosis before being released as spores; located in the center of the capsule as long string mass of cells)'], ['Before you look: what will the spore mother cells do next?', ['Meiosis', 'Mitosis', 'Fertilization']]),
      R('R2', 'Review: mosses', 50, [
        ['Is the capsule part of the gametophyte or sporophyte?', '~8e5e3b5e8c', 49], ['Describe the location of the moss sporophyte in relation to its gametophyte:', '~e1ae9c58da', 49],
        ['Is any part of the moss plant non-photosynthetic?', ''], ['Which part of the moss plant, if any, is non-photosynthetic?', '', 0, 'r17b'],
        ['If a moss spore lands in a suitable location, unlike liverworts, it grows into a green filamentous thread of cells which is called a/an', '~712f1cf150', 48], ['Is this filamentous structure haploid or diploid?', '~43b9c6dde8', '48 and 52'],
        ['The female organs that contain the eggs are called', '~6ef8718600', 45], ['The male organs that contain sperm are called', '~17335bbb32', 45], ['Will male plants contain any zygotes?', '~359d136928', 52],
        ['What are the bryophyte’s adaptations to land?', '~8d73f01cb7', 43],
        ['Which is the dominant generation for liverworts and mosses, the sporophyte or the gametophyte?', '~561489ae10', "45, 49 and 55"], ['Why is that generation the dominant one in liverworts and mosses?', '~74abf5a950', "45, 49 and 55", 'r24b']])]]
  ]);

  BK.week(5, '55–64', [
    ['Psilotum', [
      st('A1a', 'A1a. Psilotum plant', 55, 'Find the living Psilotum and sketch below.', ['Forking aerial stems'], ['Before you look: will you find leaves?', YN], {
        t: [{ type: 'ask', id: 'lignin', head: 'Growing tall', q: 'Vascular plants can grow tall because they make a strong structural compound. What is it?',
          check: '~abc14bdf68',
          key: ['~9db1cb6140~55'] },
          { type: 'ask', id: 'ligninb', head: 'Where lignin is', q: 'Which part of a plant cell is lignin in?',
          check: '~c96764adf2',
          key: ['~30615aafc1~55'] }] }),
      st('A1b', 'A1b. Psilotum rhizome', 56, 'Psilotum rhizome, x.s. (observe using 4X objective to see entire stem but use 10X objective to see the core of vascular tissues). Make a circular shape of the outside, sketch the entire center core but just sketch a wedge of the cortex.', ['Epidermis', 'Cortex region (region between epidermis and vascular tissue core; use a bracket)', 'Parenchyma cells (contain starch)', 'Xylem (chain of reddish cells in very center)', 'Phloem (greenish cells surrounding xylem)'], ['Before you look: which tissue is in the very center?', ['Xylem', 'Phloem', 'Cortex']]),
      st('A1d', 'A1d. Psilotum sporangia', 56, 'Psilotum sporanges, l.s. (observe using 4X objective)', ['Stem', 'Sporangia', 'Spores (undergoing meiosis)'], ['Before you look: are the sporangia in a cone?', YN])]],
    ['Lycopodium', [
      st('B1a', 'B1a. Lycopodium plant', 58, 'Find the riker mounts of dried Lycopodium. One type shows upright stems with strobili. The other shows the rhizome with adventitious roots. Locate both types of mounts and make a composite sketch below.', ['Erect stems', 'Microphylls (small leaves)', 'Strobilus', 'Rhizome', 'Adventitious roots'], ['Before you look: are club mosses true mosses?', YN], {
        t: [{ type: 'ask', id: 'pine', head: 'The nickname', q: 'Why is Lycopodium often called a “ground pine”?',
          check: '~58d06316bc',
          key: ['~19150189f5~57'] }] }),
      st('B1b', 'B1b. Lycopodium strobilus', 58, 'Find the Lycopodium strobilus, l.s. slide. Before you sketch, locate several sporophylls that show their complete attachment to the central axis and have a large sporangium full of spores present above every sporophyll. You only need to sketch a couple of them below. (observe using 4X objective (total magnification (40X))', ['Sporangium', 'Spores', 'Sporophyll'], ['Before you look: how many kinds of spores will you see?', ['One', 'Two']])]],
    ['Selaginella', [
      { c: 'B2a', n: 'B2a. Living Selaginella', p: 59, g: ['Before you look: will the living plants have cones right now?', ['Yes', 'No', 'I am not sure']],
        a: [['Find the living plants', 'You will first examine the living specimens. None of the living specimens possess strobili at this time.', 'I have looked at them'],
            ['The resurrection plant', 'When water is scarce, the plant’s branches (and attached microphylls) curl up into a round ball. When water is abundant, the branches uncurl and flatten out.', 'I can say why that saves water']] },
      st('B2b', 'B2b. Selaginella strobilus', 59, 'Locate this slide and examine at a total magnification of 40X; each strobilus contains both types of sporangia, but their arrangement is random. Often the female megasporangia are located farther away from the tip of the strobilus. You do not need to sketch the entire strobilus but you do need to sketch each type of sporangium and its sporophyll. Locate a good view and sketch at a total magnification of 100X.', ['Microsporophyll', 'Microsporangium', 'Microspores', 'Megasporophyll', 'Megasporangium', 'Megaspores'], ['Before you look: which spores are bigger?', ['Megaspores', 'Microspores']]),
      R('R1', 'Review: Psilotum and club mosses', 60, [
        ['State two reasons why Psilotum is considered to be simple and primitive:', '~6a5132f823', 55], ['What are the main organs of photosynthesis for Psilotum?', '~f7ab374e0d', 55],
        ['Are sporangia found within a strobilus for Psilotum?', '~3be8f51fe0', 56], ['Where do the sporangia of Psilotum develop?', '~dc3d011dac', 56, 'r2b'],
        ['Discuss how Lycopodium is more advanced in structure than Psilotum.', '~83ce447698', 57],
        ['Explain the difference between homosporous and heterosporous plants.', '~d1af96e17d', 57]])]],
    ['Ferns', [
      st('C1', 'C1. Fern sporophyte', 61, 'Locate the living ferns and the dried specimens (in riker mounts) on display. Not every plant shows all of the features that you need to sketch so examine them all and make a composite sketch of a typical fern plant below.', ['Rhizome', 'Frond (indicate with bracket)', 'Sori', 'Fiddlehead'], ['Before you look: what are the brown spots under a frond?', ['Disease', 'Clusters of sporangia', 'Seeds']], {
        t: [] }),
      st('C1a', 'C1a. Mature prothallus', 61, 'Find the slide set up on a stereomicroscope: a mature prothallus before forming reproductive organs', ['Prothallus', 'Rhizoids'], ['Before you look: how big is a fern gametophyte?', ['A few millimeters', 'As big as the fern']]),
      st('C1b', 'C1b. Prothallus with organs', 61, 'Find the slide set up on a stereomicroscope: a prothallus with both archegonia and antheridia present (to produce gametes)', ['Prothallus', 'Rhizoids', 'Archegonia', 'Antheridia'], ['Before you look: can one prothallus have both male and female organs?', YN]),
      st('C1c', 'C1c. Prothallus with embryo', 61, 'Find the slide set up on a stereomicroscope: a prothallus with a small embryo present (developed from a zygote)', ['Prothallus', 'Rhizoids', 'Embryo'], ['Before you look: where does the embryo get its food?', ['From the prothallus', 'From its own leaves']]),
      st('C1d', 'C1d. Young sporophyte', 61, 'Find the slide set up on a stereomicroscope: a young sporophyte plant growing up from the prothallus', ['Young sporophyte', 'Prothallus', 'Rhizoids'], ['Before you look: what happens to the prothallus next?', ['It withers and dies', 'It becomes the frond']]),
      R('R2', 'Review: ferns', 62, [
        ['Is the large green fern plant the sporophyte or gametophyte plant?', '~8e5e3b5e8c', 60], ['Is the sporophyte “n” or “2n”?', '~9f9401a959', 60],
        ['Why are ferns and other seedless vascular plants most common in relatively damp habitats?', '~636afdbbec', 60], ['The brown spots that are sometimes present on the underside of the fronds are called:', '~36083a8bb6', 60],
        ['What is each of these visible “spots” composed of?', '~8fae34e238', 60], ['What type of cell division occurs right before spores are released?', '~cfb8c71b26', 60],
        ['Once the spores are released and begin to grow, do they develop into gametophytes or sporophytes?', '~98a51e9bc7', 61], ['(TRUE or FALSE?) A bisexual gametophyte (i.e., has both male and female sexual organs) is homosporous.', '~e9e5f4202b', 57],
        ['This generation in ferns (described in #8) has a specific name called a', '~b854511dec', 61], ['Each prothallus develops both archegonia and antheridia; these reproductive organs form on the underside (ventral side) of the prothallus instead of the dorsal side. Suggest a hypothesis for this adaptation.', '~2013f52280', 61],
        ['Once a fern zygote is formed, does it grow into the gametophyte or sporophyte?', '~db85af3397', 61], ['What eventually happens to the fern prothallus after the zygote grows?', '~10e522414d', 61, 'r15b'],
        ['How is the microphyll of Lycophyta different from the megaphyll of Monilophyta? (mentioning that there is a size difference exists is not a complete answer).', '~f9ddb4e9c2']], [63, 10])]]
  ]);

  var MD = ['Monocot', 'Dicot'];
  BK.week(6, '67–78', [
    ['Cycads', [
      st('1.1', '1.1 Cycas', 67, 'Sketch a representative below.', ['Whole plant (representative)'], ['Before you look: is Cycas closer to palm trees or pine trees?', ['Palm trees', 'Pine trees']]),
      st('1.2', '1.2 Zamia', 67, 'Sketch this living example of a cycad which may or may not be exhibiting cones right now.', ['Living Zamia', 'Cones, if present'], ['Before you look: can one Zamia plant be both male and female?', YN]),
      st('1.3', '1.3 Zamia cones', 67, 'Find the plastic mount that contains Zamia structures. Make sketches of both a mature male and female cone to emphasize that these plants are gymnosperms and heterosporous.', ['Male cone', 'Female cone'], ['Before you look: why do two kinds of cones matter?', ['Two kinds of spores', 'Two kinds of leaves']])]],
    ['Pine', [
      st('IB1', 'IB1. Pine stem', 68, 'Pinus stem, x.s. (a woody stem) Observe at total magnification of 40X and 100X. Choose the round section to sketch. You only need to sketch a wedge of the ROUND SECTION, and not the whole section.', ['Bark (use bracket)', 'Resin ducts', 'Phloem (use bracket)', 'Vascular cambium', 'Xylem layers (use bracket)', 'Summer wood (late wood)', 'Spring wood (early wood)'], ['Before you look: which wood has the bigger cells?', ['Spring wood', 'Summer wood']], {
        a: [['Look at the stem and the needles', 'You will first observe the vegetative organs of Pinus, its stem and leaves (needles). Pine trees contain resin ducts throughout their stems as well as their needles.', 'I looked at both'], ['Set up', 'Pinus stem, x.s. (a woody stem) Observe at total magnification of 40X and 100X. (This slide has three types of sections on it; choose the round section to sketch)', 'I chose the round section'], ['Ask before you leave it', 'Ask the instructor to be sure that you have labeled this stem correctly.', 'I will ask']] }),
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
