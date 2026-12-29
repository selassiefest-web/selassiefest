/* Weeks 2 and 3 In-Lab (manual pages 23–40). Text in say / questions is the lab manual's own wording. */
(function () {
  'use strict';
  var T = BK.table, R = BK.review;
  BK.week(2, '23–30', [
    ['Chlamydomonas', [{ c: '1.1', n: 'Chlamydomonas', p: 24, g: ['Before you look: will you be able to see its flagella at 40X?'],
      a: [['Make a wet mount', 'Make a wet mount of Chlamydomonas.', 'My wet mount is ready'], ['Find one that stays put', 'Find a cell that is staying in one place and observe with the 40X lens. The flagella are difficult to see at this magnification so consult the textbook for a TEM (Transmission Electron Microscope) picture of their location on each cell.', 'I have a cell in focus']],
      d: 'Find a cell that is staying in one place and observe with the 40X lens.', l: ['Cell wall', 'Flagella (may not be visible)'] }]],
    ['Green colonies', [
      { c: '1.2a', n: 'Scenedesmus', p: 24, g: ['Before you look: will this colony swim?'],
        a: [['Make a wet mount', 'Make a wet mount of Scenedesmus. This small non-motile colony is usually formed by four cells stacked together with spines extending from each end.', 'My wet mount is ready']],
        d: 'Sketch below using 400X magnification.', dh: 'Sketch at 400X', l: ['Spines (visible on end cells)', 'Individual cell'] },
      { c: '1.2b', n: 'Eudorina', p: 25, g: ['Before you look: how many cells will your colony have?', ['4 to 16', '17 to 64', 'More than 64']],
        a: [['Lower the light', 'These small spherical colonies can vary in size having anywhere between 4 and 64 cells. Reduce the light intensity to be able to see the clear gelatinous envelope that surrounds all the cells of the colony.', 'I see the envelope'], ['Choose a slow one', 'Prepare a wet mount. Observe how they move; choose a slow colony to sketch below using the 40X lens.', 'I have a slow colony']],
        d: 'Choose a slow colony to sketch below using the 40X lens.', dh: 'Sketch at 40X', l: ['Outer envelope of colony (add dotted line if you don’t see a membrane)', 'Individual cells'],
        q: [['Count them', 'Individual cells (how many are present?)']] },
      { c: '1.2c', n: 'Volvox', p: 25, g: ['Before you look: will every cell in a Volvox colony do the same job?'],
        a: [['Go to the demonstration microscope', 'The instructor will prepare a wet mount of these organisms on a depression slide since they are large. Locate the slide on the demonstration microscope and sketch below.', 'I am looking at it']],
        d: 'Locate the slide on the demonstration microscope and sketch below.', l: ['Outer envelope of mother colony', 'Daughter colonies'],
        q: [['Movement', 'Describe the movement of Volvox (if possible):']] },
      { c: '1.2d', n: 'Spirogyra', p: 26, g: ['Before you look: what shape is the chloroplast?', ['A cup', 'A ribbon zigzagging through the cell', 'Many small discs']],
        a: [['Go to the demonstration microscope', 'Observe this specimen at 400X by locating the slide on the demonstration microscope that the instructor has prepared.', 'I am looking at it']],
        d: 'Sketch below.', dh: 'Sketch at 400X', l: ['Cell wall partitions between the ends of the cells', 'Chloroplast (ribbon-like structure zigzagging through cell)', 'Pyrenoid bodies (function: aids in process of starch formation/storage during photosynthesis)', 'Nucleus (sketch from stained slide)'] },
      R('R1', 'Review: green algae', 26, [
        ['One of the most interesting questions in biology is the origin of the eukaryotic cell. Describe the process of endosymbiosis that contributed to the origin of eukaryotes.', '~285a76b841'],
        ['Chlamydomonas can undergo asexual or sexual reproduction. Explain what triggers sexual reproduction.', '~aa9b8fb35a'],
        ['What are some key differences between the Domains Archaea and Bacteria?', '~f7f9118c7d'],
        ['(a) The formation of colonies as seen in Volvox has led to an increase in what two characteristics for Protists? (b) (TRUE or FALSE)? Volvox cells if isolated from their colony are still able to reproduce.', '~8230ae8465'],
        ['What is syngamy and how is it important to the sexual life cycle of protists?', '~a92e346519'],
        ['What evidence exists for the close relationship between green algae and plants?', '~54ef794906'],
        ['Are the cells of Spirogyra eukaryotic or prokaryotic? Describe two visual observations that serve as evidence for your choice.', '~9786a55027'],
        ['What specific pigment is responsible for the red color of red algae? What is the function of accessory pigments?', '~67e4d5ba78']])]],
    ['Trypanosoma', [{ c: '2.1', n: 'Trypanosoma', p: 28, g: ['Before you look: will the parasites be inside the red blood cells or between them?', ['Inside them', 'Between them']],
      a: [['Go to the oil immersion demonstration', 'Find the demonstration microscope of infected blood set up with an oil immersion lens, which magnifies 1000X. The organisms are the snake-like shapes located between the pale round red blood cells.', 'I see the snake-like shapes']],
      d: 'Sketch below.', dh: 'Sketch at 1000X', l: ['Red blood cells', 'Trypanosoma: nucleus and flagellum'] }]],
    ['Plasmodium', [{ c: '3.1', n: 'Plasmodium', p: 28, g: ['Before you look: will the parasites be inside the red blood cells or between them?', ['Inside them', 'Between them']],
      a: [['Know the stage you will see', 'Here they become trophozoites (adult stage) and take on a ringlike appearance called the “signet-ring stage.” This is the stage you will observe.', 'Look for a ring'], ['Go to the oil immersion demonstration', 'Find the demonstration microscope of infected blood set up with an oil immersion lens which magnifies 1000X. These parasites are tiny and are seen inside of certain red blood cells.', 'I see a ring']],
      d: 'Sketch below.', dh: 'Sketch at 1000X', l: ['Uninfected red blood cells', 'Infected red blood cell (with the ring-like trophozoite inside)'] }]],
    ['Paramecium', [
      { c: '3.2', n: 'Paramecium', p: 29, g: ['Before you look: how many nuclei does one Paramecium have?', ['One', 'Two kinds', 'None']],
        a: [['Get the slide', 'Find the prepared slide of this organism and sketch below.', 'It is in focus']],
        d: 'Find the prepared slide of this organism and sketch below.', l: ['Macronucleus', 'Micronucleus', 'Cilia'] },
      R('R2', 'Review: protozoa', 29, [
        ['What are the three types of nutrition found in protists?', '~dc951cc3b6'],
        ['Is the protist Euglena an autotroph or a heterotroph? Explain your answer.', '~836c18297c'],
        ['Which protist causes malaria?', '~d6357322c0'],
        ['Which protist causes African sleeping sickness? Is this parasite found between or within red blood cells?', '~2342e558ad'],
        ['What do Trypanosoma use for locomotion?', '~15b618ae21'],
        ['What does a Paramecium use for locomotion?', '~be8440683a'],
        ['Is the protist Paramecium an autotroph or a heterotroph? Explain your answer.', '~ec21cfd0f3'],
        ['Besides size, what is the difference (in function) between the micronucleus and macronucleus of Paramecium?', '~70c4f7135a']])]]
  ]);

  var cols = ['Extent of mycelium growth (squares/grid)', 'Number of developing sporangiophores (without sporangia)', 'Number of developed sporangiophores (with sporangia)', 'Number of sporangia “shot” toward light', 'Other observations'];
  BK.week(3, '33–40', [
    ['Peziza', [
      { c: '1a', n: 'Peziza cup', p: 33, g: ['Before you look: what shape is the fruiting body?', ['A cup', 'An umbrella', 'A ball']],
        a: [['Go to the dissecting microscope', 'Locate the demonstration dissecting microscope with preserved sample of Peziza.', 'I am looking at it']],
        d: 'Sketch the organism below.', l: ['Ascocarp (use bracket to denote this structure; this is the “cup” shape structure)'] },
      { c: '1b', n: 'Peziza asci', p: 33, g: ['Before you look: what are the dots inside each long sac?', ['Spores', 'Nuclei of the soil', 'Air bubbles']],
        a: [['Go to the demonstration microscope', 'Also locate the demonstration microscope of the Peziza asci (x.s.) and draw below. (Note: Ascus: singular; Asci: plural). Spores are the “dots” seen inside the asci. One “line” is an ascus; the collection are asci', 'I see the dots in the lines']],
        d: 'Locate the demonstration microscope of the Peziza asci (x.s.) and draw below.', l: ['Asci (use bracket to denote these structures)'] }]],
    ['Mushroom', [{ c: '2', n: 'Agaricus mushroom', p: 33, g: ['Before you look: is the mushroom you eat the whole organism?'],
      a: [['Get one', 'Locate the common edible mushroom.', 'I have it']],
      d: 'Sketch this organism below.', l: ['Fruiting body (indicate with a bracket)', 'Cap', 'Gills', 'Spores (not visible, but indicate where they are located)', 'Stalk'],
      q: [['Not the whole organism', 'Why is the mushroom that we eat NOT the entire organism? Explain your answer.', '~b4f2f1a72c']] }]],
    ['Lichens', [
      { c: '3A', n: 'Lichen', p: 34, g: ['Before you look: is a lichen one organism?', ['One', 'A partnership of two']],
        a: [['Go to the dissection microscope', 'View the lichen specimen under the dissection microscope.', 'I am looking at it']],
        d: '(A) View the lichen specimen under the dissection microscope.', l: ['Mycelial mat', 'Ascocarp fungi'] },
      { c: '3B', n: 'Lichen section', p: 34,
        a: [['Go to the compound microscope', 'View lichen (w.m.) under compound microscope. (Total magnification: 40x)', 'It is in focus']],
        d: 'View lichen (w.m.) under compound microscope. (Total magnification: 40x)', dh: 'Sketch at 40X', l: ['Algal cells', 'Fungal hyphae'] },
      R('R1', 'Review: fungi', 34, [
        ['Describe in detail how fungi “feed”; include how fungi digest the food and how they obtain the nutrients.', '~5ef723ca97'],
        ['Most fungi are decomposers (saprobes), but some are parasitic or mutualistic. Differentiate between these three types of heterotrophs.', '~a3bee52b7c'],
        ['What is a lichen?', '~385397b2a6'],
        ['What is a mycorrhiza?', '~80eb643d46'],
        ['Name three diseases that fungi cause in humans.', '~3feb5c6b6e'],
        ['What is the commercial use of molds?', '~5b00720ad3'],
        ['What is the commercial use of yeasts?', '~276df49936'],
        ['Are fungi more related to plants or to animals? Explain the evidence that supports your answer.', '~7a5600e4e2']])]],
    ['Pilobolus results', [{ c: 'II', n: 'Pilobolus results', p: 36, g: ['Look back to your set-up: which dish will have more sporangia shot off toward light?', ['The lighted dish', 'The foil-covered dish', 'No difference']],
      a: [['1. Mycelium', 'Observe the growth of the mycelium: use a stereomicroscope (dissecting scope) and focus beneath the agar surface. Look for thread-like lines coming off the cube of agar you inoculated. If unable to find them ask the instructor for help.', 'I found the threads'],
        ['2. Count the squares', 'Using the supplied transparency grid, count how many squares have mycelia contained in them. Record your observations in Data Sheet Table 1.', 'Counted', null, 37],
        ['3. Developing sporangiophores', 'Look for developing sporangiophores using a stereomicroscope (dissecting scope). They will be yellow to orange in color and look like a “blob”. Many will be located on or near the dung. Record your observations in Data Sheet Table 1.', 'Counted', null, 37],
        ['4. Sporangia', 'Look for sporangia: use a stereomicroscope (dissecting scope) and find the thin sporangiophores topped by a black sporangium (capsules containing spores). The entire structure measures about 0.5 cm. Record your observations in Data Sheet Table 1. In order to finish your investigation within the lab period time it is important that you complete your observations in 30 minutes.', 'Counted', null, 37],
        ['5. Check the lids', 'Look at the lids of your agar plates for the presence of black sporangia (capsules with spores) that have “shot off”. Place lid on a piece of white paper to see clearly. Record your observations in Data Sheet Table 2.', 'Checked', null, 37]],
      t: [T('Table 1: your group, after the first week', cols, ['Constant fluorescent light', 'No light'], 'Growth of Pilobolus after FIRST week (INDIVIDUAL GROUP DATA)', 39, 'Light conditions'),
        T('Table 2: pooled class data', cols, ['Constant fluorescent light', 'Constant fluorescent light AVERAGE', 'No light', 'No light AVERAGE'], 'Record data on board to obtain class data!', 40, 'Light conditions'),
        { type: 'act', head: '6 and 7. Clean up', say: ['Clean all work areas with ethanol.', 'At the completion of this exercise, dispose of culture dishes and all other materials in the autoclavable disposal bag. Wash your hands.'], page: 37, btn: 'Bench is clean' },
        { type: 'act', head: 'The write-up', say: 'Pilobolus Lab Write-Up: (15 points) To be done on CANVAS: Due by the beginning of your lab period NEXT WEEK', page: 40, btn: 'I know when it is due' }] }]]
  ]);
})();
