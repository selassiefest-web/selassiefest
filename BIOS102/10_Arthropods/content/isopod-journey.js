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
      note: 'To determine expected number in class data, take total number observed for class data and divide by 3' },
    { id: 'light', name: 'Light', title: 'Investigation 3: Light Preference', page: 126, cats: ['No light', 'Visible light'], table: 3.84,
      method: ['Light preference [no light, visible light]', '-put half of isopods in light chamber and half of isopods in dark chamber to begin test'],
      rows: ['No light', 'Visible light'], sheet: 128,
      note: 'To determine expected number in class data, take total number observed for class data and divide by 2' }
  ]
};
