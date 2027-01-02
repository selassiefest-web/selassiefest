/* Week 5 In-Lab (manual pages 55–64). Text in say / questions is the lab manual's own wording. */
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

  BK.week(5, '55–64', [
    ['Psilotum', [
      st('A1a', 'A1a. Psilotum plant', 55, 'Find the living Psilotum and sketch below.', ['Forking aerial stems'], ['Before you look: will you find leaves?', YN], {
        t: [{ type: 'ask', id: 'lignin', head: 'Growing tall', q: 'Vascular plants can grow tall because they make a strong structural compound. What is it?',
          check: '~abc14bdf68',
          key: ['~9db1cb6140~55'] },
          { type: 'ask', id: 'ligninb', head: 'Where lignin is', q: 'Which part of a plant cell is lignin in?',
          check: '~c96764adf2',
          key: ['~30615aafc1~55'] }] }),
      st('A1b', 'A1b. Psilotum rhizome', 56, 'Find the Psilotum rhizome, x.s. slide. Use the 4X objective to see the entire stem. Then use the 10X objective to see the core of vascular tissues. Make a circular shape of the outside. Sketch the entire center core. Just sketch a wedge of the cortex.', ['Epidermis', 'Cortex region (region between epidermis and vascular tissue core; use a bracket)', 'Parenchyma cells (contain starch)', 'Xylem (chain of reddish cells in very center)', 'Phloem (greenish cells surrounding xylem)'], ['Before you look: which tissue is in the very center?', ['Xylem', 'Phloem', 'Cortex']]),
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
      st('B2b', 'B2b. Selaginella strobilus', 59, 'Find the Selaginella strobilus, l.s. slide. Examine it at a total magnification of 40X; each strobilus contains both types of sporangia, but their arrangement is random. Often the female megasporangia are located farther away from the tip of the strobilus. You do not need to sketch the entire strobilus but you do need to sketch each type of sporangium and its sporophyll. Locate a good view and sketch at a total magnification of 100X.', ['Microsporophyll', 'Microsporangium', 'Microspores', 'Megasporophyll', 'Megasporangium', 'Megaspores'], ['Before you look: which spores are bigger?', ['Megaspores', 'Microspores']]),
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
        ['This generation in ferns (described in #8: a bisexual gametophyte) has a specific name called a', '~b854511dec', 61], ['Each prothallus develops both archegonia and antheridia; these reproductive organs form on the underside (ventral side) of the prothallus instead of the dorsal side. Suggest a hypothesis for this adaptation.', '~2013f52280', 61],
        ['Once a fern zygote is formed, does it grow into the gametophyte or sporophyte?', '~db85af3397', 61], ['What eventually happens to the fern prothallus after the zygote grows?', '~10e522414d', 61, 'r15b'],
        ['How is the microphyll of Lycophyta different from the megaphyll of Monilophyta? (mentioning that there is a size difference exists is not a complete answer).', '']], [63, 10])]]
  ]);
})();
