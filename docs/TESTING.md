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

## Performance
Measure output equivalence and actual resource use before making speed claims. Historical visibility snapshot benchmark: 748 to 113 computed-style calls for one 158-element traversal (see archive); not a whole-game benchmark. Prefer bounded data, one synchronous traversal cache, and avoiding redundant file reads. Do not remove accessibility checks for speed.

[Historical testing evidence](archive/pre-maintenance/TESTING.md).

## Maintenance regression and profiling

`tests/maintenance-structure.test.js` asserts that every runtime JavaScript file loads exactly once, `app.js` initializes last, extracted renderers are uniquely owned and their domain scripts precede them, and stylesheet section numbering is contiguous. `browser-tests/maintenance-profile.spec.js` records `PW_PROFILE` JSON for eight representative synchronous click-to-DOM operations at 390×844 with reduced motion enabled. It asserts behavior and narrow layout, not an arbitrary elapsed-time limit. These are synthetic single-session timings; they exclude paint, physical audio, assistive technology and real participant interaction. Compare repeated runs in the same environment before claiming a speed improvement. The expanded manifest now expects 67 assets.

First measured reference: CI 49387814596 / browser job 152003539361, 191 tests passed. Eight synchronous samples ranged from 0.3–4.3 ms, with 76–176 elements inside #screen. Exact values are in CHECKPOINT.md; #screen excludes the separately mounted shared AAC panel. This is not a whole-game speed or real-device usability measurement.

## Repeated interaction and memory profile

`browser-tests/session-profile.spec.js` (Chromium/CDP only) performs two warmup cycles, then six identical authored cycles. Each cycle returns to a fresh home session. It records per-action median synchronous time and explicit garbage-collection snapshots of JS heap, documents, nodes and listeners before/after the measured cycles. Compare logs with identical protocol, viewport and reduced-motion settings across revisions; allocator and runner differences remain limitations. No hard latency or heap threshold is used, and retained heap alone does not establish a memory leak. `tests/session-structure.test.js` verifies extracted script ownership/load order and pause side-effect order. Existing tests remain unchanged; the expected runtime manifest has 69 entries.

## Source audit and benchmark comparison
Run `node scripts/audit-source.js` at any revision for deterministic JSON: script registration, handwritten source sizes, long lines, repeated declaration names and identical CSS line candidates. `tests/source-audit.test.js` emits a compact PW_SOURCE_AUDIT summary in unit logs and tests dashboard reset, recreation dispatch and shared audio visibility ownership. This is a lexical inventory, not a parser-based reachability or CSS cascade proof. The dashboard extraction adds one static script, so the expected manifest is now 70 assets.

Before/after browser protocol: retain the same `browser-tests/session-profile.spec.js` test, viewport, two warmups, six cycles and post-GC CDP snapshots. Baseline is 7efa9e40, CI 49829645111 browser job 153533855465; see checkpoint. Compare the next completed PW_REPEAT_PROFILE with this baseline; report each per-action median, heap deltas and node/listener counts separately. Do not infer a speedup or leak from one runner pair; repeat on the same environment where possible.

## Maintenance review pass 3
The earlier PW_SOURCE_AUDIT line is a compact summary rather than the complete inventory. The new maintenance-review test emits PW_SOURCE_AUDIT_FULL (complete deterministic JSON) and PW_SCAN_VISIBILITY_COUNTS (synthetic predicate counts over 100 controls). The latter compares equivalent eligible-control ordering using uncached versus traversal-local ancestor checks; it is not a browser timing benchmark. Preserve the existing PW_REPEAT_PROFILE protocol and compare completed runs, not pending jobs. The CSS lexical detector returned zero identical rule-line groups; this is not proof of zero redundant declarations or cascade equivalence. No CSS rules were removed.

## Full inventory and repeated profiling
CI 49835131923 unit job 153553361623 emits the complete PW_SOURCE_AUDIT_FULL inventory, including 56 authored source modules, 12 recording shards, all 29 cross-file repeated-name candidate groups and 32 CSS section offsets. Inspect lexical scope before deleting a candidate: independent IIFE domain APIs and nested action callbacks legitimately reuse names. The scan fixture verified 271 uncached versus 94 cached predicate calls (65.31% fewer) with identical eligible-control order. Compare browser timings across multiple runs: d85b438 push and PR totals of interaction medians differ (19.60 and 18.65 ms), and dbf46fb measured 25.85 ms despite its intermediate revision measuring 17.05 ms. No persistent global speedup is established. The new art test reports PW_RECREATION_ART_GENERATION for 101 SVG renders; its former per-render generation count is derived from prior source structure, whereas the current count is instrumented. Neither is a browser frame-time benchmark.

## Paired-revision comparison and deeper source review
Use `node scripts/audit-dependencies.js` for literal dependency edges, registration positions and combined VM syntax validation. This is not an AST-based whole-program unused-variable analysis. The unit suite emits PW_DEPENDENCY_REVIEW and PW_TONE_CLEANUP_COUNTS; the latter compares old array filtering and new Set deletion within one synthetic process and asserts matching remaining-node order. The Chromium CSSOM audit emits PW_CSSOM_AUDIT; inspect parent-scope indices before considering deletions.

For same-machine browser timing comparisons, from a clean full-history checkout with the documented existing Playwright/Chromium installation and port 8000 free, run:

```sh
node scripts/compare-profiles.js 7efa9e40 156835c
````

The runner archives both local revisions into temporary directories, builds each, serves them serially on loopback and runs the same current session-profile test in ABBA order (baseline, candidate, candidate, baseline). It reports PW_PAIRED_PROFILE with full hashes, workload SHA-256, environment and four raw profiles, and deletes temporary builds. No fetch/install or remote service is invoked. It requires local Git history and installed tar and Playwright; it has not yet been executed in the restricted connector environment. Keep historical profile assertions unchanged. Do not confuse operation-count equivalence with latency or retained memory improvements.

## Explicit paired-profile CI opt-in
The existing Chromium job fetches full history so its opt-in step can build both revisions. A push whose head commit message contains `[paired-profile]` invokes `node scripts/compare-profiles.js 7efa9e40 "$GITHUB_SHA"` before the normal suite, using the already installed Chromium/Playwright environment. No additional runner job, paid service or dependency is introduced. PR checks and ordinary pushes do not run the ABBA step. The parser validates the workload protocol, nine timing values, and before/after memory counters; it rejects duplicate or absent output. The report retains two raw samples per revision, without statistical significance claims. New tests cover parser, summaries and backdrop aliases. Actual ABBA execution is pending until the opted-in workflow completes.
