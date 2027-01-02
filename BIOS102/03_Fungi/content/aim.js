/* "Ready, Aim, Light!": the Pilobolus investigation. Behaviour is in course/aim.js.
   Every string under "manual" is the lab manual's own wording (page = printed page number), unchanged.
   **bold** and _italic_ mark the manual's own bold and italic. Everything else on the page is a prompt, not a fact. */
window.AIM = {
  manual: {
    intro: { p: 36, t: '_Pilobolus crystallinus_ (also called the shotgun fungus) is a member of the phylum Mucoromycetes (old name:Zygomycetes) of the Fungi kingdom. This fungus is called **coprophilous** because it grows on dung. It displays many unusual behaviors, one of which is that it is positively **phototropic**. You will investigate this behavior in this lab.' },
    variable: { p: 36, t: 'The variable that you will test is: (1) **No light** (using foil to cover the plates)' },
    groupHead: { p: 36, t: 'Materials for Investigation (per group of 4-5 students):' },
    group: ['Two sterile agar plates with rabbit dung', 'Aluminum foil', 'Sterile scalpel', 'Transparency grid'],
    classHead: { p: 36, t: 'Materials per class:' },
    perClass: ['_Pilobolus crystallinus_ culture dish', '95% ethanol', 'Autoclavable disposal bag'],
    methods: { p: 36, t: 'Every group will incubate one dish under constant fluorescent light conditions (**control**) and one dish under no light. Cultures take about ten days to two week to grow, so this lab will be done in two lab periods.' },
    first: { p: 36, head: 'First lab period:', steps: [
      'Disinfect the work surface with 95% ethanol. Wash your hands.',
      'Remove the scalpel from the wrapper, and then remove the protective shield from the blade being careful not to touch the scalpel blade to any surface.',
      'Lift the petri dish lid just enough to transfer the culture. Hold the lids over the dishes as you work to prevent airborne contamination. Cut a 1 cm cube of the _Pilobolus_ culture containing a mature sporangium and invert it onto the rabbit dung agar dish near a rabbit dung pellet. Replace the lid.',
      'Repeat for the second dish making sure to cover with foil for the no light variable.',
      'Replace the protective shield over the scalpel blade and dispose of the scalpel in the “sharpies” red container located on the sink.',
      'Wash your hands.',
      'Incubate the cultures at constant temperature and humidity under selected light conditions.'] },
    secondHead: { p: 36, t: 'Second lab period:' },
    mycelium: { p: 36, t: 'Observe the growth of the mycelium: use a stereomicroscope (dissecting scope) and focus beneath the agar surface. Look for thread-like lines coming off the cube of agar you inoculated. If unable to find them ask the instructor for help.' },
    squares: { p: 37, t: 'Using the supplied transparency grid, count how many squares have **mycelia** contained in them. Record your observations in Data Sheet Table 1.' },
    developing: { p: 37, t: 'Look for **developing sporangiophores** using a stereomicroscope (dissecting scope). They will be yellow to orange in color and look like a “blob”. Many will be located on or near the dung. Record your observations in Data Sheet Table 1.' },
    sporangia: { p: 37, t: 'Look for **sporangia**: use a stereomicroscope (dissecting scope) and find the thin **sporangiophores** topped by a black **sporangium (capsules containing spores)**. The entire structure measures about 0.5 cm. Record your observations in Data Sheet Table 1. _In order to finish your investigation within the lab period time it is important that you complete your observations in 30 minutes._' },
    lids: { p: 37, t: 'Look at the lids of your agar plates for the presence of black **sporangia (capsules with spores)** that have “shot off”. Place lid on a piece of white paper to see clearly. Record your observations in Data Sheet Table 2.' },
    clean: { p: 37, t: 'Clean all work areas with ethanol.' },
    dispose: { p: 37, t: 'At the completion of this exercise, dispose of culture dishes and all other materials in the autoclavable disposal bag. Wash your hands.' },
    board: { p: 37, t: 'Record data on board to obtain class data!' },
    parts: ['Spore Glob (Sporangium)', 'Light Sensing Region', 'Drops of Liquid', 'Sporangiophore', 'Hypha'],
    partsCaption: { p: 37, t: '_Pilobolus_ sporangiophore with sporangium' },
    partsNote: { p: 37, t: ['One sporangiophore will contain one capsule (sporangium with spores).', 'On your Petri dishes, you will see several sporangiophores each with a sporangium (collectively called sporangia)'] },
    how: { p: 39, t: [
      'Measure the extent of mycelium growth with the provided grid. Count how many squares show mycelium growth. Write down that number.',
      'Count the number of stalks not yet topped by a black sporangia and write them down as developing sporangia (may have an orange color tip).',
      'Count the number of stalks that are topped by a black sporangia. Write them down as developed sporangia.',
      'Under other observations write down any other information you might consider important.'] },
    sheetIntro: { p: 39, t: ['You will have 30 minutes to make your observations and fill in your results in Table 1.', 'You will have data for two variables (constant light and no light).'] },
    worksheet: { p: 38, head: 'Hypothesis/Prediction Worksheet EXTRA CREDIT (up to 2 points)', due: ['To be done on CANVAS:', 'Due by the beginning of your lab period NEXT WEEK'],
      t: 'When setting up your predictions, think about what you have learned about _Pilobolus crystallinus_: the sporangium (capsule with spores) is discharged as a unit when moisture and light conditions are appropriate. The sticky sporangium is propelled as far as 2 meters, reaching and sticking to grass leaves that will be eaten by an animal –horse, cow or rabbit. The intact sporangia pass through the animal’s digestive tract and are excreted, and the spores germinate in the fresh dung, thus completing the life cycle.' },
    writeup: { p: 40, head: '_Pilobolus_ Lab Write-Up: (15 points)', due: ['To be done on CANVAS:', 'Due by the beginning of your lab period NEXT WEEK'],
      t: 'Late submissions will be deducted two points/24 hours after the due date for up to 48 hours (max -4 pts). Late submissions will not be accepted after the 48 hours unless under extenuating circumstances with documentation provided to instructor.' },
    // Table 1's column and row names
    dishes: ['Constant fluorescent light', 'No light'],
    columns: ['Extent of mycelium growth (# squares/grid)', 'Number of developing sporangiophores [without sporangia]', 'Number of developed sporangiophores [with sporangia]', 'Number of sporangia “shot” toward light']
  }
};
