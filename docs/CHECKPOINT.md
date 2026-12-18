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

## December 17 usability audit increment
- Audit source: live desktop observation on 2026-12-17, baseline main 4e36516f047262686c92a0f8c02e4f3af93ab97f.
- Corrected illustrated hover/scan contrast; separate staff training view; persistent Home, pause, communication, preferences and audio controls; wide-screen non-overlapping communication board; dedicated audio settings view retaining mounted activity/drafts; session-local master mute gates synthesis, recorded speech, activity cues and recreation tones without resetting individual settings.
- Browser suite navigation setup updated for the deliberate Home label, staff entrance and dedicated settings; existing substantive assertions retained. Added six responsive viewport flows, mute cancellation, and settings draft/axe checks. Mobile viewport testing is emulation, not physical device or participant testing.
- Source-verified baseline local unit run: 1,325 passing, zero failures/skips. Local browser executable could not launch (missing Chromium binary). Browser checks delegated to the repository's existing standard public GitHub Actions jobs; do not claim those results until observed. No manual deployment.
- Avatar color options (skin, hair, eyes, clothing) now display swatches only, retain neutral numbered accessible identifiers (no descriptive color names in speech or live announcements) and a non-color selected checkmark; added regression coverage.

## Responsive and settings refinement
- Base: commit 83b3b818a91bd97833cf51ec14664bec430831de on audit/participant-first-2026-12-17.
- Reduced mobile header and welcome banner height. Navigation keeps six controls available, uses shorter visible Talk and Play settings labels, preserves touch target size, wraps between words and adjusts to two columns with larger text on narrow screens.
- Audio settings put common choices and the local/private speech disclosure first. Voice tests and the full original technical/privacy explanations remain available in an optional native disclosure. Spoken scanning includes the disclosure. Audio checkboxes are aligned with text inside 48px touchable labels. The play settings heading matches its navigation label, receives focus on entry and returns focus to the button on exit. Changing play settings from staff home does not restart the session or clear a communication draft.
- Neutral numbered avatar swatches are retained; new browser checks cover focused narration, screen reading, selected feedback, scanning, mobile/desktop geometry and the settings disclosure. The existing WebKit job also runs these responsive checks. No color descriptors are added to the visible options or audio output.
- Local pre-CI verification: 1,325 unit tests passed with no failures or skips; JavaScript syntax checks and the reproducible 69-asset build passed. CI browser and WebKit results and visual inspection are pending. No production deployment.

## Participant communication and dialogue refinement
- Base: exact commit 32b9df3fa9339d4b96841fd05a1d40fe53c59ed7; prior CI 50117630725 verified 1,325 unit, 212 Chromium and 73 WebKit tests.
- Shared communication puts Speak, Request a break, Undo and Clear next to the message, before vocabulary. All original tiles and categories remain available. Board scanning keeps words first, then actions/categories and add/close; explicit break closes the board and moves focus to the paused activity. Category and unfinished custom word survive panel toggles/settings during a visit and reset with Home. A newly added word receives focus; the composition limit has actionable feedback.
- Optional conversational replies survive unmatched entries, pauses and settings changes. The scripted conversation advances only on authored matching choices. Participants may speak or clear an unmatched reply; local-only speech, master mute, session cleanup and existing authored recording routing still apply. The global Read my draft control recognizes the visible reply field.
- New responsive checks cover six widths, larger text, action geometry, accessibility scans, draft privacy/lifecycle and board scanning. Browser screenshots are captured for mobile and desktop using fictional text in existing CI logs. Physical device and participant testing remain separate from emulation.
- No new services, audio assets, expenditure or deployment; code is for an isolated audit branch. Verify the exact source commit's CI before merging or release.
- First candidate 44c790a35053ababd9d080cc0883fda16fd24646 passed [CI 50120094284](https://github.com/spgilm/PracticeWorld/actions/runs/50120094284): 1,325 unit, 221 Chromium and 82 WebKit, with all 91 prior test files unchanged. The read-only live comparison intentionally did not match this non-deployed branch.
- Visual review found that mobile "Leave conversation" broke mid-word and the message actions could use less vertical space. The follow-up uses short visible action labels with unchanged full accessible names, two columns on narrower or larger-text layouts and four where space permits; conversation break/leave controls stack on phones. Message-limit feedback is adjacent to the message with optional local status speech, and unmatched-reply feedback also follows the existing optional status narration setting. Added word-wrap checks; verify follow-up CI before release.
- Candidate ba75d04c73cc24501ab385ea34601954505db739 surfaced one real Chromium geometry failure in CI 50121264047: “Speak” broke mid-word at 390px. The break/leave stacking passed the other widths; the fix changes the small-phone toolbar to two columns through 430px without weakening the new inspection.
- Per the requested cleanup of the live site's busy footer, the existing dedicated Audio settings page stays near the top, and optional playback, picture view, help, and spoken scanning tools move to a native, initially collapsed Audio tools disclosure just below the sticky navigation. In-game tools remain in the mounted activity context, not in a page that hides the participant's drafts. Mute remains immediately accessible, and no functional control is removed. The audio notification stays outside the disclosure so private-voice failure and mute feedback are visible. Listen mode status remains visible on the disclosure label when closed. Test setups explicitly open the newly collapsed controls; old behavioral assertions are retained, and two layout assertions now enforce the new requested placement/default visibility. New keyboard, disclosure, screenshot, touch-size and accessibility checks cover both 390px and 1440px. No deployment.

## December 18 free-play accessibility increment
- Base: exact baab85e72c7c1f6856e21569b124027b804de91f, CI 50122588653 verified 1,325 unit, 223 Chromium and 84 WebKit checks. Source files matched the remote tree before edits; overlay the specific changed blobs on the remote tree, not the local scratch Git snapshot.
- Café creation actions are grouped beside the illustrated plate and current drink. Capacity feedback explains recovery; no drink is selectable with a non-color pressed state. Empty clear/review and full picnic pack no-ops are disabled; all domain limits and wallet transactions remain unchanged.
- Café and connected market/pantry/picnic/companion actions now have stable action identities. Manual scan includes undo/serve/clear, payment/review, care, pause/resume and leave. Rebuilding scenes retains native keyboard focus and the scanner's focus; unavailable or removed scan selections clear, and room transitions never carry an old selection. Collection deletion cannot move the marker onto another creation.
- Added four focused browser scenarios on both Chromium and WebKit covering scanner continuity, safe checkout, draft-like plate changes, larger text and 390/1440px geometry. Compressed fictional screenshot evidence goes to existing GitHub CI logs; no duplicate artifact storage or local browser suite. Full existing CI is justified for this shared UI helper/CSS integration milestone. Reuse the base evidence rather than re-running tests locally. No production deployment or paid service.
