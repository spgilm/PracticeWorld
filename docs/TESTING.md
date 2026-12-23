# Testing and release evidence

## Local (Node 22)
```sh
node --test tests/*.test.js
find src scripts tests browser-tests -name '*.js' -print0 | xargs -0 -n 1 node --check
node scripts/build.js
cp dist/manifest.json /tmp/practiceworld-manifest.json
node scripts/build.js
cmp /tmp/practiceworld-manifest.json dist/manifest.json
npm install --no-save --package-lock=false @playwright/test@1.51.1 @axe-core/playwright@4.10.2
npx playwright install chromium webkit
python3 -m http.server 8000 --directory dist
```
In a second terminal: `npx playwright test browser-tests --workers=1`. For WebKit reproduce the exact selected files in [.github/workflows/test.yml](../.github/workflows/test.yml). On Linux CI installs browser system dependencies. No runtime npm packages.

## Evidence
See [CHECKPOINT](CHECKPOINT.md) for exact revision and counts. Distinguish authored tests, passed executions, failed assertions and skipped tests. Do not sum repeated browser executions as unique coverage. The browser subset is not full WebKit parity. Keep all prior assertions unless an intentional behavior change is explicitly documented.

## What to test
- Domain: valid/invalid transitions, boundaries, reversible choices, pause, refusal, role stability and immutable state.
- Connected economy: review before checkout, atomic debit and transfer, insufficient funds, no duplicate debit, capacity and stock conservation.
- Browser: accessible names, navigation, focus, touch geometry at narrow widths, responsive layout, reduced motion, AAC privacy and optional audio.
- Audio: 197 exact authored keys, original/supplemental provenance, non-silent PCM decoding, cancellation and private draft isolation. Physical listening is not automated.
- Build: identical manifests from repeated builds; research excluded.
- Deployment: `node scripts/observe-deployment.js` after build. Compare all asset hashes and current Render revision. A reachable URL or green source CI alone is not deployment proof. A stale hash report may predate automatic deployment; rerun the observation when available. No manual deployment or spending without authorization.

- Every screen: `browser-tests/axe-all.spec.js` opens each route in `browser-tests/routes.js` and runs axe. The Screenshots workflow compares key screens with saved pictures and warns.
- Live: `scripts/live-check.js` (the "Deployed site smoke check" workflow) tries the parts that depend on hosting. It is separate from the test results.
- Layout, mistakes and types: the `tidy` job runs Prettier, ESLint and TypeScript. The settings are in `.prettierrc.json`, `eslint.config.js` and `jsconfig.json`.
- Screen readers: the "Screen readers" workflow opens five paths with NVDA and VoiceOver and keeps every phrase as a file. It runs weekly and on request. A miss asks for a look; it doesn't block a release.
- Hostile input: `tests/hostile-input.test.js` gives broken and hostile data to everything that reads links, backups, imports and saves. `browser-tests/security.spec.js` fails if any screen breaks the security policy.
- Database rules: `supabase/tests/rls.sql` describes the checks and when they were last run.
- Offline: `tests/offline.test.js` runs sw.js with a pretend network. `browser-tests/offline.spec.js` opens the app with the connection off.

## Performance
`browser-tests/performance.spec.js` opens Home with a 4 times slower processor and has time budgets.

Measure output equivalence and actual resource use before making speed claims. Historical visibility snapshot benchmark: 748 to 113 computed-style calls for one 158-element traversal (see archive); not a whole-game benchmark. Prefer bounded data, one synchronous traversal cache, and avoiding redundant file reads. Do not remove accessibility checks for speed.

[Historical testing evidence](archive/pre-maintenance/TESTING.md).

## Maintenance regression and profiling

`tests/maintenance-structure.test.js` asserts that every runtime JavaScript file loads exactly once, `app.js` initializes last, extracted renderers are uniquely owned and their domain scripts precede them, and stylesheet section numbering is contiguous. `browser-tests/maintenance-profile.spec.js` records `PW_PROFILE` JSON for eight representative synchronous click-to-DOM operations at 390×844 with reduced motion enabled. It asserts behavior and narrow layout, not an arbitrary elapsed-time limit. These are synthetic single-session timings; they exclude paint, physical audio, assistive technology and real participant interaction. Compare repeated runs in the same environment before claiming a speed improvement. The expanded manifest now expects 67 assets.

First measured reference: CI 49387814596 / browser job 152003539361, 191 tests passed. Eight synchronous samples ranged from 0.3–4.3 ms, with 76–176 elements inside #screen. Exact values are in CHECKPOINT.md; #screen excludes the separately mounted shared AAC panel. This is not a whole-game speed or real-device usability measurement.

## Repeated interaction and memory profile

`browser-tests/session-profile.spec.js` (Chromium/CDP only) performs two warmup cycles, then six identical authored cycles. Each cycle returns to a fresh home session. It records per-action median synchronous time and explicit garbage-collection snapshots of JS heap, documents, nodes and listeners before/after the measured cycles. Compare logs with identical protocol, viewport and reduced-motion settings across revisions; allocator and runner differences remain limitations. No hard latency or heap threshold is used, and retained heap alone does not establish a memory leak. `tests/session-structure.test.js` verifies extracted script ownership/load order and pause side-effect order. Existing tests remain unchanged; the expected runtime manifest has 69 entries.

- Safari's engine: `browser-tests/safari-width.spec.js` opens every screen on a 360-pixel phone in WebKit and fails when one is wider than the phone. It started on December 22, 2026, after "My stories" turned out to slide sideways there. Safari counts the width of a picture inside a grid that has no column rule, so give a new grid `minmax(0,1fr)`.
- How long Home takes: the "Page speed" workflow opens it seven times on a slow phone, new and again (`scripts/startup-report.js`), and counts what one tap draws again.
