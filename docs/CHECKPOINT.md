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
