# BIOS102 course site

Static pages for a university lab course, 11 weeks. The repository is public: no names, student data, account addresses, keys or secrets in any committed file. The root `CLAUDE.md` also applies. This file is removed from the website by `.github/workflows/pages.yml`.

## Layout

- `index.html` course home. `lab.html?w=<n>&s=pre|in|post` runs a week; `&at=<step>` opens one step. These addresses must keep working.
- `01_...` to `11_...` one folder per week (the number is the week): `index.html`, `prelab/`, `during_lab/`, `postlab/` (generated link pages) and `content/` (that week's lesson content).
- `student/`, `instructor/`, `account/`, `docs/` generated folder pages.
- `shared/labs.json` generated list of weeks and steps.
- `course/` the one engine every week shares (`app.js`, `nav.js`, `deck.js`, styles, photos, steps).
- `neotuni/` (beside `BIOS102/`) holds My Path; the old addresses forward.

## Content and engine

A week's words, questions and bench steps go in its `content/` folder. Behaviour goes in `course/`, once, for all weeks. Never copy engine code into a week folder. A new kind of content file must be added to the answer-key check first.

## Generators (`scripts/bios102/`, not published)

Never edit a generated page by hand: change the generator or its source and run it.

1. `node scripts/bios102/build-labs.js` writes `shared/labs.json` (reads `lab.html`, the course scripts, and `BUILDING` and `BLURB` in `index.html`).
2. `node scripts/bios102/build-weeks.js all` writes the week pages (after step 1).
3. `node scripts/bios102/build-shared.js` writes the four shared folder pages (after step 2).

After editing any `content/` file, double-click `scripts\bios102\bump-versions.bat`. It shows what would change, then updates the `?v=` in every page that loads the file, so students do not see a cached copy. If titles or steps changed, run the generators too.

`In progress` on the home page (`BUILDING`): a named In-Lab step in `course/steps.js` has no photo at all in `course/photos.js`.

## Answer keys

No plain answer key for a written answer goes in a course file. Files hold a marker; the keys are in the database, given out only after a real answer. The key tools are private, in `Claude outputs\bios102-keys\` (gitignored). After adding or changing answers, run `move-keys.js` there: dry run first, then `--apply`. GitHub-Sync stops an upload that has a plain key.

## Uploading and checking

- `GitHub-Sync.bat` uploads web files from `BIOS102/` and `neotuni/` after its checks. A week number uploads only that folder; choose `A` when shared pages changed. It does not upload `.md`, `.bat`, `.ps1` or `scripts/`.
- `Pre-Lab.bat`, `In-Lab.bat`, `Post-Lab.bat` check one part of all weeks against the lab manual and fix this PC's copy only. They never commit or publish. Run the version step afterwards.
- `Start_CL_2.bat` and the `.bat` launchers in the week folders only start Claude Code sessions.
- Check changes at 1366x800 and 390x844, with the database address blocked.

## Rules

- One idea per screen (students have ADHD). Pages load `course/deck.js`.
- Drawings are never graded. Drawing is for the student: predict, build, blank, compare, fix, rate.
- Private answers stay on the student's device. Nothing personal reaches an instructor unless the student shares it. Saved work uses `bios102v2.*` keys in the browser, and those keys follow a signed-in student's account, so a private item must not use that prefix.
