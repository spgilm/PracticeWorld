# Current maintenance checkpoint — December 14, 2026

Starting main: `b576699e5bc024991d63266c2c5b2a8bd984335a`. [CI 49384703935](https://github.com/spgilm/PracticeWorld/actions/runs/49384703935).

| Job | Observed evidence |
|---|---|
| 151992487554 unit | 1,319 passed; 0 failed, 0 skipped |
| 151992487101 Chromium | 190 passed |
| 151992486564 WebKit | 63 passed |
| 151992487107 live observation | 57/63 exact matches; six mismatched assets: index.html, style.css, app.js, ui-explore.js, ui-learner.js, ui-market-play.js |

Previous complete [CI 49382467563](https://github.com/spgilm/PracticeWorld/actions/runs/49382467563): 1,311 unit, 187 Chromium, 63 WebKit; Render subsequently reported that revision live. At this maintenance observation Render reported commit 5c6fcb3e03f400bc693cb7b15aebc7db1d644988 live (parent of the starting revision, which adds a browser test). Do not claim a fresh full hash match without another observation.

## Current scope
Cartoon dashboard, learner-first dialogue, avatar editor, shared AAC, town/room exploration, café snack free play, interactive garden/bowling, supermarket/cupboard/picnic and pet play, existing recreational and staff activities. No new gameplay requested during maintenance. All 197 authored recordings must remain unchanged.

## Recovery
Read the [maintenance guide](MAINTENANCE.md), independently fetch main, retrieve completed CI and current deployment, and reconcile any failures before new feature work. Maintain historical tests and explicitly identify any changed assertions. Record the resulting commit and exact completed evidence in this file on the next verified pass.

[Historical checkpoints, verbatim](archive/pre-maintenance/CHECKPOINT.md).

Maintenance scope: all 49 handwritten production JS modules have ownership comments; key shell, avatar, café and market functions have additional contracts. The build hashes the same Buffer it writes and market state is reformatted with named limits. CI must verify these changes before claiming release readiness.

## Maintenance verification

Code checkpoint `0cd93a47f4c433451dfbb6801f533f7e05f2e351`, [CI 49386558040](https://github.com/spgilm/PracticeWorld/actions/runs/49386558040), unit job 151999078171: 1,320 passed, zero failures/skips. Syntax checks and identical repeated 63-asset manifests passed. Browser jobs 151999078531 and 151999077678 were in progress at observation; live observation job 151999078365 did not match the new revision. Render last reported 7e735bb26cd70f9b1b44d40f71c009df39c2ef09 live. A documentation-only follow-up does not change runtime assets. Verify its own CI and current live hashes before release claims.

The generator comment edit triggered the existing automatic authored-dialogue workflow 49386557997; it has read-only repository permissions and uses local espeak/ffmpeg. No generated recording blob or provenance record was changed by maintenance. All 12 recording shard blob IDs, 84 pre-existing unit/browser test blob IDs and seven archived original docs were independently confirmed unchanged. The 197-clip inventory is inherited from those exact shards.

## Maintenance pass 2 — December 14, 2026

Starting checkpoint `952a8d579ba13507c6f48b1577055fa1b60cca75`: CI 49386558040 passed 1,320 unit, 190 Chromium and 63 WebKit. Subsequent 49386866229 completed all source jobs; live rerun job 152002687574 verified all 63/63 exact public asset hashes after Render reported the starting revision live (dep-dcg582s9v7es73fo4ad0).

Renderer extraction `4ad53dd0ccc23096f8a1983eb371f2d86aa68e67`: CI 49387443039 passed 1,320 unit, 190 Chromium, WebKit job success. The shell was reduced from 40,607 to 19,110 characters at extraction; this is not download-size or latency evidence. Four additional runtime modules result in 67 assets. CSS comment-only organization retains all non-comment rules and their order. Structural tests at `f2205ee5f76647bf946fa22ffe8a501af7a4869c`: CI 49387814596 unit job 152003539465 passed 1,323 with zero failures/skips. Latest code checkpoint `0e06fbef8efa262336f574717e72fb599acacbb9`, CI 49388060536, adds function contracts and shared focus recovery; final target 1,323 unit, 191 Chromium, historical 63 WebKit. Browser profiling and new live hashes remain to be reconciled. No new gameplay, audio assets or paid service changes.

### Measured profiling evidence

CI 49387814596 browser job 152003539361: 191 passed. PW_PROFILE at 390×844, reduced motion: learner entry 4.3 ms (176 screen elements), conversation entry 3.3 ms (76), reply 1.4 ms (77), AAC open 2.4 ms (77), AAC close 0.3 ms (77), return to hub 1.9 ms (176), snack entry 3.5 ms (121), ingredient selection 2.9 ms (127). Single synthetic synchronous click-to-DOM samples, not paint or real device latency, no comparative speed claim. Latest code CI 49388060536 unit job 152004414808: 1,323 passed, zero failures/skips; browser and WebKit pending at observation. Tree comparison against starting checkpoint confirms all 85 existing test files (84 historical plus build test) and all 12 recording shards byte-identical. Two new test files and four renderer files added. Documentation-only checkpoint 3a3357c0333718e9e6119c668df2c15d520b53e5 starts CI 49388238379; it changes no runtime assets.

## Maintenance pass 3

Starting HEAD `6d6e846d9e076d7695641204f0c7dc3c5a224fc0`. CI 49388060536 passed 1,323 unit, 191 Chromium, 63 WebKit. CI 49388405338 rerun live job 152008118016 matched 67/67 exact assets after Render reported the starting revision live (dep-dcg5bnvavr4c73c858bg). Previous single-cycle profiles varied between runs; no comparative improvement claimed. Legacy/session extraction `f562a5ff1a5e3c1153870a0a37a7e447eb569a16` (CI 49389230363) adds two runtime files (69 expected assets). Repeated profiling and lifecycle tests `2c279d7489bebab1ab4633c7ba4c43767ec7e485` target 1,325 unit, 192 Chromium, preserved 63 WebKit. Final source and deployment evidence pending. No CSS declaration changes or new gameplay.

## December 16 venue maintenance pass
Starting development revision `d01359fdeb95da4d1f24264469ee39eed9b6ffef` on draft PR #2. Push CI 49827300161: 1,347 unit passed, zero failures/skips (job 153525610198), 197 Chromium passed (153525610257), 63 WebKit passed (153525609192); repeated 69-asset builds passed. PR CI 49827315943 also passed the three source jobs. Public asset observation failed: 63/69 matched, with the six changed café/market/personal domain and renderer files differing from production. No deployment is implied. Main at `4e36516f047262686c92a0f8c02e4f3af93ab97f`.

Maintenance implementation through `5467bca958627c98a398ba97a26111dbd40ed221`: four market room functions, seven personal room functions, separate market action/animation and café history/ideas helpers, shared authoritative eligibility and bounds, single inventory counting pass and four new domain contract tests. Target 1,351 unit, 197 Chromium, 63 WebKit, 69 runtime assets. New CI must confirm these targets; no timing or memory improvement claimed without measurements. No historical tests, audio assets, dependencies or deployment changed in this pass.

## December 16 dashboard, recreation and access maintenance
Baseline 7efa9e40ea299e5d36274d754198fa7a3024d912, CI 49829645111: 1,351 unit passed, zero failures/skips (153533855488), 197 Chromium (153533855465), 63 WebKit (153533855591), reproducible 69 assets; PR CI 49829661076 also passed source jobs. Public observation 63/69; the six gameplay files are different from production. Draft PR #2 remains unmerged.

Baseline PW_REPEAT_PROFILE: 390×844, reduced motion, two warmups, six cycles. Action medians (ms), ordered learner entry, café entry, reply, AAC open, AAC close, return hub, snack entry, ingredient, home reset: [2.25,1.5,1.5,1.3,0.35,2.05,3,2.3,4.9]. Before heap used 6015900 bytes, total 7897088, documents 2, nodes 819, listeners 102; after used 6187720, total 7634944, documents 2, nodes 819, listeners 102. Retained heap increase 171820 bytes; no leak or speed claim.

New maintenance: dashboard extraction (one added runtime asset), seven recreation room renderers, AAC close helper and refresh-local index, shared audio visibility predicate, read-only source audit, comment-only CSS cross-reference and four new structural tests. Target 1,355 unit, 197 Chromium, 63 WebKit, 70 assets. New CI and comparable browser measurements pending; no historical assertion, recording or paid dependency changed. Direct local Git access unavailable; use GitHub CI for executable evidence. Inventory candidates require follow-up lexical-scope and cascade review.

## December 16 maintenance pass 3
Starting HEAD dbf46fb13ec0372123652cb4c0f6950f6726c7e3; PR #2 remains draft and unmerged. Requested CI 49833973625 unit job 153549234572 verified 1,355 unit passed, 0 failures/skips, reproducible 70-asset build. Its browser/WebKit jobs were still running at checkpoint. Intermediate revision 29aa387a241938eaef8c885706f5a678207d9a6b, CI 49833750518: unit job 153548441281 passed the same 1,355 and 70 assets; browser job 153548441391 passed 197. Compact audit: 68 runtime scripts (56 authored, 12 recording shards), 88 lines >500 characters, 29 repeated declaration-name candidates, 0 identical CSS rule-line groups. Largest authored bytes: audio 21064, life 17637, ui-character 16776, ui-recreation 16376, ui-skills 15946, ui-explore 15878, data 12052, ui-personal 11836, ui-cartoon 10450, ui-cafe-play 10256. Full inventory not logged by that revision.

Intermediate PW_REPEAT_PROFILE same protocol as prior baseline: medians [2.05,1.35,1.3,1.15,0.25,1.8,2.35,2.2,4.6] ms; summed medians 17.05 vs 19.15 ms (-10.97%). Before heap used 6017552, total 7897088, docs 2, nodes 821, listeners 102; after used 6189368, total 7634944, docs 2, nodes 821, listeners 102. Retained increase 171816 vs 171820 bytes. Separate runners, no causal performance or memory-leak claim.

New pass through 6aab4918c7e433379100c4ef064d1be48e82b582: shared skill action lifecycle, common authored dialogue route, scan-local visibility, shared next-control rule, separated exploration renderers and navigation, direct iteration for focus restoration, four new tests including full inventory logging. Target 1,359 unit, 197 Chromium, 63 WebKit, 70 assets. No additional runtime asset, CSS rule, recording, historical test or dependency changed. New source and browser verification required before merge.

## December 16 maintenance pass 4
Starting revision d85b4387cddb1589ce5e6ce95e504676692ea96a. Both push CI 49835131923 and PR CI 49835140258 completed 1,359 unit (0 failures/skips), 197 Chromium, 63 WebKit, reproducible 70 assets. Outstanding WebKit jobs in 49833750518 and 49833973625 also passed 63 each. Public observation 54/70 matched, not a production release. Full PW_SOURCE_AUDIT_FULL in push unit job 153553361623: 68 scripts, 56 authored, 12 generated, no missing/unknown/duplicate loads, startup last, 29 repeated-name candidates, 32 CSS sections, no identical rule-line candidates. PW_SCAN_VISIBILITY_COUNTS: 100 controls, direct 271, cached 94. This is a synthetic call-count reduction, not a timing result.

PW_REPEAT_PROFILE, identical protocol: dbf46fb push job 153549234823 medians [3.1,2.1,2,1.9,0.45,2.95,3.25,3,7.1], sum 25.85 ms; heap 6017552→6189484 B, 821 nodes, 102 listeners. d85b438 push job 153553361791 [2.55,1.7,1.65,1.35,0.35,2.15,2.5,2.35,5], sum 19.60 ms, heap 6019000→6190804 B; PR job 153553390706 [2.2,1.5,1.5,1.4,0.3,1.95,2.45,2.3,5.05], sum 18.65 ms, heap 6019000→6190864 B. Both 821 nodes, 102 listeners, 2 documents before and after. Original baseline 19.15 ms and retained heap 171820 B; latest retained deltas 171804 and 171864 B. Timing variability precludes a persistent speedup claim.

New changes: shared exact dialogue normalization and life follow-up row resolution, immutable art catalogues, avatar overlay helper, removed unused detached inventory symbol, formatted speech utilities, four regression tests. Target 1,363 unit, 197 Chromium, 63 WebKit, 70 assets. New CI pending, no CSS declaration, recording, historical assertion, runtime dependency or deployment changed. No exhaustive parser-based dead-code audit claimed.

## December 16 maintenance pass 5
Starting revision 156835c7f022678f61e095c89ee4a54e2baf6d2a; both push 49839384306 and PR 49839394903 verified 1,363 unit (zero failures/skips), 197 Chromium, 63 WebKit, reproducible 70 assets. Public observation matched 50/70; draft PR #2 remains unmerged. Full inventory in 153568533324 and 153568573834: 68 scripts, 56 authored, 12 generated shards, no missing/unknown/duplicate loads, 29 repeated-name groups, 87 lines >500 chars, 32 CSS sections, 0 identical rule-line groups. PW_SCAN_VISIBILITY_COUNTS 271→94 predicates over 100 controls. PW_RECREATION_ART_GENERATION: 101 renders, prior per-render generation count 101 (derived from old source), current measured generations 1.

PW_REPEAT_PROFILE push job 153568533586: [3.1,1.8,1.65,1.75,0.3,3.05,3,2.7,6.85] ms, sum 24.20; heap 6027796→6197612 B (169816 B retained). PR job 153568573139: [2.65,1.8,1.7,1.5,0.4,2.35,2.55,2.95,5.3] ms, sum 21.20; heap 6027796→6197436 B (169640 B retained). Both 2 documents, 821 nodes, 102 listeners before and after. Original baseline sum 19.15 ms and retained 171820 B. Separate CI runs show timing variability and no established persistent speedup. Latest timings are slower than baseline, not concealed.

New implementation: Set-based oscillator cleanup, separated scheduling/action/leave lifecycle and static dispatch, allocation-free skill slot lookup and redundant branch removal, dependency syntax review, CSSOM review, ABBA paired browser runner, five unit and one Chromium test. Target 1,368 unit, 198 Chromium, 63 WebKit, 70 assets, 197 recordings. No CSS declaration, historical assertion, recording, paid dependency or deployment changed. The new paired browser runner is unexecuted locally; CI must validate the new tests and scripts. Exhaustive scope/reachability analysis remains open.

## December 16 maintenance pass 6
Starting revision 05c6e282a37fa1a7f6c800f26b1e1f7d2b818668, push CI 49842221074: 1,368 unit passed, zero failures/skips, 198 Chromium, 63 WebKit, 70 reproducible assets. Live observation 50/70; PR #2 remains draft. PW_DEPENDENCY_REVIEW: 24 literal edges, no missing or late edges, combined syntax passed; 68 registered scripts, 56 authored, 12 generated. PW_SOURCE_AUDIT_FULL: 84 lines >500 chars, 28 repeated-name candidates, no missing/unknown/duplicate registration, 32 CSS sections. PW_CSSOM_AUDIT: 723 style rules, 36 repeated selector pairs, zero identical or adjacent duplicate rules. The old group count 754 included CSSStyleRule nested-rule lists; pass 6 corrects the diagnostic. PW_TONE_CLEANUP_COUNTS: 100 notes, 5050 old predicate checks, 100 new deletions; equivalent remaining-node ordering. PW_SCAN_VISIBILITY_COUNTS 271→94; PW_RECREATION_ART_GENERATION 101→1. Browser job 153578643395 PW_REPEAT_PROFILE [3,1.85,1.9,1.85,0.35,2.6,2.85,2.75,6.1] ms, sum 23.25 ms, heap 6029404→6199220 B (169816 B retained), 2 docs/821 nodes/102 listeners unchanged; baseline 19.15 ms and 171820 B retained. No persistent speedup established.

New changes: immutable backdrop mapping, simplified golf and photography rendering, local draft speech projection, clearer authored dialogue assembly, corrected CSSOM grouping count, validated paired-profile parser and summaries, opt-in ABBA step in existing browser workflow, three unit tests. Target 1,371 unit, 198 Chromium, 63 WebKit, 70 assets, 197 recordings. No historical assertion, CSS declarations, authored recordings, paid dependency or production release changed. The opted-in paired workflow must complete before claiming same-machine results. Exhaustive unused-binding analysis and broader module decomposition remain incomplete.
