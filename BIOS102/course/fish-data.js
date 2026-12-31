/* Strange Fish Parts I to III. Instructions, questions and choices are word for word from the Fall 2026 Canvas quizzes
   (course 853604), typos included. No answer keys: the instructor grades.
   read: [material, where, plain, science, why]. words: [term, meaning, job here]. asks: [id, skill, question, choices]. */
window.FISH = {
  rule: 'Answer only from the Week 1A readings, figures and videos. Say where each answer comes from (reading and page, or video and time). Outside knowledge, including anything an AI tool added that is not in these materials, will cost you heavily.',
  prompts: {
    summary: 'Use only the document I attached. Summarize it for a first-year biology student: the subject, what happens or what is reported, and why it matters. Give the page number after every sentence. Add nothing that is not in the document. If something is not in it, say "not in the document". Do not answer my assignment questions.',
    follow: [
      ['Plain English', 'Using only the attached document, explain page [number] as if I am new to biology. Add no outside facts.'],
      ['Scientific', 'Using only the attached document, explain the scientific terms on page [number]. If the document does not define one, say so.'],
      ['Why it matters', 'Using only the attached document, tell me why page [number] matters to the rest of it. Keep what the authors state apart from your interpretation.']
    ]
  },
  parts: [
    {
      n: 1, title: 'Strange Fish (Part I)',
      instructions: 'Read through "Strange Fish  (Part I) and answer the following questions.',
      big: [['Before you read', 'This part is a curator’s diary. Watch what gets noticed, and keep what is seen apart from what is felt or guessed.']],
      read: [['Strange Fish (Part I)', 'pages 1–3. The model picture for question 1 is on page 3 (Handout I)',
        'A diary entry about a day at a museum. Read the footnote on page 1 first.',
        'Collect observations: what the words and the picture let you see.',
        'Science starts from observations, so sort them from impressions.']],
      video: [],
      words: [['curator', 'the person who looks after a museum’s collection', 'the diary writer’s job'], ['trawler', 'a fishing boat that drags a net', 'where the catch comes from']],
      asks: [
        ['f1', '', 'Look at the picture in "Strange Fish (Part I) of a Coelacanth model. What characteristics do you see that might have led Ms. Courtenay-Latimer to believe that such a fish might be special?  (describe at least two)'],
        ['f2', '', 'What should Ms. Courtenay-Latimer do next? (Remember, she is not a fish expert.)']
      ]
    },
    {
      n: 2, title: 'Strange Fish (Part II)',
      instructions: 'Please read through Strange Fish (Part II) and then answer the questions below.',
      big: [['Before you read', 'The diary continues. Follow who is asked, what is done with the fish, and what answer comes back.']],
      read: [['Strange Fish (Part II)', 'pages 4–5',
        'More diary entries, over several weeks.',
        'Trace the chain from a sketch to an identification.',
        'Notice how one finding can change what people thought they knew.']],
      video: [['Never extinct (video)', 'LhyQ5z5f-m8'], ['Coelacanth (video)', '4jl_txxYQEA']],
      words: [['cable', 'a telegram', 'how the reply arrives'], ['taxidermist', 'someone who preserves and mounts animals', 'who helps with the fish']],
      asks: [
        ['f3', '', 'Why was there a gap of 70 million years in the coelacanth’s fossil record? (think about the process of fossilization and where coelacanths are found).'],
        ['f4', '', '(a) Did these scientists capture the last coelacanth? Why or why not? (b) What should the scientists do to gain more information on coelacanths? (c) If there are more coelacanths, why is it important that the scientists find them?'],
        ['f5', '', 'Why might a scientist studying evolution be so excited about a coelacanth being found? (Think again about the structure of the fish.)']
      ]
    },
    {
      n: 3, title: 'Strange Fish (Part III)',
      instructions: 'Read through "Strange Fish (Part III)" and then answer the questions below.',
      big: [['Before you read', 'Follow-up facts, then a branching diagram. Ask what each fact rests on.']],
      read: [['Strange Fish (Part III)', 'page 6 and the diagram after it',
        'A list of things learned later, then a picture of how animal groups branch.',
        'Read the diagram from the bottom up and follow one branch at a time.',
        'Later evidence can keep or change an earlier idea.']],
      video: [['Never extinct (video)', 'LhyQ5z5f-m8'], ['Coelacanth (video)', '4jl_txxYQEA']],
      words: [['extant', 'still living', 'used for one group of fishes'], ['phylogeny', 'how groups are related by descent', 'what the diagram shows']],
      asks: [
        ['f6', '', 'Look again at the title of this case: “A Strange Fish Indeed: The ‘Discovery’ of a Living Fossil” Why might the word “discovery” be in quotation marks?'],
        ['f7', '', 'Coelacanths are the direct ancestors to the first amphibians.', ['True', 'False']],
        ['f8', '', 'Which of the following are the most likely reasons that a living coelacanth wasn\'t found for another 14 years after Ms. Courtenay-Latimer discovered it?', ['Coelacants live deep in the oceans.', 'The scientists didn\'t know the techniques to capture it.', 'The coelacants live in small populations.', 'All of these possible reasons are logical.']],
        ['f9', '', 'Based on the phylogeny image in this reading, what is the most likely direct pathway to the evolution of birds?', ['sarcopterygian-crossopterygians-birds', 'telosts-coelacants-ancestral land vertebrates-birds', 'sharks-lungfishes-amphibians-birds', 'jawless fishes-coelacanth-crosspterygians-birds']]
      ]
    }
  ]
};
