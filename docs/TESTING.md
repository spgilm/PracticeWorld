# Testing

All tests run in GitHub Actions, on every push to main. Render puts a commit on the site when they pass. A change to documents alone runs only the quick jobs.

## What runs on every push

| Job | What it does |
| --- | --- |
| `test` | Checks that every script can be read, runs the unit tests in `tests/`, builds the site twice and compares |
| `tidy` | Prettier, ESLint and TypeScript's type check |
| `browser` (two parts) | The feature tests in `browser-tests/`, in Chromium |
| `screens` | The tests that open every screen: split words, every tab, buttons that spill, heads cut off, sound on a phone, and the security policy |
| `access` (two parts) | axe on every screen, use by keyboard, larger text, small phones and each color theme |
| `webkit` | A smaller set, and the width of every screen, in Safari's engine |

`browser-tests/routes.js` lists every screen. It asks the running app, so a new tile or page is found by itself. A screen that opens from a function needs its name in that file.

## What to run by hand

These are workflows in the Actions tab.

| Workflow | When |
| --- | --- |
| **Look** | Pushing a new `docs/live/ask.json`. It takes the pictures asked for there and saves them in `docs/live/asked/` (`scripts/look.js`), for whoever can't open the live site |
| **Screenshots**, with "Save the new pictures" | After a change to the look. It warns when a saved picture differs, and never blocks a release |
| **Screenshots**, with "all" | To look everything over. It photographs every screen and every tab on a phone, on a phone with larger text and on a laptop (`scripts/all-screens.js`), and presses every button (`scripts/press-everything.js`). The download has `crowded.txt`, a list of tight buttons, and `pressed.txt`, a list of buttons that broke or did nothing. Both are for a person to judge |
| **Accessibility audit** | After a big change to shared parts |
| **Screen readers** | Weekly by itself. NVDA and VoiceOver open five paths, and every phrase is kept |
| **Page speed** | Before and after work on speed |
| **Live site** and **Deployed site smoke check** | To see whether the site has the commit that passed |
| **Rule recheck** | Monthly by itself. Opens an issue when a state's rules are a year old or a source is gone |

## Writing a test

- **Rules** get a unit test: moves that are allowed, moves that aren't, going back, pausing and saying no.
- **Screens** get a browser test that finds controls by the name a person would hear: `getByRole("button",{name:"Say it"})`.
- **A mistake Sean found** gets a test that fails without the fix.
- A test must not depend on the time of day, the season, a real account or the live site.
- Don't weaken an assertion to make it pass. If the behavior changed on purpose, change the test and say so in the commit.
- Hostile input: anything that reads a link, a backup, a file or saved data belongs in `tests/hostile-input.test.js`.

## When a job fails

Read the log first. "browserType.launch", a download that timed out or "received a shutdown signal" is the machine: run that job again. "Expected" and "Received" is the app: fix it. Tests are never repeated until they pass.

## On your own machine

Sean wants no local test runs. Someone else who forks this can do it with Node 22:

```sh
node --test tests/*.test.js
node scripts/build.js
npm install --no-save @playwright/test@1.51.1 @axe-core/playwright@4.10.2
npx playwright install chromium webkit
node scripts/serve.js &
npx playwright test browser-tests --workers=1
```

## What tests can't tell

A green run says that nothing known is broken. It doesn't say that the app is easy or pleasant to use, that a voice sounds right, or that a translation reads well. [The device checklist](DEVICE_CHECKLIST.md) has what needs a person. Nobody with an intellectual or developmental disability has tested the app yet, and no document may say so.

Older evidence: [checkpoint of December 14](archive/CHECKPOINT-2026-12-14.md), [first testing page](archive/pre-maintenance/TESTING.md).
