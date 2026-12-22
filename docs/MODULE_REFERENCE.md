# Source inventory

For the December 21 Staff Academy additions see the [Phase 8 module map and data boundaries](PHASE_8_HANDOFF.md#code-map-and-behavior).

The earlier inventory below groups modules by ownership. Domain and UI contracts are explained in [architecture](ARCHITECTURE.md). All paths are relative to the repository root.

## Shell and shared UI

- [app.js](../src/app.js) — Owns global session variables, shell DOM helpers, home/reset, mode dispatch, venue return and legacy DSP/Communication Lab rendering. `browseSection(id,title,...nodes)` wraps a home-screen catalog group in a collapsible, remembered-state `<details>` (open by default; folded state keyed per-group in `localStorage` under `practiceworld.catalogOpen.<id>`); the home-screen "Fold all groups closed"/"Open all groups" controls just set every such `<details>`'s `open` property directly, which fires each section's own listener and persists the result the same way as folding one group by hand.
- [ui-utils.js](../src/ui-utils.js) — Pure scan next-control selection, message command enabled state and per-traversal visibility caching; browser-only authored speech button and action-focus recovery helpers.
- [visual.js](../src/visual.js) — Shared authored illustrations and action decoration; accessible names remain native text.
- [ui-cartoon.js](../src/ui-cartoon.js) — Cartoon stickers, Morgan portrait, scenic welcome and visual tiles.
- [ui-character.js](../src/ui-character.js) — Shared character illustration, player appearance projection, repair controls and location preview.
- [places-outdoors.js](../src/places-outdoors.js) — Street, bus stop, park, garden and yard for every hour and season. Pure SVG strings.
- [places-art.js](../src/places-art.js) — Indoor places, setting names and the shared `placeArt.draw`. Windows show the same hour and season.
- [hobby-art.js](../src/hobby-art.js) — Lake, golf, music, gallery, wardrobe, pets, art studio, bowling lane and town square. Each scene is drawn from the activity's state. Pure, with a back and a front so people stand in between.
- [ui-hobby.js](../src/ui-hobby.js) — Puts people and pets into hobby scenes, ties the fishing line to the rod and fills the mirror.
- [character-props.js](../src/character-props.js) — What people do with their hands: wave, or hold something that suits the place. People whose hands are full (talk device, board) keep them free.
- [ui-picture-tiles.js](../src/ui-picture-tiles.js) — Turns a button into a picture tile and keeps its name and action. Scenes are drawn when they come near the screen.
- [dailyart.js](../src/dailyart.js) — Decorative illustrations for daily skills.
- [skillroom.js](../src/skillroom.js) — Interactive room scenes and disposable object transfer effects.

## Conversation and staff practice

- [data.js](../src/data.js) — Authored DSP scenario definitions and vocabulary.
- [engine.js](../src/engine.js) — Branching scenario start/select, graph validation and path checks.
- [life.js](../src/life.js) — Seeded role-specific events, opening and follow-up choices, bounded replies and repair.
- [character.js](../src/character.js) — Shared authored-choice normalization, rule-based communication intent parsing and response selection.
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
- [ui-recreation.js](../src/ui-recreation.js) — Illustrated recreation, local note playback, optional hints; access preferences open as a modal `<dialog>` (same pattern as Audio settings), not an inline panel.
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
- [ui-aac.js](../src/ui-aac.js) — install, reset and render shared AAC outside replaceable screen; temporary word composition, local speech, voluntary break and close. Renders as a modal `<dialog>` (same pattern as Audio settings), so the background screen is inert while it's open.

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
- [scripts/generate-dialogue.js](../scripts/generate-dialogue.js): the older generator; it decided which character lines to record. The recordings now come from the "Character voices" workflow.
- [scripts/character-voices.py](../scripts/character-voices.py), [.js](../scripts/character-voices.js): records the characters' lines with Piper voices, listens back with a speech recognizer and keeps the clearest take. Voices and licenses are in credits.html.
- [scripts/screenshots.js](../scripts/screenshots.js): the pictures on the About page and the link preview.
- [workflows](../.github/workflows/): test, deployment observation, voice generation and isolated research.
- [tests](../tests/), [browser-tests](../browser-tests/): Node and Playwright regressions.
- [research](../research/): isolated Flite candidate and notices, not production assets.

## Access and offline (Phase 10)

| Module | Role |
|---|---|
| src/scanner.js | Switch scanning and dwell. `scanKit` is pure; `practiceScanner` finds controls on the open screen and paints the highlight. |
| src/shortcuts.js | One-key shortcuts. `shortcutKit.match` decides; the list dialog has the off switch. |
| src/keep-place.js | After a redraw, keeps the focus on the control that was used and says what changed. `match` and `news` are pure. |
| src/story-voice.js | Plays recorded story lines found by a hash of their words. Falls back to device speech. |
| src/story-voice-index.js | Generated line positions. Loaded on demand. Do not edit by hand. |
| src/ui-offline.js, src/pwa.js, sw.js | Offline note, saving in the background and the voice download. |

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

- [day.js](../src/day.js) — Schedule transitions, reporting quiz and structured fictional examples.
- [ui-day.js](../src/ui-day.js) — Client and staff dialogs with separate state lifetimes.
