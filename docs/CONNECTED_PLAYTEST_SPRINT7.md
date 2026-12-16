# Sprint 7 — phone speech recovery and scenic exploration
## Collaborative design review
Five pods of five simulated specialist perspectives, not independent staff or real participant research.
| Pod | Decision after cross-review |
|---|---|
| Gameplay | Make photography an explorable, untimed experience rather than an obligation to collect. |
| Accessibility | Preserve native controls, large targets, meaningful labels, keyboard operation, reduced motion and voluntary viewing. Frames are named, not color-only. |
| IDD support | Keep fictional pictures optional, removable and session-local. No device camera, participant data, real photos, scores or rewards. |
| Engineering | Keep AccessFlow-style direct default speech consent-gated; recover safely from utterance constructor failures; use exact allowlisted authored line for recording fallback even when the initial narration was a composite. Recording diagnostic explicitly exits simple speech mode. |
| QA | Preserve all existing assertions; exercise actual source modules and add browser regressions. Require full CI and physical phone testing before claiming mobile compatibility. |

## Verification
CI 49651178715: 1,370 unit, 202 Chromium and 63 WebKit passed, zero unit failures/skips; last full source baseline. Production observation failed; branch not deployed. Runs 49652197017, 49652729816 and 49653590137 remained queued at latest inspection; no confirmed source failure available to repair.

The actual audio and recreation source modules and five test files (audio, recreation, simple-phone-speech, phone-lifecycle-play, scenic-phone-recovery) were executed in an isolated JS assertion harness, not Node CI. Final result: 45/45 cases passed, including 45 instrument transitions, 12 reveal preference configurations and 48 scenic preview/frame combinations. Initial harness lacked a console implementation for three logging calls; adding a harness console fixed that tooling limitation without changing assertions. Three new unit cases and two new mobile-sized browser cases committed; browser CI pending.

## Audio
Reference: AccessFlow's direct default speech path and ownership model. Constructor exceptions no longer leave a speech controller falsely active. Only authored content can request an exact allowlisted recording fallback, and recursion remains guarded. The bundled recording diagnostic disables simple phone speech to make the selected playback route unambiguous. Private AAC remains local-only. All 197 recordings remain untouched. Actual handset playback not verified.

## Deployment readiness
Keep PR #1 draft while outstanding source jobs are queued. No merge, manual deployment, additional paid resource, new media asset or change to AccessFlow. On a verified revision, test opt-in phone speech, recorded and local voice diagnostics, narration/replay/cancellation on the user's handset; validate privacy and gameplay in browser CI before deployment. 


## Follow-on review — saved pictures and unavailable speech
The existing scenic exploration and audio recovery work above was preserved. The five specialist pods reviewed editing versus deletion of memories, accessible recovery and honest speech feedback. Added explicit saved-picture frame editing; preview changes alone do not modify collected pictures. Actual recreation source evaluation covered 36 selected-picture/previous-frame/new-frame combinations, all preserving other photos and original state. Actual current controller passed 12 direct assertions corresponding to the three simple-phone scenarios; two missing-synthesis/missing-local-voice authored fallback cases passed and private speech never requested fallback. The phone speech test now reports the browser's start event and asks the user whether the voice was audible. Added four more unit cases and two mobile-sized browser scenarios. No existing tests weakened, recording shards modified, actual camera used, deployment performed or money spent.

Release gate: reconcile outstanding CI 49652197017, 49652729816, 49653590137 and the latest combined revision. Verify 197-recording integrity and reproducible assets. Keep draft until full source checks pass, then reconcile live observation independently with the authorized deployed revision. The new browser regressions and physical handset audibility are unverified.
