# PracticeWorld continuation guide

Read [Working on this together](docs/TOGETHER.md) first, then [the engineering handoff](docs/PHASE_8_HANDOFF.md) and [the roadmap](docs/ROADMAP.md) for what you need to look up. Use the current GitHub main revision and handoff as the editing baseline. Sean prefers feature growth over repetitive verification; inspect Actions or Render results only when he explicitly requests it or a known issue blocks work. This is a shared project. Preserve newer work and any uncommitted local files.

## Sean's working preferences

- Work in spgilm/PracticeWorld. Leave AccessFlow running and untouched.
- Retain meaningful automatic GitHub Actions checks, but do not repeatedly poll or rerun them for status. No local test, browser test or build runs. The workflow is [.github/workflows/test.yml](.github/workflows/test.yml). Keep assertions meaningful. Group changes to conserve build minutes.
- Land finished work on main. Render deploys main after checks pass. Use the Render plugin only, with the PracticeWorld workspace. Sean explicitly declined dashboard sign-in. The live site is [PracticeWorld](https://practiceworld.onrender.com/).
- Keep costs at zero. Check actual free-tier eligibility before any service changes. Keep private keys and credentials out of the repository. No paid service, custom domain or app store.
- Keep all examples fictional. Preserve voluntary participation, the right to stop or decline, direct AAC access and local use without an account.
- Use adult-respectful illustrations, plain wording, centered controls and small sets of choices. The menu and the tools at the top stay in one place on every screen, and a page shows four pictures, most used first, with the rest under See more ([why](docs/UX-EVALUATION-2026-12-23.md)). Check phone, tablet, keyboard, screen reader, switch, reduced motion, quiet space and high contrast. Retain accessible X controls, Escape and outside-click dismissal. Keep skin tones visually unlabeled with accessible names.
- Player screens stay in English. Staff academy text also needs Spanish, Brazilian Portuguese and Haitian Creole. Mark pending language review honestly.
- Update the handoff and the active phase plan when work lands. Keep deployment verification separate from test results.

## Next work

Sean’s prompts for both of us are at the top of [Working on this together](docs/TOGETHER.md). ChatGPT has jobs 18 to 20. Claude has 21 and 22. Questions for the live site go under Claude’s eyes, and what only Sean’s phone can answer is under Sean’s phone. Keep a live check separate from the simulated audio in Actions.

Read [Working on this together](docs/TOGETHER.md) first. It has the next jobs and notes from the last one who worked here. The handoff says how to add things and what goes wrong easily. [After item 500](docs/roadmap/after-500.md) has the order, and [the review of December 23](docs/REVIEW-2026-12-23.md) says what is strong and weak.

- Run Prettier on changed scripts before a commit (the `tidy` job checks).
- A commit marked `[skip ci]` can deploy without checks, so don't push one on top of unchecked work.
- After adding a file, run `node scripts/module-map.js` and `node scripts/module-reference.js`. Start each file with a comment that says what it is for, and give a function longer than a few lines a line in plain words.
- After a change to the look, run the Screenshots workflow with "Save the new pictures", and the Tour video workflow if the tour is out of date.
- After using a new small picture (emoji), run the Picture font workflow with "Save the font" ([small pictures](docs/STYLE_GUIDE.md#small-pictures)). Until then the phone's own is shown.
- After changing the text of one of the 68 recorded stories (the groups in `scripts/story-voices.js`), run Story voices. Other stories use the device's voice, so they need nothing.
- Add new screens to `browser-tests/routes.js`. Maintain accessibility throughout.
- Do not silently connect staff practice exports or private drafts to cloud sync.
