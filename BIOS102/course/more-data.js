/* Big Idea, Think Like a Scientist and the Biology Map: one entry per lab week.
   IDEA: say = the idea; steps = put in order (correct order as written); why = explain from memory; use = [new situation, answer].
   THINK: a made-up practice study (numbers invented for practice, not real data).
   LINKS: [week a, week b, how they belong together]. */
window.IDEA = {
 1: { say: 'Names and groups follow shared ancestry.', steps: ['Class', 'Domain', 'Family', 'Genus', 'Kingdom', 'Order', 'Phylum', 'Species'], stepsKey: '~81c6c0cfed', why: ['Why do homologous structures matter to classification?', '~896e1e7461'], use: ['Two microbes look alike under the light microscope, but their DNA sequences differ greatly. How close are they?', '~ae82b57ec4'] },
 2: { say: 'Protists are many different eukaryotes, grouped by ancestry and not by how they look.', steps: ['A mosquito bites', 'Merozoites are released', 'Merozoites enter red blood cells', 'Ring-like trophozoites appear', 'Sporozoites enter liver cells'], stepsKey: '~cbc1140865', why: ['Why are green algae placed close to plants?', '~f517378458'], use: ['A new single cell is covered in short cilia and has a large and a small nucleus. Which group does it belong to?', '~e592ea1eb5'] },
 3: { say: 'Fungi digest food outside the body and spread by spores.', steps: ['A sporangium is shot from the sporangiophore', 'An animal eats the grass', 'It passes through the gut', 'It sticks to grass', 'Spores germinate in fresh dung'], stepsKey: '~488584a8d1', why: ['Why is a mushroom not the whole organism?', '~35b1533335'], use: ['A Pilobolus dish wrapped in foil has one small hole on the left. Where do you expect the sporangia?', '~7c907e4e7d'] },
 4: { say: 'Plants alternate between a haploid gametophyte and a diploid sporophyte.', steps: ['A gametophyte grows', 'A spore germinates', 'Gametes form by mitosis', 'Meiosis makes spores', 'Sperm swims to the egg', 'The zygote grows into a sporophyte'], stepsKey: '~9048e5fa04', why: ['Why are mosses small and found in damp places?', '~ba733dcb07'], use: ['A liverwort bed has only female plants. Can it still spread?', '~780a2ffd1b'] },
 5: { say: 'Vascular tissue let the sporophyte become the large plant.', steps: ['A prothallus grows', 'A spore lands', 'A young sporophyte grows', 'Meiosis in a sporangium', 'Sperm swims to the egg', 'The prothallus withers'], stepsKey: '~35cc391a7f', why: ['What is the difference between homosporous and heterosporous plants?', '~7bfa868fe8'], use: ['A plant makes two sizes of spores. What gametophytes do you expect?', '~3d70663974'] },
 6: { say: 'Seeds and pollen freed plant reproduction from water.', steps: ['A pollen tube grows down the style', 'Double fertilization', 'Pollen lands on the stigma', 'The ovary becomes a fruit', 'The ovule becomes a seed', 'Two sperm reach the embryo sac'], stepsKey: '~6d4e456098', why: ['Why can seed plants reproduce in dry places?', '~5660de8155'], use: ['A tree bears seeds lying open on the scales of a cone. Which group?', '~ccfad4e88b'] },
 7: { say: 'Tissues separate sponges from the other animals.', steps: ['It leaves by the osculum', 'It passes the canals', 'It reaches the spongocoel', 'Water enters a pore'], stepsKey: '~a000628f40', why: ['How does radial symmetry help a cnidarian?', '~b6bd01ecac'], use: ['An attached animal has stinging cells, a mouth and one gut cavity. Phylum and body form?', '~8b78ec2b70'] },
 8: { say: 'Three worm phyla show three body plans: no cavity, false cavity, true coelom.', steps: ['Anus', 'Crop', 'Esophagus', 'Gizzard', 'Intestine', 'Mouth', 'Pharynx'], stepsKey: '~7a275c44e3', why: ['What does a complete gut add?', '~b0b832385c'], use: ['A worm has rings inside and out, bristles and red blood. Phylum?', '~c514ce1986'] },
 9: { say: 'One body plan of foot, visceral mass and mantle takes very different shapes.', steps: ['Cilia move it to the labial palps', 'Food enters the mouth', 'Mucus on the gills traps food', 'Water enters the incurrent siphon', 'Water leaves by the excurrent siphon'], stepsKey: '~7189c6e26f', why: ['Why do cephalopods succeed as predators?', '~33fd593a42'], use: ['An animal has eight overlapping shell plates and clings to rock. Class?', '~19ef94686f'] },
 10: { say: 'A jointed exoskeleton suits many ways of life, and behavior can be tested.', steps: ['Calculate chi-square', 'Compare with the table value', 'Count the isopods', 'Set up the choices', 'State the null hypothesis', 'Work out the expected numbers'], stepsKey: '~05cdd81fbd', why: ['When do you reject the null hypothesis?', '~2a256f0523'], use: ['Chi-square is 2.1 with 3 degrees of freedom (table 7.82). What do you conclude?', '~aa491ba7fc'] },
 11: { say: 'Echinoderms and chordates look unlike but share their early development.', steps: ['It enters the radial canals', 'It runs through the ring canal', 'Pressure works the tube feet', 'Water enters the madreporite'], stepsKey: '~c89b76efd3', why: ['What four features mark chordates?', '~c266e2208e'], use: ['A sea animal is sac-like as an adult, but its larva has a notochord and tail. Phylum?', '~c32d80446d'] }
};
window.THINK = {
 1: ['A student says two pond samples hold the same species because both are thin green filaments.', [['Sample', 'Shape', 'DNA match to Oscillatoria'], ['A', 'Thin filament', '98%'], ['B', 'Thin filament', '71%']], 'Is the claim supported?', ['Yes: the shapes match', 'No: the DNA results differ a lot', 'Yes: both are green'], 1, 'The table does not show which species sample B is.'],
 2: ['A student looked for the clear envelope on 20 Eudorina colonies under bright light and 20 under low light.', [['Light', 'Colonies with an envelope seen (of 20)'], ['Bright', '3'], ['Low', '17']], 'What do the numbers suggest?', ['Low light makes the envelope easier to see', 'Low light makes a colony grow an envelope', 'Bright light destroys the envelope'], 0, 'One set of colonies in each light does not rule out differences between the colonies.'],
 3: ['Ten Pilobolus dishes were kept in light and ten in foil.', [['Condition', 'Mean sporangia shot'], ['Light', '34'], ['Foil', '6']], 'What can you say?', ['Light had no effect', 'More sporangia were shot in the light', 'Fungi photosynthesize'], 1, 'Counts alone do not show which direction the sporangia went.'],
 4: ['Moss shoots were fertilized with and without a water film.', [['Treatment', 'Sporophytes per 50 female tips'], ['Sprayed daily', '31'], ['Kept dry', '2']], 'Why the difference?', ['Sperm need water to swim', 'Water makes spores', 'Dry moss has no chlorophyll'], 0, 'It does not show how far the sperm can travel.'],
 5: ['Fern spores were sown on wet and on barely damp soil.', [['Soil', 'Young sporophytes after 8 weeks'], ['Wet', '47'], ['Barely damp', '5']], 'Which stage is most likely limited by water?', ['Meiosis', 'Sperm reaching the egg', 'Making xylem'], 1, 'Fewer spores may also have germinated on the dry soil; that was not counted.'],
 6: ['Lily flowers were covered or left open.', [['Flowers', 'Seeds per fruit'], ['Open', '210'], ['Bagged', '12']], 'What does this support?', ['Most pollen arrives from outside the bag', 'Bags cause double fertilization', 'Lilies have no pollen'], 0, 'It does not show which visitor carried the pollen.'],
 7: ['Hydra were fed or starved, and buds were counted after 10 days.', [['Group', 'Mean buds'], ['Fed daily', '5.2'], ['Fed once', '1.1']], 'What is the best reading?', ['Food goes with more budding', 'Starving triggers budding', 'Budding is sexual'], 0, 'It does not show whether starved Hydra started sexual reproduction.'],
 8: ['Planaria were timed in light and in shade.', [['Condition', 'cm per minute'], ['Bright light', '9'], ['Shade', '5']], 'A fair conclusion?', ['They see predators', 'They moved faster in bright light', 'Light damages their gut'], 1, 'Speed alone does not say why they moved faster.'],
 9: ['Clams were placed in cloudy water.', [['Time', 'Cloudiness (units)'], ['Start', '80'], ['2 hours, with clams', '22'], ['2 hours, no clams', '71']], 'Why is the no-clam tank there?', ['To show settling without clams', 'To feed the clams', 'It is not needed'], 0, 'It does not show how much of the food the clams digested.'],
 10: ['Sixty isopods chose a dark or a light chamber.', [['Chamber', 'Observed', 'Expected'], ['Dark', '45', '30'], ['Light', '15', '30']], 'Chi-square is 15, table value 3.84. Decide.', ['Keep the null hypothesis', 'Reject the null hypothesis', 'Repeat with no light chamber'], 1, 'It does not show whether darkness or moisture drew them, unless both chambers were equally damp.'],
 11: ['A frog was kept with its skin moist or dry for a short test.', [['Skin', 'Oxygen taken in (units)'], ['Moist', '10'], ['Dry', '6']], 'What does the skin seem to do?', ['Take part in gas exchange', 'Replace the heart', 'Nothing'], 0, 'It does not separate skin uptake from changes in breathing with the lungs.']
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
 3: [
  ['Pilobolus hypothesis (manual p. 38)', 'Think about how the sporangium is shot when moisture and light are right.', ['My hypothesis', 'My prediction']],
  ['Table 1: my group, after the first week (p. 39)', 'Date each set of counts.', ['Date'], [['Grid squares with mycelium', 'Developing sporangiophores', 'Developed sporangiophores', 'Sporangia shot toward light', 'Other observations'], ['Constant light', 'No light']]],
  ['Table 2: pooled class data (p. 40)', 'Use the class averages.', ['Date'], [['Grid squares with mycelium', 'Developing sporangiophores', 'Developed sporangiophores', 'Sporangia shot toward light', 'Other observations'], ['Constant light, average', 'No light, average']]],
  ['Write-up notes (p. 40)', 'Draft here, then hand it in the way your instructor tells you.', ['What we tested and why', 'What we did', 'What we found', 'What it means for the hypothesis']]
 ],
 10: [
  ['Habitat preference (manual p. 125)', 'Isopods live in moist, decaying litter with little light.', ['Null hypothesis', 'Hypothesis', 'Prediction', 'Independent variable', 'Dependent variable']],
  ['Habitat data (p. 127)', 'Expected = class total ÷ 4.', [], [['My group, observed', 'Class, observed', 'Class, expected'], ['Sand', 'Bark mulch', 'Moss', 'Pine shavings', 'Total']]],
  ['pH preference (p. 125)', '', ['Null hypothesis', 'Hypothesis', 'Prediction', 'Independent variable', 'Dependent variable', 'pH of the grapefruit juice', 'pH of the ammonia']],
  ['pH data (p. 127)', 'Expected = class total ÷ 3.', [], [['My group, observed', 'Class, observed', 'Class, expected'], ['Water (pH 7)', 'Grapefruit juice', 'Ammonia', 'Total']]],
  ['Light preference (p. 126)', '', ['Null hypothesis', 'Hypothesis', 'Prediction', 'Independent variable', 'Dependent variable']],
  ['Light data (p. 128)', 'Expected = class total ÷ 2.', [], [['My group, observed', 'Class, observed', 'Class, expected'], ['No light', 'Visible light', 'Total']]],
  ['My own preference test (pp. 126, 128)', 'No chi-square for this one: describe the result in words.', ['The preference I test', 'Hypothesis', 'Prediction', 'Independent variable', 'Dependent variable'], [['Variable', 'Observed'], ['Choice 1', 'Choice 2', 'Choice 3', 'Choice 4', 'Total']]],
  ['Animal behavior write-up notes (p. 131)', 'Draft here, then hand it in the way your instructor tells you.', ['Introduction', 'Methods', 'Results', 'Discussion']]
 ],
 11: [
  ['Echinoderm film notes: "Shape of Life" (manual p. 138)', 'Fill these in while you watch.', ['Which echinoderm is a five-part tube?', 'Which echinoderm is a five-part sphere?', 'What coordinates the five-part plan instead of a brain?', 'What do sea urchins eat, and how do they find it?', 'Which small echinoderm catches prey with feathery arms?', 'The canals that push water through a sea star\'s arms', 'True or false: special tube feet let sea stars sense light and see images', 'What does a sea star put into a gap in a mussel?', 'What service do sea cucumbers give an ecosystem?', 'Pycnopodia: what does it eat and how many arms?']],
  ['Frog outside (p. 139)', '', ['Front and hind feet: digits and webbing', 'Ears: where, and what kind', 'Male or female, and how you know', 'Skin: texture and thickness']],
  ['Frog mouth (p. 140)', '', ['What are the teeth for?', 'What does the glottis do?', 'How does the tongue catch food?']]
 ]
};
