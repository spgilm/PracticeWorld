# Wave 1 — scenario integrity and ten lived-consequence pilots

[Back to roadmap](../ROADMAP-201-500.md). Working baseline: `4e41371`, all eight jobs green ([51151471585](https://github.com/spgilm/PracticeWorld/actions/runs/51151471585)), matching live verification [51153517239](https://github.com/spgilm/PracticeWorld/actions/runs/51153517239) and Render deployment `dep-dcld87dg1s2s73d6iveg`. The following is an implementation checkpoint, not a claim that the new run or deployment passed.

## Scope

- **201 / 202 / 205 / 210:** Node-only inventory and bounded conditional-state traversal in `scripts/scenario-catalog.js` and `scripts/scenario-audit.js`. Enumerate all 424 curated sources and their 424 transfer graphs. The CI artifact `scenario-coverage` includes stable source IDs, ownership, domain, node/edge/state counts, endings, actual decision ranges, reached and missing edges, conditional prompt and feedback variants, and bounded state keys. The engine's structural validation is preserved; actual reachable state coverage is an additional check.
- Original graphs use existing engine transitions. Chapter recall flags are external presentation context; staff-talk feelings affect presentation, not choice eligibility. Adventure and phone fix adapters inspect actual forward transitions, including adventure skip. Back, reset, pause and exit controls are not forward graph edges. Custom/private stories, linear quizzes outside the 424-source scope, and participant data are excluded. Legacy choices have report-local node/index identities instead of invented stable historical IDs.
- **203 / 206 / 207 / 208:** opt-in schema 1 validates explicit graph-wide choice IDs, unique semantic outcome IDs, a maximum of 16 declared boolean facts with optional mutually exclusive groups, and unknown versions. Absence is false. Unversioned graphs keep their original state and history shape, including chapter label mapping. No existing original graph, recording, or saved progress schema is migrated. Schema 1 selection uses IDs instead of labels or order; backtracking restores the earlier immutable state.
- **204:** reusable test fixture for converging routes, impossible edges and feedback, reordering, stale choice IDs, conflicting facts, refusal, and budget failures. Existing typed-language and private story fixtures remain. More real-world fixtures are still useful.
- **209 / 216:** ten pilots have scene-specific second and third decisions and feedback that explicitly depends on remembered route, with a default and a distinct later consequence. IDs: `skill-find`, `skill-application`, `skill-interview`, `skill-customer`, `skill-bank`, `skill-checkout`, `skill-bus-late`, `skill-ask-out`, `skill-new-friend`, `skill-library-card`. No actual job offers, accounts, payment handling, diagnoses or real contact details. These are fictional practice examples.
- **211:** every schema 1 decision must have a visible unconditional voluntary exit to the stopped outcome. Legacy flow exits are provided by their UI controls and are not misrepresented as graph edges; systematic assistive-technology review is still needed.
- **212:** unchanged original IDs, history fields, and exact-word recording lookup; follow-ups remain unrecorded authored speech and do not alter original completion. No saved schema-1 sessions today, so cross-version session migration is not yet applicable.
- **213:** report-only short/medium/long estimates based on maximum decision count, no timers or performance evaluation. An optional visible label still needs accessible design.
- **214:** report includes owner, renderer, explicit source dependencies, artwork/cast/vocabulary metadata where declared, recording path and exact narration matches, and follow-up AAC/quiet/audio routes. Deeper per-item icon, tool and curriculum mapping remains incomplete.
- **215:** checklist below. It is a review process, not proof of participant or native-language validation.

## Authoring review checklist

For each future graph revision:

- [ ] The complication could reasonably happen in the fictional setting. Choices correspond to what the person knows right now, not what the author knows.
- [ ] A choice may seek information, choose support, ask for space, decline, or change plans. Avoid making refusal a mistake. Respect other people's choices too.
- [ ] Distinguish a conversational reply from a later result; make uncertainty or unresolved issues clear. Show practical consequences rather than scores, praise for compliance, or perfect resolutions.
- [ ] Each active decision includes a voluntary stop/defer option and alternatives. The UI exposes direct AAC, Quiet space and predictable return/replay. No required speech, reading aloud or timer.
- [ ] Use schema 1 identities for new continuation graphs; do not reuse IDs for a different decision or ending. Declare facts; test both presence and absence, conflicts, conditional feedback, route convergence, and stale choices.
- [ ] Keep original recorded lines and saved completion stable. If recorded lines really change, run Story voices; follow-up-only text is intentionally synthesized by the existing authored route.
- [ ] Check keyboard, switch, mobile, screen reader, audio, and language coverage. Staff translations in Spanish, Brazilian Portuguese, Haitian Creole require native-language review. A simulated audio start is not physical-device evidence.
- [ ] Never collect real personal, health, employment, banking, contact or communication information. No new telemetry, remote dependencies or cost. Do not connect private content to authored speech.
- [ ] CI inventory, unit, accessibility and browser jobs green; deployed revision and live verification separately confirmed. Log exceptions with the affected IDs and an owner decision.

## First-run evidence

At revision `2d94ce50`, [CI run 51156707247](https://github.com/spgilm/PracticeWorld/actions/runs/51156707247) passed all 2,532 unit tests (zero failures/skips), ran the deterministic build, and generated the scenario-coverage artifact. The ledger found 424 original sources, 424 follow-ups, ten pilots, 3,395 original decision states, 6,784 follow-up states and no unreachable legacy conditions. The tidy job flagged two formatting differences; these are corrected in the next commit. The full corrected CI and live deployment must still be checked.

## Next work

Review the ledger for unreachable legacy conditionals (do not relax the check), compare and refine the ten pilots, then extend the same individualized depth to the remaining sources. Features 217–230 remain planned except for pilot-level contributions. Native speaker, actual Android speech and manual screen-reader review remain separate tasks.
