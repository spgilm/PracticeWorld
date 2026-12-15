# Sprint 6 — AccessFlow-based phone audio lifecycle and playful preferences

## 25-role collaborative review
Five pods of five simulated specialist perspectives, not independent staff or real participant research.

| Pod | Cross-review and resolution |
|---|---|
| Gameplay | Offer new instruments while keeping music creation silent unless playback is explicitly requested. Preserve melody through changes. |
| Accessibility | Keep the player's reveal preference across matching board resets. Provide direct phone speech test and separate local voice diagnostic. Avoid unnecessary speech cancellation and interruption of active simple narration. |
| IDD support | No forced sound, scores or completion. System/default speech requires explicit permission for authored game text only; private drafts and AAC remain local-only. |
| Engineering | Reference AccessFlow's StudentInlineSteps.jsx direct utterance/owned cancellation model. Fix idle navigation cancellation, replay using stale route preferences, hidden-page audio cleanup and watchdog cancellation; ignore late start timeout after speech begins. Keep original recording files. |
| QA | Inspect completed CI, directly execute actual domain/controller modules with deterministic state sequences and mocked speech; add browser tests for direct consent-gated phone test, replay mode, instrument selection and reveal preference. Physical phone playback still requires real-device confirmation. |

## Evidence
CI 49651178715: 1,370 unit tests (zero failures/skips), 202 Chromium, 63 WebKit passed; reproducible 69-asset builds. Live observation failed; feature branch not deployed. Subsequent CI 49652197017 and 49652729816 queued at observation. No confirmed source failure available to repair.

Direct module execution: all 45 combinations of initial instrument, changed instrument and note preserved the melody; all 12 matching board configurations preserved explicitly selected reveal. Mocked speech controller: stalled pre-start speech cancelled before fallback, stale completion ignored, late timeout after speech start ignored. These are software simulations, not actual participant/device observations.

Five new unit cases and two browser cases committed. New full CI is pending. No recording shard changes, production deployment, added dependency or paid resource. The 197 bundled recordings, existing tests and private speech safeguards remain in place.

## Phone test
After deployment, open Audio settings, opt in to Allow system voice for game narration if desired, then tap Test phone speech. This starts the AccessFlow-style direct authored utterance; it does not enable private system narration. Test recorded voice remains independent, and Test local voice now specifically tests the local route. The user reports AccessFlow audio works on their phone; we have not confirmed audibility of PracticeWorld's new mode on the physical device.
