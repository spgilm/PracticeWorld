# PracticeWorld architecture

[Live application](https://practiceworld.onrender.com/) · [Project overview](../README.md) · [Testing](TESTING.md)

## System overview

The browser loads classic deferred scripts in index.html order. Pure domain modules expose the same CommonJS and browser APIs, enabling Node tests without a DOM. Feature renderers declare functions before app.js initializes session state. All user-facing controls are native HTML elements; domain actions commit before narration, animation or audio.

```mermaid
flowchart TD
  A[Native controls and accessible input] --> B[Feature UI renderer]
  B --> C[Domain transition]
  C --> D[In-memory session state]
  D --> E[Render and restore focus]
  E --> F[Optional authored speech and sound]
  E --> G[Optional disposable animation]
  D --> H[Explicit allowlisted workplace save]
```

## Module ownership

| Module | Responsibility |
| --- | --- |
| app.js | Shared session state, home, shell routing, DSP/Communication Lab, focus, navigation and panel lifecycle |
| ui-utils.js | Pure scan ordering, message command availability and traversal-scoped visibility |
| ui-workplace.js | Workplace and hands-on activity controls, manual scanning and optional save |
| ui-life.js | Staff/student dialogue, typed input and AAC |
| ui-explore.js | Connected maps, spatial rooms, nearby interactions and inventory |
| ui-skills.js | Kitchen, daily practice, hands-on mode, helper conversation |
| ui-followup.js | Illustrated folding/unpacking rooms and native station controls |
| ui-character.js | Shared optional repair actions and replay |
| data.js / engine.js | Authored DSP graphs, vocabulary and graph validation |
| world.js / workplace.js / activities.js | Fictional task state, custom vocabulary and allowlisted local persistence |
| life.js / character.js | Seeded authored events and bounded explicit communication intents |
| explore.js / spatial.js | Connected locations, encounter selection and collision-aware grid movement |
| roomplay.js / contextplay.js / sceneplay.js | Role and proximity checks, contextual offers, consent-sensitive task state and inventory projections |
| kitchen.js / daily.js / skillplay.js | Everyday activity validation, object handling and contextual helper responses |
| followup.js | Optional post-completion room inventory and two-stage placement |
| visual.js / dailyart.js / skillroom.js | Original illustration, room layout and disposable transfer effects |
| audio.js / skillsound.js | Browser speech privacy, playback generations, voice selection and local sound |

## State boundaries

Domain transitions return new state where the existing contract requires it; rendering does not own simulation state. The shell owns current mode, active sessions and transient communication drafts. Room state is scoped to the current fictional activity. Optional follow-up state is nested in daily state, preserved by pause/close/town return and invalidated by changing the base plan. Each item has a source station until placement commits. Rejected actions do not move an item or start an effect.

Only explicitly saved workplace task IDs cross reload through localStorage. Raw messages are transient inputs, not character-memory data. Character continuity stores authored event identity, bounded intent/counters and pose metadata only; it must not become a transcript or clinical inference. Staff dialogue cannot revoke a resident's withdrawal. Unknown messages delegate to bounded original rules.

## Rendering and performance

Panel replacement cancels outstanding speech, sound and room-transfer effects, restores heading focus and preserves domain state. Manual scanning reads enabled controls in DOM order without timed advancement. The visibility cache is a WeakMap scoped to one synchronous screen read, discarded before subsequent reads. Iterative ancestor caching avoids repeated style checks and recursive stack overflow; verified benchmark fell from 748 to 113 style queries with identical output. See testing and checkpoints for limitations.

CSS is organized by named sections without reordering cascade rules. Original SVG artwork is decorative; native controls provide names and semantics. New animation plans derive only from accepted transitions; reduced motion does not change game outcomes. Avoid top-level session reads in deferred UI scripts; use small documented functions with explicit ownership.

## Audio

The speech controller uses generation ownership to prevent stale callbacks from restarting playback. Local English voices are default; optional system voice is limited to authored text. Typed/AAC/custom words and whole-screen reading remain local-only. Clear speech style applies a bounded slower rate to authored repair narration. The Web Audio player also guards asynchronous unlock and cancels stale cues. Actual physical sound is not established by mock tests.

## Character communication

Pass 17 introduces exact explicit repeat, clarification, correction, independence and stop phrases. Initial authored scenario responses retain precedence. Repair metadata is bounded and session-local; a new ordinary life event clears prior event metadata. Optional UI repair commands preserve unsent drafts; explicit ordinary submissions follow the original draft lifecycle. Replay does not submit a new turn. The character layer is deterministic, not a language model or emotion classifier.

## Build and deployment

scripts/build.js copies static assets and hashes exact output. GitHub CI verifies unit, syntax, reproducible build and browser behavior. The public host is linked above; neither a successful build nor a successful CI run proves deployed revision equality. No paid runtime API or dependency is required.

## Historical architecture notes

The following prior notes are retained for continuity.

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

Pass 17 portraits use original inline SVG with finite character palettes, decorative accessibility semantics and an authored speaking/listening pose. No external image or voice service is required. The new conversation-repair category has a unique ID; the older general AAC repair board remains available.

## Pass 18 audio routing
Explicitly opted-in authored speech can retry one failed or stalled local utterance through the unassigned platform default voice. Private messages never use this fallback. The independent recorded-voice diagnostic uses an embedded original MP3 generated with eSpeak and FFmpeg (only generated audio, no third-party engine distributed). Generation ownership cancels stale media callbacks, including on panel change and Stop audio. Audio decoding is testable; physical audibility is not.

## Visual avatar stage (Pass 19)
`ui-character.js` owns original full-body SVG artwork, finite character/outfit palettes, context scenery, accessible stage mounting and current-avatar speech lifecycle projection. It never owns game state or participant messages. The native replay button contains decorative SVG, not a duplicate interactive element. Audio controller passes the current authored settings only on generation-valid utterance start; stop/complete/new chunk clear speaking state. CSS mouth animation is a visual indicator, not phoneme-level lip synchronization. Reduced-motion preference disables repeated mouth movement. Spatial tile movement continues to use the existing route and collision system.

## Perspective room projection
`roomview.js` projects the authoritative discrete spatial positions into a bounded perspective plane; `ui-roomview.js` mounts native hotspots, authored furniture art, adjacent doors and actual inventory projection. Movement commits through the existing collision engine before visual animation. No second inventory, permission state or movement model is introduced. `scripts/generate-dialogue.js` renders finite authored dialogue offline using eSpeak and FFmpeg; the generation workflow has read-only permissions and exports only authored recordings, not user messages.

## Bundled authored speech
`dialogue-clips-0.js` through `dialogue-clips-7.js` hold finite original MP3 assets. `dialogue-bank.js` admits exact authored speaker+text keys only, owns playback generations, and reports actual media playing/completion events to the avatar. `audio.js` selects bank playback when no eligible local voice exists, on explicit preference, or after a failed pre-start authored synthesis request. No arbitrary text inference, private message recording or remote TTS is introduced. The eight generation digests are independently checked by unit tests. Static copying includes all clip modules; the live observer checks their exact deployed hashes. Generation provenance: DIALOGUE_RECORDINGS.json. The generated audio is synthetic, not human recordings or a bundled eSpeak executable. Source tools are used only at generation time.

## Independent voice research
See [VOICE_ENGINE_RESEARCH.md](VOICE_ENGINE_RESEARCH.md). The source-only Flite experiment is deliberately excluded from dist until license and runtime checks succeed. Existing audio routing is unchanged by the experiment.

Four supplemental immutable shards contain 43 additional lines. The eight original shards and original generation provenance remain unchanged. Lookup uses the combined finite set (197 keys). Generator extension mode subtracts exactly the original shard keys, independent of the current expanded bank. Research worker isolation and WAV conversion are separate from production.
