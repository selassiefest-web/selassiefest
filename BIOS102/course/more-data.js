/* Big Idea, Think Like a Scientist and the Biology Map: one entry per lab week.
   IDEA: say = the idea; steps = put in order (correct order as written); why = explain from memory; use = [new situation, answer].
   LINKS: [week a, week b, how they belong together]. */
window.IDEA = {
 1: { say: 'Names and groups follow shared ancestry.', steps: ['Class', 'Domain', 'Family', 'Genus', 'Kingdom', 'Order', 'Phylum', 'Species'], stepsKey: '~81c6c0cfed', why: ['Why do homologous structures matter to classification?', '~896e1e7461'], use: ['Two microbes look alike under the light microscope, but their DNA sequences differ greatly. How close are they?', '~ae82b57ec4'] },
 2: { say: 'Trypanosoma and Plasmodium are both parasites. Know where each one lives in the body.',
  sort: { page: 28, names: ['Trypanosoma', 'Plasmodium', 'Both'], list: ['It is a parasite', 'Found between the red blood cells', 'Found inside red blood cells', 'Attacks the central nervous system', 'Enters liver cells first', 'Causes malaria', 'Causes African sleeping sickness'], key: '~2cd6f26cb1' },
  why: ['Why are green algae placed close to plants?', '~f517378458'], use: ['A new single cell is covered in short cilia and has a large and a small nucleus. Which group does it belong to?', '~e592ea1eb5'] },
 3: { say: 'Fungal cells have walls of chitin, and fungi such as Pilobolus spread by spores.', steps: ['A sporangium is shot from the sporangiophore', 'An animal eats the grass', 'It passes through the gut', 'It sticks to grass', 'Spores germinate in fresh dung'], stepsKey: '~488584a8d1', why: ['What are fungal cell walls made of, and which animals use the same material?', '~323d81dcb6~33'], use: ['A Pilobolus dish wrapped in foil has one small hole on the left. Where do you expect the sporangia?', '~7c907e4e7d'] },
 4: { say: 'Plants alternate between a haploid gametophyte and a diploid sporophyte.', steps: ['A gametophyte grows', 'A spore germinates', 'Gametes form by mitosis', 'Meiosis makes spores', 'Sperm swims to the egg', 'The zygote grows into a sporophyte'], stepsKey: '~9048e5fa04', why: ['Why are mosses small and found in damp places?', '~ba733dcb07'], use: ['A liverwort bed has only female plants. Can it still spread?', '~780a2ffd1b'] },
 5: { say: 'Vascular tissue let the sporophyte become the large plant.', steps: ['A prothallus grows', 'A spore lands', 'A young sporophyte grows', 'Meiosis in a sporangium', 'Sperm swims to the egg', 'The prothallus withers'], stepsKey: '~35cc391a7f', why: ['What is the difference between homosporous and heterosporous plants?', '~7bfa868fe8'], use: ['A plant makes two sizes of spores. What gametophytes do you expect?', '~3d70663974'] },
 6: { say: 'Seeds and pollen freed plant reproduction from water.', steps: ['A pollen tube grows down the style', 'Double fertilization', 'Pollen lands on the stigma', 'The ovary becomes a fruit', 'The ovule becomes a seed', 'Two sperm reach the embryo sac'], stepsKey: '~6d4e456098', why: ['Why can seed plants reproduce in dry places?', '~5660de8155'], use: ['A tree bears seeds lying open on the scales of a cone. Which group?', '~ccfad4e88b'] },
 7: { say: 'Tissues separate sponges from the other animals.', steps: ['It leaves by the osculum', 'It passes the canals', 'It reaches the spongocoel', 'Water enters a pore'], stepsKey: '~a000628f40', why: ['How can a cnidarian bend and shorten its body with no mesoderm?', '~72a7ca3132~86'], use: ['An attached animal has stinging cells, a mouth and one gut cavity. Phylum and body form?', '~8b78ec2b70'] },
 8: { say: 'Three worm phyla show three body plans: no cavity, false cavity, true coelom.', steps: ['Anus', 'Crop', 'Esophagus', 'Gizzard', 'Intestine', 'Mouth', 'Pharynx'], stepsKey: '~7a275c44e3', why: ['Many roundworms are parasites. What does their cuticle protect them from?', '~d4d4a3ab14~99'], use: ['A worm has rings inside and out, bristles and red blood. Phylum?', '~c514ce1986'] },
 9: { say: 'One body plan of foot, visceral mass and mantle takes very different shapes.', steps: ['Cilia move it to the labial palps', 'Food enters the mouth', 'Mucus on the gills traps food', 'Water enters the incurrent siphon', 'Water leaves by the excurrent siphon'], stepsKey: '~7189c6e26f', why: ['A clam, a snail and a squid look very different. Why are they one phylum?', '~e59a30b330~111'], use: ['An animal has an oval body with eight dorsal calcareous plates. Class?', '~19ef94686f'] },
 10: { say: 'A jointed exoskeleton suits many ways of life, and behavior can be tested.', steps: ['Calculate chi-square', 'Compare with the table value', 'Count the isopods', 'Set up the choices', 'State the null hypothesis', 'Work out the expected numbers'], stepsKey: '~05cdd81fbd', why: ['When do you reject the null hypothesis?', '~2a256f0523'], use: ['Chi-square is 2.1 with 3 degrees of freedom (table 7.82). What do you conclude?', '~aa491ba7fc'] },
 11: { say: 'Echinoderms and chordates look unlike but share their early development.',
  sort: { page: 135, names: ['Crinoidea', 'Holothuroidea', 'Asteroidea', 'Ophiuroidea', 'Echinoidea'], list: ['Flowerlike: sea lilies and feather stars', 'Flexible, elongated body with no spines or arms', 'Five arms, and tube feet with suckers', 'Long arms distinct from the central disc', 'Fused plates covered with movable spines'], key: '~24e631e6b6' },
  why: ['What four features mark chordates?', '~c266e2208e'], use: ['A sea animal is sac-like as an adult, but its larva has a notochord and tail. Phylum?', '~c32d80446d'] }
};
/* The class videos and readings, week by week. They stay with their owners: links only, never copies. [address, name]
   Week 1's six videos are in the Pre-Lab steps (prelab1.js). */
window.VIDEOS = {
 1: [['/BIOS102/course-info.html', 'Lab safety and course guide'], ['https://www.sciencebuddies.org/blog/a-strong-hypothesis', 'Writing a strong hypothesis (reading)'], ['https://www.khanacademy.org/science/high-school-biology/hs-biology-foundations/hs-biology-and-the-scientific-method/a/the-science-of-biology', 'The scientific method (reading)']],
 3: [['/BIOS102/video-quiz.html?w=3', 'Video quiz: Fungus cannon (5 min)'], ['https://www.britannica.com/video/195497/strategies-Pilobolus-fungi-genus', 'Pilobolus strategies (1 min)']],
 4: [['https://www.youtube.com/watch?v=uJNnZtE00ko', 'Alternation of generations (first 10 min)'], ['https://www.youtube.com/watch?v=kBPLKUTtXBM', 'Nonvascular plants (3 min)'], ['https://www.britannica.com/video/73129/Bryophytes-liverworts-mosses-plants', 'Liverworts and mosses (4 min)']],
 6: [['https://www.youtube.com/watch?v=ExaQ8shhkw8', 'Plant reproduction (10 min)'], ['/BIOS102/video-quiz.html?w=6', 'Video quiz: Flowering plant life cycle (13 min)']],
 7: [['https://www.youtube.com/watch?v=wd-QnKlfZHI', 'Animals (8 min)'], ['https://www.shapeoflife.org/video/sponges-origins', 'Sponges: Origins'], ['https://www.shapeoflife.org/video/cnidarians-life-move', 'Cnidarians: Life on the Move']],
 8: [['https://www.shapeoflife.org/video/flatworms-first-hunter', 'Flatworms: The First Hunter'], ['https://www.youtube.com/watch?v=dYPF5dmT__o', 'Nematoda (4 min)'], ['https://www.shapeoflife.org/video/annelids-powerful-and-capable-worms', 'Annelids: Powerful and Capable Worms'], ['/BIOS102/video-quiz.html?w=8', 'Video quiz: Earthworm dissection (two videos, 21 min each)']],
 9: [['https://www.shapeoflife.org/video/molluscs-survival-game', 'Molluscs: The Survival Game'], ['/BIOS102/video-quiz.html?w=9', 'Video quiz: Clam dissection (18 min)']],
 10: [['https://www.shapeoflife.org/video/terrestrial-arthropods-conquerors', 'Terrestrial Arthropods: The Conquerors'], ['https://www.youtube.com/watch?v=zvCQMbymcss', 'One-variable chi-square (11 min)']],
 11: [['https://www.shapeoflife.org/video/echinoderms-ultimate-animal', 'Echinoderms: The Ultimate Animal'], ['https://www.shapeoflife.org/video/chordates-we%25E2%2580%2599re-all-family', 'Chordates: We’re All Family'], ['https://wisconsin.pbslearningmedia.org/resource/d54af92e-df97-4037-91b1-6aadd39f7a67/dissection-101-detailed-frog-dissection-video-part-1-of-2/', 'Frog dissection, part 1 (9 min)'], ['https://wisconsin.pbslearningmedia.org/resource/ec136f4a-aeac-4aad-90c5-3a7ff15bbe6b/dissection-101-detailed-frog-dissection-video-part-2-of-2/', 'Frog dissection, part 2 (24 min)']]
};
window.LINKS = [
 [1, 2, 'Protists are eukaryotes; cyanobacteria are prokaryotes. A cyanobacterium-like cell became the chloroplast.'],
 [2, 4, 'Green algae are the likely ancestors of land plants.'],
 [1, 3, 'Some fungi live with cyanobacteria as lichens.'],
 [3, 7, 'DNA places fungi closer to animals than to plants.'],
 [4, 5, 'Both alternate generations; the dominant one switched from gametophyte to sporophyte.'],
 [5, 6, 'Heterospory came before seeds.'],
 [7, 8, 'Bilateral symmetry and a third germ layer appear in flatworms.'],
 [8, 9, 'Annelids and molluscs are coelomate protostomes.'],
 [8, 10, 'Annelids and arthropods are both segmented.'],
 [9, 11, 'A sea star feeds on clams; protostomes give way to deuterostomes.'],
 [6, 10, 'Flowering plants and insects changed together (coevolution).'],
 [2, 11, 'Plankton and filter feeding feed many sea animals.']
];
/* Worksheets the manual hands out: a place to plan and record. The graded copy is still handed in as the course says.
   part = [heading, note, [writing lines], table: [column names, row names] or nothing] */
window.SHEETS = {
 1: [
  ['Pilobolus hypothesis (manual p. 38)', 'Extra credit, up to 2 points. To be done on CANVAS: due by the beginning of your lab period next week. Draft it here.', ['My hypothesis', 'My prediction: constant light (control)', 'My prediction: no light (foil)']]
 ],
 3: [
  ['Write-up notes (p. 40)', '15 points. To be done on CANVAS: due by the beginning of your lab period next week. Draft it here. Your tables are in My Sheet. Late submissions will be deducted two points/24 hours after the due date for up to 48 hours (max -4 pts).', ['What we tested and why', 'What we did', 'What we found', 'What it means for the hypothesis', 'Was each prediction supported? Mycelium, developing sporangiophores, developed sporangiophores, sporangia shot', 'Biological reasons for the results, with a source', 'Reference']]
 ],
 10: [
  ['Animal behavior write-up notes (p. 131)', '20 points. To be done on CANVAS: due by the beginning of your lab period next week. Draft it here. Your data are in My Sheet. Late submissions will be deducted two points/24 hours after the due date for up to 48 hours (max -4 pts).', ['Introduction', 'Methods', 'Results', 'Discussion', 'Chi-square for habitat, pH and light: calculated value, table value, degrees of freedom, p, null hypothesis rejected or not', 'Biological reasons for each result, with a source', 'My own test: what happened, and what I would do differently', 'Reference']]
 ]
};
