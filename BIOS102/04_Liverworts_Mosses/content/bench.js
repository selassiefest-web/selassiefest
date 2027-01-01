/* Week 4 In-Lab (manual pages 43–52). Text in say / questions is the lab manual's own wording. */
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
})();
