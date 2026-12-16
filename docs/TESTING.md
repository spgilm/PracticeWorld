# Testing

## Local checks

Use Node 22. The application has no runtime npm dependencies.

```sh
node --test tests/*.test.js
find src scripts tests browser-tests -name '*.js' -print0 | xargs -0 -n 1 node --check
node scripts/build.js
cp dist/manifest.json /tmp/practiceworld-manifest.json
node scripts/build.js
cmp /tmp/practiceworld-manifest.json dist/manifest.json
```

Install the existing development tools if needed:

```sh
npm install --no-save --package-lock=false @playwright/test@1.51.1 @axe-core/playwright@4.10.2
npx playwright install chromium webkit
python3 -m http.server 8000 --directory dist
```

In a second terminal, run `npx playwright test browser-tests --workers=1`. For WebKit, use the exact selected files and options in [the CI workflow](../.github/workflows/test.yml). CI installs Linux browser system dependencies. The WebKit subset does not establish full Chromium parity.

## Regression coverage

| Area | Checks |
|---|---|
| Domain | Valid and invalid transitions, bounds, pause, refusal, role stability and immutable state. |
| Economy | Review before checkout, atomic debit and transfer, stock conservation, insufficient funds and capacity. |
| Browser | Native names, focus, narrow layout, touch geometry, reduced motion, AAC and optional audio. |
| Audio | 197 authored recording keys, provenance, non-silent PCM, cancellation and private draft isolation. Physical listening is not automated. |
| Structure | Every runtime script registered once, domain-before-renderer order, startup last, renderer ownership and session side-effect order. |
| Build | Repeatable SHA-256 manifests; research and documentation excluded. |

Keep historical assertions intact. Use [CHECKPOINT.md](CHECKPOINT.md) for exact revisions, test counts and results; repeated test executions are not unique test coverage. Earlier evidence remains in [the archive](archive/pre-maintenance/TESTING.md).

## Source and stylesheet review

```sh
node scripts/audit-source.js
node scripts/audit-dependencies.js
```

The source inventory reports registration, handwritten sizes, long lines, repeated declaration names and exact CSS line candidates. The dependency review resolves literal imports and compiles the registered scripts together without executing them. These checks do not prove whole-program reachability.

The Chromium CSSOM audit reports parsed style and grouping rules, exact duplicates within the same parent, adjacent duplicates and repeated selector pairs. Review specificity, media conditions and intervening rules before changing the cascade.

| Log record | Meaning |
|---|---|
| PW_SOURCE_AUDIT / PW_SOURCE_AUDIT_FULL | Compact and complete source inventories. |
| PW_DEPENDENCY_REVIEW | Literal dependency edges and combined syntax. |
| PW_CSSOM_AUDIT | Browser-parsed stylesheet review. |
| PW_SCAN_VISIBILITY_COUNTS | Synthetic cached versus direct visibility checks, with equivalent scan ordering. |
| PW_RECREATION_ART_GENERATION | Static artwork generation count over repeated fresh SVG renders. |
| PW_TONE_CLEANUP_COUNTS | Array predicate checks versus Set deletions, with matching remaining-node order. |

Operation counts are not elapsed-time measurements.

## Browser performance

The maintenance profile records representative synchronous click-to-DOM operations at 390×844 with reduced motion. The repeated session profile is Chromium/CDP-only: two warmup cycles and six measured cycles, each returning to a fresh home session. It reports nine per-action timing medians, post-GC heap snapshots and document, node and listener counts as PW_REPEAT_PROFILE.

These measurements exclude paint, physical speech, assistive technology and participant interaction. No arbitrary latency or heap threshold is used. Retained heap alone does not establish a leak. Compare the same workload in the same environment where possible.

### Paired revision comparison

From a clean full-history checkout with Node, tar, the existing Playwright/Chromium installation and port 8000 free:

```sh
node scripts/compare-profiles.js 7efa9e40 e00cf84
```

The runner archives both revisions into temporary directories, builds them, serves them serially on loopback and executes the current session-profile workload in ABBA order. Each sample uses a fresh browser context. PW_PAIRED_PROFILE records exact hashes, workload SHA-256, environment, four raw profiles and per-revision summaries. Temporary builds are removed afterward.

An ordinary CI push or pull request runs the standard suite. A push with `[paired-profile]` in its head commit message also runs the paired comparison on the existing Chromium runner before the suite. No separate runner job is required. The runner validates the workload and memory counters and rejects missing or duplicate records. See the checkpoint for the completed same-machine comparison.

## Release verification

After building, run `node scripts/observe-deployment.js` and compare public asset hashes with the manifest. Verify the current Render revision separately. A reachable URL or successful source CI is not proof of deployment. Keep the development and production revisions distinct; do not manually deploy or incur costs without authorization.
