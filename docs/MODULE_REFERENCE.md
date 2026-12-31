# What every file is for

Made by `scripts/module-reference.js` from the comment at the top of each file. To change a line, change that comment. Don’t edit this page by hand.

A file named `ui-….js` draws screens. The others hold rules, words or pictures, and most of them run in Node, too. How they work together is in [Architecture](ARCHITECTURE.md). Sizes are in [the module map](MODULE_MAP.md).

## Loaded at the start

### Rules, words and pictures

| File | What it is |
| --- | --- |
| [data.js](../src/data.js) | Authored DSP scenario graphs and communication vocabulary. Preserve stable identifiers, role perspective and refusal routes. |
| [activities.js](../src/activities.js) | Authored activity actions, AAC vocabulary categories and bounded custom words. Keep private communication out of persistence. |
| [recorded-voice.js](../src/recorded-voice.js) | Cancellable embedded authored media playback and voice diagnostic. Avoid stale callback ownership and keep private draft speech separate. |
| [build-info.js](../src/build-info.js) | Which commit this is. The build fills it in. |
| [loader.js](../src/loader.js) | On-demand script loading. Heavy files (recorded voices, staff translations) load only when a screen needs them, from the jsDelivr CDN for this exact commit when known, with the same site as the fallback. Features come from this site. |
| [settings-registry.js](../src/settings-registry.js) | Extra settings that features add to Settings, and the group each one goes under. Each entry: {id, label, type:"toggle"/"select"/"action", get(), set(value), options?:[[value,label]], run?(), group?: heading in Settings} |
| [profiles.js](../src/profiles.js) | Several players on one device. The active player's saves are the normal practiceworld.* keys, so every feature works unchanged. Other players' saves wait in one bucket each (practiceworld.player.<id>), and switching swaps them. |
| [events.js](../src/events.js) | A tiny publish/subscribe hub. Features announce what happened (a place visited, a story ended); stickers, the album and town growth listen. A listener's error never stops others. |
| [stickers.js](../src/stickers.js) | The sticker book. Stickers reward trying, exploring and finishing: never a right answer, never timed, never taken away. Each rule names an event and either an id or group to match, or a count of different things done. |
| [town-growth.js](../src/town-growth.js) | The town grows as stickers add up. Features only ever get added: earning a sticker can open something new, and nothing closes again. |
| [town-events.js](../src/town-events.js) | A different town event each week, chosen by the ISO week number. Seasonal events only appear in season (holiday lights in December, snow days in winter, the summer fair in summer). |
| [pet-care.js](../src/pet-care.js) | Pets 2.0: your companion grows (young, grown, older) as you care for it on different days, learns tricks through play, has a vet visit story and can come along on outings. Saved in this browser. Nothing is lost by missing a day: care only ever adds up. |
| [town-places.js](../src/town-places.js) | Main Street: fourteen more places in town. Each has a scene, people, stories (in job-community.js, one group per place), a Gus tip and, where it fits, a My day routine. |
| [album.js](../src/album.js) | The photo album saves fun moments as descriptions, not pictures: {key, setting, cast, caption, date}. Photos are drawn again when the album opens, so they take almost no space. The newest 200 are kept. The same moment again replaces its older photo. |
| [sky.js](../src/sky.js) | Time of day and season for outdoor scenes. Pure, with one saved choice. |
| [sound-fx.js](../src/sound-fx.js) | Gentle interface and place sounds made with the Web Audio API: no sound files, nothing to download. Off by default. A person can still request a preview. Stop and Quiet space cancel pending starts. |
| [dialogue-index.js](../src/dialogue-index.js) | Which recorded line is in which file. Made by `scripts/dialogue-index.js`. |
| [dialogue-bank.js](../src/dialogue-bank.js) | Exact authored character/text lookup over immutable original and extension recording shards. Never use private participant drafts to select a clip. |
| [audio.js](../src/audio.js) | Shared speech routing, private-draft protection, visibility-aware spoken scans, cancellation generations and optional narration. |
| [skillsound.js](../src/skillsound.js) | Local optional synthesized activity cues. Stop pending sound on pause or screen changes; never require audio to complete an action. |
| [visual.js](../src/visual.js) | Authored visual vocabulary and accessible action decoration. Decorative artwork must not alter native control names or simulation state. |
| [kitchen.js](../src/kitchen.js) | Prepared-food recipe simulation with fictional ingredient selection; no actual equipment or real food-safety claim. |
| [daily.js](../src/daily.js) | Independent living activity definitions and transitions. Review and voluntary confirmation precede applicable completion. |
| [places-outdoors.js](../src/places-outdoors.js) | Outdoor scenes (street, crossing, bus stop, park, garden, yard) for every time of day and season. Pure: it returns SVG markup with no ids, remote images or player text. places-art.js wraps it in an <svg>. |
| [hobby-art.js](../src/hobby-art.js) | Scenes for hobbies and outings: the lake, mini golf, the music room, the gallery, the wardrobe, the pet room, the art studio, the bowling lane and the town square with bunting. |
| [places-art.js](../src/places-art.js) | Shared original environments. No IDs, remote images or player text in SVG markup. |
| [town-banner.js](../src/town-banner.js) | The town at the top of Home, drawn like a poster: bold shapes, few colors and one light. It follows the hour and the season. Pure: it returns SVG markup, 720 by 360, without ids or player text. The people are added by sceneWithPeople. |
| [posters.js](../src/posters.js) | Which activities have a poster of their own, and the color of the bar with its name. The picture is src/posters/<name>.svg: one clear thing in a few bold colors, so someone who doesn't read can tell what it is. A page of the menu is "page-" and its id. |
| [character-props.js](../src/character-props.js) | What people in scenes do with their hands: wave, or hold something that fits the place. Pure SVG strings in the standing figure's coordinates (240 by 680). ui-character.js draws them. |
| [clothes.js](../src/clothes.js) | What people wear: tops, pants, shorts, skirts, shoes and socks, and how someone stands when their hands are free. Pure SVG strings in the standing figure's coordinates (240 by 680). |
| [front-door.js](../src/front-door.js) | Front door: who is visiting, and where they land. Pure. |
| [guide.js](../src/guide.js) | Gus, the town guide: tips and what's new. Pure. |
| [personal-world.js](../src/personal-world.js) | Session-local shared wallet, apartment, garden, bowling, pet, souvenir and collection state. Fictional purchases are bounded and reversible choices remain available. |
| [recreation.js](../src/recreation.js) | Untimed transit, music and accessibility state. Fishing, golf and bowling are in hobby-rules.js, mosaics in mosaic.js. Collections are bounded and actions optional. |
| [keep-place.js](../src/keep-place.js) | When a screen is drawn again after an action, the keyboard, screen reader and switch highlight stay on the control that was used, and what changed is said out loud. A control with an action id of its own is found by that, wherever it moved. |
| [downtown.js](../src/downtown.js) | Nine-position fictional street, direct building approaches and voluntary invitations. Entry requires proximity; pause blocks movement. |
| [avatar.js](../src/avatar.js) | Allowlisted fictional appearance model and explicit device-local persistence. Sanitize stored input and never store names or participant records. |
| [aac-boards.js](../src/aac-boards.js) | The words on the Talk board: about 60 core words colored by word type (a modified Fitzgerald key), quick words, feelings, senses, whole phrases, phrases for places, and boards people make themselves. People learn where a word is. |
| [symbols.js](../src/symbols.js) | Picture symbols for My day: activity, step and person-made picture keys mapped to bundled Mulberry AAC symbol files in src/symbols (CC BY-SA 4.0, Steve Lee; see src/symbols/LICENSE.md). Pure data. |
| [display.js](../src/display.js) | Look-and-feel settings and the supporter setup lock, saved in this browser. Themes: standard, match my device, calm (softer colors, no movement), dark and high contrast. Plus reduce motion, bigger buttons and the reading options from Settings. |
| [i18n.js](../src/i18n.js) | Staff language: Spanish, Portuguese (Brazil) and Haitian Creole for the Staff academy. The player (IDD) side is always English. English is the source text. Translations sit in src/staff-lang-*.js as rows of "English/es/pt/ht" and need native-speaker review. |
| [pwa.js](../src/pwa.js) | Offline support and "Install as an app". The service worker is skipped under automated testing so tests always load fresh files, unless a test asks for it (browser-tests/offline.spec.js). |
| [day.js](../src/day.js) | My day schedule domain: the AccessFlow visual schedule (Now/Next, First/Then and picture steps) Pure data and rules; ui-day.js owns rendering and storage access. What someone changes just for today is in day-changes.js. |
| [story-list.js](../src/story-list.js) | Made by scripts/story-list.js. Story ids and titles by group, for Home, links and search. |
| [deep-link.js](../src/deep-link.js) | Links that open the app straight to one screen, so a visitor can be pointed at the best parts: #go=story:bus-late, #go=place:cafe, #go=game:garden, #go=course:seizure, #go=page:staff, #go=page:at-home, #go=open:paint, #go=demo, #go=tour, #go=visit. |
| [reading.js](../src/reading.js) | Reading level and choice count for stories. - Pictures first: big pictures, each sentence on its own line, and screens are read aloud on their own. - Short lines: each sentence on its own line. |
| [come-back.js](../src/come-back.js) | Practice comes back later (roadmap item 119). After a story, "Try this today" offers another one that practices the same thing: about 2 days later, then 7, then 21. It is one offer a day at most, "Not now" hides it, and nothing is ever late or lost. |
| [interests.js](../src/interests.js) | Favorite things. Picking some moves matching stories, games and events up the lists and into "Try this today". Tags are data: each interest names the things it fits. |
| [suggest.js](../src/suggest.js) | "Try this today": one suggestion a day from My day, interests, things not tried yet and this week's event. The same day gives the same pick; anything dismissed today is skipped. |
| [photo-store.js](../src/photo-store.js) | The person's own photos, kept on this device in IndexedDB. Photos are made smaller first (at most 512 pixels on the long side), so each is roughly 60 KB. |
| [topics.js](../src/topics.js) | What is on each page of the main menu. Pure data, so a test can check it. Practice is sorted by part of life and Play by kind of fun. Each one opens a page of its own. |
| [most-used.js](../src/most-used.js) | Puts what someone uses most first. It counts how often each activity is opened, on this device and for this player only. A count fades, so an old habit makes room for a new one. Pictures that move are hard for people who learn where something is. |
| [account.js](../src/account.js) | Optional accounts (roadmap item 81). PracticeWorld works fully with no account. Nothing loads until someone opens the Account screen, or a sign-in is already saved on this device. The Supabase library comes from jsDelivr, pinned with an integrity hash. |
| [visit-count.js](../src/visit-count.js) | Private visit counts (roadmap item 84). Once per browser session, it sends the names of the features opened (from a fixed allowlist) to pw_bump, which adds 1 per name for today. No user id, cookie, device fingerprint or IP address is stored. |
| [activity-log.js](../src/activity-log.js) | What was practiced, for the supporter view and goals: {date, type, id, group} for each practice event, newest last, at most 1,000 entries per player. Counts, never scores. |
| [photo-pack.js](../src/photo-pack.js) | "Show real photos" (roadmap item 85): a free photo beside the drawing of a place, off by default. Every photo is CC0 or public domain; media/photos/credits.json and credits.html list them all. |
| [doors.js](../src/doors.js) | The first load holds only a door for each big feature. Opening one loads its files (groups in src/loader.js), then calls the real function, which has the same name and takes the door's place. |
| [recent.js](../src/recent.js) | "Do it again" on Home: the last three things someone practiced, newest first. It reads the activity log that already exists, so nothing new is saved. Things that no longer exist are skipped. |
| [shortcuts.js](../src/shortcuts.js) | One-key shortcuts (roadmap item 92). Off with one switch, and never while someone is typing (WCAG 2.1.4). The window that lists them is in ui-steady-help.js. |
| [scanner.js](../src/scanner.js) | Switch scanning and dwell (roadmap item 91), for people who use one or two switches, a head mouse or eye gaze. One switch: the highlight moves by itself and Space or Enter picks. Two switches: Space moves, Enter picks. |
| [session.js](../src/session.js) | Session lifecycle boundary. The shell owns live bindings; this definitions-only script groups explicit reset and pause commands without creating a second state store. |

### Screens

| File | What it is |
| --- | --- |
| [ui-utils.js](../src/ui-utils.js) | Pure helpers for scanning, message command availability and traversal-scoped visibility. Never retain a visibility snapshot after a render or style change. |
| [ui-character.js](../src/ui-character.js) | Shared character illustrations, appearance projection and communication repair controls. Player appearance is sanitized; other characters retain authored identities. |
| [ui-hobby.js](../src/ui-hobby.js) | Puts people and pets into the hobby scenes from hobby-art.js, for the recreation, personal and market screens. Decorative: the same facts are always in the text and buttons below the picture. |
| [ui-recreation.js](../src/ui-recreation.js) | Illustrated recreational activities and preference panel. Audio playback is explicitly requested, local and cancellable; movement effects respect reduced motion. |
| [ui-cartoon.js](../src/ui-cartoon.js) | Original SVG stickers, portraits and illustrated welcome scenes. Authored artwork only; no user input is interpolated into markup. |
| [ui-avatar.js](../src/ui-avatar.js) | How the player looks, ready from the start: reads the saved look, wears it everywhere, and gives the hands in small pictures the same skin tone. The studio where it is changed loads when it opens (ui-avatar-studio.js). |
| [ui-aac.js](../src/ui-aac.js) | The Talk board: one place to build and say a message, from any screen. It is in the first load, so it opens at once and works without internet. The message and words added "for now" stay in memory and clear with the session. |
| [ui-print.js](../src/ui-print.js) | Print a clean paper sheet (a schedule, step cards, About me, a summary). Only the sheet prints; the app itself is hidden on paper. Pictures are given a moment to load first. @param {string} title Sheet heading. @param {Node[]} parts Content nodes. |
| [ui-arrive.js](../src/ui-arrive.js) | A window opens from the picture that was tapped, so it's clear where it came from (roadmap item 105). Only the position and size move, for a quarter of a second. Nothing moves with reduced motion or in Quiet space. |
| [ui-day.js](../src/ui-day.js) | My day: AccessFlow's visual schedule — Now/Next, First/Then and one-step-at-a-time picture steps. Owns the per-profile day, its browser storage and the schedule on the page. The shared `open` dialog helper is used by almost every window. |
| [ui-build-notes.js](../src/ui-build-notes.js) | The "How it's built" switch: adds small labeled notes beside screens, each linking to its source and tests on GitHub. Off by default; remembered in this browser. |
| [ui-demo.js](../src/ui-demo.js) | Starts and leaves demo mode, and shows the "Demo data" banner while it is on. |
| [ui-front-door.js](../src/ui-front-door.js) | The welcome screen for first-time visitors, and the "Welcome screen" link in the footer. |
| [ui-guide.js](../src/ui-guide.js) | Gus on Home: one tip at a time, read aloud, next tip, hide. |
| [ui-interests.js](../src/ui-interests.js) | The interests picker and the "Try this today" card on Home. |
| [ui-photo-picker.js](../src/ui-photo-picker.js) | "Use my own photo" for a My day step: take one with the camera or pick a file. |
| [ui-picture-tiles.js](../src/ui-picture-tiles.js) | Big buttons with a picture of what they open. An activity has its poster (src/posters.js). A story, a course or a job task shows the place where it happens and who is there. "Riley/cup" is Riley holding a cup. |
| [ui-play-corner.js](../src/ui-play-corner.js) | The list of games and tools. Features register a tile here. topics.js says which page each one is on, and the long list ("See everything") shows them all with section(). |
| [ui-stickers.js](../src/ui-stickers.js) | Earns stickers from practice events, shows a calm card when one is new, and opens the sticker book. Celebrations: Calm (default), Full (gentle confetti) or Off. |
| [ui-player-chip.js](../src/ui-player-chip.js) | Who is playing, in small. The chip on Home, the line at the top of Settings, and a check that this tab still belongs to the same player: with two tabs open, one of them can change the player for both (roadmap items 944 and 945). |
| [ui-simple-home.js](../src/ui-simple-home.js) | Simple Home: three huge buttons (My day, Talk, Play) and nothing else. "See more" shows the usual Home. Saved per player. It can't be changed while setup is locked. |
| [ui-event-banner.js](../src/ui-event-banner.js) | "This week in town" on Home. The event itself opens from ui-chapters.js. |
| [ui-offline.js](../src/ui-offline.js) | A small note when the connection drops (roadmap item 95), and the newest version for a page that was left open. The window "Use without internet" is in ui-offline-window.js and comes when someone opens it. |
| [ui-everything.js](../src/ui-everything.js) | "See everything": one long list of all there is, with the older groups of activities at the end. The short pages (ui-pages.js) are the way in for most people. This list is for someone who would rather see it all at once, and it can be their Home (Settings). |
| [ui-pages.js](../src/ui-pages.js) | The pages of the main menu: Home, Practice, Play, Town and Staff, and the smaller pages inside them. What is on each page comes from topics.js. This file draws it, keeps the menu bar and the Back button right, and makes the phone's own Back button work. |
| [app.js](../src/app.js) | Starts the app and holds what the whole page shares: the state of each screen, Home, the drawing of the page and a few small helpers (el, button, panel, announce). It loads last. |

## Loaded when someone opens it

### Characters' recorded lines (`dialogue`)

| File | What it is |
| --- | --- |
| [dialogue-clips-0.js](../src/dialogue-clips-0.js) | Recorded lines, as sound data. Made by a script. |
| [dialogue-clips-1.js](../src/dialogue-clips-1.js) | Recorded lines, as sound data. Made by a script. |
| [dialogue-clips-2.js](../src/dialogue-clips-2.js) | Recorded lines, as sound data. Made by a script. |
| [dialogue-clips-3.js](../src/dialogue-clips-3.js) | Recorded lines, as sound data. Made by a script. |
| [dialogue-clips-4.js](../src/dialogue-clips-4.js) | Recorded lines, as sound data. Made by a script. |
| [dialogue-clips-5.js](../src/dialogue-clips-5.js) | Recorded lines, as sound data. Made by a script. |
| [dialogue-clips-6.js](../src/dialogue-clips-6.js) | Recorded lines, as sound data. Made by a script. |
| [dialogue-clips-7.js](../src/dialogue-clips-7.js) | Recorded lines, as sound data. Made by a script. |
| [dialogue-extra-0.js](../src/dialogue-extra-0.js) | Recorded lines, as sound data. Made by a script. |
| [dialogue-extra-1.js](../src/dialogue-extra-1.js) | Recorded lines, as sound data. Made by a script. |
| [dialogue-extra-2.js](../src/dialogue-extra-2.js) | Recorded lines, as sound data. Made by a script. |
| [dialogue-extra-3.js](../src/dialogue-extra-3.js) | Recorded lines, as sound data. Made by a script. |

### Staff text in Spanish, Portuguese and Haitian Creole (`staffLanguage`)

| File | What it is |
| --- | --- |
| [staff-lang-rules.js](../src/staff-lang-rules.js) | Staff language: rule lines shared by several states, region names. Each state's own rows live in src/states/<code>-lang.js. Rows are "English/Español/Português/Kreyòl ayisyen". Machine-assisted; needs native-speaker review. |
| [staff-lang-courses-a.js](../src/staff-lang-courses-a.js) | Staff language: the first twelve Staff academy courses. Rows are "English/Español/Português/Kreyòl ayisyen". Machine-assisted; needs native-speaker review. |
| [staff-lang-courses-b.js](../src/staff-lang-courses-b.js) | Staff language: the seven newer Staff academy courses. Rows are "English/Español/Português/Kreyòl ayisyen". Machine-assisted; needs native-speaker review. |
| [staff-lang-courses-c.js](../src/staff-lang-courses-c.js) | Course packs 3a and 3b. English/Spanish/Portuguese/Haitian Creole. Pending native-speaker review. |
| [staff-lang-courses-d.js](../src/staff-lang-courses-d.js) | The twelve courses in staff-courses-more.js and their glossary terms. English/Español/Português/Kreyòl ayisyen. Pending native speaker review. |
| [staff-lang-walk.js](../src/staff-lang-walk.js) | The offer to walk through a picture trip before a course (walk-first.js). English/Español/Português/Kreyòl ayisyen. Pending native speaker review. |
| [staff-lang-talks.js](../src/staff-lang-talks.js) | Staff talks (staff-talks.js). English/Español/Português/Kreyòl ayisyen. Pending native speaker review. |
| [staff-lang-support.js](../src/staff-lang-support.js) | Staff language: the seven talks in staff-talks-more.js, the course follow-ups, the tasks in staff-desk.js, and what earlier shift choices lead to. Rows are "English/Español/Português/Kreyòl ayisyen". Machine-assisted; needs native-speaker review. |
| [staff-lang-life.js](../src/staff-lang-life.js) | Staff language: the six courses in staff-courses-life.js, their second ways and their later scenes. Rows are "English/Español/Português/Kreyòl ayisyen". Machine-assisted; needs native-speaker review. |
| [staff-lang-care.js](../src/staff-lang-care.js) | Staff language: the three courses in staff-courses-care.js, their second ways and their later scenes. Rows are "English/Español/Português/Kreyòl ayisyen". Machine-assisted; needs native-speaker review. |
| [staff-lang-branches.js](../src/staff-lang-branches.js) | Another way each scenario can go (staff-branches.js). English/Español/Português/Kreyòl ayisyen. Pending native speaker review. |
| [staff-lang-practice.js](../src/staff-lang-practice.js) | Watch, then write (observe.js), learning paths, teaching plans and team plans. English/Español/Português/Kreyòl ayisyen. Pending native speaker review. |
| [staff-lang-tools.js](../src/staff-lang-tools.js) | Staff language: Practice shift, Note coach, practice record and screen text. Rows are "English/Español/Português/Kreyòl ayisyen". Machine-assisted; needs native-speaker review. |
| [staff-lang-shifts.js](../src/staff-lang-shifts.js) | Practice shift translations. English/Spanish/Portuguese/Haitian Creole. Pending native-speaker review. |
| [staff-lang-glossary.js](../src/staff-lang-glossary.js) | English/Español/Português/Kreyòl ayisyen. Pending native speaker review. |
| [staff-lang-ethics.js](../src/staff-lang-ethics.js) | Staff language: the ethics code and the course list. English/Español/Português/Kreyòl ayisyen. Machine-assisted; needs native-speaker review. |
| [staff-lang-dsp.js](../src/staff-lang-dsp.js) | Legacy DSP decision trees and their follow-ups. English/Español/Português/Kreyòl ayisyen. Pending native speaker review. |

### QR codes (`qr`)

| File | What it is |
| --- | --- |
| [qrcode-vendor.js](../src/qrcode-vendor.js) | QR codes, by Kazuhiko Arase (MIT license). Not our code. |

### `townWalk`

| File | What it is |
| --- | --- |
| [character.js](../src/character.js) | Bounded communication intent matching and authored response/pose selection. Not unrestricted natural-language understanding. |
| [life.js](../src/life.js) | Seeded life events and context-sensitive role-stable replies. Follow-up choices are authored for the preceding character response; private typed content is not retained as a transcript. |
| [explore.js](../src/explore.js) | Authored learner/staff location graphs and encounter selection. Movement follows connected locations, not unrestricted coordinates. |
| [spatial.js](../src/spatial.js) | Discrete spatial room map, collision checks and movement/path helpers. Grid positions are authoritative; animation is cosmetic. |
| [roomplay.js](../src/roomplay.js) | Role-specific object tasks, carried inventory, placement and avatar outfit state. Withdrawal and proximity constraints remain authoritative. |
| [roomview.js](../src/roomview.js) | Project room geometry and objects into perspective layout; never mutate task state from a visual coordinate. |
| [contextplay.js](../src/contextplay.js) | Contextual room encounters and role-checked communication. The event role must match the active player role; consent and withdrawal boundaries take precedence. |
| [sceneplay.js](../src/sceneplay.js) | Contextual scene interactions and consent-sensitive actions. Reject invalid or out-of-scope object interactions. |
| [followup.js](../src/followup.js) | Optional post-activity folding and unpacking. Only eligible completed task inventory enters this state; preserve one-item-at-a-time transfers. |
| [skillplay.js](../src/skillplay.js) | Hands-on object transitions and contextual helper replies for daily and kitchen skills. Preserve underlying domain validation. |
| [skillroom.js](../src/skillroom.js) | Interactive activity-room projection and temporary transfer animation. Commit state before effects; cancel animations when leaving or redrawing. |
| [learner-dialogue.js](../src/learner-dialogue.js) | Small learner-first authored graphs. Nodes are the other character's words; edges are the player's replies. Preserve role and reachable endings. |
| [dailyart.js](../src/dailyart.js) | Original scene illustrations for daily living activities. Rendering is a projection of the domain state, not an alternate simulation. |
| [ui-workplace.js](../src/ui-workplace.js) | The "Hands-on practice" screen: tasks, a message board, two-button scanning and own words. Do not save typed or AAC drafts. |
| [ui-life.js](../src/ui-life.js) | Render authored life dialogue with separate player and character roles, contextual options, optional speech and communication methods. |
| [ui-roomview.js](../src/ui-roomview.js) | Perspective room controls and object projection; native targets preserve accessible names and keyboard interaction. |
| [ui-explore.js](../src/ui-explore.js) | Town map, room navigation and contextual encounter UI. Preserve location, role, movement focus and return routes. |
| [ui-skills.js](../src/ui-skills.js) | Daily living and kitchen renderer, hands-on control and contextual help. Preserve current choices through pauses and return-to-town caching. |
| [ui-followup.js](../src/ui-followup.js) | Render optional folding/unpacking rooms and native station controls. Domain transitions own transfer outcomes. |
| [ui-downtown.js](../src/ui-downtown.js) | Illustrated downtown and recreation center. Interpolation is optional and follows committed movement; entrances select playable interiors. |
| [ui-learner.js](../src/ui-learner.js) | Focused learner entry and turn-by-turn role-labeled dialogue. Keep the first actions clear and optional tools progressively disclosed. |
| [ui-legacy.js](../src/ui-legacy.js) | Legacy DSP Academy and Communication Lab screens. State remains shell-owned. This module defines renderers only; it does not initialize state or persist messages. |

### Everyday adventures (`adventures`)

| File | What it is |
| --- | --- |
| [adventures.js](../src/adventures.js) | Optional fictional everyday adventures. Each situation has explicit choices, reversible selection and voluntary skip/pause/exit. |
| [ui-adventure.js](../src/ui-adventure.js) | Authored adventure renderer. Reads and updates the shell's adventure state through adventureKit; no independent persistence. Classic deferred script: definitions are loaded before app.js; shell state is read only when called. |

### Café, store and picnic in the walkable town (`leisure`)

| File | What it is |
| --- | --- |
| [town-leisure.js](../src/town-leisure.js) | Earlier hands-on café, grocery, furnishing and picnic tasks. Pick/place/review/confirm transitions and optional dining; the shell owns actual fictional wallet debit. |
| [ui-leisure.js](../src/ui-leisure.js) | Hands-on town leisure renderer. Owns venue entry and presentation; the shared wallet is debited only after explicit confirmation. Classic deferred script: definitions are loaded before app.js; shell state is read only when called. |

### Garden, pets and art studio in the walkable town (`personalRooms`)

| File | What it is |
| --- | --- |
| [ui-personal.js](../src/ui-personal.js) | Personal venue rendering: apartment, events and memories. Potted plants, mosaics and pets are windows of their own. The shell owns session state. |

### The town bus, writing a melody, the wardrobe and the gallery (`hobbyRooms`)

| File | What it is |
| --- | --- |
| [ui-hobby-rooms.js](../src/ui-hobby-rooms.js) | The hobbies that fill the page: the town bus, writing a melody, the wardrobe and the gallery. They load when one is opened. Sound plays only when someone asks for it, and stops with Stop audio. |

### The sticker book (`stickerBook`)

| File | What it is |
| --- | --- |
| [ui-sticker-book.js](../src/ui-sticker-book.js) | The sticker book itself. It loads when someone opens it; earning stickers is in ui-stickers.js. |

### The avatar studio (`avatarStudio`)

| File | What it is |
| --- | --- |
| [ui-avatar-studio.js](../src/ui-avatar-studio.js) | The avatar studio: one part of the look at a time, beside a mirror. A draft changes only the mirror until the player chooses Use this avatar. Saving on this device is voluntary and separate. |

### Try a look, and check the voice (`comfort`)

| File | What it is |
| --- | --- |
| [ui-comfort.js](../src/ui-comfort.js) | Try a look before keeping it, and check whether this device can speak (roadmap items 277 and 318). Loads when opened. |

### The finer choices for a switch, eye gaze, touch and keys (`steadyHelp`)

| File | What it is |
| --- | --- |
| [ui-steady-help.js](../src/ui-steady-help.js) | The finer choices for a switch, eye gaze, touch and keys, with a place to try a speed first, and the list of keyboard shortcuts (roadmap items 861–870 and 875). The choices themselves are kept and used by scanner.js. Loads when opened. |

### Choices that are close together, shown bigger first (`magnify`)

| File | What it is |
| --- | --- |
| [magnify.js](../src/magnify.js) | Choices that are close together, shown bigger first (roadmap item 870). A tap, or a look with eye gaze, that is near more than one thing opens a small window with those things on large buttons. Go back leaves the screen as it was. |

### Hear a paper or a table one row at a time (`rowReader`)

| File | What it is |
| --- | --- |
| [row-reader.js](../src/row-reader.js) | Hear a paper or a table one row at a time, with the names of its columns (roadmap item 877). Moving across a row says only that one part. Reading never answers a question about the paper. The first part is pure and is tested. |

### `way`

| File | What it is |
| --- | --- |
| [way-finder.js](../src/way-finder.js) | The way through the menu to an activity's picture (roadmap items 830 and 840): which menu button, which page and which picture, and what to press next from wherever someone is. Pure rules. The screen is in ui-way-finder.js. |
| [ui-way-finder.js](../src/ui-way-finder.js) | Shows where an activity's picture is in the menu (830), and leads there one press at a time (840). Neither opens the activity by itself, and neither counts as using it. The way is worked out in way-finder.js. |

### Search (`search`)

| File | What it is |
| --- | --- |
| [search-index.js](../src/search-index.js) | Finds activities by everyday words. Forgives small spelling mistakes and knows words that people use for a thing ("sick" for calling in sick, a doctor and urgent care). Nothing typed is saved or sent. |
| [search-help.js](../src/search-help.js) | What helps with a list of results (roadmap items 821–830): asking what someone means, showing one kind, counting each word alone, telling two look-alikes apart, and where a result has its picture in the menu. Pure rules. |
| [search-list.js](../src/search-list.js) | Made by scripts/search-list.js. What search can open: type, id, title, extra words, picture. |
| [search-moments.js](../src/search-moments.js) | Made by scripts/search-more.js. Each round of each picture trip: tile, number from 0, name, words only few rounds have. |
| [ui-search-help.js](../src/ui-search-help.js) | The helpers in Find something (roadmap items 821 and 823–830): topics and faces to pick, what a word means, things to do or stories, why something matched, look-alikes side by side, where a result lives, and the way back to it. |
| [ui-search.js](../src/ui-search.js) | "Find something": one search for stories, places, routines, recipes, games, jobs, staff courses and settings. What helps with the results (a question, a face, why it matched, where it lives) is in ui-search-help.js. |

### `searchPeople`

| File | What it is |
| --- | --- |
| [search-people.js](../src/search-people.js) | Made by scripts/search-more.js. Who is in what, and where someone is only talked about. |

### `pageHelp`

| File | What it is |
| --- | --- |
| [page-help.js](../src/page-help.js) | Rules for "Help with this page" (roadmap items 831–839): a few pictures at a time, the pages someone came from, and why a picture is first. Pure. The window is in ui-page-help.js. |
| [ui-page-help.js](../src/ui-page-help.js) | "Help with this page", at the end of See more and at the top of Everything (roadmap items 831–839): keep a picture in its place, look at the next order, start a page fresh, the usual pictures for one visit, the last two pages, a few pictures at a time, one part of the long list, and a mark in it. |

### Links that carry something someone made (`linkCode`)

| File | What it is |
| --- | --- |
| [link-code.js](../src/link-code.js) | Packs a small object into the part of a link after "#", which browsers don't send to the server. "z." is compressed, "b." is plain. Unpacking never throws and never runs anything. |

### Typing with a switch (`switchKeyboard`)

| File | What it is |
| --- | --- |
| [switch-keyboard.js](../src/switch-keyboard.js) | Typing with one or two switches (roadmap item 191). Rows are scanned first, then keys in the row, so the letters used most sit near the top left. Likely words come first of all. Nothing typed is kept here. |
| [ui-switch-keyboard.js](../src/ui-switch-keyboard.js) | The picture keyboard that opens when switch scanning picks a text box. It fills that box and closes. |

### Story maker (`storyMaker`)

| File | What it is |
| --- | --- |
| [story-maker.js](../src/story-maker.js) | Stories people make themselves (roadmap item 120). A story is a list of up to 8 parts. Each part has what happens and two or three things to do; each of those leads to a later part or to the end. Parts only lead forward, so a story always ends. |
| [ui-story-maker.js](../src/ui-story-maker.js) | Make, play, share and print your own practice stories. Stories stay on this device unless someone shares a link. |

### Practice phone (`phone`)

| File | What it is |
| --- | --- |
| [practice-phone.js](../src/practice-phone.js) | The practice phone (roadmap item 131): its apps, and small messages that arrive. Everything on it is pretend. |
| [scam-check.js](../src/scam-check.js) | Real or scam? (roadmap item 133). Thirty made-up messages. A trick shows at least two clues; a real one shows none. "Not sure" is always a good answer. All names and companies are invented. |
| [sign-in-practice.js](../src/sign-in-practice.js) | Passwords and sign-in codes (roadmap item 132). Passwords here are made by tapping pictures, so nobody types a real one, and nothing is saved. |
| [fix-it.js](../src/fix-it.js) | Common phone problems, one step at a time, and settings that make a phone easier (roadmap item 134). |
| [online-shop.js](../src/online-shop.js) | A pretend online shop (roadmap item 135): compare, read reviews, check the total, and send something back. Money is in cents. |
| [pay-list.js](../src/pay-list.js) | "What I pay for": free trials and subscriptions (roadmap item 136). Pretend services. Money is in cents. |
| [bank-app.js](../src/bank-app.js) | A pretend bank app (roadmap item 137). The balance is always the start plus every line. Money is in cents. |
| [ai-smarts.js](../src/ai-smarts.js) | AI helpers and fake pictures (roadmap item 139). Every example is written by hand. No AI is used here. |
| [sharing-circles.js](../src/sharing-circles.js) | What I share, and who sees it (roadmap item 140). A set for the sort board: some things fit in more than one circle. |
| [phone-changes.js](../src/phone-changes.js) | When a phone changes: a setting that moved, a yes for one picture, a way back in, a question that is too old, and a look to try first (roadmap items 691–695). Only the practice phone changes. No real setting, picture or account is touched. |
| [ui-phone-changes.js](../src/ui-phone-changes.js) | When the practice phone changes (phone-changes.js): menus next to each other, pictures an app can see, a lock, a question that is too old, and a sample of a new look. They open from Fix it and from Passwords on the practice phone. |
| [ui-phone-apps.js](../src/ui-phone-apps.js) | The apps on the practice phone (roadmap items 131–137, 139 and 140). Each one gets `phone` from ui-practice-phone.js and draws inside it. |
| [ui-practice-phone.js](../src/ui-practice-phone.js) | The practice phone: a home screen of apps, with Back and Home that always work (roadmap item 131). The apps are in ui-phone-apps.js. |

### Hands-on job tasks (`jobTasks`)

| File | What it is |
| --- | --- |
| [job-tasks.js](../src/job-tasks.js) | Hands-on job tasks (roadmap items 162 and 163). Each task is data: "sort" uses the sort board, "pack" matches an order slip, "bag" fills grocery bags and "register" rings up a sale and gives change. Nothing is timed. |
| [ui-job-tasks.js](../src/ui-job-tasks.js) | Hands-on job tasks: do the job, not just talk about it (roadmap items 162 and 163). Rules are in job-tasks.js. |

### Snack bar and market (`snacks`)

| File | What it is |
| --- | --- |
| [cafe-play.js](../src/cafe-play.js) | Independent free-play snack assembly. Ingredients, drinks and serving history are fictional and do not debit the wallet or consume pantry stock. |
| [market-play.js](../src/market-play.js) | Connected free play: basket, cupboard, picnic and companion state. Fictional goods only. Checkout validates all conditions before debiting the shared wallet. |
| [ui-cafe-play.js](../src/ui-cafe-play.js) | Illustrated ingredient stacking. Loaded the first time the café or the market opens (src/doors.js); the plate itself lives in app.js. Native controls commit state before optional animation; restore focus after redraw. |
| [ui-market-play.js](../src/ui-market-play.js) | Supermarket, cupboard, picnic and companion play renderer. Calls the shared wallet and pet model; scene transitions preserve fictional session inventory. |

### Beat maker (`musicMaker`)

| File | What it is |
| --- | --- |
| [music-maker.js](../src/music-maker.js) | A song is six sounds over eight beats (roadmap item 171). The tune uses one scale, so any mix sounds good. Sounds are made with Web Audio; nothing is downloaded. A song can have a second part of eight beats (`two`) and softer sounds (`levels`), items 776–780. |
| [ui-music-maker.js](../src/ui-music-maker.js) | Tap pads to build a song and play it (roadmap item 171). A light moves over the beats for people who don't hear it. A song can have two parts, and one sound can be heard alone, moved or made softer (items 776–780). |

### Health tools (`health`)

| File | What it is |
| --- | --- |
| [body-map.js](../src/body-map.js) | Show where it hurts (roadmap item 141): body areas, words for a feeling, and a card to show. It doesn't name an illness or say what to do about one. |
| [health-cards.js](../src/health-cards.js) | A card for a visit and a card for the hospital (roadmap item 142), what was answered at the visit, and practice for a break signal. The person picks what goes on the cards. Empty parts are left out. |
| [food-labels.js](../src/food-labels.js) | Reading a food label (roadmap item 145): is my allergy in it, is it still good, how do I store it and how long do I cook it? Made-up foods. No calories and no weights. |
| [calm-plan.js](../src/calm-plan.js) | My calm plan (roadmap item 148). The person writes it and owns it. It stays on this device unless they print or show it. |
| [ui-health.js](../src/ui-health.js) | Health tools: where it hurts, cards for a visit and the hospital, food labels, my calm plan and winding down (roadmap items 141, 142, 145, 147 and 148). |

### Buttons to pick from (`picks`)

| File | What it is |
| --- | --- |
| [ui-pick-row.js](../src/ui-pick-row.js) | Buttons that can be picked, one or many, with a picture on each. Shared by the health, rights and celebration tools. |

### Paintings, as data (`paint`)

| File | What it is |
| --- | --- |
| [paint.js](../src/paint.js) | The paint studio (roadmap item 172). A picture is a list of strokes, stamps, shapes and colored parts, so undo, redo and sharp printing all work. The page is 600 by 400. Pictures stay on this device. |

### What fishing, mini golf and bowling share (`hobbyBase`)

| File | What it is |
| --- | --- |
| [hobby-rules.js](../src/hobby-rules.js) | The rules behind fishing, mini golf and bowling. Nothing is timed, nothing is random, and nobody loses. The same tap always does the same thing, so someone can learn from it. The ui-fishing.js, ui-golf.js and ui-bowling.js files draw it. |
| [ui-hobby-play.js](../src/ui-hobby-play.js) | What fishing, mini golf and bowling share: a picture someone touches, a message under it, and buttons for a keyboard, a switch or eye gaze that stay folded for everyone else. The rules are in hobby-rules.js. |

### Words that light up as they are read (`readAlong`)

| File | What it is |
| --- | --- |
| [read-highlight.js](../src/read-highlight.js) | Reads text aloud and highlights each word on screen as it is spoken, when the voice reports word positions. When a Talk message comes in between, the reading can go on from the sentence it stopped in (851). |

### More ways to listen in a trip (`listenWays`)

| File | What it is |
| --- | --- |
| [listen-ways.js](../src/listen-ways.js) | More ways to listen in a trip (roadmap items 846–850): bit by bit, with no sound, slower for this trip only, or only what changed. None of it answers for the player. Loads when someone presses More ways to listen. The first part is pure and is tested. |

### Hear an answer before it is picked (`hearFirst`)

| File | What it is |
| --- | --- |
| [hear-first.js](../src/hear-first.js) | Hear an answer before it is picked (roadmap item 849). The first press on an answer says it. A second press on the same one picks it. A press on another answer says that one. Loads only for someone who turned it on, under More ways to listen or Settings. |

### Fishing at the lake (`fishing`)

| File | What it is |
| --- | --- |
| [fish-look.js](../src/fish-look.js) | A closer look at a fish (790): what to look for on each one, and what two of them have in common. The words follow the drawings in ui-fishing.js. The names and facts are in hobby-rules.js. |
| [ui-fishing.js](../src/ui-fishing.js) | Fishing at the lake: tap the water, wait for a fish as long as you like, and pull it in. A catch can be looked at up close, next to another fish (790). The rules are in hobby-rules.js and fish-look.js. |

### Mini golf (`miniGolf`)

| File | What it is |
| --- | --- |
| [golf-ways.js](../src/golf-ways.js) | Mini golf from another place (788): a second spot to start from on every hole, and what is between it and the flag. How the ball rolls is in hobby-rules.js. The course is drawn in ui-golf.js. |
| [ui-golf.js](../src/ui-golf.js) | Mini golf: six holes seen from above. Tap where the ball should go. Someone can start a hole from another place (788) and keep a still line of their last shot (789). The rules are in hobby-rules.js and golf-ways.js. |

### Bowling (`bowling`)

| File | What it is |
| --- | --- |
| [bowling-ways.js](../src/bowling-ways.js) | More ways to bowl: one set of pins to try again and again (786), and a turn that two friends share (787). How the ball and the pins move is in hobby-rules.js. The lane is in ui-bowling.js. |
| [ui-bowling.js](../src/ui-bowling.js) | Bowling: tap the pins you want to hit. Alone, taking turns with Morgan, or sharing each turn (787), and one set of pins to practice on (786). The rules are in hobby-rules.js and bowling-ways.js. |

### Photography walk (`photography`)

| File | What it is |
| --- | --- |
| [photo-walk.js](../src/photo-walk.js) | The fictional photography walk: named frames and an explicit permission decision before a portrait can be kept. |
| [ui-photo-walk.js](../src/ui-photo-walk.js) | Explore illustrated places, frame a view by touching the scene, and keep only the photos you choose. |

### My pet (`myPet`)

| File | What it is |
| --- | --- |
| [ui-my-pet.js](../src/ui-my-pet.js) | A companion room with things to touch and the same actions available as native buttons. |

### More with my pet (`petTogether`)

| File | What it is |
| --- | --- |
| [pet-together.js](../src/pet-together.js) | Time with a pet beyond the everyday care: two toys to pick from (796), a place of its own to rest (797), hand signs for tricks and a short routine (798, 799), and a visitor who asks for nothing (800). |
| [ui-pet-together.js](../src/ui-pet-together.js) | Four windows from My pet: two toys to offer (796), a place of its own to rest (797), hand signs for tricks with a short routine (798, 799), and a visitor who sits quietly (800). The choices and drawings are in pet-together.js. |

### `mosaic`

| File | What it is |
| --- | --- |
| [mosaic.js](../src/mosaic.js) | Make a mosaic: six designs with twelve tiles each, eight colors, and ideas to start from. Pure rules and drawing. What someone makes stays on this device, with up to twelve mosaics in the gallery. The window is in ui-mosaic.js. |

### `mosaicTable`

| File | What it is |
| --- | --- |
| [ui-mosaic.js](../src/ui-mosaic.js) | Make a mosaic: pick a color, tap a tile. The designs, the ideas and what is kept are in mosaic.js. More to try (items 766–770) opens one thing at a time in place of the usual buttons, next to the picture. |

### `pottedPlants`

| File | What it is |
| --- | --- |
| [potted-plants.js](../src/potted-plants.js) | Potted plants: what each of the five pots needs next, what Walt says, and how the plants look. What grows is kept in personal-world.js for this visit. The window is in ui-potted-plants.js. |
| [ui-potted-plants.js](../src/ui-potted-plants.js) | Potted plants: five pots on a bench. Tap one to plant, water and pick. The pots can change places (794), and when Walt says no there is something else to offer (795). Words and drawings are in potted-plants.js. |

### `crossStreet`

| File | What it is |
| --- | --- |
| [cross-street.js](../src/cross-street.js) | Four untimed crossings. Only the player's choices move the signal, people or car. |
| [ui-cross-street.js](../src/ui-cross-street.js) | Touch the curb, pole, signal, traffic and crosswalk or use their matching buttons. |

### `rideBus`

| File | What it is |
| --- | --- |
| [ride-bus.js](../src/ride-bus.js) | Player-paced bus rides on the Travel training network. No clock or score. |
| [ui-ride-bus.js](../src/ui-ride-bus.js) | A bus stop and interior with matching picture, keyboard and switch choices. @param {"on"/"off"} [part] Starts at getting on or getting off, when someone comes from that step of My day. |

### `myDoor`

| File | What it is |
| --- | --- |
| [at-my-door.js](../src/at-my-door.js) | A visitor can ask. Only an invitation from the player opens the door. |
| [ui-at-my-door.js](../src/ui-at-my-door.js) | The apartment stays on this side of the door. A round viewer shows the hall outside. |

### `tripArt`

| File | What it is |
| --- | --- |
| [trip-art.js](../src/trip-art.js) | What the newer picture trips draw with: plain shapes in the same colors, a room with its floor, a chair, headphones, speech bubbles that fit their words and one big phone. Every function returns a piece of SVG text, in a picture of 720 by 436. |

### `interviewRide`

| File | What it is |
| --- | --- |
| [interview-ride.js](../src/interview-ride.js) | A new interview time, a ride both ways and a late van. Nothing is sent or booked outside the story. |
| [ui-interview-ride.js](../src/ui-interview-ride.js) | Compare the interview and van times on one page. A question stays a question until the player agrees. |

### `interviewDay`

| File | What it is |
| --- | --- |
| [interview-day.js](../src/interview-day.js) | The day of an interview: arriving, a question that is too long, and one that nobody has to answer, and two interviewers. |
| [ui-interview-day.js](../src/ui-interview-day.js) | The front desk, Pat's office and a storeroom, with the player's own character in each. |

### `planMeeting`

| File | What it is |
| --- | --- |
| [plan-meeting.js](../src/plan-meeting.js) | Someone's own plan meeting: being talked about, hard words, a page to sign, whose item comes first, and checking what was written. |
| [ui-plan-meeting.js](../src/ui-plan-meeting.js) | A meeting table, a plan with one line that matters, the same plan at home, the list for the meeting and what Jamie wrote down. |

### `myRide`

| File | What it is |
| --- | --- |
| [my-ride.js](../src/my-ride.js) | A ride ordered on a phone: finding the right van, saying no to the wrong one, and the way there. |
| [ui-my-ride.js](../src/ui-my-ride.js) | The street with two blue vans, the phone that says which one, and the inside of the right one. |

### `loudWork`

| File | What it is |
| --- | --- |
| [loud-work.js](../src/loud-work.js) | Too loud at work: saying what is too much, trying ideas until one fits, and a break right now. |
| [ui-loud-work.js](../src/ui-loud-work.js) | A workplace with three things that can be too much, the ideas someone tries, and a quiet room. |

### `shouldAnswer`

| File | What it is |
| --- | --- |
| [should-answer.js](../src/should-answer.js) | Messages on a phone: a parcel nobody ordered, a code someone wants, and a picture of the player. Then the player's own pictures: two friends who don't agree, and fewer people who can see a post (items 696 and 697). |
| [ui-should-answer.js](../src/ui-should-answer.js) | One big phone next to the player, with the messages, the page and the picture on it. |

### `lostPhone`

| File | What it is |
| --- | --- |
| [lost-phone.js](../src/lost-phone.js) | A phone that is gone: somewhere at home, on a day out, and a message from someone who says they have it. Then a phone that someone talks with, two phones that look the same, and one that was in the other bag (items 698–700). |
| [ui-lost-phone.js](../src/ui-lost-phone.js) | A living room with two places to look, the desk at the library, and a message on a friend's phone. |

### `shareScreen`

| File | What it is |
| --- | --- |
| [share-screen.js](../src/share-screen.js) | Showing a screen to other people: one window for a friend, a private message on a group call, and a stranger who asks. Then what a friend really sees, someone new on the call, and a friend who shares her own screen (items 686–688). |
| [ui-share-screen.js](../src/ui-share-screen.js) | One big computer next to the player. A thick red frame with words on it shows what other people see. |

### `fairDay`

| File | What it is |
| --- | --- |
| [fair-day.js](../src/fair-day.js) | A day at the fair: rides that can stop, four tickets to spend, and an evening that two friends end in their own way. |
| [ui-fair-day.js](../src/ui-fair-day.js) | The fairground by day and by night: a big wheel, a carousel, a booth with cans and a quiet tent. |

### `dogWalk`

| File | What it is |
| --- | --- |
| [dog-walk.js](../src/dog-walk.js) | Walking a neighbor's dog: a street that may be too hot, a stranger who wants to pet him, and a leash that slips. |
| [ui-dog-walk.js](../src/ui-dog-walk.js) | Pickle, a small dog with a big tail, at Ray's home, on a hot street and in the park. |

### `karaoke`

| File | What it is |
| --- | --- |
| [karaoke.js](../src/karaoke.js) | A night at the café, on stage, at the table or in the quieter hall. The songs and their words are made up. |
| [ui-karaoke.js](../src/ui-karaoke.js) | The same night from the café table, the stage or the quiet side of the glass. |

### `flyKite`

| File | What it is |
| --- | --- |
| [fly-kite.js](../src/fly-kite.js) | Sunday in the park with Nia and the red kite from the fair. A good spot and some wind, a stranger whose string crosses yours, and thunder. |
| [ui-fly-kite.js](../src/ui-fly-kite.js) | A red kite with a bow tail, open sky over a field or a hill, power lines to stay away from, a green kite that gets tangled, and a storm. |

### `powerOut`

| File | What it is |
| --- | --- |
| [power-out.js](../src/power-out.js) | The lights go out at home one evening. Light to see by, whether it's only your home, who to tell, the fridge, what to do in the dark, and a power line on the sidewalk the next morning. |
| [ui-power-out.js](../src/ui-power-out.js) | Home in the dark with a flashlight beam, the power company's outage map, the fridge and the toaster, and a fallen line on the street the next day. |

### `poolDay`

| File | What it is |
| --- | --- |
| [pool-day.js](../src/pool-day.js) | Saturday at the community pool with Nia. Changing in private, the rules, a way into the water, a group that splashes, resting when tired, the lifeguard's whistle and a way out of the water, and a pool lift with its cover on when Sofia comes to swim. |
| [ui-pool-day.js](../src/ui-pool-day.js) | A community pool: lockers and private stalls, the deck with the rules sign and the lifeguard's chair, people in the water up to their chests, a pool lift with and without its cover, and the front desk. |

### `lostKeys`

| File | What it is |
| --- | --- |
| [lost-keys.js](../src/lost-keys.js) | Home from work with no keys. |
| [ui-lost-keys.js](../src/ui-lost-keys.js) | The front of a small apartment building in the evening, at night and by day: the player's door with its mat, Omar's door next to it, a street lamp, and inside, the entry with a key hook and a sign on the door. |

### `camping`

| File | What it is |
| --- | --- |
| [camping.js](../src/camping.js) | One night in a tent: three things in a bag that matter later, a noise in the dark, and a fire that has to be cold. |
| [ui-camping.js](../src/ui-camping.js) | A bag to pack at home, and a campsite at night with a tent, a fire and a raccoon. |

### `letMeTry`

| File | What it is |
| --- | --- |
| [let-me-try.js](../src/let-me-try.js) | Help that is too much: a friend takes over, a stranger takes an arm, and a neighbor does more than was asked. Kwame can show how on another jar while the sauce stays with the player, and a bag handed over can be swapped back. No choice is wrong. |
| [ui-let-me-try.js](../src/ui-let-me-try.js) | A jar and a pot in the kitchen, a street corner, and shelves with cups. What the helper does is always in the picture. |

### `otherHelper`

| File | What it is |
| --- | --- |
| [other-helper.js](../src/other-helper.js) | Someone else today, a day when nobody else is free, and meeting new helpers before picking one. After one shoe the player can wait for Robin, who asks first. |
| [ui-other-helper.js](../src/ui-other-helper.js) | A page that shows who comes and when, with a face for each name, so that nobody has to read it. |

### `findGroup`

| File | What it is |
| --- | --- |
| [find-group.js](../src/find-group.js) | Choose a place to meet at a museum, find friends again, and decide what a worker may announce. A text can show that Nia remembered the other place, or fail to send. Rosa can hand over to Lee. |
| [ui-find-group.js](../src/ui-find-group.js) | A museum with a hanging whale, a gold clock and signs that match the player’s own reminder. |

### `brokenTalker`

| File | What it is |
| --- | --- |
| [broken-talker.js](../src/broken-talker.js) | A talker that won't turn on, someone who asks the wrong person, and a repair that may take longer than expected. No choice is wrong. |
| [ui-broken-talker.js](../src/ui-broken-talker.js) | One big talker, or a paper board with the same kind of squares, so that it is clear the words don't go away with the screen. |

### `elevator`

| File | What it is |
| --- | --- |
| [elevator.js](../src/elevator.js) | Four elevator rides at the player's pace: someone comes out, it is full, it stops, and a ride to parking where plans change (536–540). No clock or score. |
| [ui-elevator.js](../src/ui-elevator.js) | Take the elevator: the hall with its buttons, and the inside with its door and panel, by touch or by button. |

### `laundryTrip`

| File | What it is |
| --- | --- |
| [laundry-trip.js](../src/laundry-trip.js) | Choose a washer, look after your clothes and ask Ray for help. No timers or charges. |
| [ui-laundry-trip.js](../src/ui-laundry-trip.js) | Match the washer, clothes, soap, card and counter to touch and switch choices. The player's clothes are striped everywhere they go. |

### `lendMoney`

| File | What it is |
| --- | --- |
| [lend-money.js](../src/lend-money.js) | Lending to a friend, keeping a card private, a gift or a loan, and sharing a cost. All amounts are fictional whole dollars, or cents where a share isn't whole. |
| [ui-lend-money.js](../src/ui-lend-money.js) | Sam’s bus, the cash left for a movie, a practice call where the player keeps the card, lunch money for Omar and a cost to share. |

### `strangeCall`

| File | What it is |
| --- | --- |
| [strange-call.js](../src/strange-call.js) | A pretend caller, a prize text and getting help if a card number was shared. No calls, inputs or transactions. |
| [ui-strange-call.js](../src/ui-strange-call.js) | A strange call with the player's own character, touch targets and keyboard choices. |

### `haircut`

| File | What it is |
| --- | --- |
| [haircut.js](../src/haircut.js) | The player chooses a style, can try a sound without agreeing to it and decides when to stop. |
| [ui-haircut.js](../src/ui-haircut.js) | A haircut my way with the player's own character, touch targets and keyboard choices. |

### `smokeAlarm`

| File | What it is |
| --- | --- |
| [smoke-alarm.js](../src/smoke-alarm.js) | A silent picture exercise. An uncertain alarm always has a way outside. |
| [ui-smoke-alarm.js](../src/ui-smoke-alarm.js) | The smoke alarm with the player's own character, touch targets and keyboard choices. |

### `orderCounter`

| File | What it is |
| --- | --- |
| [order-counter.js](../src/order-counter.js) | Make a choice, check ingredients, speak up when an order is different, and change plans when something runs out or a friend writes. Prices are fictional whole dollars. |
| [ui-order-counter.js](../src/ui-order-counter.js) | Order at the counter, change an order and find the right one, with the player's own character, touch targets and keyboard choices. |

### `callWork`

| File | What it is |
| --- | --- |
| [call-work.js](../src/call-work.js) | Practice telling a supervisor about an absence, a delay or a day off. No message is sent. |
| [ui-call-work.js](../src/ui-call-work.js) | I can’t come in today with the player's own character, touch targets and keyboard choices. |

### `joinIn`

| File | What it is |
| --- | --- |
| [join-in.js](../src/join-in.js) | Meeting a card group, responding to a full table and choosing personal boundaries. |
| [ui-join-in.js](../src/ui-join-in.js) | Join a group with the player's own character, touch targets and keyboard choices. |

### `firstShift`

| File | What it is |
| --- | --- |
| [first-shift.js](../src/first-shift.js) | Starting work, asking for a demonstration and getting help after a spill. |
| [ui-first-shift.js](../src/ui-first-shift.js) | Start my shift with the player's own character, touch targets and keyboard choices. |

### `checkIn`

| File | What it is |
| --- | --- |
| [check-in.js](../src/check-in.js) | Practice a fictional clinic visit. Only the choice of how to reply is used, never personal details. |
| [ui-check-in.js](../src/ui-check-in.js) | A clinic desk, a waiting room, letters at home and forms, with private, non-speaking ways to take a turn. |

### `payCheckout`

| File | What it is |
| --- | --- |
| [pay-checkout.js](../src/pay-checkout.js) | Five trips to Mei's checkout: paying, a budget, a receipt, a price that doesn't match and a refund. All money is fictional and counted in cents. |
| [ui-pay-checkout.js](../src/ui-pay-checkout.js) | Join the line, pay, read a receipt, check a price and ask about a refund at Mei's checkout. Only what was paid for goes in the bag, and the receipt stays in Mei's hand until the player takes it. |

### Paint studio (`paintStudio`)

| File | What it is |
| --- | --- |
| [ui-paint.js](../src/ui-paint.js) | The paint studio: draw by hand, or place and color everything with buttons (roadmap item 172). The buttons are for a keyboard, a switch or eye gaze. They are folded away for a finger or a mouse, which can touch the page itself. |

### Jigsaw puzzles (`jigsaw`)

| File | What it is |
| --- | --- |
| [jigsaw.js](../src/jigsaw.js) | Cuts a picture into pieces that fit back together (roadmap item 173). The picture is 600 by 400. |
| [ui-jigsaw.js](../src/ui-jigsaw.js) | Jigsaw puzzles: drag a piece, or pick a piece and then a space (roadmap item 173). |

### Word and picture games (`words`)

| File | What it is |
| --- | --- |
| [word-games.js](../src/word-games.js) | Match a word to a picture, a small crossword with picture clues, and odd one out (roadmap item 174). |
| [ui-word-games.js](../src/ui-word-games.js) | Word and picture games (roadmap item 174). No clock and no points. |

### Play together (`together`)

| File | What it is |
| --- | --- |
| [together.js](../src/together.js) | Two people, one device: whose turn it is, four in a row, checkers, a matching game and questions to ask each other (roadmap item 175). A character can be the other player. They play kindly and say what they are thinking. |
| [ui-together-games.js](../src/ui-together-games.js) | The five games of "Play together". The table around them, the names and the turns are in ui-together.js; the rules are in together.js. `ui` holds the parts of the window a game uses. |
| [ui-together.js](../src/ui-together.js) | Play together: two people on one device, or one person and a character (roadmap item 175). |

### Cook it on screen (`cookAlong`)

| File | What it is |
| --- | --- |
| [cook-along.js](../src/cook-along.js) | Turns a recipe into things to do in a kitchen on screen: get out, wash, cut, stir, wait, serve (roadmap item 176). Safety steps can’t be skipped, and the stove is always off at the end. |
| [ui-cook-along.js](../src/ui-cook-along.js) | Cook a recipe in a kitchen on screen, then make it for real with the picture steps (roadmap item 176). |

### My garden (`garden`)

| File | What it is |
| --- | --- |
| [garden.js](../src/garden.js) | A garden that grows between visits (roadmap item 177). Growth comes from dates, and only ever goes up. Nothing dies: when you are away, a neighbor waters. All of it stays on this device. |
| [ui-garden.js](../src/ui-garden.js) | My garden: plant, water, pick, then keep, share or sell (roadmap item 177). Each bed can have a plan for what comes next, and be looked at in every season. |

### Comic maker (`comic`)

| File | What it is |
| --- | --- |
| [comic.js](../src/comic.js) | A comic of up to six boxes (roadmap item 178): a place, one or two people with a face and something to do, what they say, and a line under the box. Kept on this device; a link holds the whole comic. |
| [ui-comic.js](../src/ui-comic.js) | The comic maker: make up to six boxes, read, print or share them (roadmap item 178). |

### Picture maker (`sceneMaker`)

| File | What it is |
| --- | --- |
| [scene-maker.js](../src/scene-maker.js) | Make a picture of a place with people and things (roadmap item 421). A place, a season, a time of day, up to three people with a face and something to do, and up to six things to put where you like. Kept on this device. Nothing here is sent anywhere. |
| [ui-scene-maker.js](../src/ui-scene-maker.js) | The picture maker: pick a place, people and things, then keep, print or save the picture (roadmap items 421 and 425). |

### A new surprise every day (`surprise`)

| File | What it is |
| --- | --- |
| [daily-surprise.js](../src/daily-surprise.js) | One small thing for each day (roadmap item 179): a joke, a picture riddle, a question to ask someone, something small to do, a clapping pattern or a fact. Missing a day loses nothing, and the last week can be opened. |
| [ui-surprise.js](../src/ui-surprise.js) | Today’s surprise, and the six before it (roadmap item 179). |

### Pet school (`petSchool`)

| File | What it is |
| --- | --- |
| [pet-school.js](../src/pet-school.js) | Teach a pet at its own pace (roadmap item 180). Every try is short and ends well. A pet never fails: it learns, looks at you, or takes a rest and does better after. |
| [ui-pet-school.js](../src/ui-pet-school.js) | Pet school: pick a pet, teach four things, then go to the park (roadmap item 180). |

### The sound of each place (`placeSounds`)

| File | What it is |
| --- | --- |
| [place-sounds.js](../src/place-sounds.js) | What each place sounds like, and how loud (roadmap item 130). Every sound is made by the browser in sound-fx.js, so there is nothing to download. Always quieter than speech, and never started without a tap. |
| [ui-place-sounds.js](../src/ui-place-sounds.js) | Hear a place at your own level, listen to someone over the noise, and pick what helps (roadmap item 130). |

### My apartment (`apartment`)

| File | What it is |
| --- | --- |
| [apartment.js](../src/apartment.js) | My apartment (roadmap items 124 and 751–755): four rooms, what can be changed in each, the pictures by day and in the evening, and each room in words. Spots in a room open tools the app already has. |
| [ui-apartment.js](../src/ui-apartment.js) | My apartment: look around four rooms, change them or try a look first, see them in the evening and hear them in words (roadmap items 124 and 751–755). |

### Rooms in town (`townArt`)

| File | What it is |
| --- | --- |
| [town-art.js](../src/town-art.js) | More rooms, added to places-art.js when stories or a place in town load: shops, offices, a gym, a restaurant, a hotel room and others that few pages need at the start. A new one also goes in the `late` list in places-art.js. |

### Main Street, the town map and rides (`street`)

| File | What it is |
| --- | --- |
| [street.js](../src/street.js) | One long street of four blocks and twenty doors (roadmap item 121). You are always in front of a door; walking goes to the next one. |
| [street-art.js](../src/street-art.js) | Signs and windows for the shops on the walking street. Pictures, not words, so each door reads without reading. places-outdoors.js draws the rest. |
| [town-people.js](../src/town-people.js) | Where people are at each part of the day, and what they say (roadmap item 122). Nobody is in two places at once. Everyone works or lives somewhere, and goes out. |
| [weather.js](../src/weather.js) | Made-up weather for the town (roadmap item 123). It comes from the date and season, so it stays the same all day. It is not a real forecast. |
| [town-map.js](../src/town-map.js) | A map of the town and ways to get around it (roadmap items 129 and 138). Main Street winds back and forth in four rows, with crossings between the rows. |
| [ride-booking.js](../src/ride-booking.js) | Booking a door-to-door ride (roadmap item 128). Times are minutes after midnight. |
| [ui-street.js](../src/ui-street.js) | Walk down Main Street, pack for the weather and book a ride (roadmap items 121–123, 128 and 741–745). The town map and the pretend map app are in ui-town-map.js. |
| [ui-town-map.js](../src/ui-town-map.js) | The town map and the pretend map app (roadmap items 129, 138 and 746–750). The street with its doors is in ui-street.js, and the ways between places are in town-map.js. |

### My rights and choices (`rights`)

| File | What it is |
| --- | --- |
| [voting.js](../src/voting.js) | Voting practice (roadmap item 151): the path from signing up to the sticker, and a pretend town ballot. No real parties, people or issues. |
| [decide.js](../src/decide.js) | Help me decide (roadmap item 153). The person puts each card where it belongs for them. The board never adds up a score or picks an answer. |
| [home-choice.js](../src/home-choice.js) | Three places to live, and what matters to me (roadmap item 159). None of them is best; each has good and hard things. |
| [letter-builder.js](../src/letter-builder.js) | Build a short letter from pictures and sentence starters (roadmap items 160 and 166). It never sends anything. |
| [work-supports.js](../src/work-supports.js) | Changes people ask for at work, each with words to say (roadmap item 166). Ideas are like those of the Job Accommodation Network (askjan.org). Not telling is a fine choice. |
| [ui-rights.js](../src/ui-rights.js) | My rights and choices: voting practice, help me decide, choosing a home, letters and supports at work (roadmap items 151, 153, 159, 160 and 166). |

### Hands-on activities (`kits`)

| File | What it is |
| --- | --- |
| [kit.js](../src/kit.js) | The rules behind the hands-on activities (roadmap items 321–410): sort things, put things where they go, read a paper, make a card, compare choices, go shopping one thing at a time, and fix a full day. The activities themselves are data, in kits-*.js. |
| [kits-home.js](../src/kits-home.js) | Hands-on activities for running my home (roadmap items 321–334). Everything is made up: prices, letters, homes and plans. |
| [kits-town.js](../src/kits-town.js) | Hands-on activities for getting around and joining in (roadmap items 336–349). The town, its buses, its events and its papers are made up. |
| [kits-people.js](../src/kits-people.js) | Hands-on activities for getting along with people and naming feelings (roadmap items 351–364). Nothing here grades a feeling or a friendship. |
| [kits-health.js](../src/kits-health.js) | Hands-on activities for health visits (roadmap items 366–377). Practice in asking and telling. The people, papers and labels are made up, and nothing here names an illness, changes a medicine or gives a dose. |
| [kits-work.js](../src/kits-work.js) | Hands-on activities for work and money (roadmap items 381–394). Jobs, pay, prices and forms are made up. It gives no advice about real money. |
| [kits-phone.js](../src/kits-phone.js) | Hands-on activities for phones and online (roadmap items 396–409). Every message, code, number and company is made up. Nothing typed, nothing sent. |
| [kits-support.js](../src/kits-support.js) | Hands-on activities for living with someone, helping, and working with support staff (after item 500). Everything here is made up. A state's own rules for staff can be stricter. |
| [kits-choice.js](../src/kits-choice.js) | Hands-on activities for adult decisions: who decides, papers to sign, paying later, an animal, getting around (after item 500). Everything here is made up: prices, papers and shops. See docs/roadmap/wave-25-my-choice.md. |
| [kit-areas.js](../src/kit-areas.js) | Every part of life with hands-on activities, in one list (kits-*.js). |
| [ui-kit-kinds.js](../src/ui-kit-kinds.js) | The seven kinds of hands-on activity. The window around them is ui-kits.js and the rules are in kit.js. Each function here takes the parts of the window it needs from openKits() and returns the function that starts an activity. |
| [ui-kits.js](../src/ui-kits.js) | Hands-on activities: one window for each part of life (roadmap items 321–410). This file has the window, its menu and what all activities share. The kinds of activity are in ui-kit-kinds.js, the rules in kit.js and the words in kits-*.js. |

### Skills I’ve tried (`skillsTried`)

| File | What it is |
| --- | --- |
| [skills-tried.js](../src/skills-tried.js) | "Skills I've tried": what someone practiced in the work stories, in words they could use in an interview (roadmap item 395). It reads the endings that are already kept and saves nothing. It is practice, not a certificate and not work experience. |
| [ui-skills-tried.js](../src/ui-skills-tried.js) | "Skills I've tried": pick what goes on the page, read it, print it (roadmap item 395). Nothing is saved or sent. |

### What I celebrate (`celebrations`)

| File | What it is |
| --- | --- |
| [celebrations.js](../src/celebrations.js) | What I celebrate (roadmap item 158). Nothing is assumed: the town stays plain until someone picks. Dates that move each year are listed for 2027 to 2030. Eid depends on seeing the moon, so its date is "about". |
| [ui-celebrations.js](../src/ui-celebrations.js) | Pick what you celebrate, see it in your town, and plan a small party (roadmap item 158). |

### Move my way (`movement`)

| File | What it is |
| --- | --- |
| [movement.js](../src/movement.js) | Sixteen friendly moves (roadmap item 146). A move is two pictures: what the arms do, how far the body leans, dips or steps, and whether it turns. Every move has a seated version. Nothing is counted, timed or scored. |
| [ui-movement.js](../src/ui-movement.js) | Move my way: your character shows each move (roadmap item 146). Nothing counts or times you. |

### Quiet space (`quiet`)

| File | What it is |
| --- | --- |
| [quiet-space.js](../src/quiet-space.js) | Calm things to look at in Quiet space (roadmap item 150). frame(kind, seconds) returns simple shapes on a 100 by 60 picture, so the same moment always looks the same and can be held still. Everything moves slowly and nothing flashes. |
| [ui-quiet-space.js](../src/ui-quiet-space.js) | Fills the open Quiet space with calm things to look at (roadmap item 150). The room itself opens from ui-recreation.js right away, even before this loads. |

### Memory pages (`memoryPage`)

| File | What it is |
| --- | --- |
| [ui-memory-page.js](../src/ui-memory-page.js) | Memory pages: a photo and some words about someone, a pet or a place (roadmap item 149). They stay on this device. |

### Other ways a story can go (`storyPaths`)

| File | What it is |
| --- | --- |
| [engine.js](../src/engine.js) | Deterministic branching scenario engine and graph validation. Validate authored choices and terminal paths before use. |
| [story-paths.js](../src/story-paths.js) | Adds more ways a story can go (roadmap items 216–230) without copying the story. The branches are in story-paths-life.js, -places.js and -work.js. Lines that stay the same keep their recorded voice. |

### What happens next, after a story (`depth`)

| File | What it is |
| --- | --- |
| [scenario-depth.js](../src/scenario-depth.js) | Curated transfer situations that extend existing authored outcomes without changing the original graph IDs, recordings, completion events or chapter flags. |
| [ui-scenario-depth.js](../src/ui-scenario-depth.js) | Optional, in-memory practice after an authored ending. The original window remains open; completion, recordings, private text, chapter flags and scores are never changed here. `place` is {setting, cast}: where the story ended, for the picture. |

### The story player (`player`)

| File | What it is |
| --- | --- |
| [story-voice.js](../src/story-voice.js) | Recorded narration for stories (roadmap item 93). One small MP3 per story; the index says where each line starts. Lines without a recording, changed lines, simpler wording and offline use fall back to the device's own voice. |
| [story-levels.js](../src/story-levels.js) | How much help a story gives (roadmap item 112). - With help: choices keep their order, and Gus points at one that is good to try first. - On my own: the order is mixed, so the best answer isn't always on top. |
| [say-it.js](../src/say-it.js) | "Say it my way": matches what someone typed, built or said to the closest choice in a story (roadmap item 114). It compares words, counts words that mean the same, and gives more weight to words only one choice has. |
| [ui-say-it.js](../src/ui-say-it.js) | Answer in your own words: typed, said aloud or from the talk board. Stories and pretend talks share it (roadmap items 18, 249, 253 and 254). `view.choices` carry a label and index. A chat can also wait mid-reply. Only `pick(index)` takes a turn. |
| [story-extras.js](../src/story-extras.js) | How long a story is, a start in the middle, who helped, what each choice takes, and a journal of endings (roadmap items 213, 218, 223, 228, 233 and 237). Pure functions; nothing here tells someone which choice is right. |
| [acting.js](../src/acting.js) | Faces and hands that match the words (roadmap item 125). Reads a line of a story and says who feels what, what they do with their hands, and who is talking. |
| [story-map.js](../src/story-map.js) | Lays out a small map of a story's branches (roadmap item 229): one row for each step, a dot for each choice and a flag for each ending. It says which way you went, which endings you found and which are still open. It only does the arithmetic. |
| [story-places.js](../src/story-places.js) | "Save my place" in a story (roadmap items 231, 232 and 234). It keeps which choices were picked, never what someone typed or said, and only when they press the button. A place is let go when the story has changed, when it is finished, or after 60 days. |
| [my-stories.js](../src/my-stories.js) | "My stories": a list someone makes for themselves, notes to themselves, and two ways of one story side by side (roadmap items 229, 233, 241 and 242). Everything stays on this device, and only what they put there is kept. |
| [ui-story-player.js](../src/ui-story-player.js) | Plays one story inside a window: work and community stories, chapters, town events and places. It draws the scene and the choices, keeps the way back, and at the end shows the path and other ways to try. |

### Resume and job application, as data (`resume`)

| File | What it is |
| --- | --- |
| [resume.js](../src/resume.js) | A simple picture resume. Nothing is required. toPrintable() builds one page and trims long text so it fits. Saved only in this browser. |
| [job-application.js](../src/job-application.js) | A pretend online job application. Checks explain instead of block, and "Fill from my resume" copies only the pieces the applicant picks. Nothing is sent anywhere. |

### Stories (`stories`)

| File | What it is |
| --- | --- |
| [story-deep.js](../src/story-deep.js) | Twelve stories that remember (roadmap item 111). They replace the short versions in job-community.js and keep the same ids. A choice can set a fact ("sets"), and later lines or choices can depend on it ("when", "needs", "unless"). |
| [story-paths-life.js](../src/story-paths-life.js) | More ways the short stories about people, home and town can go (roadmap items 216–230). story-paths.js adds them to the stories in job-community.js. |
| [story-paths-places.js](../src/story-paths-places.js) | More ways the short stories at Main Street places can go. See story-paths-life.js for how to read it. |
| [story-paths-work.js](../src/story-paths-work.js) | More ways the short stories about work, money, health and safety can go. See story-paths-life.js for how to read it. |
| [story-paths-jobs.js](../src/story-paths-jobs.js) | More ways the short stories from the job tracks, talking with a boss and volunteering can go. See story-paths-life.js for how to read it. |
| [story-paths-care.js](../src/story-paths-care.js) | More ways the short stories about offices, urgent care, plans with friends, safety, loss and rides can go. See story-paths-life.js for how to read it. |
| [story-paths-more.js](../src/story-paths-more.js) | Another way things can go in the longer stories about work, health and people (roadmap items 221–226). These stories already had three or more steps. |
| [story-looks.js](../src/story-looks.js) | What a story's pictures show when its place alone would say something else than the words. A late bus isn't there yet, nobody mows a lawn in the snow, and the microwave is in the break room. Someone who reads by pictures gets the same story. |
| [stories-online.js](../src/stories-online.js) | Stories about phones, passwords, money online, sharing and AI (roadmap items 132, 136, 139 and 140). Same shape as job-community.js. |
| [stories-health.js](../src/stories-health.js) | Stories about new health visits, feeling well, and loss (roadmap items 143, 147, 148 and 149). Same shape as job-community.js. No story gives medical advice. In the loss stories every feeling is fine, so no answer is a wrong one. |
| [stories-people.js](../src/stories-people.js) | Stories about dating and consent, bullying, police and first responders, family, and choosing a home (roadmap items 154–157 and 159). Same shape as job-community.js. Everyone in the dating stories is an adult. |
| [stories-jobs.js](../src/stories-jobs.js) | Five more job tracks, and stories about moving up and moving on (roadmap items 163 and 167). Same shape as job-community.js. |
| [stories-town.js](../src/stories-town.js) | Stories for the bank, the thrift store, the train station and the ride service (roadmap items 127 and 128). Same shape as job-community.js. |
| [stories-understood.js](../src/stories-understood.js) | Seven stories about being understood: saying it again, showing it, asking for time, and stopping a talk (roadmap items 248–252, 254, 256 and 258). Same shape as job-community.js. Speaking, pointing, typing and a talk board all count. |
| [stories-living.js](../src/stories-living.js) | Running my home: shopping, meals, mail, repairs, chores, a full day and help with care (roadmap items 321–333). Same shape as job-community.js. Each story can go more than one way. |
| [stories-outings.js](../src/stories-outings.js) | Out in town: trips, buses, events, the library, helping out, meetings, voting and weather (roadmap items 336–349). Same shape as job-community.js. Each story can go more than one way. |
| [stories-together.js](../src/stories-together.js) | Getting along: invitations, a changed mind, different paces, space, dates, endings, family, bullying, helping a friend and missing someone (roadmap items 351–362). Same shape as job-community.js. |
| [stories-care.js](../src/stories-care.js) | Health visits in my words: questions, a new time, unclear instructions, privacy, the hospital, the pharmacy, the dentist and a food allergy (roadmap items 366–377). Same shape as job-community.js. These are about talking and asking. |
| [stories-working.js](../src/stories-working.js) | More from the job: a question you don't want to answer, a shift that fits, the first week, changes that help, mistakes, two people at once, a job coach, customers and leaving (roadmap items 383–394). Same shape as job-community.js. |
| [stories-digital.js](../src/stories-digital.js) | Phone and online, step by step: a new number, being locked out, subscriptions, shopping, group photos, someone who won't stop, computer answers, a slow phone, a parcel message and a lost phone (roadmap items 397–409). Same shape as job-community.js. |
| [stories-years.js](../src/stories-years.js) | Getting older, and living with someone (after item 500). Same shape as job-community.js. Facts: NIA (hearing, memory, falls and canes) and SSA (someone moving in, marriage), read December 23, 2026. See docs/roadmap/wave-21-later-and-together.md. |
| [stories-support.js](../src/stories-support.js) | Being the one who helps, and the staff who support me (after item 500). Same shape as job-community.js. Seizure first aid follows the CDC, and falls follow the NIA, read December 23, 2026. See docs/roadmap/wave-21-later-and-together.md. |
| [stories-messages.js](../src/stories-messages.js) | When a message, a screen or a talk app goes wrong (after item 500). Same shape as job-community.js. The fake virus warning follows the FTC, read December 23, 2026. See docs/roadmap/wave-21-later-and-together.md. |
| [stories-morejobs.js](../src/stories-morejobs.js) | Six more job tracks, and work that fits me (after item 500). Same shape as job-community.js. Burns follow the Red Cross, tired eyes the American Academy of Ophthalmology. See docs/roadmap/wave-23-more-jobs.md. |
| [stories-choices.js](../src/stories-choices.js) | My life, my choice: things adults decide for themselves, also when other people would choose something else (after item 500). Same shape as job-community.js. Facts follow NIAAA, CFPB, FDA, FTC and ADA.gov, read December 23, 2026. |
| [job-community.js](../src/job-community.js) | Work and community practice: short branching scenarios for adults with IDD. Every story has a repair route and a supported route, no score and no wrong person. Pure data; validated by engine.js. |
| [story-packs.js](../src/story-packs.js) | Opens a practice story without downloading all of them. On the published site, `jobCommunity` holds a small index: names, pictures, lengths and endings. The words of a story come with its group, from src/bundles/stories/<group>.js, when someone opens it. |
| [ui-job-community.js](../src/ui-job-community.js) | Work and community practice dialog: choose a group, play a scenario with people in the scene, review choices and retry any step. Only what someone asks to keep is saved: a place, a list, a note, and which endings they found. |

### Conversations (`conversations`)

| File | What it is |
| --- | --- |
| [story-paths-phone.js](../src/story-paths-phone.js) | More ways the pretend calls, video calls, texts, posts and longer conversations can go (roadmap items 216–226). phone-sims.js and convo.js add them with story-paths.js. story-paths-life.js explains the keys. |
| [convo.js](../src/convo.js) | Longer conversations (10–20 turns) with cues like "Your turn", "Listen" and "They changed the topic". Engine format: every node has a speaker, a line and a cue; choices are what you say, and feedback is how the other person answers. |

### Situations, lessons and role practice (`lessons`)

| File | What it is |
| --- | --- |
| [lessons.js](../src/lessons.js) | Fictional practice only. Each step has a situation, two responses, the best response index and a teaching point that is also shown on retry. |
| [practice-paths.js](../src/practice-paths.js) | Another way the first step can go in "Practice real situations" and role practice (roadmap items 216–227). The other person is busy, unsure or has a rule wrong, and there is one more step before the story goes on. Added by story-paths.js. |
| [role-practice.js](../src/role-practice.js) | Parallel perspectives on fictional situations. Each choice has a consequence, including repair paths. No scenario reads a student's actual communication. |
| [student-situations.js](../src/student-situations.js) | Fictional role plays. A reference card stays visible as the situation changes. Each decision has its own response, including ways to pause or seek support. The existing scenario engine validates all links before play. |
| [practice-tools.js](../src/practice-tools.js) | Fictional props. Selecting or hearing a draft never advances a scenario. The explicit confirm button follows an authored transition, even after choices reorder. |
| [ui-practice-scene.js](../src/ui-practice-scene.js) | The scene stays on the current decision while the learner tries an object, rehearses a message or asks to hear one option. No draft is sent or stored. |
| [ui-lessons.js](../src/ui-lessons.js) | One question at a time. Closing the dialog discards all responses. |

### Games (`games`)

| File | What it is |
| --- | --- |
| [game-memory.js](../src/game-memory.js) | Memory match: find pairs of town pictures. No timer, no score; every flip is read aloud. Seeded deals keep tests repeatable. |
| [game-find.js](../src/game-find.js) | Find it: a busy scene and a short picture list. Every item in a list is in its scene. Picking something else just says what it is. |
| [game-route.js](../src/game-route.js) | Bus route puzzle: lay road on a small town grid to connect home (H) to a place (D). Buildings (#) block the way; = is road already there. No moves counter; a hint shows one square from a known route. Every level ships with a solution the tests check. |
| [game-sort.js](../src/game-sort.js) | Sort it: put things where they go. Most items have one right bin. A wrong bin is never a fail: it says to try another place, with a hint. Shared by laundry and grocery practice. |
| [ui-sort-board.js](../src/ui-sort-board.js) | Things on one side, places on the other: pick a thing, then pick where it goes. Works by touch, keyboard and switch. Used by Sort it, the sharing circles and the job tasks. @param {HTMLElement} host Emptied and filled. |
| [lemonade.js](../src/lemonade.js) | Lemonade stand: customers order 1 to 3 cups and pay; you hand back change by picking bills and coins. Everything is in cents. Amounts stay at or under $10. |
| [ui-games.js](../src/ui-games.js) | Memory match, Find it, Bus route puzzle, Sort it and the Lemonade stand. Each game opens in its own dialog, works by tap, mouse or keyboard, and has no timer and no score. |

### Story chapters, town events and the vet visit (`chapters`)

| File | What it is |
| --- | --- |
| [town-event-stories.js](../src/town-event-stories.js) | Two or three stories for each town event, in the engine's format. town-events.js reads them by event id. |
| [town-event-ways.js](../src/town-event-ways.js) | Two ways to go to some town events (roadmap items 757 and 760): the farmers market at a busy or a quiet hour, and the movie in the park on a dry night or in the rain. Loads with the event's own page. |
| [story-paths-chapters.js](../src/story-paths-chapters.js) | More ways each chapter can go, and choices that carry into later chapters (roadmap items 216–245). `needs`, `unless` and `when` can read a flag that an earlier chapter set, so a story that was played another way opens other doors later. |
| [chapters-more.js](../src/chapters-more.js) | Five more story series: riding the bus alone, a new friend, health, speaking up and a hospital stay (roadmap items 115–118 and 144). Same format as chapters.js, which joins them to its own list. |
| [chapters-home.js](../src/chapters-home.js) | Two story series about home: a new person on my support team, and sharing an apartment with a friend. Same format as chapters-more.js, with the other ways to go (`or`, `needs`, `unless`, `when`) written right into each step. |
| [chapters.js](../src/chapters.js) | Story series with the same people each time. Chapters are stories in the engine's format plus two optional fields: a choice can `sets` flags, and a node can show a `recall` line when an earlier choice set a flag ("Last time you asked Pat for a checklist…"). |
| [ui-chapters.js](../src/ui-chapters.js) | Story chapters, Town events, the vet visit and the Photo album. Stories play in ui-story-player.js. |

### Places in town (`mainStreet`)

| File | What it is |
| --- | --- |
| [town-memory.js](../src/town-memory.js) | People in town remember a story someone finished (roadmap item 350). It reads the endings that are already kept for "Endings I found" and saves nothing of its own. Only made-up stories are used, never My day, health or notes. |
| [ui-main-street.js](../src/ui-main-street.js) | The Main Street screen and each place's own screen. |

### Calls, texts, tone of voice and speak-up cards (`talk`)

| File | What it is |
| --- | --- |
| [phone-sims.js](../src/phone-sims.js) | Pretend phone calls, video calls, text threads and a pretend social app ("TownSquare", fictional, no real platform). All scripts are in the story engine's format. |
| [ai-partner.js](../src/ai-partner.js) | An optional on-device practice partner. A supporter turns it on. It runs only on this device (WebLLM with a small model, loaded from free CDNs); nothing is sent to a server and the chat is never saved. Replies are checked and kept short. |
| [advocacy-cards.js](../src/advocacy-cards.js) | Self-advocacy cards: a picture and a short phrase each. Mark favorites, show one big, read it aloud or print wallet-size cards. |
| [tone.js](../src/tone.js) | Tone of voice: the same words said different ways. Each item has a caption that describes the tone, so Deaf and hard-of-hearing players can play too. |
| [mixups.js](../src/mixups.js) | What to do when a message or a call goes wrong (roadmap items 681–685, 689 and 690). Each one is a few steps long. Texting shows the messages, who gets them and what isn't sent yet. Video calls shows the caption, the chat and what is on. |
| [ui-mixups.js](../src/ui-mixups.js) | When a message or a call goes wrong: the screens for mixups.js, inside Texting and Video calls. The practice phone uses `stepPractice` for its own steps, too (ui-phone-changes.js). |
| [ui-talk.js](../src/ui-talk.js) | Talking and connecting: conversations, pretend phone and video calls, texting, the TownSquare social app, tone of voice, self-advocacy cards, the talk board and the practice partner. |

### My tools (`tools`)

| File | What it is |
| --- | --- |
| [my-tools.js](../src/my-tools.js) | My tools: AccessFlow's remaining self-advocacy tools (yes/no, what hurts, how I feel, I'm stuck, change my plan, break plan, choice wheel, check in, About me, goals). Pure data and message rules; messages are shown and read aloud, never sent anywhere. |
| [ui-my-tools.js](../src/ui-my-tools.js) | My tools page: picture-first self-advocacy tools merged from AccessFlow. Messages are shown large and read aloud on request; nothing is sent. About me, goals and wheel choices are saved in this browser only. |

### Living on my own (`living`)

| File | What it is |
| --- | --- |
| [recipes.js](../src/recipes.js) | Cooking 2.0: twenty picture recipes from no-cook to stovetop. Steps have a picture, and safety steps are marked. Stove recipes always include a safety step. |
| [money2.js](../src/money2.js) | Money 2.0: a pretend ATM, paying a pretend bill and a savings jar. Pretend money only. |
| [chores.js](../src/chores.js) | Weekly chore chart: which chore on which day. Chores are My day routines. |
| [grocery-trip.js](../src/grocery-trip.js) | Groceries start to finish: one or two picture lists, a budget check with bus money set aside, shopping with a sale, a smaller bag and something sold out, paying, and putting things away. All amounts are in cents and pretend. |
| [med-routine.js](../src/med-routine.js) | Pill organizer practice with pretend medicine only ("Pill A", "Pill B"). No real drug names or doses anywhere. Practice only: follow your real medicine plan. |
| [time-skills.js](../src/time-skills.js) | Clock and calendar helpers: hand angles, times in words, and when to leave. |
| [ui-living.js](../src/ui-living.js) | Living on my own: recipes, chores, a grocery trip, a pill organizer (pretend), time skills and money 2.0. Laundry settings use the Sort it engine. |

### Goals and the supporter view (`supporter`)

| File | What it is |
| --- | --- |
| [goals.js](../src/goals.js) | Goals 2.0: 30 picture goals. Each links to the stories, routines and games that help, and shows how many times you've practiced them (from the activity log). No percentages. |
| [ui-supporter.js](../src/ui-supporter.js) | Goals 2.0 and the supporter view (behind a 3-second hold). |

### Supporter corner (`supporterCorner`)

| File | What it is |
| --- | --- |
| [supporter-tips.js](../src/supporter-tips.js) | Using PracticeWorld with someone, in ten minutes (roadmap item 188). Tips for before, during and after each kind of activity, and eight ready-made plans. One idea runs through all of it: the person chooses, and can stop. |
| [ui-supporter-corner.js](../src/ui-supporter-corner.js) | "For supporters": ten minutes together, tips for each kind of activity, and plans that fill My day and goals (roadmap item 188). |

### Careers, resume, workday and job coach (`work`)

| File | What it is |
| --- | --- |
| [careers.js](../src/careers.js) | Career explorer: 27 job cards with a workplace scene, "A day looks like…", the skills used and "Try it" links to job tracks and stories. |
| [job-shadow.js](../src/job-shadow.js) | Follow someone through a day at work before you try it (roadmap item 170). Six cards for each job, with something good and something hard in every one. What you say about it sorts the Career explorer. |
| [benefits.js](../src/benefits.js) | Work and benefits basics, in plain words, with sources. Benefits rules change every year, so every fact has an official source and the date it was checked (CI fails after 12 months). |
| [workday-sim.js](../src/workday-sim.js) | A full workday: get there, clock in, four tasks from your job track, a break, a change, asking for help and clocking out. Every step has one good choice and two others. |
| [job-coach.js](../src/job-coach.js) | Job coach mode: a supporter picks a job track and the tasks to practice; the app makes a practice set and a printable checklist for the real job (with the person's own photos). |
| [ui-work.js](../src/ui-work.js) | Work and careers: career explorer, resume builder, job application, a full workday, benefits basics, job coach mode and video modeling on My day steps. |

### A work week, applying online and following someone’s day (`workMore`)

| File | What it is |
| --- | --- |
| [work-week.js](../src/work-week.js) | Five short days in one job (roadmap item 161). What you choose changes the hours, the pay and what your supervisor says on Friday. A sick day never ends the job, and you can stop on any day and come back later. |
| [pay-basics.js](../src/pay-basics.js) | From the first-day papers to payday (roadmap item 168). Nothing here asks for a real number. The forms change every year, so this teaches the idea and links to the official page. |
| [job-site.js](../src/job-site.js) | A pretend job site: search, read, apply and hear back (roadmap item 165). Every business is made up and nothing is sent. |
| [ui-work-more.js](../src/ui-work-more.js) | A whole work week, pay from the first form to payday, applying online, and following someone through a day (roadmap items 161, 165, 168 and 170). |

### My own small business (`business`)

| File | What it is |
| --- | --- |
| [small-business.js](../src/small-business.js) | A market stall of your own (roadmap item 169). Pick something to make, buy supplies, set a price, sell on market day and count. Nothing fails: a slow day tells you what to change. All money is in cents. |
| [ui-small-business.js](../src/ui-small-business.js) | My market stall: make, price, sell, count and decide what to change (roadmap item 169). |

### Interview studio (`interview`)

| File | What it is |
| --- | --- |
| [interview-studio.js](../src/interview-studio.js) | See yourself in an interview (roadmap item 164). Clips stay on this device, in their own store. They are never synced, backed up or shown to a supporter, and are deleted after a week unless you keep them. |
| [interview.js](../src/interview.js) | Interview studio content and plain-language answer feedback. Pure data and functions; nothing is sent anywhere. |
| [ui-interview.js](../src/ui-interview.js) | Interview studio: practice questions with starters and feedback, a mock interview, and a printable strengths sheet. |

### `travelRoutes`

| File | What it is |
| --- | --- |
| [travel.js](../src/travel.js) | Travel training: a small fictional bus network with two routes, timetables and a trip planner. Pure functions. |

### Travel training (`travel`)

| File | What it is |
| --- | --- |
| [ui-travel.js](../src/ui-travel.js) | Travel training: plan a bus trip on a map, read a timetable, and practice what to do on the bus. Fictional town. |

### Money, my meeting and feelings (`practice`)

| File | What it is |
| --- | --- |
| [money.js](../src/money.js) | Money practice: paying with the next-dollar strategy, reading a fictional paystub and planning a week. Pure functions. |
| [ui-money.js](../src/ui-money.js) | Money practice: pay with dollars (next-dollar strategy), read a paystub, plan a week. Fictional money only. |
| [meeting.js](../src/meeting.js) | My meeting: plan to lead your own planning meeting (ISP or IEP) and print a one-page summary. Pure data and cleaning. |
| [ui-meeting.js](../src/ui-meeting.js) | My meeting: six short parts, saved in this browser, then a one-page summary to print or read aloud. |
| [feelings.js](../src/feelings.js) | "How do they feel?" practice: a face, a short situation, and three feelings to choose from. Pure data. |
| [ui-feelings.js](../src/ui-feelings.js) | How do they feel? Read a face and a situation, pick a feeling, then see something kind to say. |

### Videos on a step (`stepVideo`)

| File | What it is |
| --- | --- |
| [video-store.js](../src/video-store.js) | Video modeling: short videos (up to 30 seconds, 15 MB) of real tasks, attached to a My day step, with captions a supporter types. Kept on this device in IndexedDB; 200 MB in all. Record only people who agree to be filmed. |
| [ui-step-video.js](../src/ui-step-video.js) | A how-to video on a My day step: add, watch, caption and delete (item 70). |

### My day when plans change (`dayPlan`)

| File | What it is |
| --- | --- |
| [day-changes.js](../src/day-changes.js) | What someone changes in My day just for today, and the order they plan for tomorrow (roadmap items 701–707, 710 and 720). Pure rules: each function takes a day (src/day.js) and gives back the parts of it that are new. |
| [ui-day-edit.js](../src/ui-day-edit.js) | Change my day: whose schedule it is, activities to add, a form for my own activity, and Start fresh. What is changed here is for every day. It comes with My day (group "dayPlan") and draws under the button Change my day. |
| [ui-day-steps.js](../src/ui-day-steps.js) | More help with this step, on the picture steps of My day (roadmap items 711–719): look at the next step, ask for help, do a part again, keep my place, practice, my own words, hide my photos, and two steps in either order. |
| [ui-day-changes.js](../src/ui-day-changes.js) | My day when plans change (roadmap items 701–710 and 720): the window "Just for today", what it leaves on My day (what is different today, open time, a choice of two, a break that stays), a look at what came before, and the next two activities on paper. |

### The Staff practice page (`staffNotes`)

| File | What it is |
| --- | --- |
| [staff-notes.js](../src/staff-notes.js) | The Staff practice page: a short lesson with a quiz about who said what, and made-up notes to record. Rules and words only. ui-staff-notes.js draws the page. It loads when a staff member opens it. |
| [ui-staff-notes.js](../src/ui-staff-notes.js) | The Staff practice page: made-up notes to record and a short quiz. Opened from Staff. |

### Who’s playing, and a guest visit (`players`)

| File | What it is |
| --- | --- |
| [profile-tools.js](../src/profile-tools.js) | The rules behind "Who's playing?" that only that window needs (roadmap items 942 to 945): telling two players apart, changing a name or picture, a guest visit that leaves nothing behind, and what would close before a switch. Pure, so it can be tested. |
| [ui-profiles.js](../src/ui-profiles.js) | The "Who's playing?" window. Big picture buttons, no passwords. What was open before is covered and stays quiet (item 941), a switch says what would close (943), and a guest can play without leaving anything behind (944). |

### What is saved here, and backups (`saves`)

| File | What it is |
| --- | --- |
| [backup.js](../src/backup.js) | Back up and move PracticeWorld's browser-only saves (My day, My tools, avatar, course progress) as one file. Nothing is sent anywhere: the file is saved to and loaded from the person's own device. |
| [backup-check.js](../src/backup-check.js) | Looking at a backup before it is loaded (roadmap items 951 to 955): bringing back only some kinds, noticing that something here changed since the comparison, finding pictures that can't travel in the file, and saying what an old file has. |
| [ui-backup.js](../src/ui-backup.js) | Back up or move my data: one file saved to and loaded from this device. Nothing is sent anywhere. Before a file is loaded, the window says what would change, and which pictures aren't in it (backup-check.js, roadmap items 951 to 955). |
| [saved-things.js](../src/saved-things.js) | "What is saved here": every kind of thing PracticeWorld keeps in this browser, in plain words (roadmap items 245, 456 and 464). A test compares this list with every key in the code, so nothing is kept without being listed. |
| [saved-more.js](../src/saved-more.js) | What someone wants to know before they delete something (roadmap items 947 to 950): where the space goes, what stays when one kind is deleted, how to take off just one thing, and what Undo can bring back. Pure rules; ui-saved-things.js shows them. |
| [ui-saved-things.js](../src/ui-saved-things.js) | "What is saved here": whose things are here, how much room they take, and taking them off (saved-things.js, saved-more.js). Something that was deleted stays in the list with Undo next to it until the window closes, and then it is gone. |

### Setting up (`setup`)

| File | What it is |
| --- | --- |
| [share-setup.js](../src/share-setup.js) | "Set up another device": settings and My day travel in a link (#setup=…), never through a server. Stickers, notes, About me and progress stay behind. Links over 2,000 characters are refused. |
| [ui-share-setup.js](../src/ui-share-setup.js) | Make a setup link and QR code, and ask before adding a setup someone opened. |
| [setup-wizard.js](../src/setup-wizard.js) | "Who's using this?": three picture questions that set reading level, choice count and a few display options. Every combination maps to valid settings. |
| [ui-setup-wizard.js](../src/ui-setup-wizard.js) | Runs the setup questions as big picture choices. Skip keeps everything as it is. |

### The tour of the app (`tour`)

| File | What it is |
| --- | --- |
| [tour.js](../src/tour.js) | "Show me around": a short guided tour of Home. Pure step data. |
| [ui-tour.js](../src/ui-tour.js) | The guided tour overlay: highlight ring plus a small dialog with Back, Next and Skip. |

### `buildNotes`

| File | What it is |
| --- | --- |
| [build-notes.js](../src/build-notes.js) | "How it's built" notes: short callouts that explain the engineering behind a screen, each pointing at its source file and tests. {name} placeholders are filled from build-stats.json when it is available. |

### The guided visit for employers (`visit`)

| File | What it is |
| --- | --- |
| [visit.js](../src/visit.js) | "See the project in 2 minutes": eight stops for someone looking at the work, such as an employer. Each stop opens a real screen, says what it is for and how it is made, and links to the code. Pure data. |
| [ui-visit.js](../src/ui-visit.js) | Runs the guided visit. The card sits inside whatever window is open, because an open window blocks the rest of the page. |

### Optional account (`account`)

| File | What it is |
| --- | --- |
| [ui-account.js](../src/ui-account.js) | The "Account (optional)" screen. Opened from Settings and the Staff academy. It explains what an account does before anything loads, and staying signed out is always fine. |

### Demo data (`demo`)

| File | What it is |
| --- | --- |
| [demo-data.js](../src/demo-data.js) | Demo mode: a fixed, fictional sample person so a visitor can see every feature with something in it. Starting the demo sets the visitor's own saved data aside in one backup key; leaving puts it back exactly as it was. |

### Staff academy (`academy`)

| File | What it is |
| --- | --- |
| [refresher.js](../src/refresher.js) | Mix completed courses, taking one question per course before revisiting one. The caller supplies the completed subset. No prompts, seeds or answers are persisted. |
| [academy-link.js](../src/academy-link.js) | Account-free practice assignments. Only catalog ids and a known state may travel in the fragment. |
| [staff-courses-more.js](../src/staff-courses-more.js) | Twelve more staff courses: six on health and safety, six on everyday support (roadmap items 183 and 184). staff-academy.js calls add() with its own helpers, so every course has the same shape. Sources checked December 2026. |
| [staff-courses-life.js](../src/staff-courses-life.js) | Six staff courses about everyday life: money, changing staff, couples who live together, help after a scam, fire safety at home, and help with a phone or computer. staff-academy.js calls add() with its own helpers. |
| [staff-courses-care.js](../src/staff-courses-care.js) | Three staff courses about everyday support: personal care, visits to the doctor, and the support plan. staff-academy.js calls add() with its own helpers. Sources read December 23, 2026. |
| [staff-branches.js](../src/staff-branches.js) | Another way each Staff academy scenario can go (roadmap items 221–225). The person says no, a coworker disagrees, or nobody picks up the phone. Each entry adds one response and one step. Every line needs a row in staff-lang-branches.js. |
| [staff-academy.js](../src/staff-academy.js) | Staff academy: short courses for direct support professionals working with people with IDD. Each course has key points, a branching practice scene and a quick check. |
| [ethics-code.js](../src/ethics-code.js) | The nine parts of the national ethics code for direct support professionals (NADSP, revised June 2026), explained in our own words, each with a short situation. Also which part each course practices, and how courses are grouped. |
| [index.js](../src/states/index.js) | State rules index. The Staff academy picker reads this list; each state's rules (src/states/<code>.js) and translations (src/states/<code>-lang.js) load only when someone picks that state. Regions follow the U.S. Census Bureau's four regions. |
| [doc-coach.js](../src/doc-coach.js) | Documentation coach: flags judgment words in practice notes and suggests objective wording. Pure and offline. Notes are checked in memory and never stored. |
| [shift-sim.js](../src/shift-sim.js) | Five practice shifts. The original evening shift remains the default for existing callers. Pure data and scoring. Choices and notes are never stored; only a score summary is saved by the UI. |
| [practice-record.js](../src/practice-record.js) | Staff practice record: what this browser has practiced in the Staff academy. Pure. It never claims a certification. Text goes through an optional translator. |
| [course-scenes.js](../src/course-scenes.js) | Silent six-second vignettes. The course prompt supplies the full equivalent text. Paths use a 96 × 64 stage. First layer stays in place, second moves once. |
| [glossary.js](../src/glossary.js) | Plain-language staff terms. The full line is one translation key so synonyms can vary by language. |
| [ui-glossary.js](../src/ui-glossary.js) | Show the same local voice route used for staff narration. |
| [team-dashboard.js](../src/team-dashboard.js) | Local practice snapshots. Parse into fresh allowlisted objects, never merge arbitrary file fields. |
| [ui-team-dashboard.js](../src/ui-team-dashboard.js) | Supervisor data stays in this view. Files replace the previous batch, including demo data. |
| [ui-ethics.js](../src/ui-ethics.js) | The ethics code screen in the Staff academy: nine parts, one situation each, and the courses that practice it. |
| [learning-paths.js](../src/learning-paths.js) | Three ordered paths through the staff academy: the first week, the first 90 days and lead staff (roadmap item 182). Every course is in exactly one path. Progress comes from what this browser already keeps. |
| [staff-talks-more.js](../src/staff-talks-more.js) | Seven more staff talks (roadmap items 428, 431, 433, 434, 435, 438 and 451): a no in the middle of care, a guess about a talk board, a family call, too much help, a break, a person's own agenda, and coaching a new coworker. |
| [staff-talks.js](../src/staff-talks.js) | Fifteen hard conversations for staff (roadmap item 185; seven of them are in staff-talks-more.js). Each one is about a person who gets support, and that person can always be brought into it, and the best first answer can go two ways. |
| [observe.js](../src/observe.js) | Watch a short scene, then write what you saw and heard (roadmap item 186). Ten scenes of four moments each. Every moment has words for what can be seen, so the scene works without seeing it. |
| [teaching-plan.js](../src/teaching-plan.js) | Plan how to teach a skill, step by step, with help that fades (roadmap item 187). Practice only: the learners are made up, and nothing about a real person is asked for or kept. |
| [team-plan.js](../src/team-plan.js) | For supervisors: training for the next three months, a sign-in sheet and 15-minute huddles (roadmap item 190). It works from the practice files the team dashboard reads. Plans hold team codes, never names. |
| [staff-desk.js](../src/staff-desk.js) | Facts, notes and roles: seven hands-on tasks for staff (roadmap items 427, 429, 430, 432, 436, 437, 448 and 449). `sort` puts one line at a time where it belongs; `pick` fixes a note line by line; `plan` changes a plan and keeps every version. |
| [source-register.js](../src/source-register.js) | How complete each staff translation is, who has reviewed it, and a sheet for a reviewer (roadmap items 441 and 442). |
| [ui-staff-practice.js](../src/ui-staff-practice.js) | Three staff practice screens: talks (roadmap item 185), watch, then write (186) and teaching plans (187). They draw into the academy page. Notes, plans and choices stay on the screen. The one thing saved is which tools were used. |
| [ui-staff-desk.js](../src/ui-staff-desk.js) | "Facts, notes and roles" (staff-desk.js) and "Sources and reviews" (roadmap items 427–455). They draw into the academy page. Answers stay on the screen; the one thing saved is that the tool was used. |
| [ui-learning-paths.js](../src/ui-learning-paths.js) | Learning paths in the academy (roadmap item 182), and the supervisor's plan and huddles (190). A path can be sent as a link: only its id and a state travel. Plans keep team codes, never names. |
| [walk-first.js](../src/walk-first.js) | Twenty-six staff courses offer a picture trip to walk through first, making every choice yourself. When someone comes back, one question links what just happened to the way they support people. |
| [ui-staff-academy.js](../src/ui-staff-academy.js) | Staff academy dialog: course list, then Learn, Practice and Check for each course. Browser records include course ids and dates, the last refresher date, state and shift summaries. No names, answers or notes are stored. |
| [ui-staff-tools.js](../src/ui-staff-tools.js) | Staff academy tools: Note coach, Practice shift and My practice record. Notes and answers stay on screen only. Saved: course completion dates and a shift score summary. |

### Recorded stories (`storyVoice`)

| File | What it is |
| --- | --- |
| [story-voice-index.js](../src/story-voice-index.js) | Made by scripts/story-voices.js. For each story: line key, start and length in hundredths of a second. |

### Keeping things on a second device (`sync`)

| File | What it is |
| --- | --- |
| [sync.js](../src/sync.js) | "Keep my stuff on my other devices" (roadmap item 82). Off until someone signed in turns it on. Syncs the active player's My day, display settings, stickers, goals, Staff academy progress and resume. |
| [photo-sync.js](../src/photo-sync.js) | "Also save my photos" (roadmap item 198). Copies the photos on My day steps to a private folder that only this account can open, so they show up on another device. Off until someone turns it on. |

### Use without internet, and help when something can’t load (`offline`)

| File | What it is |
| --- | --- |
| [offline-kit.js](../src/offline-kit.js) | Which files an activity needs, and what to say about them when there is no internet (roadmap items 961 to 971). Pure rules; offline-help.js and ui-offline-window.js ask the service worker and show the answers. |
| [offline-help.js](../src/offline-help.js) | More help when something could not load: another activity that is saved (roadmap item 968), a newer version of the app (976 and 978), and which chapters are here (971). Nothing opens by itself. Loaded by doors.js, ui-offline.js and ui-chapters.js. |
| [ui-offline-window.js](../src/ui-offline-window.js) | The window "Use without internet": what is saved, checking or saving one activity first, how much a download needs, and the recorded voices (roadmap items 95, 961 to 965, 979 and 980). It works without internet, too. |

## State rules

`src/states/` has two files for each state and Washington, DC: the rules with their official links, and the same lines in the other three languages.

## Scripts

None of these run on the site. They build it, check it, or make lists and media.

| File | What it is |
| --- | --- |
| [access-audit.js](../scripts/access-audit.js) | A wide accessibility audit of every screen, for a person to read. Runs in the "Accessibility audit" workflow against the built site on port 8000. The tests in browser-tests/ keep what this finds from coming back; this looks for new kinds of problems. |
| [activity-list.js](../scripts/activity-list.js) | Keep the public menu and the starting points of the optional staff walks in docs/ACTIVITIES.md. Run node scripts/activity-list.js only after reviewing an intentional change. The usual generators leave this file alone. |
| [all-screens.js](../scripts/all-screens.js) | Photographs every screen, and every tab in it, for a look-over by eye. Runs in the Screenshots workflow ("Photograph every screen"). Next to the pictures it writes crowded.txt: buttons that look tight, for someone to judge. |
| [build-branches.js](../scripts/build-branches.js) | The branches of twelve practice situations, for the "Inside a story" page (branches.html), and the totals for all of them. The build writes branches.json from the same stories the app plays, so the page can't fall behind. |
| [build-pages.js](../scripts/build-pages.js) | Makes one small page for each feature in feature-pages.json: go/<id>.html (roadmap item 107). Each has its own picture and words for link previews, and one button that opens that screen in the app. No script runs on these pages. |
| [build-stats.js](../scripts/build-stats.js) | Counts what PracticeWorld contains and how it is tested, for the About page, the case study and "How it's built" notes. Deterministic: the same source gives the same numbers. |
| [build.js](../scripts/build.js) | Reproduce the static deployment and hash exactly the bytes written. Read each source asset once; no second disk read of the copied file is needed. Research, tests and documentation are intentionally excluded. |
| [bundle.js](../scripts/bundle.js) | Joins scripts for the published site. The source stays one file per topic; visitors download a few joined files. - The scripts index.html starts with become src/bundles/start-1.js to start-4.js, in the same order. |
| [character-voices.js](../scripts/character-voices.js) | Moves the characters' lines in and out of the voice recorder (scripts/character-voices.py). |
| [character-voices.py](../scripts/character-voices.py) | Natural voices for the app's characters, made with Piper in GitHub Actions only (no participant input, no paid service). |
| [clips.js](../scripts/clips.js) | Films the six short, silent clips on the About page (roadmap item 109). Runs in GitHub Actions against the built site on port 8000, right after the tour video. The list and the words are in scripts/clips.json. |
| [dark-theme.js](../scripts/dark-theme.js) | Makes the dark theme's colors from the light ones. The build writes them to dark.css, which the app downloads only when someone chooses Dark. |
| [data-map.js](../scripts/data-map.js) | Writes docs/DATA_MAP.md: everything the app keeps, what sort of data it is, and where it can go (roadmap item 456). node scripts/data-map.js tests/data-map.test.js fails when the page is out of date. |
| [demo-scenes.js](../scripts/demo-scenes.js) | The words in the tour video (roadmap item 93). case-study.html shows the same words as a transcript; tests/demo-video.test.js compares them. |
| [demo-video.js](../scripts/demo-video.js) | Films the tour video for the case study page (roadmap item 93). Runs in GitHub Actions against the built site on port 8000. The app plays inside a frame with a caption band under it, so captions never cover the app. |
| [dialogue-index.js](../scripts/dialogue-index.js) | Writes src/dialogue-index.js: which file holds each recorded line, so the app knows a recording exists before the (large) file loads. Run it after the recordings change. |
| [draw-steps.js](../scripts/draw-steps.js) | Draws the steps of a picture trip, including alternate paths, into one sheet, without a browser, and lists what is wrong with it. |
| [fetch-photos.js](../scripts/fetch-photos.js) | Finds photo candidates for the free photo pack (roadmap item 85). Runs only in the manual "Fetch photo candidates" GitHub Actions workflow. |
| [generate-dialogue.js](../scripts/generate-dialogue.js) | Development-only authored voice generation. Never run with participant input or regenerate immutable shards as part of routine maintenance. |
| [install-browsers.sh](../scripts/install-browsers.sh) | Installs the browsers a workflow needs. Ubuntu's package server is sometimes so slow that a job hangs until its own time limit, so each try has a few minutes. |
| [live-check.js](../scripts/live-check.js) | Opens the live site in a real browser and tries the parts that depend on hosting: files from jsDelivr, the recorded story voice, the service worker with the connection off, and the case study video. Reads only; it signs in to nothing. |
| [live-plan.js](../scripts/live-plan.js) | Which commit the live site should be on, for the Live site workflow. Writes `sha` and `let_go` for the next step, or nothing when there is nothing to check yet. Read-only. |
| [look.js](../scripts/look.js) | Takes the pictures someone asked for in docs/live/ask.json. For whoever builds a screen and can't open the live site. Runs in the Look workflow, on that commit by default. |
| [module-map.js](../scripts/module-map.js) | Writes docs/MODULE_MAP.md: which files load at the start, which wait for a screen, what each group needs and how big it is (roadmap items 475, 483 and 484). The budgets in scripts/budgets.json keep a group from growing without anyone noticing. |
| [module-reference.js](../scripts/module-reference.js) | Writes docs/MODULE_REFERENCE.md: what every file is for, taken from the comment at its top. So a file is explained in one place, in the file itself. Run it after adding a file or changing the comment at the top of one. node scripts/module-reference.js |
| [observe-deployment.js](../scripts/observe-deployment.js) | Confirms that the live site is serving this commit. Read-only: no deployment, sign-in or participant data. 1. Waits until src/build-info.js on the site names the expected commit. Render deploys after the checks pass. |
| [pack-pictures.py](../scripts/pack-pictures.py) | pack-pictures.py: make PNG pictures smaller without changing one pixel. The browser writes PNG files quickly and not tightly. |
| [picture-font.py](../scripts/picture-font.py) | picture-font.py: draws the app's small pictures (emoji) in one style, as a color font. Every phone draws emoji in its own way. With this font they look the same everywhere, in flat colors like the scenes. |
| [picture-list.js](../scripts/picture-list.js) | Lists every small picture (emoji) the app draws, so scripts/picture-font.py can put them all in the picture font. By hand: node scripts/picture-list.js prints the list as JSON. |
| [posters.js](../scripts/posters.js) | Shows every poster on one page, and lists the activities that don't have one yet. |
| [press-everything.js](../scripts/press-everything.js) | Opens every screen and presses every button on it, one at a time, on a phone-sized page. |
| [rule-recheck.js](../scripts/rule-recheck.js) | Yearly rule re-check (roadmap item 100). |
| [save-when-ready.sh](../scripts/save-when-ready.sh) | Saves what a workflow made (pictures, video, voices) to main, but only on top of a commit that passed its checks. Commits made here start no checks of their own, so Render deploys them at once. |
| [scenario-audit.js](../scripts/scenario-audit.js) | Bounded CI-only state traversal. Coverage is about authored fictional decisions, not participant telemetry. Chapters also start with what an earlier chapter left behind. Staff feelings affect presentation, not which choices show. |
| [scenario-catalog.js](../scripts/scenario-catalog.js) | CI-only scenario inventory. Uses the same authored exports as the app, not a hand-maintained list of IDs. Stateful adapters inspect actual forward transitions; they do not replace the participant-facing engines. |
| [scenario-paths.js](../scripts/scenario-paths.js) | Explain a blocked outcome with a shortest playable path. Follow explicit questions separately on paths that meet again. These helpers use authored choices and the same engine as the scenario ledger. They never inspect a player's history. |
| [scenario-reviews.js](../scripts/scenario-reviews.js) | Link a reviewed statement to its exact wording, and compare selected endings with their pictures and earlier decisions. Each entry names its own scope. A match cannot certify other advice, stories or pictures. |
| [screenshots.js](../scripts/screenshots.js) | Takes the screenshots used by the About page, the case study and the README. Also makes share.jpg, the picture that shows when someone shares a link to the site. |
| [search-list.js](../scripts/search-list.js) | Writes src/search-list.js: everything search can open, taken from the data modules, so opening search doesn't load every feature first. Run after adding stories, recipes, courses, jobs or places: node scripts/search-list.js |
| [search-more.js](../scripts/search-more.js) | Writes the two lists that let Find something look inside activities, taken from the data modules like search-list.js: src/search-moments.js each round of each picture trip, with the words that tell it from the others (822) src/search-people.js who is in what, and where someone is only talked about (824) Run after changing a trip, a story, a place or who is in it: node scripts/search-more.js |
| [serve.js](../scripts/serve.js) | A small local server for dist/ that compresses text the way the live site does. Used by the page speed check. |
| [smoke.js](../scripts/smoke.js) | Can the live site be reached, and does each file it starts with open? It reads only, and doesn't say which commit is live. |
| [speech_check.py](../scripts/speech_check.py) | Turns written lines into spoken words, and compares what was said with what a recognizer heard. Used by both voice recorders. |
| [speed-report.js](../scripts/speed-report.js) | Prints the main numbers from Lighthouse result files as a table for the Actions summary. |
| [startup-report.js](../scripts/startup-report.js) | How long Home takes on a slow phone, over and over, how long it is from a tap to the first choice, and how much of the page one tap redraws (roadmap items 475, 476 and 479). |
| [story-list.js](../scripts/story-list.js) | Writes src/story-list.js: each story's id and title by group. Home, links and search need the titles before the stories themselves are loaded. Run after adding or renaming a story: node scripts/story-list.js |
| [story-manifest.js](../scripts/story-manifest.js) | Writes docs/STORY_MANIFEST.md: for each story, its length, places, people, talk board page, hands-on activity, picture steps for My day, follow-up and whether it has recorded voices (roadmap item 214). |
| [story-packs.js](../scripts/story-packs.js) | Splits the practice stories for the published site. The source keeps them in src/stories-*.js and src/job-community.js, with more ways to go in src/story-paths-*.js. Visitors get an index of all of them, and the words of one group at a time. |
| [story-voices.js](../scripts/story-voices.js) | Lists the story lines that get recorded narration (roadmap item 93) and builds the index the app reads. |
| [story-voices.py](../scripts/story-voices.py) | Records story narration with Piper and checks every line by transcribing it back (roadmap item 93). Runs in GitHub Actions only. |
| [styles.js](../scripts/styles.js) | The app's styles are split by subject in styles/. The build joins them into one style.css, in the order of their numbers, so visitors download one file. A folder without styles/ keeps its own style.css (used by the build tests). |
| [trip-timing.js](../scripts/trip-timing.js) | Time a fictional Karaoke night from Find something, through Talk and back, then through all three rounds. The expected words and buttons come from the trip rules. Never read a message or measure a real person's session. |
| [ux-count.js](../scripts/ux-count.js) | Counts how much each screen asks of someone, on a phone and on a laptop: how many choices there are, how many of them show before scrolling, how many screens long the page is and how many words it has. |
