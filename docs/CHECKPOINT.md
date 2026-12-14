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
