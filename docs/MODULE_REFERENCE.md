# Source inventory

Every production source file is listed below by ownership. Domain and UI contracts are explained in [architecture](ARCHITECTURE.md). All paths are relative to the repository root.

## Shell and shared UI

- [app.js](../src/app.js) — Owns global session variables, shell DOM helpers, home/reset, mode dispatch, venue return and legacy DSP/Communication Lab rendering.
- [ui-utils.js](../src/ui-utils.js) — Pure scan next-control selection, message command enabled state and per-traversal visibility caching; browser-only authored speech button and action-focus recovery helpers.
- [visual.js](../src/visual.js) — Shared authored illustrations and action decoration; accessible names remain native text.
- [ui-cartoon.js](../src/ui-cartoon.js) — Cartoon stickers, Morgan portrait, scenic welcome and visual tiles.
- [ui-character.js](../src/ui-character.js) — Shared character illustration, player appearance projection, repair controls and location preview.
- [dailyart.js](../src/dailyart.js) — Decorative illustrations for daily skills.
- [skillroom.js](../src/skillroom.js) — Interactive room scenes and disposable object transfer effects.

## Conversation and staff practice

- [data.js](../src/data.js) — Authored DSP scenario definitions and vocabulary.
- [engine.js](../src/engine.js) — Branching scenario start/select, graph validation and path checks.
- [life.js](../src/life.js) — Seeded role-specific events, opening and follow-up choices, bounded replies and repair.
- [character.js](../src/character.js) — Rule-based communication intent parsing and response selection.
- [contextplay.js](../src/contextplay.js) — Location-dependent encounters, role validation and contextual reply transitions.
- [learner-dialogue.js](../src/learner-dialogue.js) — Small authored learner graphs; node is character speech, edge is player response.
- [adventures.js](../src/adventures.js) — Everyday scenario choices, feedback, skip, pause and reset.
- [ui-life.js](../src/ui-life.js) — Character speech, role labels, choice/text/AAC controls.
- [ui-learner.js](../src/ui-learner.js) — Simplified learner hub, guided conversations and optional extra activities.

## Town and spatial play

- [explore.js](../src/explore.js) — Town/residence graph, connected movement and encounter selection.
- [spatial.js](../src/spatial.js) — Room tile geometry, collision constraints and path/movement helpers.
- [downtown.js](../src/downtown.js) — Discrete street positions, entrances, invitation and pause state.
- [roomplay.js](../src/roomplay.js) — Carrying, placing and role-sensitive room interactions; avatar outfit projection.
- [roomview.js](../src/roomview.js) — Perspective projection of authored rooms and objects.
- [sceneplay.js](../src/sceneplay.js) — Context-sensitive scene interaction and consent boundaries.
- [ui-explore.js](../src/ui-explore.js) — Map and room renderer, movement controls, venues and contextual encounters.
- [ui-downtown.js](../src/ui-downtown.js) — Illustrated street, optional movement animation, recreation center and furniture illustrations.
- [ui-roomview.js](../src/ui-roomview.js) — Perspective room UI and native interactive targets.

## Everyday and workplace

- [activities.js](../src/activities.js) — Activity choices, message board vocabulary and bounded custom words.
- [workplace.js](../src/workplace.js) — Fictional workplace scenarios and allowlisted device saves.
- [world.js](../src/world.js) — Fictional workplace task state and validation.
- [daily.js](../src/daily.js) — Laundry, tidy, shopping, travel and routine transitions.
- [kitchen.js](../src/kitchen.js) — Prepared ingredient recipe state and transitions.
- [skillplay.js](../src/skillplay.js) — Hands-on object state, shared domain transitions and contextual helpers.
- [followup.js](../src/followup.js) — Optional folding and unpacking after supported completed activities.
- [ui-workplace.js](../src/ui-workplace.js) — Workplace and hands-on activities, scanning, optional save controls.
- [ui-skills.js](../src/ui-skills.js) — Kitchen/daily activities, hands-on mode, help and return caching.
- [ui-followup.js](../src/ui-followup.js) — Optional follow-up room stations and transfer UI.

## Personal and recreational play

- [avatar.js](../src/avatar.js) — Eight appearance category definitions, validation, color lookup and opt-in local storage.
- [ui-avatar.js](../src/ui-avatar.js) — Draft editor, preview, category choices, apply/cancel and optional remember/forget.
- [personal-world.js](../src/personal-world.js) — Shared wallet, order history, decorations, six placement zones, garden, bowling, pet, souvenirs and memories.
- [town-leisure.js](../src/town-leisure.js) — Earlier café/store/picnic/furnishing selection, held item, review, dining and guidance.
- [recreation.js](../src/recreation.js) — Bus, golf, fishing, melody, photos, art gallery, accessories and access preferences.
- [ui-recreation.js](../src/ui-recreation.js) — Illustrated recreation, local note playback, optional hints and preference controls.
- [cafe-play.js](../src/cafe-play.js) — Free snack layers, optional drinks, independent bounded serving history.
- [ui-cafe-play.js](../src/ui-cafe-play.js) — Interactive ingredient and drink art, plate, serving collection and plant graphics.
- [market-play.js](../src/market-play.js) — Basket, pantry, bag, picnic history, pet interactions and transactional checkout.
- [ui-market-play.js](../src/ui-market-play.js) — Shelf, basket, cupboard, picnic and companion UI; invokes wallet and pet synchronization.

## Audio

- [audio.js](../src/audio.js) — Local narration and private draft routes, spoken scan, cancellation and audio diagnostics.
- [skillsound.js](../src/skillsound.js) — Optional local activity sounds and cancellation.
- [dialogue-bank.js](../src/dialogue-bank.js) — Exact authored character/text recording lookup.
- [recorded-voice.js](../src/recorded-voice.js) — Cancellable recorded media playback and fixed-sample diagnostic.

## Extracted feature renderers

- [ui-adventure.js](../src/ui-adventure.js) — current authored adventure step, response selection, optional feedback and pause/exit; reads shell adventure state.
- [ui-leisure.js](../src/ui-leisure.js) — cached venue entry, object selection and placement, purchase review, shared-wallet debit and optional dining.
- [ui-personal.js](../src/ui-personal.js) — apartment, garden, bowling, creative studio, pet lounge, events and memories; shared personal state and optional visual effects.
- [ui-aac.js](../src/ui-aac.js) — install, reset and render shared AAC outside replaceable screen; temporary word composition, local speech, voluntary break and close.

## Generated recordings
- [src/dialogue-clips-0.js](../src/dialogue-clips-0.js) — generated authored recording shard; preserve exact bytes.
- [src/dialogue-clips-1.js](../src/dialogue-clips-1.js) — generated authored recording shard; preserve exact bytes.
- [src/dialogue-clips-2.js](../src/dialogue-clips-2.js) — generated authored recording shard; preserve exact bytes.
- [src/dialogue-clips-3.js](../src/dialogue-clips-3.js) — generated authored recording shard; preserve exact bytes.
- [src/dialogue-clips-4.js](../src/dialogue-clips-4.js) — generated authored recording shard; preserve exact bytes.
- [src/dialogue-clips-5.js](../src/dialogue-clips-5.js) — generated authored recording shard; preserve exact bytes.
- [src/dialogue-clips-6.js](../src/dialogue-clips-6.js) — generated authored recording shard; preserve exact bytes.
- [src/dialogue-clips-7.js](../src/dialogue-clips-7.js) — generated authored recording shard; preserve exact bytes.
- [src/dialogue-extra-0.js](../src/dialogue-extra-0.js) — generated authored recording shard; preserve exact bytes.
- [src/dialogue-extra-1.js](../src/dialogue-extra-1.js) — generated authored recording shard; preserve exact bytes.
- [src/dialogue-extra-2.js](../src/dialogue-extra-2.js) — generated authored recording shard; preserve exact bytes.
- [src/dialogue-extra-3.js](../src/dialogue-extra-3.js) — generated authored recording shard; preserve exact bytes.

## Entry, styling, tooling
- [index.html](../index.html): shell and explicit script load order.
- [style.css](../style.css): responsive, accessibility and illustrated-theme cascade.
- [scripts/build.js](../scripts/build.js): deterministic static copy and hash manifest.
- [scripts/observe-deployment.js](../scripts/observe-deployment.js): read-only public asset check.
- [scripts/smoke.js](../scripts/smoke.js): reachability check.
- [scripts/generate-dialogue.js](../scripts/generate-dialogue.js): development-only generation; no participant input.
- [workflows](../.github/workflows/): test, deployment observation, voice generation and isolated research.
- [tests](../tests/), [browser-tests](../browser-tests/): Node and Playwright regressions.
- [research](../research/): isolated Flite candidate and notices, not production assets.

## How to trace an action

1. Identify the active mode in app.js and the feature renderer that owns the button.
2. Locate the action in its domain transition; check validation, pause, role and capacity guards before changing it.
3. Follow the returned state into the renderer. Confirm focus restoration, live feedback, optional narration and motion are separate from the committed action.
4. Locate corresponding unit and browser tests. Preserve old behavior unless an intentional change is documented.

### Example: connected supermarket checkout

`ui-market-play.js` renders shelf items and a review button. `market-play.js` owns basket quantities and total; checkout checks pause, review, nonempty basket and combined capacity before invoking `personalWorld.purchase`. Accepted purchase returns the debited world and the new pantry state together; the UI assigns both before navigating to the cupboard. Failed purchase retains the wallet and goods. Packing transfers one unit, unpacking returns one unit, and serving consumes the bag contents into a bounded collection. The free-play café has a different state and never silently consumes pantry goods.

### Example: authored dialogue

A learner graph fixes the player and partner roles. The current node supplies the partner's speech; each selected edge supplies player words and a new node. The UI displays the prior selected words and the new partner line, then presents only the current choices. Pause/exit are separate actions; private speech remains in memory. The broader life/context engines use seeded events and authored follow-up branches, not a general chatbot.

## Legacy and lifecycle extraction

- [session.js](../src/session.js): explicit reset and pause commands, shell-owned bindings, preserved initialization and speech cancellation order.
- [ui-legacy.js](../src/ui-legacy.js): authored DSP Academy choices and optional reflection; Communication Lab transient tokens/typed message, local speech and pause. No persistence.

## Venue maintenance additions
- `cafe-play.js`: `layerLimit`, `servingLimit`, `emptyPlate`, shared serving-index validation, copy-on-replay; `ui-cafe-play.js`: `renderCafeIdeas`, `renderCafeHistory`.
- `market-play.js`: `canQuickInteract` owns quick-play availability; `ui-market-play.js`: `renderMarketShop`, `renderMarketPantry`, `renderMarketPicnic`, `renderMarketCompanion`, `renderMarketInventory`, `marketObjectBoard`, `applyMarketAction`, `animateMarketCompanion`.
- `personal-world.js`: `growingCrops` returns a fresh, catalogue-ordered array; `ui-personal.js`: seven named room renderers and read-only `renderGardenCollection`.
- `tests/venue-maintenance.test.js`: boundary and equivalence checks for these public domain contracts.

## Dashboard and access maintenance
- `src/ui-home.js`: `home` (reset then render), `renderHomeDashboard` (catalogue UI and authored entry handlers). The shell no longer contains the dashboard implementation.
- `src/ui-recreation.js`: named transit, golf, fishing, music, photo, wardrobe and gallery renderers; shared screen wrapper retains navigation, pause, action commit and visual feedback.
- `src/ui-aac.js`: `closeSharedAAC` closes and restores focus; quick-word lookup index exists only during one board refresh.
- `src/audio.js`: `audioElementAllowed` is the shared element-level visibility policy for both direct reads and cached traversal.
- `scripts/audit-source.js`: deterministic, read-only runtime module and CSS inventory. It lists long lines, repeated declaration names and identical CSS rule-line candidates; lexical scoping and cascade context still require human review. It excludes generated recording content from analysis, but verifies its registration.

## Interaction maintenance additions
- `ui-skills.js`: `applySkillActivityAction(kind,type,id)` owns shared quick-action lifecycle; hands-on transfer remains separate.
- `ui-explore.js`: `renderLearnerVenueLinks`, `renderExploreMap`, `moveExplorationLocation`; the role guard is retained inside learner-only rendering.
- `audio.js`: `narrateDialogue` centralizes authored dialogue routing; `scanControls` uses a fresh visibility snapshot for each scan. No cross-render cache or expanded private speech permission.
- `ui-utils.js`: `restoreFeatureActionFocus` walks the queried controls in DOM order, skipping disabled matches and avoiding a copied array.
- `tests/maintenance-review.test.js`: full audit output, skill lifecycle, focus matching and synthetic visibility-call equivalence tests.

## Authored-data maintenance additions
- `character.js`: `normalizeMessage` centralizes exact case, whitespace, apostrophe and terminal-punctuation normalization for validated text. Intent validation remains separate.
- `life.js`: `followupRows` selects authored branch rows for both display and matching; invalid branch keys retain closing fallback.
- `skillplay.js`: consumes shared exact normalization; existing independent state rules remain authoritative.
- `ui-character.js`: frozen hair/accessory fragment catalogues; `applyCharacterAccessories` renders sanitized player-only overlays.
- `ui-recreation.js`: static, immutable recreation artwork catalogue; fresh SVG DOM each render. Piano key markup is assembled once per script load.
- `audio.js`: documented speech chunking, local/system voice selection and text projection boundaries; original routing API retained.
- `tests/authored-art-maintenance.test.js`: shared normalization, follow-up fallback, immutable artwork generation and fresh DOM assertions.

## Dependency and lifecycle additions
- `ui-recreation.js`: `recreationRenderers` immutable dispatch; `leaveRecreation` and `applyRecreationAction` own navigation and action commit; `scheduleRecreationNote` owns oscillator/gain setup and disposal; `stopRecreationTone` invalidates pending playback and clears active-node ownership. `playRecreationNotes` remains explicitly initiated and local.
- `ui-skills.js`: `findSkillSceneSlot` queries the live scene without copying its NodeList; `skillAct` retains domain commit, redraw, focus, narration and animation order. Kitchen ingredient insertion is shared after mode-specific attributes.
- `scripts/audit-dependencies.js`: literal import edges, registration order, arrow-wrapper candidates and nonexecuting combined syntax compilation.
- `scripts/compare-profiles.js`: local paired-revision ABBA runner for the unchanged historical browser workload. Requires Git history, tar, existing Node/Playwright and Chromium; no automatic install or fetch.
- `tests/dependency-tone-maintenance.test.js`: dependency compilation, cancellation/completion, cleanup operation comparison and scene lookup.
- `browser-tests/cssom-audit.spec.js`: read-only parsed stylesheet inventory with scope paths and duplicate-selector/rule candidates.

## Pass 6 maintenance boundaries
- `ui-character.js`: `characterBackdropMarkup(setting)` maps authored contexts to immutable decorative fragments; unknown or invalid settings fall back to home.
- `ui-recreation.js`: shared scenery mapping and clarified golf/photography renderers; current-state action evaluation remains unchanged.
- `audio.js`: `draftSpeechText` collects ephemeral local-only draft text; `dialogue` projects authored speaker and reply metadata independently.
- `scripts/compare-profiles.js`: `parseProfile` validates the exact historical workload shape and memory counters; `summarizeProfiles` preserves two independent results per revision.
- `browser-tests/cssom-audit.spec.js`: grouping count excludes CSSStyleRule's empty nested rule lists; original style-rule and repeated selector checks retained.
