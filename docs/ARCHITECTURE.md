# PracticeWorld architecture

Classic deferred scripts load in index.html order. Domain modules expose CommonJS/browser APIs for deterministic testing. UI scripts declare functions only; app.js owns shared session state and calls home() after initialization. Do not add top-level state reads to feature scripts.

| Module | Responsibility |
|---|---|
| app | Shell, session, focus, navigation, DSP/AAC |
| ui-workplace | Workplace and activities |
| ui-life | Life conversation |
| ui-explore | Map, room, context and inventory |
| ui-skills | Kitchen and daily skills |
| data, engine | Authored graphs and validated transitions |
| world, workplace, activities | Fictional tasks and optional local task saving |
| life, explore, spatial | Seeded conversations, maps and movement |
| roomplay, contextplay, sceneplay | Consent, proximity, object ownership and contextual actions |
| kitchen, daily, skillplay | Deterministic everyday skill state and helper dialogue |
| visual, dailyart, skillroom | SVG art, layout and disposable transfer animation |
| audio, skillsound | Speech, private/local voice constraints and optional local sound |

## Invariants

- Preserve voluntary pause and exit, native controls, focus and reduced motion.
- Cancel transient audio and animations on screen replacement; they do not commit gameplay.
- Only authored speech may use opt-in system voice; private drafts stay local.
- Cache visibility only within one synchronous screen narration pass, never across renders.
- Document ownership, constraints and non-obvious algorithms, not obvious assignments.
- Benchmark before claiming a speedup. Run all existing tests, syntax checks and reproducible build checks before release.

## Shared UI utilities (Pass 15)
`ui-utils.js` exposes deterministic scan navigation, message command state and traversal-scoped visibility snapshots. Manual scanning reads enabled controls in DOM order and never advances automatically. The same helper now supports activity partner AAC. Visibility caches ancestor eligibility once per synchronous traversal; discard on every new screen read. The browser maintenance test compares legacy and current visibility results, style lookup counts and wall time on an actual spatial scene. Timing is informational, not a flaky CI threshold.

## CSS and activity review
CSS is organized with named sections while preserving cascade order and selector/declaration tokens. The scenario engine has explicit function contracts. `skillPlay.review` produces an optional inventory summary from authored labels only; it does not mutate state or include participant messages. Activity UI explicitly requests that narration, retaining the existing local/system voice policy.

### Observed performance
On the verified Chromium spatial-scene benchmark (run 49203176448), visibility results matched for 158 elements while computed-style calls fell from 748 to 113. Single-run timing was 0.6 to 0.2 ms; do not generalize to whole-app speed. Synthetic stress measurements and exact CI identifiers are recorded in CHECKPOINT.md.

## Optional follow-up rooms (Pass 16)
`followup.js` owns pure transitions for two optional post-completion rooms; `ui-followup.js` owns disposable native controls and original decorative SVG backgrounds. Daily session state owns the room, which is retained during pause, close and town return but discarded when the base activity plan changes. Each selected item advances source → work surface → storage, with carried items retaining source custody until placement. Wrong destinations and duplicate carries are rejected; no score, timer or required completion. Context helper replies and AAC words use authored room state only, with existing private/local speech safeguards. Optional sound uses the existing local cue controller.

Follow-up movement projects an accepted domain transition into a source/destination slot plan. The UI captures old geometry only when motion is enabled, commits the room state before rendering, then passes connected destination geometry to the existing cancelable animation controller. Reduced-motion users receive the same state changes without visual movement.

## Character communication (Pass 17)
Live application: https://practiceworld.onrender.com/. `character.js` resolves a finite allowlist of explicit repair requests, retains bounded intent/counter metadata rather than transcripts, and delegates other inputs to existing authored rules. Original scenario choices retain precedence. `ui-character.js` provides optional replay and repair controls; direct repair actions preserve unsent drafts, while explicit submission follows existing draft clearing. Slower speech is restricted to authored narration and preserves local/private speech policy. New regression execution pending.
