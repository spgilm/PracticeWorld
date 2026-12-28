# Phase 10: Access for everyone, every state and quality (items 91–100)

*File names are as this plan had them. Where the code lives now is noted beside a name, and [the module reference](../MODULE_REFERENCE.md) lists every file as it is.*

Back to the [finished roadmap](../archive/ROADMAP-100-steps-2026-12.md). Shared conventions are at the top of [phase 1](phase-01-first-impression.md).

**Status, December 21, 2026:** all items built. What differs from the plan: 91 finds rows by position instead of `data-scan-row`; 93 records story narration with Piper instead of eSpeak and the video is served by the site; 94 uses fixed spacing choices instead of sliders; 99 compares 46 pictures and warns instead of failing. Details in [the handoff](../PHASE_8_HANDOFF.md).

---

## 91. Switch scanning 2.0 and eye-gaze

- **See:**
  - **One-switch auto-scan** with a speed setting (0.8–4 seconds).
  - **Two-switch step scanning:** one switch moves, the other selects.
  - **Row-then-column scanning** for grids such as the AAC board, memory match and the sticker book.
  - **Eye-gaze/dwell mode:** look or hover to select. A ring fills over 0.6–2 seconds, with larger targets.
- **How:**
  - Extends the existing spoken scan in `src/audio.js` with a scanner module.
  - Grids mark rows with `data-scan-row`.
  - Dwell uses pointer events with a visible ring that stops under reduce motion (it shows a number instead).
- **Files:**
  - New: `src/scanner.js`
  - Changed: `src/audio.js`, grid screens, `src/ui-recreation.js`
- **Tests:**
  - Unit: scan order and the row/column steps.
  - Browser:
    - Space-as-switch reaches and picks a memory card.
    - The dwell timer selects after hovering (mocked clock).
- **Size:** L
- **Needs:** 13, 49

## 92. Keyboard shortcuts and accessibility audit

- **See:**
  - Press `?` for a shortcuts list: `h` Home, `d` My day, `t` Talk, `s` Stop audio, `/` search where there is one.
  - The shortcuts don't fire while typing and can be turned off.
  - `docs/ACCESSIBILITY_REPORT.md` holds a WCAG 2.2 AA checklist with results.
- **How:**
  - `shortcuts.js` holds the key map.
  - A route list (`browser-tests/routes.js`) opens every screen and runs axe on each one in CI. All issues are fixed.
- **Files:**
  - New: `src/shortcuts.js`, `browser-tests/routes.js`, `browser-tests/axe-all.spec.js`, `docs/ACCESSIBILITY_REPORT.md`
- **Tests:**
  - Axe on every route with zero serious or critical issues.
  - Unit: shortcuts are ignored in text fields.
- **Size:** L
- **Needs:** none

## 93. More recorded voices and a demo video

- **See:**
  - New stories get recorded voice lines like the existing 154 clips, with captions.
  - A 2-minute captioned demo video walks through the player side and the staff side, for the case study page and README.
- **How:**
  - **Voices:** the same free pipeline as before (eSpeak and FFmpeg in GitHub Actions). New clips go into lazy-loaded files (item 1), one per story group.
  - **Video:**
    - A Playwright script drives a scripted walkthrough with on-screen caption cards and records it with Playwright's built-in video recording in a manual GitHub Action.
    - FFmpeg trims it and makes a small WebM/MP4 (target under 8 MB), committed to `media/video/` and served through jsDelivr.
    - A matching text transcript is included.
  - **Sign pictures** were dropped: they would need review by a Deaf ASL user to be trustworthy.
- **Files:**
  - Changed: the voice generation workflow, `src/dialogue-bank.js`
  - New: `scripts/demo-video.js`, `.github/workflows/demo-video.yml`, `media/video/*`
- **Tests:**
  - Unit: every recorded line has a caption; the video file stays under its size budget and has a transcript.
  - Browser: a new story line plays its clip; the case study video element has captions.
- **Size:** L
- **Needs:** 1, 83, 88

## 94. High contrast and reading-friendly text

- **See:**
  - A high-contrast theme.
  - A reading-friendly font option.
  - Letter-spacing and line-spacing sliders.
  - The palette is checked for people with color blindness.
- **How:**
  - A `theme-contrast` class with token overrides.
  - The font is Atkinson Hyperlegible (free, SIL Open Font License), served through jsDelivr from the repo and loaded only when chosen.
  - A unit test computes the contrast ratio for every text/background token pair (at least 7:1 in high contrast, 4.5:1 otherwise). It also checks that key status colors stay distinguishable under simulated color blindness.
- **Files:**
  - Changed: `src/display.js`, `style.css`, `src/ui-recreation.js`
  - New: `media/fonts/*` with its license file
- **Tests:**
  - Unit: the contrast math.
  - Browser: settings persist; the font file loads only when chosen.
- **Size:** M
- **Needs:** 1

## 95. Fully offline and fast on old devices

- **See:**
  - After the first visit, everything except big optional downloads works with no internet, and a small "Offline: everything still works" note appears.
  - "Download voices for offline" fetches all clips at once.
  - The app feels quick on older Chromebooks and tablets.
- **How:**
  - The service worker precaches every core file and caches lazy files on use. The voice pack is cached on request.
  - The performance test runs Playwright with 4x CPU throttling and checks that Home is usable within a time budget. A long-task check makes sure no task runs over 200 ms on Home.
- **Files:**
  - Changed: `sw.js`, `src/pwa.js`
  - New: `browser-tests/performance.spec.js`
- **Tests:**
  - Browser (offline mode): open the app and a story offline.
  - Performance budget test.
- **Size:** M
- **Needs:** 1

## 96. States wave D

- **States:** Ohio, Michigan, Indiana, Illinois, Wisconsin, Minnesota, Iowa, Missouri.
- **How / Files / Tests:** The state research pattern in [phase 8](phase-08-staff.md).
- **Size:** L
- **Needs:** 71

## 97. States wave E

- **States:** North Dakota, South Dakota, Nebraska, Kansas, Montana, Wyoming, Colorado, Utah, Idaho.
- **How / Files / Tests:** The state research pattern in [phase 8](phase-08-staff.md).
- **Size:** L
- **Needs:** 71

## 98. States wave F

- **States:** New Mexico, Arizona, Nevada, California, Oregon, Washington, Alaska, Hawaii. This finishes all 50 states and DC.
- **How / Files / Tests:** The state research pattern in [phase 8](phase-08-staff.md).
- **Size:** L
- **Needs:** 71

## 99. Plain-language and screenshot checks

- **See:** Nothing new on screen. The app stays easy to read and looks the same after changes unless a change is meant.
- **How:**
  - **Plain-language test:** for all player-side text (stories, tools, places), the average sentence is 12 words or fewer, and any sentence over 20 words fails. A short list of hard words gets suggested replacements.
  - **Screenshot tests:** Playwright `toHaveScreenshot` on 30 key screens. Baselines come from CI's Linux runner and are updated on purpose with a workflow input.
- **Files:**
  - New: `tests/plain-language.test.js`, `browser-tests/screenshots.spec.js` (now `scripts/screenshots.js`), baseline images
- **Tests:** These are the tests.
- **Size:** M
- **Needs:** 5 (so the baselines capture the new art)

## 100. Yearly rule re-check bot

- **See:** The owner gets a GitHub issue 30 days before any state's rules (or the benefits facts) turn 12 months old. It lists the source links to re-check.
- **How:**
  - A monthly scheduled workflow reads every state's `checked` date and opens one issue per state that's due, without duplicating open ones.
  - It also runs a link checker on every source URL and opens an issue for broken links.
  - The CI date test (already built) is the backstop.
- **Files:**
  - New: `.github/workflows/rule-recheck.yml`, `scripts/rule-recheck.js`
- **Tests:**
  - Unit: due-date math.
  - The script produces the right issue list for a sample set of states.
- **Size:** S
- **Needs:** 71
