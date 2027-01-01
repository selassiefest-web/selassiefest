/* Week 3 In-Lab (manual pages 33–40). Text in say / questions is the lab manual's own wording. */
(function () {
  'use strict';
  var T = BK.table, R = BK.review;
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
      q: [['Not the whole organism', 'Why is the mushroom that we eat NOT the entire organism?', '']] }]],
    ['Lichens', [
      { c: '3A', n: 'Lichen', p: 34, g: ['Before you look: is a lichen one organism?', ['One', 'A partnership of two']],
        a: [['Go to the dissection microscope', 'View the lichen specimen under the dissection microscope.', 'I am looking at it']],
        d: '(A) View the lichen specimen under the dissection microscope.', l: ['Mycelial mat', 'Ascocarp fungi'] },
      { c: '3B', n: 'Lichen section', p: 34, g: ['Before you look: what will you see in the lichen section?', ['Algal cells and fungal hyphae', 'Only algal cells', 'Only fungal hyphae']],
        a: [['Go to the compound microscope', 'View lichen (w.m.) under compound microscope. (Total magnification: 40x)', 'It is in focus']],
        d: 'View lichen (w.m.) under compound microscope. (Total magnification: 40x)', dh: 'Sketch at 40X', l: ['Algal cells', 'Fungal hyphae'] },
      R('R1', 'Review: fungi', 34, [
        ['How do fungi digest their food?', ''], ['How do fungi obtain the nutrients from their food?', '', 0, 'r0b'],
        ['Most fungi are decomposers (saprobes), but some are parasitic or mutualistic. Differentiate between these three types of heterotrophs.', ''],
        ['What is a lichen?', '~385397b2a6', 34],
        ['What is a mycorrhiza?', ''],
        ['Name three diseases that fungi cause in humans.', ''],
        ['What is the commercial use of molds?', ''],
        ['What is the commercial use of yeasts?', ''],
        ['Are fungi more related to plants or to animals?', '~fab8a19c1b', "23 and 33"], ['What evidence shows whether fungi are more related to plants or to animals?', '~0573b12d5b', "23 and 33", 'r7b']], [35, 2])]],
    ['Pilobolus results', [{ c: 'II', n: 'Pilobolus results', p: 36, g: ['Look back to your set-up: which dish will have more sporangia shot off toward light?', ['The lighted dish', 'The foil-covered dish', 'No difference']],
      a: [['Know the parts first', undefined, 'I can point to each part', ['Spore Glob (Sporangium)', 'Light Sensing Region', 'Drops of Liquid', 'Sporangiophore', 'Hypha'], 37], ['1. Mycelium', 'Observe the growth of the mycelium: use a stereomicroscope (dissecting scope) and focus beneath the agar surface. Look for thread-like lines coming off the cube of agar you inoculated. If unable to find them ask the instructor for help.', 'I found the threads'],
        ['2. Count the squares', 'Using the supplied transparency grid, count how many squares have mycelia contained in them. Record your observations in Data Sheet Table 1.', 'Counted', null, 37],
        ['How to count the stalks', 'Count the number of stalks not yet topped by a black sporangia and write them down as developing sporangia (may have an orange color tip). Count the number of stalks that are topped by a black sporangia. Write them down as developed sporangia. Under other observations write down any other information you might consider important.', 'I know what to count', null, 39],
        ['3. Developing sporangiophores', 'Look for developing sporangiophores using a stereomicroscope (dissecting scope). They will be yellow to orange in color and look like a “blob”. Many will be located on or near the dung. Record your observations in Data Sheet Table 1.', 'Counted', null, 37],
        ['4. Sporangia', 'Look for sporangia: use a stereomicroscope (dissecting scope) and find the thin sporangiophores topped by a black sporangium (capsules containing spores). The entire structure measures about 0.5 cm. Record your observations in Data Sheet Table 1. In order to finish your investigation within the lab period time it is important that you complete your observations in 30 minutes.', 'Counted', null, 37],
        ['5. Check the lids', 'Look at the lids of your agar plates for the presence of black sporangia (capsules with spores) that have “shot off”. Place lid on a piece of white paper to see clearly. Record your observations in Data Sheet Table 2.', 'Checked', null, 37]],
      t: [T('Table 1: your group, after the first week', cols, ['Constant fluorescent light', 'No light'], 'Growth of Pilobolus after FIRST week (INDIVIDUAL GROUP DATA)', 39, 'Light conditions'),
        T('Table 2: pooled class data', cols, ['Constant fluorescent light', 'Constant fluorescent light AVERAGE', 'No light', 'No light AVERAGE'], 'Record data on board to obtain class data!', 40, 'Light conditions'),
        { type: 'act', head: '6 and 7. Clean up', say: ['Clean all work areas with ethanol.', 'At the completion of this exercise, dispose of culture dishes and all other materials in the autoclavable disposal bag. Wash your hands.'], page: 37, btn: 'Bench is clean' },
        { type: 'act', head: 'The write-up', say: 'Pilobolus Lab Write-Up: (15 points) … Due by the beginning of your lab period NEXT WEEK', page: 40, btn: 'I know when it is due' }] }]]
  ]);
})();
