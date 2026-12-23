# Waves 18 to 20 · Saved things, speed and tests (items 456–500)

December 22, 2026. Each line says what is there now and where to check it. The three reports have the detail: [privacy](../PRIVACY_REPORT.md), [speed](../PERFORMANCE_REPORT.md) and [before a release](../RELEASE_CHECKLIST.md).

## Wave 18 · Saved things and control

| Item | What there is | Where |
| --- | --- | --- |
| 456 | Every saved thing has a type: private, yours, progress or choice | `src/saved-things.js`, `docs/DATA_MAP.md` |
| 457 | Names end in a version, and each reader keeps only what it knows | `tests/hostile-input.test.js` |
| 458 | Another player sees nothing of the first one, and the first one gets everything back | `browser-tests/keep-and-close.spec.js` |
| 459 | What happens to a draft when it is closed, cleared or the page is loaded again | `docs/PRIVACY_REPORT.md`, `browser-tests/keep-and-close.spec.js` |
| 460 | A full browser, or one that blocks saving: the app works and says so | `browser-tests/keep-and-close.spec.js` |
| 461 | A broken, huge or unknown backup changes nothing | `tests/backup.test.js` |
| 462 | Before a backup loads: what is new, different and deleted. "Go back to how it was" afterward | `src/backup.js`, `src/ui-backup.js` |
| 463 | Pick the kinds to save in the file, and see what is in each | `src/ui-backup.js` |
| 464 | Delete one kind of thing | `src/ui-saved-things.js` |
| 465 | The Account window says what would go, and where, before anything does | `src/ui-account.js` |
| 466 | Two devices disagree: the newer one wins, lists are joined, and the replaced copy is kept | `tests/sync.test.js` |
| 467 | Without an account, ten kinds of screens ask no other site for anything, and every part loads without internet | `browser-tests/keep-and-close.spec.js`, `offline.spec.js` |
| 468 | Nothing from elsewhere can run | `browser-tests/security.spec.js` |
| 469 | Every package and action, its version and why | `docs/DEPENDENCIES.md` |
| 470 | Each privacy claim with its test | `docs/PRIVACY_REPORT.md` |

## Wave 19 · Offline and speed

| Item | What there is | Where |
| --- | --- | --- |
| 471, 472, 473 | The adventures, the older town activities, the personal rooms and the sticker book load when someone opens them | `src/loader.js` |
| 474 | Measured, and left as one part. A split wouldn't help yet (see the report) | `docs/PERFORMANCE_REPORT.md` |
| 475, 476 | "Page speed" opens Home seven times on a slow phone, new and again: middle, range, files and size | `scripts/startup-report.js` |
| 477, 478 | 60 windows opened and closed: no window left, no voice left, no growing page | `browser-tests/keep-and-close.spec.js` |
| 479 | How many elements one tap makes again, for five common taps. Nothing was drawn twice, so nothing was taken out | `scripts/startup-report.js` |
| 480 | Art is drawn by code. Photos load only after someone turns them on | `docs/PERFORMANCE_REPORT.md` |
| 481 | The page and the scripts it starts with are saved as one set. If the connection drops during an update, the whole older set stays | `sw.js`, `tests/offline.test.js` |
| 482 | Without internet, every part loads and a story goes on to what happens next | `browser-tests/offline.spec.js` |
| 483 | Each part has its own size limit. A test names the part and its biggest file | `scripts/budgets.json` |
| 484 | Which file is in which part, and what needs what | `docs/MODULE_MAP.md` |
| 485 | Before and after, with what didn't help | `docs/PERFORMANCE_REPORT.md` |

## Wave 20 · Tests and evidence

| Item | What there is | Where |
| --- | --- | --- |
| 486 | 400 random stories, and broken ones that have to be refused | `tests/random-graphs.test.js` |
| 487 | One path or more in every kind of player: stories, chapters, talks, the phone, courses, shifts, activities, games | `browser-tests/` |
| 488 | Chromium with touch, keyboard and reduced motion. WebKit runs 18 files, stories and the staff desk among them, and opens every screen to check its width | `.github/workflows/test.yml` |
| 489 | Every screen is in one list. A test fails for a screen that can't be opened | `browser-tests/routes.js`, `axe-all.spec.js` |
| 490 | Every tab in every window at phone and laptop size on each change. The Accessibility audit also has 320 and 360 | `browser-tests/layout-sweep.spec.js`, `scripts/access-audit.js` |
| 491 | A window on top of a window, and 60 in a row | `browser-tests/keep-and-close.spec.js` |
| 492 | Links between stories, activities, steps and chapters lead somewhere | `tests/data-and-size.test.js` |
| 493 | How many recordings there are, and that each still has its story | `tests/data-and-size.test.js` |
| 494 | How to tell a broken machine from a broken app. Tests are never repeated until they pass | `docs/RELEASE_CHECKLIST.md` |
| 495, 496 | The live site has the same commit and files as the one that passed, and its main screens open | `scripts/live-check.js`, `.github/workflows/live-site.yml` |
| 497 | "Take the tour" and the tour video | `src/ui-tour.js`, `scripts/demo-video.js` |
| 498 | The case study, with numbers from the build and no claims about people who used it | `case-study.html` |
| 499 | Before saying that a change is live | `docs/RELEASE_CHECKLIST.md` |
| 500 | [What to do after 500](after-500.md) | this folder |
