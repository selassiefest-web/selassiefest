/* Week 10 experiment journey "Where Would You Hide?" (BIOS102/isopods.html, course/isopods.js).
   Every string under "man" is the lab manual's own wording (page = printed page number): never reword it.
   "help" strings are course helpers, shown apart from the manual and stating no new facts. */
window.ISOPODS = {
  man: {
    intro: [123, 'In this part of the lab, you will conduct investigations to determine behavioral preferences of terrestrial crustaceans known as isopods (Oniscus sp.). Isopods are scavengers and are found in habitats where there is debris consisting of dead plant and animal material. However, terrestrial isopods may also eat fresh plants. These isopods are often burrowers with strong jaws that can chew through wood and are able to digest cellulose using the microflora in their guts.'],
    experts: [123, 'Since you are not “isopod experts”, the predictions that you design are based on knowing very little information about isopods. However, you can still make “educated guesses” as to what you think may happen. You will design a general hypothesis (H1) and predictions for each preference test.'],
    nullh: [123, 'To determine if your hypothesis is correct or not, you will also set up a null hypothesis (H0) which states that there is no significant difference between the expected and observed results. Null hypotheses are testable by statistics, which is why we use these in addition to our general hypotheses. In other words, for a null hypothesis, we expect there to be NO difference in preference in habitat (acidity, light etc.) for isopods. Therefore, you would expect that for any of the variables, there will be an equal likelihood of preferring any of the possible choices.'],
    chiSoon: [123, 'To test whether to accept or reject the null hypothesis, we will use a statistic called the Chi-Square test (described later in this laboratory exercise).'],
    think: [125, 'When setting up your hypotheses/predictions for the investigations, think about what you have learned about terrestrial isopods: they live in decaying debris on the moist forest floor where they receive little sunlight. The independent variable is the variable that is changed by the scientist. The dependent variable is the variable that the scientist focuses on to see how it changes in response to the independent variable.'],
    variables: [123, 'Variables that you will test are:'],
    variableList: ['(1) habitat', '(2) pH of environment,', '(3) light', '(4) your own design (e.g. food, combination of above variables etc.)'],
    materialsHead: [123, 'Materials for Investigation (per group of 4 students):'],
    materials: ['Isopods (approximately 15/group)', '5-chamber choice tray', '2-chamber choice tray (for light test only)', 'acrylic lid for tray', 'cotton balls', 'tweezers', '2 petri dishes', 'Habitat test: sand, bark mulch, moss, pine shavings', 'Acidity test: water (neutral), grapefruit juice (acid), ammonia (base)', 'Light test: black construction paper'],
    otherHead: [123, '(Other possible materials available for independent test design):'],
    other: ['milk of magnesia', 'lemon juice', 'blue and yellow acetate paper', 'lettuce', 'mushrooms (or other vegetables)', 'apples (or other fruit)', 'silk', 'sandpaper', 'filter paper', 'burlap'],
    every: [124, 'Every group will conduct THREE preference tests using the materials provided:'],
    load: [124, 'Put materials to be tested in the side chambers.'],
    move: [124, 'Use tweezers to move isopods from original container to center chamber.'],
    cover: [124, 'Place a petri dish cover over the isopods.'],
    dark: [124, 'Place a piece of black construction paper over dish with isopods for two minutes to allow isopods to acclimate without distraction.'],
    run: [124, 'Each test should run for 15 minutes. When ready to begin, remove paper and petri dish cover and place acrylic lid over chamber and watch isopods make their preference.'],
    quiet: [124, 'While test is running: keep movement and talking to a minimum to lessen effect on isopods.'],
    record: [124, 'When test is complete: (1) record on data sheet the number of isopods in each side chamber (2) remove isopods and place back in original container.'],
    rest: [124, 'Allow for at least 5 minutes between tests: It has been determined that repeated use of the same isopods does not influence their preference in subsequent tests.'],
    own: [124, 'Every group will conduct ONE preference test of their own design: For this test, think about the results that you receive from your other tests to decide which variable(s) you want to test further.'],
    finished: [124, 'When finished with all tests: Place isopods in location determined by instructor for “used isopods”. We will not use the same isopods for more than one lab period per day.'],
    guidelines: [124, 'General guidelines for each preference test:'],
    own4: [126, 'Investigation 4: Preference Test of Own Design'],
    ownDesc: [126, 'Give a short description of what preference you plan to investigate:'],
    ownNoNull: [126, '(Since we’re not doing a X2 test for this investigation, there is no need to set up a null hypothesis)'],
    ownSheet: [128, 'Investigation 4: Preference test of own design (no Chi-square test will be done—you will summarize qualitatively in results section)'],
    acceptRule: [130, 'if χ2 (calculated) is LESS THAN χ2 (table), then we ACCEPT the null hypothesis that there is no difference in the observed and expected results. Observed results are NOT significant.'],
    table: [127, 'Determine degrees of freedom and χ2 table value. Assume p = 0.05'],
    writeup: [131, 'Animal Behavior Lab Write-Up: (20 points) To be done on CANVAS: Due by the beginning of your lab period next week. Late submissions will be deducted two points/24 hours after the due date for up to 48 hours (max -4 pts). Late submissions will not be accepted after the 48 hours unless under extenuating circumstances with documentation provided to instructor.']
  },
  tests: [
    { id: 'hab', name: 'Habitat', title: 'Investigation 1: Habitat Preference', page: 125, cats: ['Sand', 'Bark mulch', 'Moss', 'Pine shavings'], table: 7.82,
      method: ['Habitat preference [sand, bark mulch, moss, pine shavings]', '-eliminate humidity differences between substrates by making all habitats moist'],
      rows: ['Sand', 'Bark mulch', 'Moss', 'Pine shavings'], sheet: 127,
      note: 'To determine expected number in class data, take total number observed for class data and divide by 4',
      iv: '~ddc83e0cf3', dv: '~9576dc30e1' },
    { id: 'ph', name: 'pH', title: 'Investigation 2: pH Preference', page: 125, cats: ['Water', 'Grapefruit juice', 'Ammonia'], table: 5.99,
      method: ['pH preference [water, grapefruit juice, ammonia]', '-since only 3 side-chambers will be used, put a piece of tape in front of the 4th side chamber to keep isopods from entering it.'],
      rows: ['Water pH = 7', 'Grapefruit Juice', 'Ammonia'], sheet: 127, ph: [1, 2],
      note: 'To determine expected number in class data, take total number observed for class data and divide by 3',
      iv: '~0eeac7485c', dv: '~9576dc30e1' },
    { id: 'light', name: 'Light', title: 'Investigation 3: Light Preference', page: 126, cats: ['No light', 'Visible light'], table: 3.84,
      method: ['Light preference [no light, visible light]', '-put half of isopods in light chamber and half of isopods in dark chamber to begin test'],
      rows: ['No light', 'Visible light'], sheet: 128,
      note: 'To determine expected number in class data, take total number observed for class data and divide by 2',
      iv: '~346a116b8d', dv: '~9576dc30e1' }
  ],
  // "Guidelines for Chi-Square Test", manual pp. 129-130, one screen each
  guide: [
    { id: 'what', title: 'Chi-square: what is it?', page: 129, text: ['Guidelines for Chi-Square (χ2) Test', 'What is it?', 'Chi-square is a statistical test commonly used to compare observed data with data that we would expect to obtain according to a specific hypothesis. Were the deviations (differences between observed and expected results) the by-product of chance, or were they due to other factors? How much deviation can occur before the investigator must conclude that something other than chance is at work, causing the observed results to differ from the expected results?', 'The chi-square test always tests the null hypothesis, which states that there is no significant difference between the expected and observed results.'] },
    { id: 'how', title: 'Chi-square: the example', page: 129, text: ['EXAMPLE:', 'Null hypothesis (H0): There is no difference in female grasshopper mating ability based on size. (This is testable)', 'Hypothesis (H1): Mating of female grasshoppers is influenced by size.', 'Prediction: Large female grasshoppers are more likely to mate than small females due to being more easily seen.', 'How to calculate chi-square?', 'χ2 = ∑ [(observed values – expected values)]2 / expected values', 'The most difficult part of the calculation is to determine what is the expected value. Usually with most chi-square tests, since we are testing the null hypothesis of no difference between the categories, we can use the rule of thumb:', 'Expected (E) = total number of responses equally distributed between each category of response.'] },
    { id: 'worked', title: 'Chi-square: worked numbers', page: 129, text: ['For our example:', '11 small females mated', '23 large females mated'],
      table: [['Mating', 'Observed (O)', 'Expected (E)', '(O-E)', '(O-E)2', '(O-E)2 / E'], ['Small female', '11', '17', '-6', '36', '2.118'], ['Large females', '23', '17', '+6', '36', '2.118'], ['Totals', '34*', '34', '', '', '∑ = 4.236']],
      after: ['*Since 34 is the total number of observations, if we divide this by two (number of categories), we get the expected value for each category (34/2=17)', 'χ2 (calculated) = 4.236'] },
    { id: 'p', title: 'Chi-square: error and df', page: 130, text: ['We now have to compare this number with a table value for chi-square to determine if the value is significant. But, first we have to think about a probability of error (p). This could arise in the testing of the grasshoppers, maybe not noticing a chirp when it did in fact occur etc. Scientists usually want to only allow for about 5% error. In other words, we would like be 95% confident that are results are correct.', 'We also have to determine degrees of freedom(df). (We won’t go into the complexity of deriving degrees of freedom), but know that degrees of freedom can be calculated as the number of categories in the problem minus one. Degrees of freedom values are used to determine the chi-square table value of interest based on our probability of error.'] },
    { id: 'table', title: 'Chi-square: the table', page: 130, text: ['(Partial Chi-square table)', 'Probability of Error (p)'],
      table: [['Degrees of Freedom (df)', '10%', '5%', '1%', '0.1%'], ['1', '2.71', '3.84', '6.64', '10.83'], ['2', '4.60', '5.99', '9.21', '13.82'], ['3', '6.25', '7.82', '11.34', '16.27'], ['4', '7.78', '9.49', '13.28', '18.47']],
      after: ['In our example, we have 1 degree of freedom (2 categories – 1) and let’s say that we only want a probability of 5% error (p = 0.05)', 'THEN: our χ2 (table) = 3.84'] },
    { id: 'sig', title: 'Chi-square: significance', page: 130, text: ['To Determine Significance:', 'if χ2 (calculated) is GREATER THAN χ2 (table), then we can REJECT the null hypothesis that there is not a difference in the observed and expected results. Observed results are significant.', '(Note: If results are significant, you still have to look at the data to determine which direction the results are significant (i.e., larger size significantly results in mating OR larger size significantly results in NO mating).', 'if χ2 (calculated) is LESS THAN χ2 (table), then we ACCEPT the null hypothesis that there is no difference in the observed and expected results. Observed results are NOT significant.'] },
    { id: 'end', title: 'Chi-square: the conclusion', page: 130, text: ['Our χ2 (calculated) = 4.26 is GREATER THAN our χ2 (table) of 3.84 at a p=0.05 and df= 1. Therefore, we reject our null hypothesis (H0) that there is no difference in grasshopper mating ability based on female size. Furthermore, we accept H1 and can conclude that our prediction that larger females mate significantly more than smaller females than would be expected by chance.', 'References:', 'Lehner, P.N. 1996. Handbook of Ethological Methods, 2nd. Ed. Cambridge University Press, Cambridge.', 'Morgan JG and MEB Carter. 1996. Investigating Biology, 2nd Ed. Benjamin Cummings Publishing, Inc. New York'] }
  ]
};
