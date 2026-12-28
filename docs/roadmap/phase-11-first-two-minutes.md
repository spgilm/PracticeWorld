# Phase 11: The first two minutes (items 101–110)

*File names are as this plan had them. Where the code lives now is noted beside a name, and [the module reference](../MODULE_REFERENCE.md) lists every file as it is.*

Back to the [roadmap](../ROADMAP.md).

Shared conventions for phases 11–20. They extend the ones at the top of [phase 1](phase-01-first-impression.md):
- **Load on demand.** The first-load budget is nearly used up (about 1.33 of 1.40 MB). Every new feature goes in its own group in `src/loader.js`, opened with `loader.loadGroup(name)`. Only its button is in the first load.
- **Pure logic and screens stay apart:** rules in `src/<name>.js`, screens in `src/ui-<name>.js`.
- **Every new screen is added to `browser-tests/routes.js`.** The axe, keyboard, reflow, theme and screenshot checks then cover it.
- **Screens keep the person's place.** Redraw through `focusTitle()` and `notePlace()`, and close with the shared X, Escape and outside click.
- **Saved data** uses `practiceworld.<name>.v1`, is read through a `clean()` function, and is included in backups automatically.
- **Art is drawn in code** in the current style. Scenes go through `placeArt.draw`, `hobbyArt.draw` or `sceneWithPeople`.
- **Player screens are in English.** Staff text also ships in Spanish, Brazilian Portuguese and Haitian Creole, marked as waiting for a fluent reviewer.
- **Tests run in GitHub Actions only.** After a look change, run Screenshots with "Save the new pictures". After a story text change, run Story voices.

---

## 101. A guided visit for employers

**Built December 22, 2026.** The guided visit does not switch on demo mode; it opens each stop as it really is.

- **See:** "Show me around" on the front door. Six stops, about two minutes:
  1. The Home picture and a story
  2. The talk board
  3. A work shift
  4. A staff course with a state's rules
  5. Comfort settings and switch scanning
  6. How it's tested
- Each stop has two sentences and a "See the code" link. It can be left at any step, and it ends with links to the case study and GitHub.
- **How:**
  - `visit.js` holds the stops: screen, target, words and source file.
  - It runs on the existing tour spotlight and turns on demo mode, so every screen has something to show.
  - `#visit` opens it directly, so a resume can link to it.
- **Files:**
  - New: `src/visit.js`
  - Changed: `src/ui-tour.js`, `src/tour.js`, `src/front-door.js`, `src/deep-link.js`, `about.html`
- **Tests:**
  - Unit: every stop's target and source file exist.
  - Browser: the whole visit works with only the keyboard, and leaving early turns demo mode off and restores what was there.
- **Size:** M
- **Needs:** none

## 102. One search for everything

**Built December 22, 2026.**

- **See:** A search box on Home, also opened with "/". It finds stories, places, routines, recipes, games, jobs, courses and settings. Results show a picture and a short label, grouped, five at a time.
- **How:**
  - `search-index.js` builds its list from the data that already exists, so new content is included without extra work.
  - Everyday words lead to the right place: "bus" finds travel, "sick" finds calling in sick and urgent care.
  - Small spelling mistakes still match.
  - Each result opens through `deepLink.href`.
- **Files:**
  - New: `src/search-index.js`, `src/ui-search.js`
  - Changed: `src/shortcuts.js`, `src/deep-link.js`, `src/app.js`
- **Tests:**
  - Unit: every screen in `routes.js` can be found; 30 everyday words lead to the expected result; one-letter mistakes still match.
  - Browser: "/" then typing then Enter opens a story. The number of results is announced.
- **Size:** M
- **Needs:** none

## 103. One talk board

**Built December 22, 2026.**

- **See:** One board instead of two. Today "Talk board" and "Communication tools" overlap. The new one has the sentence bar on top, picture words with the color key, and pages for phrases, feelings, senses and my own words.
- **How:**
  - `aac-boards.js` becomes the only word list and takes in the groups from `ui-aac.js`.
  - Saved words and boards from both old stores move over once. The old copies stay until the move succeeds.
  - In-story boards use the same component with words that fit the place.
- **Files:**
  - Changed: `src/aac-boards.js`, `src/ui-talk.js`, `src/ui-aac.js` (retired at the end), `src/personal-world.js`, `src/share-setup.js`
- **Tests:**
  - Unit: the move keeps every saved word, drops duplicates and is safe to run twice.
  - Browser: the talk button works from a story, a game and Home. Switch scanning goes row by row.
- **Size:** L
- **Needs:** none
- **Watch:** People rely on word positions. Core words keep the places they have now.

## 104. A calmer Home

**Built December 22, 2026.** The old picture board and the talk board are now one.

- **See:** The Home picture, Now and Next, "Keep going" with the last three things opened, and one suggestion. The rest sits behind the existing tabs and search. On phones the header is one row.
- **How:**
  - `recent.js` remembers the last three activities by ID.
  - The comfort buttons move into one "Comfort" button on small screens.
  - The full catalog moves to its own "All activities" page.
- **Files:**
  - New: `src/recent.js`
  - Changed: `src/app.js`, `src/ui-learner.js`, `src/ui-front-door.js`, `style.css`
- **Tests:**
  - Unit: the list has no repeats, holds three and ignores retired IDs.
  - Browser: on a phone the picture, Now and Keep going fit in two screens; every old Home button is still reachable.
- **Size:** M
- **Needs:** 102

## 105. Smooth moves between places

**Built December 22, 2026.**

- **See:** Opening a place feels like going there: the tile grows into the scene and shrinks back on the way home. Doors open, and the bus rolls in for trips.
- **How:** `transitions.js` wraps screen changes in the browser's View Transitions feature. Without support, or with reduced motion or Quiet space, the change is instant.
- **Files:**
  - New: `src/transitions.js` (not kept: windows now grow out of their tile with `src/ui-arrive.js`)
  - Changed: `src/app.js`, `src/ui-picture-tiles.js`, `src/ui-chapters.js`, `style.css`
- **Tests:**
  - Browser: focus lands in the right place after a transition; nothing animates with reduced motion; quick double taps don't open two screens.
- **Size:** M
- **Needs:** none

## 106. A new look for the Staff academy

**Built December 22, 2026.**

- **See:** The academy matches the rest of the app. Course tiles have a scene, a time and a "done" mark. Language and state are chosen once and shown as one line with "Change". Tools (note coach, shifts, glossary, record) get their own tab.
- **How:** Reuses `ui-picture-tiles.js` and `course-scenes.js`. Courses are grouped as Start here, Health and safety, Rights, Communication, and Everyday support.
- **Files:**
  - Changed: `src/ui-staff-academy.js`, `src/staff-academy.js` (group per course), `src/staff-lang-tools.js`, `style.css`
- **Tests:**
  - Unit: every course has a group and a scene.
  - Browser: the state and language choice stays between courses; all four languages fit on a 320-pixel phone.
- **Size:** M
- **Needs:** none

## 107. Feature pages that preview well

**Built December 22, 2026.** The pages are made at build time into `go/`, from `scripts/feature-pages.json`.

- **See:** A short page for each of 12 features, with its own picture and text when the link is shared. One button opens that screen in the app.
- **How:** `scripts/build-pages.js` makes `go/<id>.html` from one list at build time. Each has link preview tags, one screenshot and plain text.
- **Files:**
  - New: `scripts/build-pages.js`, `scripts/feature-pages.json`
  - Changed: `scripts/build.js`, `about.html`, `sw.js`
- **Tests:**
  - Unit: every page has a title, a picture with alt text and a link that works.
  - Browser: axe passes on each page.
- **Size:** S
- **Needs:** none

## 108. Live project numbers

**Built December 22, 2026.** The numbers also include the size of the first load and the day they were counted.

- **See:** A small panel on the About and case study pages: checks passing, screens tested, first-load size, stories, courses and states, with the date they were counted.
- **How:** The build counts content from the source. The test workflow saves its test totals to a small file. The page shows only numbers that were counted, never typed in by hand.
- **Files:**
  - New: `scripts/project-numbers.js` (now `scripts/build-stats.js`)
  - Changed: `scripts/build.js`, `.github/workflows/test.yml`, `about.html`, `case-study.html`, `pages.js`
- **Tests:** Unit: counts match the data; a missing file hides the panel.
- **Size:** S
- **Needs:** 199
- **Watch:** Saving a file from Actions makes a commit. Do it once a day at most, to save build minutes.

## 109. Short feature clips

**Built December 22, 2026.** The clips are about eight seconds each. They play once, one at a time, instead of all together.

- **See:** Six silent clips of about eight seconds on the About page: a story, fishing, the talk board, a work shift, a staff course and switch scanning. Each has a pause button and a text description.
- **How:** The Tour video workflow films them from a fixed list. They load only when scrolled into view and don't start by themselves with reduced motion.
- **Files:**
  - Changed: `.github/workflows/demo-video.yml`, `scripts/` (film list), `about.html`, `pages.js`, `pages.css`
- **Tests:**
  - Unit: total size stays under 3 MB; each clip has a description.
  - Browser: pause works with the keyboard.
- **Size:** S
- **Needs:** 105, 106

## 110. A one-page project sheet

**Drafted, not published.** The draft went to Sean as a PDF. It goes on the site once he has checked the wording.

- **See:** "Download the one-page summary" on the About page: a PDF with what the app does, three pictures, the skills it shows and the links. It suits a job application.
- **How:** Written as `project-sheet.html` with print styles. Actions prints it to a tagged PDF, so a screen reader can read it.
- **Files:**
  - New: `project-sheet.html`
  - Changed: `.github/workflows/screenshots.yml`, `scripts/build.js`, `about.html`
- **Tests:** Actions checks that it's one page, has a title and tags, and that its links work.
- **Size:** S
- **Needs:** 108
- **Watch:** Sean checks the wording first, because it speaks for him to employers.
