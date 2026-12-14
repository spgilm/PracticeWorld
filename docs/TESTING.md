# Testing and verification

[Live application](https://practiceworld.onrender.com/) · [Project overview](../README.md)

## Local checks

Use Node.js 22. From the repository root:

```sh
node --test tests/*.test.js
find src scripts tests browser-tests -name '*.js' -print0 | xargs -0 -n 1 node --check
node scripts/build.js
cp dist/manifest.json /tmp/practiceworld-manifest.json
node scripts/build.js
cmp /tmp/practiceworld-manifest.json dist/manifest.json
```

Browser setup (development/CI only):

```sh
npm install --no-save --package-lock=false @playwright/test@1.51.1 @axe-core/playwright@4.10.2
npx playwright install chromium webkit
python3 -m http.server 8000 --directory dist
```

In a second terminal, run `npx playwright test browser-tests --workers=1`. The WebKit subset is specified in [the workflow](../.github/workflows/test.yml). On Linux CI the workflow installs browser system dependencies using Playwright. No runtime package installation is needed to play.

## Evidence

Last fully verified baseline: commit ff553cf9dbde3c756deae2eee8ceb9a3f38c7e38, [run 49207494197](https://github.com/spgilm/PracticeWorld/actions/runs/49207494197).

| Job | Count | Result |
| --- | ---: | --- |
| Unit 151379191226 | 1162 | Passed; zero failures/skips |
| Chromium 151379191590 | 141 | Passed |
| WebKit 151379191509 | 48 | Passed |

The previous grocery test timeout was a locator issue caused by the existing price in its accessible name; the corrected run passed. WebKit repeats selected browser cases. Do not sum repeated executions as distinct tests. New development results are recorded in [CHECKPOINT.md](CHECKPOINT.md); authored tests are not counted as verified until logs confirm them.

## Scope

Unit tests exercise deterministic scenario transitions, role separation, navigation, fictional consent, object ownership, budgets, pause/return, privacy-safe state, communication and audio controller behavior. Browser tests exercise keyboard/touch-oriented controls, actual rendered layouts, object transfers, contextual dialogue, manual scanning, responsive overflow, simulated speech and sound, and selected automated accessibility checks. Physical-device audio, human usability and real hardware remain separate validation requirements.

The visibility benchmark compares the legacy and optimized traversal for identical output on 158 spatial-scene elements. Verified baseline: 748 versus 113 computed-style calls, 84.9% fewer; a single timing observation is not a whole-game performance claim.

## Deployment

The [public application](https://practiceworld.onrender.com/) is a static web deployment. `node scripts/smoke.js` requests the public HTML and referenced assets when network access is available; it does not establish exact deployed commit or browser gameplay. Compare a deployed asset manifest to the locally built manifest where available. Deployment must not be manually triggered, reconfigured or incur expenses without authorization. Source CI passing does not prove the newest revision is live.

## Contribution checklist

Keep existing regression identities, add behavior-focused tests, document public functions and ownership, avoid unnecessary DOM reconstruction, keep raw participant input out of storage and character metadata, preserve voluntary pause/exit and reduced motion, and record exact CI run/job IDs and any known failures.

Pass 18 adds recorded MP3 metadata decoding, generation cancellation, opt-in default-route retry and private-speech exclusion checks. The read-only live asset observation job compares current build bytes with the public site; a mismatch may indicate deployment lag or a different deployed revision. No deploy is triggered by this check.

Pass 20 adds checks for exact authored recording coverage and SHA-256 provenance, real browser MP3 metadata decoding of 18 opening lines, generation-safe playback and draft isolation. Media-event simulation verifies mouth state, not physical audibility. The deployment observer now checks 16 critical assets including all eight audio shards.

The full bank audit decodes every MP3 with browser Web Audio, checks duration and nonzero PCM peak, and reports the minimums; physical audibility and intelligibility still require listening. Original and supplemental SHA-256 generation digests are checked separately; the live observer now checks 20 critical assets. Original 154-clip audit: Chromium 154/154 (minimum duration 1.126s, minimum peak 0.48425), WebKit 154/154 (1.224s, 0.48427); CI 49333940959 passed 1184 unit, 153 Chromium and 63 WebKit.
