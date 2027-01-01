/* The guide for a question the lab manual asks without printing an answer. The student writes the answer; this leads them to it.
   GUIDES is filled by guides-pre.js, guides-in.js and guides-post.js: { question: { steps: [...], check: '...', page: n } } */
(function () {
  'use strict';
  window.GUIDES = {};
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  // general: also guide a question that has no guide of its own yet
  window.guideFor = function (q, general) {
    var g = window.GUIDES[q];
    if (!g && general) g = { steps: ['Say what the question asks for, in your own words.', 'Go back to the manual page and your sketches. Write down each clue you find.', 'Look up the main word of the question in your textbook index.'], check: 'Your answer covers every part of the question and gives a reason.' };
    if (!g || g.own) return null;
    return {
      open: '<details class="guide"><summary>Guide me</summary><ol>' + g.steps.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ol></details>',
      check: '<b>This answer is yours to build.</b> Check it: ' + esc(g.check)
    };
  };
})();
