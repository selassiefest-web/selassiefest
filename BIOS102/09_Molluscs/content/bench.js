/* Week 9 In-Lab (manual pages 111–116). Text in say / questions is the lab manual's own wording. */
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
          ['Which siphon is which', 'Food and water enter the mantle cavity through the incurrent siphon ventrally, flow through the gills, and exit dorsally through the excurrent siphon. Food particles adhere to the mucus covering the gills. Cilia on the gills transport the food to the labial palps which help direct the particles into the mouth.', 'I traced the path'],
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
    ['Cephalopods', [st('F', 'F. Cephalopods', 115, 'The squids, nautili, and octopi are members of this class. This group is the most advanced of all the mollusc classes. Sketch one but recognize all specimens as molluscs.', ['Head', 'Arms or tentacles'], ['Before you look: which class is the most advanced?', ['Cephalopoda', 'Bivalvia']], {
      q: [['Compare', 'Compare the characteristics of molluscs to the previous animal groups that were studied.', '']] }),
      R('R1', 'Review: molluscs', 115, [
        ['Describe several advantages of having a coelom.', '~b6fc772a9f', '157 (Frog Guide)'],
        ['Describe the circulatory system of molluscs.', ''],
        ['What structure contains glands that secrete the shell?', '~af12ae7777', 111], ['What structure forms the incurrent and excurrent siphons?', ''],
        ['Describe the nervous system of the chiton and compare with the nervous system of the squid.', ''],
        ['Describe the characteristics of the class Cephalopoda that make them successful predators:', ''],
        ['Discuss the advantages / disadvantages of the exoskeleton of mollusks.', '']], [116, 4])]]
  ]);
})();
