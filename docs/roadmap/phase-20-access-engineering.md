# Phase 20: Access, engineering and version 2 (items 191–200)

Back to the [roadmap](../ROADMAP.md). Shared conventions are at the top of [phase 11](phase-11-first-two-minutes.md).

---

## 191. Typing with switches

**Built December 22, 2026.** An average of 21.6 presses for the ten test sentences.

- **See:** A picture keyboard for one or two switches: rows, then letters, with likely words offered first. This closes a gap in the accessibility report: today switch scanning skips text boxes.
- **How:** `switch-keyboard.js` orders letters by how often they're used and predicts words from the talk board list plus the person's own words. `scanner.js` runs it. It opens when scanning reaches a text box.
- **Files:**
  - New: `src/switch-keyboard.js`, `src/ui-switch-keyboard.js`
  - Changed: `src/scanner.js`, `src/audio.js`, `src/ui-utils.js`
- **Tests:** Unit: predictions; the average number of presses for ten common sentences. Browser: write and save a note with only the space key.
- **Size:** L
- **Needs:** 103

## 192. Tests with real screen readers

**Built December 22, 2026.** NVDA reads all five paths. VoiceOver runs in the same workflow, on an Intel Mac, because the line for the newer ones is too long. Its first full run was on December 22. See [the accessibility report](../ACCESSIBILITY_REPORT.md) for what each one said.

- **See:** Nothing new on screen. The report can then say that key paths are checked with NVDA on Windows and VoiceOver on Mac, with the words each one spoke.
- **How:** A new workflow uses the free Guidepup tools on GitHub's Windows and Mac machines. It follows five paths: Home, a story, a pop-up window, My day and the talk board. It runs weekly and on request, not on every push.
- **Files:**
  - New: `.github/workflows/screen-readers.yml`, `browser-tests/screen-reader/`
  - Changed: `docs/ACCESSIBILITY_REPORT.md`, `docs/TESTING.md`
- **Tests:** The workflow is the test: it checks key words, not exact sentences.
- **Size:** L
- **Needs:** none
- **Watch:** These tools can be slow and unsteady. A failure opens a note for review and doesn't block a release.

## 193. Easier to understand

**Built December 22, 2026.** The review is in [COGNITIVE_REVIEW](../COGNITIVE_REVIEW.md), and the script for trying it with people is in [TRY_IT_SCRIPT](../TRY_IT_SCRIPT.md).

- **See:** The same words for the same actions everywhere, one clear next step per screen, "Undo" wherever something is removed, and "Where am I?" help on every page.
- **How:**
  - Go through every screen against the W3C guide [Making Content Usable for People with Cognitive and Learning Disabilities](https://www.w3.org/TR/coga-usable/) and record the result.
  - Add a word list so "Start", "Play", "Open" and "Try it" each mean one thing.
  - Add a one-page script for a 15-minute try-out with a self-advocate: consent, five tasks and what to note.
- **Files:**
  - New: `docs/COGNITIVE_REVIEW.md`, `docs/TRY_IT_SCRIPT.md`, `tests/button-words.test.js`
  - Changed: screens with findings
- **Tests:** Unit: button words come from the list. Browser: every removal can be undone.
- **Size:** L
- **Needs:** 104

## 194. A much lighter first load

**Built December 22, 2026.** The limit is 800,000 bytes, not 700,000.

- **See:** The app opens noticeably faster on a slow phone. Measure before and after, and report the real numbers.
- **How:**
  - The first load is now 173 script files and about 1.33 MB. Move stories, student situations, work, living, travel, games and hobby scenes into on-demand groups in `src/loader.js`.
  - The build joins what's left into a few files. The source stays as it is.
  - Lower the budget test from 1,400,000 to 700,000 bytes.
- **Files:** Changed: `src/loader.js`, `scripts/build.js`, `index.html`, `sw.js`, `tests/loader.test.js`, `tests/build.test.js`
- **Tests:** Unit: the new budget; every group lists files that exist. Browser: every screen opens from a cold start, offline and with a slow connection.
- **Size:** L
- **Needs:** none
- **Watch:** Do this first. Most later items need the room.

## 195. Code that's easy to read

**Built December 22, 2026.** Prettier lays out every hand-written file, ESLint looks for mistakes and TypeScript checks the types written in comments. Drawings and generated files are left as they are. The formatted files were compared with the old ones as syntax trees, so behavior is the same.

- **See:** Nothing on screen. An employer who opens any file finds short functions, clear names and checked types.
- **How:**
  - Reformat the old dense files, including `life.js`, `contextplay.js`, `app.js`, `ui-downtown.js`, `ui-recreation.js` and `ui-life.js`, with no change in behavior.
  - Split `app.js` into start-up, navigation and announcing.
  - Add types in comments (JSDoc) to the pure modules. Actions checks them with TypeScript and a linter.
- **Files:**
  - New: `jsconfig.json`, `eslint.config.js`
  - Changed: `src/`, `.github/workflows/test.yml`, `docs/STYLE_GUIDE.md`
- **Tests:** All existing tests pass with no changes to them; the screenshots match.
- **Size:** L
- **Needs:** 194
- **Watch:** One file per commit, so a problem is easy to trace.

## 196. Styles in layers

**Partly built December 22, 2026.** The styles are in nine files by subject, and the build joins them. 135 selectors that nothing used are gone. The dark theme no longer turns the screen inside out with a filter: `scripts/dark-theme.js` works out a dark color for every light one at build time, by what the color is for (page, surface, words or line), and `styles/dark.css` holds the few rules written by hand. The browser loads `dark.css` only when someone picks Dark. Not done: CSS layers, because they would change which rules win.

- **Phone follow-up (December 22):** the story library's title and close control stay visible when its contents scroll. The group-reveal regression covers the selected stories, the title and the close button, including at the bottom of the dialog. Verify the Actions result and deployed screenshots before calling this checked.
- **See:** Nothing on screen, apart from small fixes where screens were slightly different from each other.
- **How:** Split the 3,151-line `style.css` into base, components, scenes, themes and comfort settings, using CSS layers. The build joins them. Remove rules nothing uses. Draw the dark theme with real colors instead of the inverting filter.
- **Files:**
  - New: `styles/`
  - Changed: `style.css`, `scripts/build.js`, `tests/maintenance-structure.test.js`
- **Tests:** The screenshot comparison in every theme; contrast checks can then read the dark theme directly.
- **Size:** L
- **Needs:** 194

## 197. Safer by default

**Built December 22, 2026.**

- **See:** A short "Security and privacy" part in the case study.
- **How:**
  - Add a content security policy that lists the only places the app may talk to.
  - Check shared links, backups and imports with broken and hostile examples.
  - Review the database rules again, and add an account deletion test.
  - Add a security contact note, and pin workflow actions to exact versions.
- **Files:**
  - New: `SECURITY.md`, `tests/hostile-input.test.js`
  - Changed: `index.html`, `scripts/build.js`, `.github/workflows/`, `case-study.html`
- **Tests:** Unit: 40 hostile inputs do nothing harmful. Browser: no policy errors on any screen.
- **Size:** M
- **Needs:** none

## 198. Photos and videos on a second device

**Built December 22, 2026.** Photos on My day steps only. Videos stay on the device. Syncing never deletes a photo from a device.

- **See:** Signed-in people can turn on "Also save my photos". It shows how much room is left and has a delete button. This finishes item 82.
- **How:**
  - A private Supabase Storage bucket with a rule per person, and pictures made smaller first.
  - Limits keep it inside the free 1 GB: 20 MB per person, photos only at first, and sign-ups for this feature stop at 800 MB.
  - Off by default. Interview videos (164) and health cards never sync.
- **Files:**
  - New: `src/photo-sync.js`, `supabase/migrations/` (bucket and rules)
  - Changed: `src/sync.js`, `src/ui-account.js`, `docs/PRIVACY_ACCESSIBILITY.md`
- **Tests:** Unit: limits and shrinking. Browser: (mocked) upload, fetch on a second device, delete everywhere. Check the live rules so one person can't read another's photos.
- **Size:** L
- **Needs:** none
- **Watch:** Confirm the free limits again on the day. Only the PracticeWorld project is changed.

## 199. Checks that pass the first time

**Built December 22, 2026.**

- **See:** A green check on every commit, which is what an employer sees first on GitHub.
- **How:**
  - `live-observation` often fails on its first run because the site hasn't finished deploying. Make it wait for the live site to show the new commit.
  - Add page speed numbers from Lighthouse for the front page and one story.
  - Skip slow jobs when only documents change.
  - Keep a full run under 10 minutes.
- **Files:** Changed: `.github/workflows/test.yml`, `scripts/observe-deployment.js`, `docs/TESTING.md`
- **Tests:** Ten pushes in a row with no reruns.
- **Size:** S
- **Needs:** none

## 200. Version 2

**Built December 22, 2026.** The What's new page, changelog, pictures, clips and tour video. The GitHub release is left for Sean to create.

- **See:** A "What's new" page, a tagged release on GitHub, a new tour video, fresh pictures, and a case study that tells the story from the first version to this one.
- **How:** Write `CHANGELOG.md` from the history, retake everything with the existing workflows, check every link and read every page once more by hand.
- **Files:**
  - New: `CHANGELOG.md`
  - Changed: `about.html`, `case-study.html`, `README.md`, `media/`, `screenshots/`
- **Tests:** The full set, plus the smoke check on the live site.
- **Size:** M
- **Needs:** all phases that were built


**Mobile narration follow-up (December 22, 2026):** Explicit authored read-aloud controls now use the shared system-voice fallback when Android Chrome reports no local voices. Custom stories, AAC and private drafts stay local-only. Recorded-story cancellation and zero-offset playback, bounded recording fallback, and a new phone route/tab regression are covered by this change; live-device audibility remains to be confirmed.

**Android named voice follow-up (December 22, 2026):** after a real-device report that a manually selected local voice works while automatic selection can be silent, the audio controller explicitly selects a named local default, remembers the chosen voice, refreshes delayed inventories and tries distinct eligible local voices on startup failure. The initial run passed 2,087 unit tests and the mobile audio regressions, checking 250 routes and 140 tabs with 32 explicit narration controls; repair the unrelated Staff Academy readiness poll without relaxing CSP or its assertions. Test actual phone playback after replacement CI and deployment; private drafts still cannot use system fallback.
