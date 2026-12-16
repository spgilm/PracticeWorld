# Architecture

PracticeWorld is a static browser application. It has no backend, runtime framework or account system. The activity models can run in Node for unit testing and expose browser globals for the UI.

## Runtime

Classic deferred scripts load in dependency order in index.html. Domain modules load before their renderers; app.js starts the application last. Renderer definitions can refer to shell bindings at call time but must not initialize the session during script loading.

```text
Native control
  -> feature action handler
  -> domain transition
  -> committed session state
  -> render and restore focus
  -> optional speech, sound or animation
```

| Module | Responsibility |
|---|---|
| app.js | Shared session bindings, shell DOM utilities, mode dispatch and venue navigation. |
| session.js | Session reset and active-mode pause, including speech cancellation and draft cleanup. |
| ui-home.js | Dashboard and activity catalogue. The home entry resets the session once before rendering. |
| ui-legacy.js | DSP and Communication Lab views. |
| ui-*.js | Feature presentation, native controls and action handlers. |
| ui-utils.js | Scan order, message command state, traversal-local visibility, authored speech controls and focus recovery. |

## Activity state

Domain transitions validate actions and return the next fictional state. Blocked actions retain the state or return an explicit notice according to the domain contract. The UI does not bypass these rules.

| Domain | State and constraints |
|---|---|
| personal-world.js | Wallet starts at 20; purchases accept nonnegative integer amounts. Owns decor, garden, bowling, souvenirs and companions. |
| market-play.js | Basket, pantry, picnic, recent servings, review and pause. Checkout transfers stock only after an accepted wallet purchase. |
| cafe-play.js | Free-play ingredient stack, optional drink and bounded creation history; nested restaurant service owns seeded tickets, preparation, review and optional table delivery. Neither consumes pantry stock or charges the wallet. |
| town-leisure.js | Earlier café, store and picnic activities; shares the wallet through the shell. |
| recreation.js | Transit, golf, fishing, music, photography, gallery and play preferences. |
| avatar.js / ui-avatar.js | Allowlisted appearance, preview draft, explicit apply/cancel and optional local storage. |
| life.js / contextplay.js / learner-dialogue.js | Role-specific authored responses, follow-up branches and communication repair. |
| explore.js / spatial.js / downtown.js | Town graph, collision-aware room grid and nine-position downtown path. Interpolation is visual only. |
| daily.js / kitchen.js / skillplay.js / followup.js | Independent activity state, held objects and optional follow-up tasks. |

The shell owns one session. Returning to town retains applicable fictional activity caches. A new home session cancels speech, clears fictional inventory and collections, closes shared AAC, resets activities and discards private drafts. Avatar and access preferences follow their existing explicit retention rules. Only avatar and workplace state support intentional user-controlled persistence.

## Feature rendering

The market and personal venue shells delegate to named room renderers. Market actions commit the transition, synchronize companion state, redraw and restore focus before cosmetic animation. Inventory counts are projected once per redraw and displayed in catalogue order. Employee practice is an optional nested market session: delivery units move to matching shelves, requested units move to a customer basket, scanning verifies each unit and exact integer-cent change completes the transaction. Cancellation restores picked inventory; personal wallet and pantry are untouched. A seeded order generator samples available units without replacement. The café uses the domain's layer and history limits; idea and history presentation do not alter the draft. Restaurant service keeps a separate preparation plate and bounded order history. Three difficulty levels vary drink requests and add numbered table delivery. Repeating a request leaves the ticket and preparation intact; optional hints identify a discrepancy. Only a matching preparation and, where applicable, correct table can complete an order. Refusal, correction and cancellation remain available. Garden displays use the domain's growing-crop projection.

Recreation uses a fixed room dispatch table with shared leave and commit handlers. The bus route releases the ride before entering a destination. The music studio owns a reusable local audio context; a playback generation guards pending resume callbacks. Active oscillators belong to a Set, and completion removes only the relevant node. Saved melodies are independent snapshots (eight slots, sixteen notes per melody); loading requires an empty draft. Playback pace affects note spacing only. The creative studio and gallery share an explicit copy action: a saved painting can be copied onto a blank studio canvas without changing the gallery original or wallet.

Kitchen and daily skill actions share a commit lifecycle. Pause and resume retain the helper draft; reset initializes held-object state. Kitchen ingredient and plate renderers are separate from scene lifecycle. Hands-on transfers commit through the domain before redraw, focus, narration or animation. Returning to town caches fictional activity state, not conversation drafts.

Exploration separates venue links, map presentation and movement. A graph transition precedes room-local cleanup. Character and recreation artwork use immutable authored fragments and fresh SVG nodes; player overlays use only sanitized appearance fields.

## Communication and accessibility

Native controls determine accessible names, focus and actions. Restore the equivalent enabled control after redraw when practical; otherwise focus the screen title. Keep scan order, pause, refusal and exit routes intact. Reduced motion suppresses cosmetic effects without blocking gameplay.

The shared AAC panel separates vocabulary presentation from session draft actions. Its vocabulary index is local to a panel refresh. The panel closes by cancelling speech and restoring navigation focus. Character, life and skill domains share exact phrase normalization after validation; display and matching use the same authored follow-up rows.

Audio separates authored narration from private draft speech. Private typed/AAC content, custom words and full-screen reading require local speech. Authored narration may use the system voice; matched recordings are local assets. A generation guard prevents cancelled playback from resuming. Direct visibility checks and traversal-local snapshots share an exclusion policy; snapshots are never retained across redraws. See [privacy and accessibility](PRIVACY_ACCESSIBILITY.md).

Use textContent for participant text; never place private text in markup, logs or persistent storage. Decorative SVG is hidden from assistive technology. Generated recording shards and provenance are immutable release inputs.

## Build and verification

scripts/build.js copies index.html, style.css and sorted runtime JavaScript into dist and writes a SHA-256 manifest. Documentation, research and tests are excluded. The single stylesheet has 32 numbered sections; preserve cascade order when reviewing repeated selectors.

CI checks syntax, unit tests, reproducible builds, Chromium and the historical WebKit subset. Literal import review and combined-script compilation catch missing registration and lexical syntax problems; they do not prove whole-program reachability. Public asset observation compares deployed bytes with the development manifest, which may differ before a release.

See [module reference](MODULE_REFERENCE.md), [testing](TESTING.md), [maintenance guide](MAINTENANCE.md) and [checkpoint history](CHECKPOINT.md). Earlier architecture evidence remains in [the archive](archive/pre-maintenance/ARCHITECTURE.md) and Git history.
