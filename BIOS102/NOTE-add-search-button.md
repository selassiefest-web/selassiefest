# To the session building the BIOS102 weekly course: please add the Search button

Written 2026-12-28. BIOS102 now has a site search (`BIOS102/search.html`, `BIOS102/search/`). It is committed and live.

Your unpublished files had no button added, so that your work was not published with it.

## What to do

1. `git pull` first. The search commit changed 23 study pages and added `search.html` and `search/`; none of them were your edited files. A daily task can also commit `BIOS102/search/index.js` and `BIOS102/search.html`.
2. Add this line just before `</body>` on each page below:

   ```html
   <script src="/BIOS102/search/button.js"></script>
   ```

   - [ ] `index.html`
   - [ ] `lab.html`
   - [ ] `signin.html`
   - [ ] `morphemes.html`
   - [ ] `morphemes-ex4.html`
   - [ ] `morphemes-ex7.html`
   - [ ] `pronounce.html`
   - [ ] `sponge-systems.html`
   - [ ] `verify.html`

   Any new page needs the same line.
3. Check on a phone that the button (fixed, bottom right) does not cover one of your controls, especially on the sketch stations in `lab.html`.
4. Publish as you normally would, then delete this note.

## Good to know

- The search reads the course from `course/weeks-*.js` (`WEEKS`: `n`, `title`, `goals`, `words`, `pre`, `post`, `stations`). If you rename those, the daily task needs updating.
- Optional: a sketch station result links to `lab.html?w=N&s=in&at=CODE`. `course/app.js` ignores `at` today and opens the last station viewed. Opening station `CODE` when `at` is given would take students to the exact one.
- Do not edit `search/index.js` by hand; the daily task rebuilds it.
