# PracticeWorld
Accessible interactive simulations for direct support professionals (DSPs) and people practicing workplace communication.

## Play
Open index.html locally or serve this folder with a static HTTP server. GitHub Pages: repository Settings > Pages > Deploy from a branch > main > / (root) > Save. This project site does not modify the personal resume site. No Render service is needed.

## First release
- DSP Academy: five branching scenarios (choice, documentation, accessible support, technical troubleshooting and AAC communication-partner practice).
- Workplace Communication Lab: grocery store, café, library and retail contexts; text board, optional typed messages, optional browser speech, explicit pause/resume/end, respectful simulated responses.
- Native buttons, keyboard navigation, larger text, responsive layout. No grades or timers. No data storage, analytics or accounts.
- Deterministic graph engine and tests: `node --test tests/*.test.js` (Node 22).

Adapted from the earlier independent ShiftSim prototype; scenario themes preserved and expanded, not a byte-for-byte migration. The first version uses dependency-free HTML/CSS/JavaScript to avoid build and hosting prerequisites. React/TypeScript, spatial gameplay, switch scanning, independent living and community modules remain future work.

## Boundaries
All characters and situations are fictional. Not an AAC device replacement, clinical guidance, certification, employer policy or employability assessment. The partner is a simple rule-based simulation, not AI or natural-language understanding. Browser speech support varies; users can communicate without speech. No WCAG conformance claim; review with AAC users and qualified educators before real deployment. Never enter real participant information. Independent project; no Kibu affiliation claimed.

## Development
Work on main only, preserve the existing MIT license, and keep AccessFlow separate. CI runs Node tests. No paid services.

## Next
Verify CI and browser behavior, improve contextual dialogue and repair options, add configurable vocabulary and explicit manual switch scanning, then create interactive vocational tasks and a scenario editor. 

## Pass 2: Grocery store world
Explore five areas, talk to three fictional people, optionally stock two items, or request a break. A local in-memory state preserves location, inventory, draft message and temporary vocabulary during breaks (not across reloads). Context-aware deterministic replies support help and communication repair. Manual two-control scanning covers the communication board and message actions; it is not a hardware certification. The original four communication contexts and five DSP graphs remain unchanged. Browser CI uses pinned Playwright and axe dependencies; these checks are not a full accessibility audit. No external service is contacted by the game. Browser speech may depend on device settings. No real information should be entered.

## Pass 3
Illustrated CSS workplace areas and character markers, reusable café and library worlds, and an additional communication-partner scenario. Explicit Save fictional task state writes only a versioned allowlist of world, location, item and character IDs to a PracticeWorld-specific localStorage key. No automatic saving, no drafts, custom words, dialogue or personal data saved. Restore opens paused; Delete saved practice removes only that key. Browser-local storage is not encrypted and should never contain real records. Original grocery and graph engine remain unchanged. New checks cover task state, reload, privacy, keyboard and accessibility. Full hardware switch validation and richer spatial gameplay remain planned.

## Pass 4
Hands-on grocery order, café table and independent outing activities with reversible item placement, optional observation, symbolic communication categories, custom words and manual scanning. Activity draft state survives voluntary breaks in memory; it is not stored across reloads. Symbols are illustrative emoji, not a licensed clinical AAC symbol set. Build locally with `node scripts/build.js`; it creates a clean dist and deterministic SHA-256 manifest. CI exercises the built output. The current Render copy command remains compatible; the manifest is available with the new build script, not the old copy command. A separate manually triggered Deployed site smoke check workflow validates the public HTML and referenced assets without gating automatic deployment. It is not a deployed interaction test.

## Dynamic role simulations
Staff support and student educational life modes are distinct. Student contexts include workplace, community and daily living. Twelve curated events are selected by a seeded nonrepeating cycle within the chosen context; the player controls when to encounter another event. Static 2D CSS characters have different appearances and poses. Every event offers suggested replies, free text or symbol-assisted AAC sentence building; draft messages stay in memory. No scores or real participant data. This is deterministic simulation logic, not generative AI, full open-world gameplay, or clinical training validation.

## Explore a virtual world
Choose the student town or staff residence. Navigate connected locations with native buttons, approach a nearby fictional person if desired, respond using the existing three communication methods, and return to the same location. Event selection varies with the session seed; repeated encounters with multiple available events alternate. Exploration is optional and has no timer. This is a connected-location prototype, not continuous avatar movement or an open-world physics engine.

## Pass 5: room-scale spatial exploration
In either connected world, choose Explore on foot to enter a tile-based room. Move with arrow keys when the map is focused, click an open tile to follow a collision-free path, or use direction and approach buttons. Furniture and characters block movement; object inspection and nearby conversation use adjacency. Original location navigation remains available, with direct talk as an accessible approach shortcut. Rooms preserve avatar position while talking; moving to another location resets the room spawn. Movement is discrete, not animated free movement. Dynamic conversations offer context-specific initial choice replies, follow-up options, categorized AAC and optional sentence speech. Memory is bounded interaction metadata, not saved message history. No paid framework or API required.

## Pass 6: living rooms
Eleven distinct furniture layouts, themed floors and original CSS sprites. Movement follows a collision-checked route visually using short Web Animations; logical position updates immediately and motion is optional. System reduced-motion preference and an in-session checkbox disable movement animation. Characters move one legal tile only on the explicit See what happens next action; they hold position near the player. No background clock or timed responses. Returning from a conversation records a bounded location-specific count, last event ID and pose, never submitted text. AAC vocabulary remains in memory across encounters during exploration. Older location controls remain available. These are stylized tile rooms, not a continuous physics engine or autonomous AI.

## Pass 7: activities inside explorable rooms
In Explore on foot, carry apples or cereal from the stock cart to the appropriate grocery display; retrieve or return items. Staff mode offers a fictional request from Jordan to prepare a book near the sofa, requiring proximity and a separate request state; a changed preference blocks placement but permits return. This is authored practice, not actual consent capture or clinical workflow. All activities are optional, without scoring or a timer. Room activity state and outfit choices persist across rooms and breaks in memory only. Four outfit options and recognizable CSS objects added. Sprite animations are canceled before panel replacement. Dynamic dialogue recognizes punctuation-normalized stop/thanks and equivalent original choices. No personal information stored.

## Audio access
Read screen speaks visible headings, instructions, choices and navigation. Listen mode reads selected text or controls without activating them; switch it off to play. Optional automatic narration reads the current heading and dialogue/instructions after navigation. Stop audio and speed controls are available throughout. Speech uses only browser-reported local English voices; no external speech API. Availability varies by device and browser, and actual audio output requires human device testing. Drafts are not included in automatic screen narration; explicit AAC speech is supported. No speech is stored. No background audio while paused.

## Contextual encounters
Six authored activity-dependent offers appear in grocery and staff rooms. Approach the character and listen, use any of the three response methods, then return to the same tile with inventory retained. Learners may skip an encounter for the session. Once Jordan communicates withdrawal, permission changes immediately even if no response is sent; placed items remain until retrieved and returned. Contextual AAC vocabulary and read-aloud controls are available. Encounters are deterministic, optional and not timed, not generative AI. The new contextual controls require the spatial view; legacy screens remain available.

Read focused controls provides optional keyboard narration without blocking gameplay. Read my draft explicitly speaks composed AAC and visible typed text; Audio help narrates the toolbar itself. Read screen now includes visible announcements, AAC message text and footer. No automatic reading of typed field values. Duplicate or stale speech callbacks cannot restart canceled audio.

## Pass 9: audio-first interaction
A prominent speaker button starts spoken onboarding in one user action, enables automatic dialogue and focused-control narration, and retains silent play as the default. Replay is session/screen scoped; it is cleared by panel transitions. Read current dialogue includes speaker, situation and reply. Six fictional characters use modest pitch profiles, not guaranteed distinct installed voices. Local voice discovery handles voiceschanged and excludes remote voices. Explicit read-screen traverses rendered text and controls, including map labels, disabled/selected states, toolbar and announcements; typed field values require explicit read-back. Manual spoken scanning covers enabled sequential DOM controls, while the existing board scan and directional controls remain available. Audio availability depends on browser and device; there is no bundled synthesis fallback yet. No cloud speech, recording or personal data. No claim of literacy-independent usability until human testing.

## Visual-first interface refinement
Original inline SVG scene illustrations on primary world and dynamic mode cards, pictorial action and communication controls, direct character replay and separate non-activating audio preview for each offered dialogue choice. Quick audio is above gameplay; expanded settings follow gameplay and can be reached with Audio settings. Text and accessible names remain intact. These are original stylized illustrations, not full animated scenes. No external image or audio assets.

## Web and tablet design requirements
PracticeWorld is intended as a shared responsive web and tablet experience, including iPad. Touch-first controls, portrait and landscape support, visible focus, no hover-only actions, optional audio, large targets, and no keyboard requirement are permanent design constraints. Picture view minimizes repeated instructional prose without removing guidance from the spoken screen or accessibility tree; full text can be restored at any time. Current deployment is a web app, not a native iPad app or an App Store release. Chromium touch emulation does not establish Safari/iPad hardware compatibility. Future platform work should evaluate actual iPad Safari, VoiceOver, Switch Control, local voice output, and installable web app/native packaging without spending or changing accounts without permission.

## Pass 10: direct graphical room interaction
Play in game view enlarges the room and switches to picture view. Select illustrated objects or people to approach them and display relevant pictorial actions, with spoken context and action outcomes. Existing controls remain available. Direct interactions revalidate proximity, role, inventory and fictional consent. Shared responsive web app is the primary platform for desktop, Android, iPhone and tablets; native packaging is not necessary for this release. Game view is an initial improvement, not a fully text-free interface. WebKit CI exercises the same eight scene browser tests as Chromium, not eight additional unique cases. Physical mobile and audible output remain unverified. No new external service or paid API.

## Everyday life skills
Two optional visual kitchen activities simulate making a sandwich or a fruit bowl with prepared ingredients. Select the sink, choose or remove ingredients, inspect the plate, pause or end at any time. Spoken instructions are explicitly replayable; automatic narration can be enabled. No real knives, heat, food handling, scoring or required completion. Future life-skill worlds include laundry, cleaning, shopping, travel and personal routines. Retain social and vocational practice and distinct staff role. This is a virtual practice prototype, not real cooking instruction or independent-living competency assessment.
