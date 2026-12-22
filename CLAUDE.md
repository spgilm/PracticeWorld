# PracticeWorld continuation guide

Read [the engineering handoff](docs/PHASE_8_HANDOFF.md) and [the roadmap](docs/ROADMAP.md) first. Check the current GitHub main revision and its Actions results before editing. This is a shared project. Preserve newer work and any uncommitted local files.

## Sean's working preferences

- Work in spgilm/PracticeWorld. Leave AccessFlow running and untouched.
- Use GitHub Actions for tests. No local test, browser test or build runs. The workflow is [.github/workflows/test.yml](.github/workflows/test.yml). Keep assertions meaningful. Group changes to conserve build minutes.
- Land finished work on main. Render deploys main after checks pass. Use the Render plugin only, with the PracticeWorld workspace. Sean explicitly declined dashboard sign-in. The live site is [PracticeWorld](https://practiceworld.onrender.com/).
- Keep costs at zero. Check actual free-tier eligibility before any service changes. Keep private keys and credentials out of the repository. No paid service, custom domain or app store.
- Keep all examples fictional. Preserve voluntary participation, the right to stop or decline, direct AAC access and local use without an account.
- Use adult-respectful illustrations, plain wording, centered controls and small sets of choices. Check phone, tablet, keyboard, screen reader, switch, reduced motion, quiet space and high contrast. Retain accessible X controls, Escape and outside-click dismissal. Keep skin tones visually unlabeled with accessible names.
- Player screens stay in English. Staff academy text also needs Spanish, Brazilian Portuguese and Haitian Creole. Mark pending language review honestly.
- Update the handoff and the active phase plan when work lands. Keep deployment verification separate from test results.

## Next work

Items 1–200 are built, apart from the four listed under "Partly built or waiting" in [the roadmap](docs/ROADMAP.md). Read the December 21 and 22 updates at the top of the handoff first. Run Prettier on changed scripts before a commit (the `tidy` job checks). Commits marked `[skip ci]` deploy without checks, so start the workflows that save files only after main has passed. After a change to the look, run the Screenshots workflow with "Save the new pictures", and the Tour video workflow if the tour is out of date. After changing story text, run Story voices. Add new screens to `browser-tests/routes.js`. Maintain accessibility throughout. Do not silently connect staff practice exports or private drafts to cloud sync.
