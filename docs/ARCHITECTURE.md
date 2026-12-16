# Current architecture

## Runtime and dependency direction
Classic deferred scripts in index.html are ordered: domain modules first, UI function definitions before app.js startup. Domain modules expose browser globals and CommonJS exports for Node testing. Feature UI code calls domain transitions, commits state, renders, restores focus, and optionally triggers audio or animation. No framework or backend is required.

```text
native input -> feature UI -> domain transition -> committed session state
                                                  |
                                              render + focus
                                                  |
                                        optional speech / animation
```

## Ownership
- app.js owns the shell, screen lifecycle, mode dispatch, shared session variables, AAC, home/reset and navigation. Adventure, leisure, personal venue and shared AAC renderers now live in dedicated deferred scripts. Legacy DSP/Communication Lab rendering and shared state remain in the shell. Extract further only with a verified script-order and state contract.
- ui-*.js files render feature screens and connect native controls to domain actions; they must not invent state changes outside the authoritative model.
- Pure domain modules own validation, action transitions and deterministic fictional state. An invalid or blocked transition returns unchanged state or an explicit notice according to the existing contract.
- Shared art is locally authored SVG; accessible names come from native controls, not decorative drawings. CSS maintains theme, responsive geometry and accessibility overrides.
- Generated recording shards are immutable inputs; audio routing and research are separate from gameplay.

## State and cross-activity contracts
| Owner | Important state and constraints |
|---|---|
| personal-world.js | Wallet starts at 20; purchases accept nonnegative integer amounts; decoration slots, garden, bowling, souvenir and companion state. |
| market-play.js | Basket, pantry, picnic, recent served creations, review and pause. Checkout calls personalWorld.purchase, then transfers stock only on acceptance. No duplicate debit after basket cleared. |
| cafe-play.js | Independent free-play ingredient stack, optional drink and eight recent creations; not a paid order or pantry consumer. |
| town-leisure.js | Earlier café/store/picnic activity, item held/placed, review, dining; shares wallet through shell. |
| recreation.js | Transport, golf, fishing, melodies, photos, art and preferences. |
| avatar.js / ui-avatar.js | Allowlisted appearance, preview draft, optional local storage, explicit apply/cancel. Shared player art uses selected profile. |
| life.js / contextplay.js / learner-dialogue.js | Fixed role and authored response branches. Context-specific replies and repair; no unbounded AI. |
| explore.js / spatial.js / downtown.js | Town graph, collision-aware room grid, nine-position downtown path. Visual interpolation never changes authoritative coordinates. |
| daily.js / kitchen.js / skillplay.js / followup.js | Independent activity state and optional task continuation. |
| audio.js / recorded-voice.js | Local speech, exact authored clip selection, cancellation and opt-in authored system voice. |

Pause blocks feature transitions where supported. Returning to a venue preserves its applicable session cache. A new home session clears fictional inventory, drafts, wallet and collections; selected avatar and preference behavior follow explicit shell rules. Avatar storage and workplace storage are the only intentional user-controlled persistence paths. See [privacy](PRIVACY_ACCESSIBILITY.md).

## Rendering rules
Native controls are authoritative. Focus a replacement control when practical, otherwise the screen title. Rebuilds cancel detached animations and prior narration. Reduced motion must suppress optional animation without blocking an action. Do not place private participant text in HTML markup, logs, recordings or storage. Use textContent for user data. Static authored SVG strings are separate from private input.

## Build and deployment
scripts/build.js copies index.html, style.css and sorted src JavaScript into dist, recording a SHA-256 manifest. Research, docs and tests are not served. CI checks source syntax, Node tests, deterministic builds, Chromium and a historical WebKit subset. Public asset observation compares manifest bytes; it can lag automatic Render deployments. See [TESTING](TESTING.md).

## Further reading
[Complete module reference](MODULE_REFERENCE.md), [maintenance](MAINTENANCE.md), [historical architecture and prior evidence](archive/pre-maintenance/ARCHITECTURE.md).

## Refactor boundary (maintenance pass 2)

`ui-adventure.js`, `ui-leisure.js`, `ui-personal.js` and `ui-aac.js` are definitions-only classic scripts loaded before `app.js`. They intentionally reference shell-owned bindings at call time; no feature initializes or renders before shell startup. `ui-utils.js` also provides `authoredLineButton` (fixed authored speech only) and `restoreFeatureActionFocus` (native focus recovery by authored data attribute). The new focus helper is used by snack and market play, with title fallback preserved. No domain transition was moved into a rendering helper.

CSS stays a single runtime stylesheet: 32 numbered sections and a contents map preserve the exact non-comment selector/declaration sequence, avoiding extra requests or altered cascade precedence. The manifest grows from 63 to 67 assets because the four new renderer scripts are now independently served and hashed.

## Maintenance pass 3: explicit lifecycle boundary

`src/session.js` groups resetPracticeSession and pausePracticeSession without introducing a second state store. The shell still owns all live bindings. Reset preserves its original operation order: cancel speech, initialize free play, clear avatar draft/learner/town flags, retain avatar/access settings, close shared AAC, reset personal world, clear skill and other activity state, remove game styling, clear private drafts and legacy state. The shell then mounts the dashboard. Pause dispatch commits the active mode's transition before one redraw and focus; home only announces guidance. Legacy life/activity/grocery and fallback routes preserve explicit speech cancellation. `src/ui-legacy.js` contains DSP and Communication Lab renderers; neither initializes at script load. All 69 runtime assets are hashed. CSS remains one ordered stylesheet, with a component map in STYLE_GUIDE.md; changing cascade or physical splitting requires separate equivalence tests.

## Venue renderer decomposition (December 16, 2026)
The market screen owns room lifecycle and delegates to four renderers: shelf/checkout, pantry, picnic and companion. `applyMarketAction` commits the authoritative domain transition, synchronizes the shared pet, redraws, restores focus and delegates cosmetic animation. Inventory rendering counts the current bounded list once and displays items in catalogue order. Personal venue lifecycle delegates to seven room functions; garden collection rendering is read-only. Café idea and serving-history rendering are separate functions, with a single empty-draft projection per redraw. These remain function-level modules inside their existing classic scripts: no additional global state, script dependency, asset or package is required.

Domain exports are authoritative for café layer/history limits, companion quick-play eligibility and growing crop projection. UI controls consume these rules; they do not independently invent state changes. Existing DOM order, accessible names, focus identities, wallet/pantry contracts, pause and reduced-motion paths are retained by design; verify the full browser suite before release.

## Dashboard, recreation and shared access maintenance
`ui-home.js` owns dashboard creation; `home()` invokes the session reset exactly once, then `renderHomeDashboard()`. It is definitions-only and loads immediately before app.js. The shell retains live bindings, screen lifecycle and mode dispatch. Seven named recreation room renderers receive scene, action and navigation callbacks; neither a second state store nor new feature actions are introduced. Shared AAC uses a common close operation and a refresh-local vocabulary index; private message and custom vocabulary lifetimes remain unchanged. Audio uses one element-level visibility predicate for both live reads and traversal-local snapshots; no cache survives a redraw. The CSS edit is a comment-only cross-reference, preserving the exact original non-added bytes.

## Shared interaction lifecycle maintenance (pass 3)
Quick kitchen/daily actions share applySkillActivityAction: preserve helper drafts for pause/resume, initialize hands on reset, commit the selected domain, then render, focus and announce. Exploration separates learner-only venue links, map presentation and moveExplorationLocation; movement clears room-local state only after the graph transition succeeds. Audio shares narrateDialogue between explicit and automatic reads; spoken scanning uses one traversal-local visibility snapshot and the shared next-control rule. Focus restoration stops at the first matching enabled control without copying the NodeList. These changes retain existing classic-script boundaries and runtime asset count.

## Shared authored communication and illustration data
Character, life and skill domains now use characterKit.normalizeMessage for exact phrase normalization after their own existing validation. Life reply display and typed matching share followupRows, retaining fallback to closing choices for unknown branch keys. These helpers do not store or transmit participant messages. Character hair and accessory SVG fragments and the recreation artwork catalogue are immutable authored data, initialized once; each render still creates fresh decorative SVG DOM. Player overlays use the sanitized appearance only. Exploration no longer constructs an unused, detached inventory symbol. Audio speech utilities have clearer individual responsibilities and unchanged local-only private speech policy.

## Dependency and lifecycle maintenance (pass 5)
The dependency review compiles concatenated classic scripts in their registered order without executing application code. Literal CommonJS dependency paths are recorded against the same registration order; missing paths fail a regression check, while late edges are review candidates rather than automatic failures. This checks shared lexical syntax, not complete binding reachability. Recreation uses a frozen room dispatch table, distinct leave/commit actions, and a reusable local music context. Active oscillators belong to a Set; cancellation clears ownership before stopping the old nodes, and completion removes only the relevant oscillator. Pending context resumes remain generation-guarded. Hands-on skill scene lookup walks current DOM nodes directly and preserves first-match semantics. No shared mutable SVG, private speech permission, new runtime dependency or additional runtime asset was introduced.

## Backdrop and draft projection maintenance (pass 6)
Character backdrop markup is stored in five immutable authored fragments with a fixed alias mapping; fresh decorative SVG instances remain independent. Recreation photography uses a fixed scenery-art mapping and retains live state evaluation when the action runs. Audio draftSpeechText projects the current visible editable fields in historical composition-first order; readDraft continues to request local-only speech without authored privileges. Authored dialogue assembly is separate. No runtime files, recording shards, stylesheet declarations or participant data stores were added.
