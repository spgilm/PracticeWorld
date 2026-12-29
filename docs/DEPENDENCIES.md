# What this project depends on

Roadmap item 469. The app is plain HTML, CSS and JavaScript. **One library comes from somewhere else, and only when someone opens the optional account.** Without that, the page loads code only from its own site.

## In the app

| What | Why | Risk and care |
| --- | --- | --- |
| `src/qrcode-vendor.js` | Draws the QR code for a share link. A copy in this repository, so nothing is downloaded. | Loads only when someone asks for a code. |
| `@supabase/supabase-js` 2.121.0, from cdn.jsdelivr.net | Sign-in for the optional account, and a copy of eight kinds of saves. | Loads only when someone opens Account. An exact version with an integrity hash, so a changed file doesn't run. The page's security policy allows that one address. |
| Supabase (the service behind it) | Keeps the accounts, the copies and the visit numbers. Free plan. | Each person can read only their own rows. |

## Only in GitHub Actions

These run on GitHub, never on a visitor's device. Packages are asked for by exact version. Actions are pinned to a commit, and a test checks that.

| What | Version | Why |
| --- | --- | --- |
| `actions/checkout`, `actions/setup-node`, `actions/upload-artifact`, `actions/download-artifact` | pinned commits | Get the code, Node, and keep results |
| `actions/cache` | pinned commit (v4.3.0) | Keep the narration voice between recording runs, so it isn't downloaded six times |
| `@playwright/test` | 1.51.1 | Browser tests in Chromium and WebKit |
| `@axe-core/playwright` | 4.10.2 | Accessibility rules |
| `prettier`, `eslint` with `@eslint/js` and `globals`, `espree`, `typescript` with `@types/node` | 3.10.3, 10.17.0 with 10.0.1 and 17.15.1, 11.2.0, 5.9.3 with 22 | Layout, likely mistakes and types, in the `tidy` job |
| `lighthouse` | 12 | The Page speed workflow. Not an exact version, because it only makes a report |
| `@guidepup/guidepup`, `@guidepup/setup`, `@guidepup/playwright` | 0.41.1, 0.30.0, 0.21.0 | The Screen readers workflow, with its own Playwright 1.62.1 |
| `http-server`, `sharp` | 14.1.1, 0.33.5 | Serve the built site for a test, and make pictures smaller |
| `@iconify-json/twemoji` | 1.2.5 | The drawings for the picture font, CC BY 4.0 ([what we changed](../src/fonts/PICTURES.md)). The Picture font workflow, run by hand |
| `fonttools`, `brotli`, `picosvg`, `skia-pathops` | 4.67.0, 1.2.1, 0.23.0, 0.9.2 | Turn those drawings into the font, in the same workflow |
| `pyoxipng` | 9.1.1 | Pack the reference pictures without changing a pixel, after the Screenshots workflow saves new ones |
| `piper-tts`, `faster-whisper`, `numpy` | 1.3.0, newest, newest | Record story voices and check them. Run by hand |

## Before adding something

1. Can a short file of our own do it? That was the answer every time so far, except for the QR code and sign-in.
2. Does it cost money, need a key or send anything about a person somewhere? Then no.
3. Write it here, with an exact version. `tests/data-and-size.test.js` fails for an action that isn't on this page.
