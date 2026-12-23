# Source inventory

For the December 21 Staff Academy additions see the [Phase 8 module map and data boundaries](../PHASE_8_HANDOFF.md#code-map-and-behavior).

The earlier inventory below groups modules by ownership. Domain and UI contracts are explained in [architecture](../ARCHITECTURE.md). All paths are relative to the repository root.

## Shell and shared UI

- [app.js](../../src/app.js) — Owns global session variables, shell DOM helpers, home/reset, mode dispatch, venue return and legacy DSP/Communication Lab rendering. `browseSection(id,title,...nodes)` wraps a home-screen catalog group in a collapsible, remembered-state `<details>` (open by default; folded state keyed per-group in `localStorage` under `practiceworld.catalogOpen.<id>`); the home-screen "Fold all groups closed"/"Open all groups" controls just set every such `<details>`'s `open` property directly, which fires each section's own listener and persists the result the same way as folding one group by hand.
- [scene-maker.js](../../src/scene-maker.js) — The picture maker: a place, a season, people and things in nine spots, the picture in words, and what is kept (items 421 and 425).
- [source-register.js](../../src/source-register.js) — How complete each staff translation is, who has reviewed it, and a sheet for a reviewer (items 441 and 442).
- [staff-desk.js](../../src/staff-desk.js) — Facts, notes and roles: seven hands-on tasks for staff (items 427–449).
- [staff-lang-support.js](../../src/staff-lang-support.js) — Staff text in three languages for the seven newer talks, the course follow-ups, the tasks and the shift results.
- [staff-lang-care.js](../../src/staff-lang-care.js) — Spanish, Brazilian Portuguese and Haitian Creole rows for staff-courses-care.js. Needs native-speaker review.
- [staff-lang-life.js](../../src/staff-lang-life.js) — Spanish, Brazilian Portuguese and Haitian Creole rows for staff-courses-life.js. Needs native-speaker review.
- [staff-talks-more.js](../../src/staff-talks-more.js) — Seven more staff talks: a no during care, a talk board, a family call, too much help, a break, someone’s own agenda and coaching.
- [story-extras.js](../../src/story-extras.js) — How long a story is, a start in the middle, what each choice takes, who helped, and the journal of endings.
- [ui-comfort.js](../../src/ui-comfort.js) — Try a look before keeping it, and check the voice (items 277 and 318). Loads when opened.
- [ui-say-it.js](../../src/ui-say-it.js) — Answer in your own words: typed, spoken or from the talk board. Stories and pretend talks share it.
- [ui-scene-maker.js](../../src/ui-scene-maker.js) — The picture maker’s screens, and the PNG file made on the device (items 421 and 425).
- [ui-staff-desk.js](../../src/ui-staff-desk.js) — The screens for facts, notes and roles, and for sources and reviews.
- [ui-sticker-book.js](../../src/ui-sticker-book.js) — The sticker book itself. It loads when someone opens it.
- [ui-utils.js](../../src/ui-utils.js) — Pure scan next-control selection, message command enabled state and per-traversal visibility caching; browser-only authored speech button and action-focus recovery helpers.
- [visual.js](../../src/visual.js) — Shared authored illustrations and action decoration; accessible names remain native text.
- [ui-cartoon.js](../../src/ui-cartoon.js) — Cartoon stickers, Morgan portrait, scenic welcome and visual tiles.
- [ui-character.js](../../src/ui-character.js) — Shared character illustration, player appearance projection, repair controls and location preview.
- [places-outdoors.js](../../src/places-outdoors.js) — Street, bus stop, park, garden and yard for every hour and season. Pure SVG strings.
- [places-art.js](../../src/places-art.js) — Indoor places, setting names and the shared `placeArt.draw`. Windows show the same hour and season.
- [hobby-art.js](../../src/hobby-art.js) — Lake, golf, music, gallery, wardrobe, pets, art studio, bowling lane and town square. Each scene is drawn from the activity's state. Pure, with a back and a front so people stand in between.
- [ui-hobby.js](../../src/ui-hobby.js) — Puts people and pets into hobby scenes, ties the fishing line to the rod and fills the mirror.
- [character-props.js](../../src/character-props.js) — What people do with their hands: wave, or hold something that suits the place. People whose hands are full (talk device, board) keep them free.
- [ui-picture-tiles.js](../../src/ui-picture-tiles.js) — Turns a button into a picture tile and keeps its name and action. Scenes are drawn when they come near the screen.
- [dailyart.js](../../src/dailyart.js) — Decorative illustrations for daily skills.
- [skillroom.js](../../src/skillroom.js) — Interactive room scenes and disposable object transfer effects.

## Conversation and staff practice

- [data.js](../../src/data.js) — Authored DSP scenario definitions and vocabulary.
- [engine.js](../../src/engine.js) — Branching scenario start/select, graph validation and path checks.
- [life.js](../../src/life.js) — Seeded role-specific events, opening and follow-up choices, bounded replies and repair.
- [character.js](../../src/character.js) — Shared authored-choice normalization, rule-based communication intent parsing and response selection.
- [contextplay.js](../../src/contextplay.js) — Location-dependent encounters, role validation and contextual reply transitions.
- [learner-dialogue.js](../../src/learner-dialogue.js) — Small authored learner graphs; node is character speech, edge is player response.
- [adventures.js](../../src/adventures.js) — Everyday scenario choices, feedback, skip, pause and reset.
- [ui-life.js](../../src/ui-life.js) — Character speech, role labels, choice/text/AAC controls.
- [ui-learner.js](../../src/ui-learner.js) — Simplified learner hub, guided conversations and optional extra activities.

## Town and spatial play

- [explore.js](../../src/explore.js) — Town/residence graph, connected movement and encounter selection.
- [spatial.js](../../src/spatial.js) — Room tile geometry, collision constraints and path/movement helpers.
- [downtown.js](../../src/downtown.js) — Discrete street positions, entrances, invitation and pause state.
- [roomplay.js](../../src/roomplay.js) — Carrying, placing and role-sensitive room interactions; avatar outfit projection.
- [roomview.js](../../src/roomview.js) — Perspective projection of authored rooms and objects.
- [sceneplay.js](../../src/sceneplay.js) — Context-sensitive scene interaction and consent boundaries.
- [ui-explore.js](../../src/ui-explore.js) — Map and room renderer, movement controls, venues and contextual encounters.
- [ui-downtown.js](../../src/ui-downtown.js) — Illustrated street, optional movement animation, recreation center and furniture illustrations.
- [ui-roomview.js](../../src/ui-roomview.js) — Perspective room UI and native interactive targets.

## Everyday and workplace

- [activities.js](../../src/activities.js) — Activity choices, message board vocabulary and bounded custom words.
- [daily.js](../../src/daily.js) — Laundry, tidy, shopping, travel and routine transitions.
- [kitchen.js](../../src/kitchen.js) — Prepared ingredient recipe state and transitions.
- [skillplay.js](../../src/skillplay.js) — Hands-on object state, shared domain transitions and contextual helpers.
- [followup.js](../../src/followup.js) — Optional folding and unpacking after supported completed activities.
- [ui-workplace.js](../../src/ui-workplace.js) — The "Hands-on practice" screen: tasks, a message board, two-button scanning, own words.
- [ui-skills.js](../../src/ui-skills.js) — Kitchen/daily activities, hands-on mode, help and return caching.
- [ui-followup.js](../../src/ui-followup.js) — Optional follow-up room stations and transfer UI.

## Personal and recreational play

- [avatar.js](../../src/avatar.js) — Eight appearance category definitions, validation, color lookup and opt-in local storage.
- [ui-avatar.js](../../src/ui-avatar.js) — Draft editor, preview, category choices, apply/cancel and optional remember/forget.
- [personal-world.js](../../src/personal-world.js) — Shared wallet, order history, decorations, six placement zones, garden, bowling, pet, souvenirs and memories.
- [town-leisure.js](../../src/town-leisure.js) — Loads when one is picked (group `leisure`). Earlier café/store/picnic/furnishing selection, held item, review, dining and guidance.
- [recreation.js](../../src/recreation.js) — Bus, golf, fishing, melody, photos, art gallery, accessories and access preferences.
- [ui-recreation.js](../../src/ui-recreation.js) — Illustrated recreation, local note playback, optional hints; access preferences open as a modal `<dialog>` (same pattern as Audio settings), not an inline panel.
- [cafe-play.js](../../src/cafe-play.js) — Free snack layers, optional drinks, independent bounded serving history.
- [ui-cafe-play.js](../../src/ui-cafe-play.js) — Loaded when first opened. Interactive ingredient and drink art, plate and serving collection. (Plant art is in `ui-personal.js`.)
- [market-play.js](../../src/market-play.js) — Basket, pantry, bag, picnic history, pet interactions and transactional checkout.
- [ui-market-play.js](../../src/ui-market-play.js) — Shelf, basket, cupboard, picnic and companion UI; invokes wallet and pet synchronization.

## Audio

- [audio.js](../../src/audio.js) — Local narration and private draft routes, spoken scan, cancellation and audio diagnostics.
- [skillsound.js](../../src/skillsound.js) — Optional local activity sounds and cancellation.
- [dialogue-bank.js](../../src/dialogue-bank.js) — Exact authored character/text recording lookup.
- [recorded-voice.js](../../src/recorded-voice.js) — Cancellable recorded media playback and fixed-sample diagnostic.

## Extracted feature renderers

- [ui-adventure.js](../../src/ui-adventure.js) — current authored adventure step, response selection, optional feedback and pause/exit; reads shell adventure state.
- [ui-leisure.js](../../src/ui-leisure.js) — cached venue entry, object selection and placement, purchase review, shared-wallet debit and optional dining.
- [ui-personal.js](../../src/ui-personal.js) — apartment, garden, bowling, creative studio, pet lounge, events and memories; shared personal state and optional visual effects.
- [ui-aac.js](../../src/ui-aac.js) — install, reset and render shared AAC outside replaceable screen; temporary word composition, local speech, voluntary break and close. Renders as a modal `<dialog>` (same pattern as Audio settings), so the background screen is inert while it's open.

## Generated recordings
- [src/dialogue-clips-0.js](../../src/dialogue-clips-0.js) — generated authored recording shard; preserve exact bytes.
- [src/dialogue-clips-1.js](../../src/dialogue-clips-1.js) — generated authored recording shard; preserve exact bytes.
- [src/dialogue-clips-2.js](../../src/dialogue-clips-2.js) — generated authored recording shard; preserve exact bytes.
- [src/dialogue-clips-3.js](../../src/dialogue-clips-3.js) — generated authored recording shard; preserve exact bytes.
- [src/dialogue-clips-4.js](../../src/dialogue-clips-4.js) — generated authored recording shard; preserve exact bytes.
- [src/dialogue-clips-5.js](../../src/dialogue-clips-5.js) — generated authored recording shard; preserve exact bytes.
- [src/dialogue-clips-6.js](../../src/dialogue-clips-6.js) — generated authored recording shard; preserve exact bytes.
- [src/dialogue-clips-7.js](../../src/dialogue-clips-7.js) — generated authored recording shard; preserve exact bytes.
- [src/dialogue-extra-0.js](../../src/dialogue-extra-0.js) — generated authored recording shard; preserve exact bytes.
- [src/dialogue-extra-1.js](../../src/dialogue-extra-1.js) — generated authored recording shard; preserve exact bytes.
- [src/dialogue-extra-2.js](../../src/dialogue-extra-2.js) — generated authored recording shard; preserve exact bytes.
- [src/dialogue-extra-3.js](../../src/dialogue-extra-3.js) — generated authored recording shard; preserve exact bytes.

## Entry, styling, tooling
- [index.html](../../index.html): shell and explicit script load order.
- [styles/](../../styles): nine style files by subject, applied in the order of their numbers. `scripts/styles.js` joins them into one `style.css` for visitors.
- [scripts/build.js](../../scripts/build.js): deterministic static copy and hash manifest.
- [scripts/live-plan.js](../../scripts/live-plan.js): which commit the live site should be on, for the Live site workflow.
- [scripts/observe-deployment.js](../../scripts/observe-deployment.js): read-only public asset check.
- [scripts/smoke.js](../../scripts/smoke.js): reachability check.
- [scripts/generate-dialogue.js](../../scripts/generate-dialogue.js): the older generator; it decided which character lines to record. The recordings now come from the "Character voices" workflow.
- [scripts/character-voices.py](../../scripts/character-voices.py), [.js](../../scripts/character-voices.js): records the characters' lines with Piper voices, listens back with a speech recognizer and keeps the clearest take. Voices and licenses are in credits.html.
- [scripts/screenshots.js](../../scripts/screenshots.js): the pictures on the About page and the link preview.
- [workflows](../../.github/workflows): test, deployment observation, voice generation and isolated research.
- [tests](../../tests), [browser-tests](../../browser-tests): Node and Playwright regressions.
- [research](../../research): isolated Flite candidate and notices, not production assets.

## Access and offline (Phase 10)

| Module | Role |
|---|---|
| src/scanner.js | Switch scanning and dwell. `scanKit` is pure; `practiceScanner` finds controls on the open screen and paints the highlight. |
| src/shortcuts.js | One-key shortcuts. `shortcutKit.match` decides; the list dialog has the off switch. |
| src/keep-place.js | After a redraw, keeps the focus on the control that was used and says what changed. `match` and `news` are pure. |
| src/story-voice.js | Plays recorded story lines found by a hash of their words. Falls back to device speech. |
| src/story-voice-index.js | Generated line positions. Loaded on demand. Do not edit by hand. |
| src/ui-offline.js, src/pwa.js, sw.js | Offline note, saving in the background and the voice download. |

## Features added since item 20

One line from the top of each file. Most of these load only when someone opens them (`src/loader.js`).

- [aac-boards.js](../../src/aac-boards.js) — The words on the Talk board: about 60 core words colored by word type (a modified Fitzgerald key), quick words, feelings, senses, whole phrases, phrases for places, and boards people make themselves.
- [academy-link.js](../../src/academy-link.js) — Account-free practice assignments.
- [account.js](../../src/account.js) — Optional accounts (roadmap item 81).
- [acting.js](../../src/acting.js) — Faces and hands that match the words (roadmap item 125).
- [kit.js](../../src/kit.js) — The rules behind the hands-on activities: sort, put away, read a paper, make a card, compare, one thing at a time, and fix a full day.
- [kits-home.js](../../src/kits-home.js) — Eleven hands-on activities for running my home.
- [kits-town.js](../../src/kits-town.js) — Fourteen hands-on activities for trips, events, the library, voting plans and speaking up.
- [kits-people.js](../../src/kits-people.js) — Twelve hands-on activities for invitations, greetings, dates, feelings and remembering someone.
- [kits-health.js](../../src/kits-health.js) — Ten hands-on activities for health visits: questions, letters, privacy, labels, going home and allergies.
- [kits-work.js](../../src/kits-work.js) — Ten hands-on activities for work and money: three jobs, a job form, shifts, a payslip, a month of money and leaving well.
- [kits-phone.js](../../src/kits-phone.js) — Fifteen hands-on activities for phones: an inbox, callers, permissions, sign-in help, a pretend settings screen and a plan for a lost phone.
- [kits-support.js](../../src/kits-support.js) — Seven hands-on activities for living with someone and working with support staff.
- [kits-choice.js](../../src/kits-choice.js) — Hands-on activities for adult decisions: who decides, papers to sign, paying later, an animal, getting around.
- [skills-tried.js](../../src/skills-tried.js) — What someone practiced in work stories, in interview words.
- [ui-skills-tried.js](../../src/ui-skills-tried.js) — The page for it: leave things out, read it, print it.
- [kit-areas.js](../../src/kit-areas.js) — All hands-on activities in one list.
- [ui-kits.js](../../src/ui-kits.js) — The window for hands-on activities.
- [stories-outings.js](../../src/stories-outings.js) — Fourteen stories about trips and joining in: closed stops, buses, rides, events, the library, helping, voting and weather.
- [town-memory.js](../../src/town-memory.js) — What people in town remember about a finished story.
- [stories-together.js](../../src/stories-together.js) — Twelve stories about getting along: invitations, a changed mind, space, dates, breaking up, family, bullying, helping a friend and loss.
- [stories-care.js](../../src/stories-care.js) — Eleven stories about health visits: asking, moving a visit, privacy, the hospital, the pharmacy, the dentist and a food allergy.
- [stories-working.js](../../src/stories-working.js) — Nine stories from the job: a private question, shifts, the first week, changes, mistakes, two people at once, a coach, a refund and leaving.
- [stories-digital.js](../../src/stories-digital.js) — Eleven phone and online stories: a new number, locked out, subscriptions, a cheap shop, group photos, AI answers, a slow phone and a lost one.
- [stories-years.js](../../src/stories-years.js) — Sixteen stories about getting older and about living with someone.
- [stories-support.js](../../src/stories-support.js) — Sixteen stories about being the one who helps, and about support staff.
- [stories-messages.js](../../src/stories-messages.js) — Seven stories about messages, screens and talk apps that go wrong.
- [stories-morejobs.js](../../src/stories-morejobs.js) — Six more job tracks (bakery, café, theater, child care, delivery, scanning) and work that fits me.
- [stories-choices.js](../../src/stories-choices.js) — My life, my choice: twelve stories about things adults decide for themselves.
- [stories-living.js](../../src/stories-living.js) — Eleven stories about running my home: shopping, a receipt, meals, mail, repairs, chores, a full day and help with care.
- [stories-understood.js](../../src/stories-understood.js) — Seven stories about being understood: say it again, show it, take your time, or stop a talk.
- [story-map.js](../../src/story-map.js) — Lays out the branches of a story as rows of dots and endings (roadmap item 229).
- [story-places.js](../../src/story-places.js) — Saves a place in a story when someone asks for it, and opens it again (roadmap items 231, 232 and 234).
- [staff-branches.js](../../src/staff-branches.js) — Another way the shorter Staff academy scenarios can go. Its lines are translated in [staff-lang-branches.js](../../src/staff-lang-branches.js) (roadmap items 221–225).
- [story-paths.js](../../src/story-paths.js) — Adds more ways a short story can go. The branches are in [story-paths-life.js](../../src/story-paths-life.js), [-places.js](../../src/story-paths-places.js), [-work.js](../../src/story-paths-work.js), [-jobs.js](../../src/story-paths-jobs.js), [-care.js](../../src/story-paths-care.js), [-more.js](../../src/story-paths-more.js) and, for chapters and calls, [-chapters.js](../../src/story-paths-chapters.js) and [-phone.js](../../src/story-paths-phone.js) (roadmap items 216–230).
- [activity-log.js](../../src/activity-log.js) — What was practiced, for the supporter view and goals: {date, type, id, group} for each practice event, newest last, at most 1,000 entries per player.
- [advocacy-cards.js](../../src/advocacy-cards.js) — Self-advocacy cards: a picture and a short phrase each.
- [ai-partner.js](../../src/ai-partner.js) — An optional on-device practice partner.
- [ai-smarts.js](../../src/ai-smarts.js) — AI helpers and fake pictures (roadmap item 139).
- [album.js](../../src/album.js) — The photo album saves fun moments as descriptions, not pictures: {key, setting, cast, caption, date}.
- [apartment.js](../../src/apartment.js) — My apartment (roadmap item 124): four rooms, what can be changed in each, and the pictures.
- [backup.js](../../src/backup.js) — Back up and move PracticeWorld's browser-only saves (My day, My tools, avatar, course progress) as one file.
- [bank-app.js](../../src/bank-app.js) — A pretend bank app (roadmap item 137).
- [benefits.js](../../src/benefits.js) — Work and benefits basics, in plain words, with sources.
- [body-map.js](../../src/body-map.js) — Show where it hurts (roadmap item 141): body areas, words for a feeling, and a card to show.
- [build-notes.js](../../src/build-notes.js) — "How it's built" notes: short callouts that explain the engineering behind a screen, each pointing at its source file and tests. {name} placeholders are filled from build-stats.json when it is available.
- [calm-plan.js](../../src/calm-plan.js) — My calm plan (roadmap item 148).
- [careers.js](../../src/careers.js) — Career explorer: 22 job cards with a workplace scene, "A day looks like…", the skills used and "Try it" links to job tracks and stories.
- [celebrations.js](../../src/celebrations.js) — What I celebrate (roadmap item 158).
- [chapters-home.js](../../src/chapters-home.js) — Two story series about home: a new person on my support team, and sharing an apartment with a friend.
- [chapters-more.js](../../src/chapters-more.js) — Five more story series: riding the bus alone, a new friend, health, speaking up and a hospital stay (roadmap items 115–118 and 144).
- [chapters.js](../../src/chapters.js) — Story series with the same people each time.
- [chores.js](../../src/chores.js) — Weekly chore chart: which chore on which day.
- [come-back.js](../../src/come-back.js) — Practice comes back later (roadmap item 119).
- [comic.js](../../src/comic.js) — A comic of up to six boxes (roadmap item 178): a place, one or two people with a face and something to do, what they say, and a line under the box.
- [convo.js](../../src/convo.js) — Longer conversations (10–20 turns) with cues like "Your turn", "Listen" and "They changed the topic".
- [cook-along.js](../../src/cook-along.js) — Turns a recipe into things to do in a kitchen on screen: get out, wash, cut, stir, wait, serve (roadmap item 176).
- [course-scenes.js](../../src/course-scenes.js) — Silent six-second vignettes.
- [daily-surprise.js](../../src/daily-surprise.js) — One small thing for each day (roadmap item 179): a joke, a picture riddle, a question to ask someone, something small to do, a clapping pattern or a fact.
- [decide.js](../../src/decide.js) — Help me decide (roadmap item 153).
- [deep-link.js](../../src/deep-link.js) — Links that open the app straight to one screen, so a visitor can be pointed at the best parts: #go=story:bus-late, #go=place:cafe, #go=game:garden, #go=course:seizure, #go=page:staff, #go=demo, #go=tour, #go=visit.
- [demo-data.js](../../src/demo-data.js) — Demo mode: a fixed, fictional sample person so a visitor can see every feature with something in it.
- [display.js](../../src/display.js) — Look-and-feel settings and the supporter setup lock, saved in this browser.
- [doc-coach.js](../../src/doc-coach.js) — Documentation coach: flags judgment words in practice notes and suggests objective wording.
- [doors.js](../../src/doors.js) — The first load holds only a door for each big feature.
- [ethics-code.js](../../src/ethics-code.js) — The nine parts of the national ethics code for direct support professionals (NADSP, revised June 2026), explained in our own words, each with a short situation.
- [events.js](../../src/events.js) — A tiny publish/subscribe hub.
- [feelings.js](../../src/feelings.js) — "How do they feel?" practice: a face, a short situation, and three feelings to choose from.
- [fix-it.js](../../src/fix-it.js) — Common phone problems, one step at a time, and settings that make a phone easier (roadmap item 134).
- [food-labels.js](../../src/food-labels.js) — Reading a food label (roadmap item 145): is my allergy in it, is it still good, how do I store it and how long do I cook it?
- [front-door.js](../../src/front-door.js) — Front door: who is visiting, and where they land.
- [game-find.js](../../src/game-find.js) — Find it: a busy scene and a short picture list.
- [game-memory.js](../../src/game-memory.js) — Memory match: find pairs of town pictures.
- [game-route.js](../../src/game-route.js) — Bus route puzzle: lay road on a small town grid to connect home (H) to a place (D).
- [game-sort.js](../../src/game-sort.js) — Sort it: put things where they go.
- [garden.js](../../src/garden.js) — A garden that grows between visits (roadmap item 177).
- [glossary.js](../../src/glossary.js) — Plain-language staff terms.
- [goals.js](../../src/goals.js) — Goals 2.0: 30 picture goals.
- [grocery-trip.js](../../src/grocery-trip.js) — Groceries start to finish: a picture list, a budget check, shopping, paying and putting things away.
- [guide.js](../../src/guide.js) — Gus, the town guide: tips and what's new.
- [health-cards.js](../../src/health-cards.js) — A card for a visit and a card for the hospital (roadmap item 142).
- [home-choice.js](../../src/home-choice.js) — Three places to live, and what matters to me (roadmap item 159).
- [i18n.js](../../src/i18n.js) — Staff language: Spanish, Portuguese (Brazil) and Haitian Creole for the Staff academy.
- [interests.js](../../src/interests.js) — Favorite things.
- [interview-studio.js](../../src/interview-studio.js) — See yourself in an interview (roadmap item 164).
- [interview.js](../../src/interview.js) — Interview studio content and plain-language answer feedback.
- [jigsaw.js](../../src/jigsaw.js) — Cuts a picture into pieces that fit back together (roadmap item 173).
- [job-application.js](../../src/job-application.js) — A pretend online job application.
- [job-coach.js](../../src/job-coach.js) — Job coach mode: a supporter picks a job track and the tasks to practice; the app makes a practice set and a printable checklist for the real job (with the person's own photos).
- [job-community.js](../../src/job-community.js) — Work and community practice: short branching scenarios for adults with IDD.
- [job-shadow.js](../../src/job-shadow.js) — Follow someone through a day at work before you try it (roadmap item 170).
- [job-site.js](../../src/job-site.js) — A pretend job site: search, read, apply and hear back (roadmap item 165).
- [job-tasks.js](../../src/job-tasks.js) — Hands-on job tasks (roadmap items 162 and 163).
- [keep-place.js](../../src/keep-place.js) — When a screen is drawn again after an action, the keyboard, screen reader and switch highlight stay on the control that was used, and what changed is said out loud.
- [learning-paths.js](../../src/learning-paths.js) — Three ordered paths through the staff academy: the first week, the first 90 days and lead staff (roadmap item 182).
- [lemonade.js](../../src/lemonade.js) — Lemonade stand: customers order 1 to 3 cups and pay; you hand back change by picking bills and coins.
- [lessons.js](../../src/lessons.js) — Fictional practice only.
- [letter-builder.js](../../src/letter-builder.js) — Build a short letter from pictures and sentence starters (roadmap items 160 and 166).
- [link-code.js](../../src/link-code.js) — Packs a small object into the part of a link after "#", which browsers don't send to the server. "z." is compressed, "b." is plain.
- [loader.js](../../src/loader.js) — On-demand script loading.
- [med-routine.js](../../src/med-routine.js) — Pill organizer practice with pretend medicine only ("Pill A", "Pill B").
- [meeting.js](../../src/meeting.js) — My meeting: plan to lead your own planning meeting (ISP or IEP) and print a one-page summary.
- [money.js](../../src/money.js) — Money practice: paying with the next-dollar strategy, reading a fictional paystub and planning a week.
- [money2.js](../../src/money2.js) — Money 2.0: a pretend ATM, paying a pretend bill and a savings jar.
- [movement.js](../../src/movement.js) — Sixteen friendly moves (roadmap item 146).
- [my-stories.js](../../src/my-stories.js) — "My stories": a list, notes to oneself, and two ways of one story side by side.
- [music-maker.js](../../src/music-maker.js) — A song is six sounds over eight beats (roadmap item 171).
- [my-tools.js](../../src/my-tools.js) — My tools: AccessFlow's remaining self-advocacy tools (yes/no, what hurts, how I feel, I'm stuck, change my plan, break plan, choice wheel, check in, About me, goals).
- [observe.js](../../src/observe.js) — Watch a short scene, then write what you saw and heard (roadmap item 186).
- [online-shop.js](../../src/online-shop.js) — A pretend online shop (roadmap item 135): compare, read reviews, check the total, and send something back.
- [paint.js](../../src/paint.js) — The paint studio (roadmap item 172).
- [pay-basics.js](../../src/pay-basics.js) — From the first-day papers to payday (roadmap item 168).
- [pay-list.js](../../src/pay-list.js) — "What I pay for": free trials and subscriptions (roadmap item 136).
- [pet-care.js](../../src/pet-care.js) — Pets 2.0: your companion grows (young, grown, older) as you care for it on different days, learns tricks through play, has a vet visit story and can come along on outings.
- [pet-school.js](../../src/pet-school.js) — Teach a pet at its own pace (roadmap item 180).
- [phone-sims.js](../../src/phone-sims.js) — Pretend phone calls, video calls, text threads and a pretend social app ("TownSquare", fictional, no real platform).
- [photo-pack.js](../../src/photo-pack.js) — "Show real photos" (roadmap item 85): a free photo beside the drawing of a place, off by default.
- [photo-store.js](../../src/photo-store.js) — The person's own photos, kept on this device in IndexedDB.
- [photo-sync.js](../../src/photo-sync.js) — "Also save my photos" (roadmap item 198).
- [place-sounds.js](../../src/place-sounds.js) — What each place sounds like, and how loud (roadmap item 130).
- [practice-paths.js](../../src/practice-paths.js) — Another way the first step can go in "Practice real situations" and role practice.
- [practice-phone.js](../../src/practice-phone.js) — The practice phone (roadmap item 131): its apps, and small messages that arrive.
- [practice-record.js](../../src/practice-record.js) — Staff practice record: what this browser has practiced in the Staff academy.
- [practice-tools.js](../../src/practice-tools.js) — Fictional props.
- [profiles.js](../../src/profiles.js) — Several players on one device.
- [pwa.js](../../src/pwa.js) — Offline support and "Install as an app".
- [quiet-space.js](../../src/quiet-space.js) — Calm things to look at in Quiet space (roadmap item 150). frame(kind, seconds) returns simple shapes on a 100 by 60 picture, so the same moment always looks the same and can be held still.
- [read-highlight.js](../../src/read-highlight.js) — Read text aloud and highlight each word on screen as it is spoken, when the device's voice reports word positions.
- [reading.js](../../src/reading.js) — Reading level and choice count for stories. - Pictures first: big pictures, one short line, and screens are read aloud on their own. - Short: one sentence.
- [recent.js](../../src/recent.js) — "Do it again" on Home: the last three things someone practiced, newest first.
- [recipes.js](../../src/recipes.js) — Cooking 2.0: twenty picture recipes from no-cook to stovetop.
- [refresher.js](../../src/refresher.js) — Mix completed courses, taking one question per course before revisiting one.
- [resume.js](../../src/resume.js) — A simple picture resume.
- [ride-booking.js](../../src/ride-booking.js) — Booking a door-to-door ride (roadmap item 128).
- [role-practice.js](../../src/role-practice.js) — Parallel perspectives on fictional situations.
- [saved-things.js](../../src/saved-things.js) — "What is saved here": every kind of thing kept in the browser, in plain words.
- [say-it.js](../../src/say-it.js) — "Say it my way": matches what someone typed, built or said to the closest choice in a story (roadmap item 114).
- [scam-check.js](../../src/scam-check.js) — Real or scam? (roadmap item 133).
- [scanner.js](../../src/scanner.js) — Switch scanning and dwell (roadmap item 91), for people who use one or two switches, a head mouse or eye gaze.
- [search-index.js](../../src/search-index.js) — Finds activities by everyday words.
- [settings-registry.js](../../src/settings-registry.js) — Extra settings that features add to Play preferences, and the group each one goes under.
- [setup-wizard.js](../../src/setup-wizard.js) — "Who's using this?": three picture questions that set reading level, choice count and a few display options.
- [share-setup.js](../../src/share-setup.js) — "Set up another device": settings and My day travel in a link (#setup=…), never through a server.
- [sharing-circles.js](../../src/sharing-circles.js) — What I share, and who sees it (roadmap item 140).
- [shift-sim.js](../../src/shift-sim.js) — Five practice shifts.
- [shortcuts.js](../../src/shortcuts.js) — One-key shortcuts (roadmap item 92).
- [sign-in-practice.js](../../src/sign-in-practice.js) — Passwords and sign-in codes (roadmap item 132).
- [sky.js](../../src/sky.js) — Time of day and season for outdoor scenes.
- [small-business.js](../../src/small-business.js) — A market stall of your own (roadmap item 169).
- [sound-fx.js](../../src/sound-fx.js) — Gentle interface and place sounds made with the Web Audio API: no sound files, nothing to download.
- [staff-academy.js](../../src/staff-academy.js) — Staff academy: short courses for direct support professionals working with people with IDD.
- [staff-courses-more.js](../../src/staff-courses-more.js) — Twelve more staff courses: six on health and safety, six on everyday support (roadmap items 183 and 184).
- [staff-courses-care.js](../../src/staff-courses-care.js) — Three staff courses: personal care, doctor visits, and the support plan.
- [staff-courses-life.js](../../src/staff-courses-life.js) — Three staff courses: helping with money, when staff change, and couples who live together.
- `staff-lang-*.js` — Staff text in four languages, one row for each line: English, Spanish, Portuguese, Haitian Creole. Pending review by fluent speakers.
- [staff-talks.js](../../src/staff-talks.js) — Fifteen hard conversations for staff (roadmap item 185).
- [stickers.js](../../src/stickers.js) — The sticker book.
- [stories-health.js](../../src/stories-health.js) — Stories about new health visits, feeling well, and loss (roadmap items 143, 147, 148 and 149).
- [stories-jobs.js](../../src/stories-jobs.js) — Five more job tracks, and stories about moving up and moving on (roadmap items 163 and 167).
- [stories-online.js](../../src/stories-online.js) — Stories about phones, passwords, money online, sharing and AI (roadmap items 132, 136, 139 and 140).
- [stories-people.js](../../src/stories-people.js) — Stories about dating and consent, bullying, police and first responders, family, and choosing a home (roadmap items 154–157 and 159).
- [stories-town.js](../../src/stories-town.js) — Stories for the bank, the thrift store, the train station and the ride service (roadmap items 127 and 128).
- [story-deep.js](../../src/story-deep.js) — Twelve stories that remember (roadmap item 111).
- [story-levels.js](../../src/story-levels.js) — How much help a story gives (roadmap item 112). - With help: choices keep their order, and Gus points at one that is good to try first. - On my own: the order is mixed, so the best answer isn't always on top. - Like real life:…
- `story-list.js`, `search-list.js`, `story-voice-index.js` and `dialogue-index.js` are made by scripts of the same name in `scripts/`. `qrcode-vendor.js` is a library.
- [story-maker.js](../../src/story-maker.js) — Stories people make themselves (roadmap item 120).
- [story-voice.js](../../src/story-voice.js) — Recorded narration for stories (roadmap item 93).
- [street-art.js](../../src/street-art.js) — Signs and windows for the shops on the walking street.
- [street.js](../../src/street.js) — One long street of four blocks and twenty doors (roadmap item 121).
- [student-situations.js](../../src/student-situations.js) — Fictional role plays.
- [suggest.js](../../src/suggest.js) — "Try this today": one suggestion a day from My day, interests, things not tried yet and this week's event.
- [supporter-tips.js](../../src/supporter-tips.js) — Using PracticeWorld with someone, in ten minutes (roadmap item 188).
- [switch-keyboard.js](../../src/switch-keyboard.js) — Typing with one or two switches (roadmap item 191).
- [symbols.js](../../src/symbols.js) — Picture symbols for My day: activity, step and person-made picture keys mapped to bundled Mulberry AAC symbol files in src/symbols (CC BY-SA 4.0, Steve Lee; see src/symbols/LICENSE.md).
- [sync.js](../../src/sync.js) — "Keep my stuff on my other devices" (roadmap item 82).
- [teaching-plan.js](../../src/teaching-plan.js) — Plan how to teach a skill, step by step, with help that fades (roadmap item 187).
- [team-dashboard.js](../../src/team-dashboard.js) — Local practice snapshots.
- [team-plan.js](../../src/team-plan.js) — For supervisors: training for the next three months, a sign-in sheet and 15-minute huddles (roadmap item 190).
- [time-skills.js](../../src/time-skills.js) — Clock and calendar helpers: hand angles, times in words, and when to leave.
- [together.js](../../src/together.js) — Two people, one device: whose turn it is, four in a row, checkers, a matching game and questions to ask each other (roadmap item 175).
- [tone.js](../../src/tone.js) — Tone of voice: the same words said different ways.
- [tour.js](../../src/tour.js) — "Show me around": a short guided tour of Home.
- [town-art.js](../../src/town-art.js) — More rooms, added to places-art.js when stories load: a thrift store, a train station, an eye clinic, a hospital room, a recycling line and a town hall.
- [town-event-stories.js](../../src/town-event-stories.js) — Two short stories for each town event, in the engine's format. town-events.js reads them by event id.
- [town-events.js](../../src/town-events.js) — A different town event each week, chosen by the ISO week number.
- [town-growth.js](../../src/town-growth.js) — The town grows as stickers add up.
- [town-map.js](../../src/town-map.js) — A map of the town and ways to get around it (roadmap items 129 and 138).
- [town-people.js](../../src/town-people.js) — Where people are at each part of the day, and what they say (roadmap item 122).
- [town-places.js](../../src/town-places.js) — Main Street: fourteen more places in town.
- [travel.js](../../src/travel.js) — Travel training: a small fictional bus network with two routes, timetables and a trip planner.
- [ui-account.js](../../src/ui-account.js) — The "Account (optional)" screen.
- [ui-apartment.js](../../src/ui-apartment.js) — My apartment: look around four rooms, change them, and tap things to open tools (roadmap item 124).
- [ui-arrive.js](../../src/ui-arrive.js) — A window opens from the picture that was tapped, so it's clear where it came from (roadmap item 105).
- [ui-backup.js](../../src/ui-backup.js) — Back up or move my data: one file saved to and loaded from this device.
- [ui-build-notes.js](../../src/ui-build-notes.js) — The "How it's built" switch: adds small labeled notes beside screens, each linking to its source and tests on GitHub.
- [ui-celebrations.js](../../src/ui-celebrations.js) — Pick what you celebrate, see it in your town, and plan a small party (roadmap item 158).
- [ui-chapters.js](../../src/ui-chapters.js) — Story chapters, Town events, the vet visit and the Photo album.
- [ui-comic.js](../../src/ui-comic.js) — The comic maker: make up to six boxes, read, print or share them (roadmap item 178).
- [ui-cook-along.js](../../src/ui-cook-along.js) — Cook a recipe in a kitchen on screen, then make it for real with the picture steps (roadmap item 176).
- [ui-demo.js](../../src/ui-demo.js) — Starts and leaves demo mode, and shows the "Demo data" banner while it is on.
- [ui-ethics.js](../../src/ui-ethics.js) — The ethics code screen in the Staff academy: nine parts, one situation each, and the courses that practice it.
- [ui-event-banner.js](../../src/ui-event-banner.js) — "This week in town" on Home.
- [ui-feelings.js](../../src/ui-feelings.js) — How do they feel?
- [ui-front-door.js](../../src/ui-front-door.js) — The welcome screen for first-time visitors, and the "Welcome screen" link in the footer.
- [ui-games.js](../../src/ui-games.js) — Memory match, Find it, Bus route puzzle, Sort it and the Lemonade stand.
- [ui-garden.js](../../src/ui-garden.js) — My garden: plant, water, pick, then keep, share or sell (roadmap item 177).
- [ui-glossary.js](../../src/ui-glossary.js) — Show the same local voice route used for staff narration.
- [ui-guide.js](../../src/ui-guide.js) — Gus on Home: one tip at a time, read aloud, next tip, hide.
- [ui-health.js](../../src/ui-health.js) — Health tools: where it hurts, cards for a visit and the hospital, food labels, my calm plan and winding down (roadmap items 141, 142, 145, 147 and 148).
- [ui-interests.js](../../src/ui-interests.js) — The interests picker and the "Try this today" card on Home.
- [ui-interview.js](../../src/ui-interview.js) — Interview studio: practice questions with starters and feedback, a mock interview, and a printable strengths sheet.
- [ui-jigsaw.js](../../src/ui-jigsaw.js) — Jigsaw puzzles: drag a piece, or pick a piece and then a space (roadmap item 173).
- [ui-job-community.js](../../src/ui-job-community.js) — Work and community practice dialog: choose a group, play a scenario with people in the scene, review choices and retry any step.
- [ui-job-tasks.js](../../src/ui-job-tasks.js) — Hands-on job tasks: do the job, not just talk about it (roadmap items 162 and 163).
- [ui-learning-paths.js](../../src/ui-learning-paths.js) — Learning paths in the academy (roadmap item 182), and the supervisor's plan and huddles (190).
- [ui-lessons.js](../../src/ui-lessons.js) — One question at a time.
- [ui-living.js](../../src/ui-living.js) — Living on my own: recipes, chores, a grocery trip, a pill organizer (pretend), time skills and money 2.0.
- [ui-main-street.js](../../src/ui-main-street.js) — The Main Street screen and each place's own screen.
- [ui-meeting.js](../../src/ui-meeting.js) — My meeting: six short parts, saved in this browser, then a one-page summary to print or read aloud.
- [ui-memory-page.js](../../src/ui-memory-page.js) — Memory pages: a photo and some words about someone, a pet or a place (roadmap item 149).
- [ui-money.js](../../src/ui-money.js) — Money practice: pay with dollars (next-dollar strategy), read a paystub, plan a week.
- [ui-movement.js](../../src/ui-movement.js) — Move my way: your character shows each move (roadmap item 146).
- [ui-music-maker.js](../../src/ui-music-maker.js) — Tap pads to build a song and play it (roadmap item 171).
- [ui-my-tools.js](../../src/ui-my-tools.js) — My tools page: picture-first self-advocacy tools merged from AccessFlow.
- [ui-offline.js](../../src/ui-offline.js) — "Use without internet": a small note when the connection drops, and the voice download (roadmap item 95).
- [ui-paint.js](../../src/ui-paint.js) — The paint studio: draw by hand, or place and color everything with buttons (roadmap item 172).
- [ui-pet-school.js](../../src/ui-pet-school.js) — Pet school: pick a pet, teach four things, then go to the park (roadmap item 180).
- [ui-phone-apps.js](../../src/ui-phone-apps.js) — The apps on the practice phone (roadmap items 131–137, 139 and 140).
- [ui-photo-picker.js](../../src/ui-photo-picker.js) — "Use my own photo" for a My day step: take one with the camera or pick a file.
- [ui-pick-row.js](../../src/ui-pick-row.js) — Buttons that can be picked, one or many, with a picture on each.
- [ui-place-sounds.js](../../src/ui-place-sounds.js) — Hear a place at your own level, listen to someone over the noise, and pick what helps (roadmap item 130).
- [ui-play-corner.js](../../src/ui-play-corner.js) — Game and tool tiles on the Play and Skills pages.
- [ui-practice-phone.js](../../src/ui-practice-phone.js) — The practice phone: a home screen of apps, with Back and Home that always work (roadmap item 131).
- [ui-practice-scene.js](../../src/ui-practice-scene.js) — The scene stays on the current decision while the learner tries an object, rehearses a message or asks to hear one option.
- [ui-print.js](../../src/ui-print.js) — Print a clean paper sheet (a schedule, step cards, About me, a summary).
- [ui-profiles.js](../../src/ui-profiles.js) — The "Who's playing?" screen.
- [ui-quiet-space.js](../../src/ui-quiet-space.js) — Fills the open Quiet space with calm things to look at (roadmap item 150).
- [ui-rights.js](../../src/ui-rights.js) — My rights and choices: voting practice, help me decide, choosing a home, letters and supports at work (roadmap items 151, 153, 159, 160 and 166).
- [ui-saved-things.js](../../src/ui-saved-things.js) — Shows each kind of saved thing and deletes it after asking once.
- [ui-search.js](../../src/ui-search.js) — "Find something": one search for stories, places, routines, recipes, games, jobs, staff courses and settings.
- [ui-setup-wizard.js](../../src/ui-setup-wizard.js) — Runs the three setup questions as big picture choices.
- [ui-share-setup.js](../../src/ui-share-setup.js) — Make a setup link and QR code, and ask before adding a setup someone opened.
- [ui-simple-home.js](../../src/ui-simple-home.js) — Simple mode: Home shows three huge buttons (My day, Talk, Play) and Gus.
- [ui-small-business.js](../../src/ui-small-business.js) — My market stall: make, price, sell, count and decide what to change (roadmap item 169).
- [ui-sort-board.js](../../src/ui-sort-board.js) — Things on one side, places on the other: pick a thing, then pick where it goes.
- [ui-staff-academy.js](../../src/ui-staff-academy.js) — Staff academy dialog: course list, then Learn, Practice and Check for each course.
- [ui-staff-practice.js](../../src/ui-staff-practice.js) — Three staff practice screens: talks (roadmap item 185), watch, then write (186) and teaching plans (187).
- [ui-staff-tools.js](../../src/ui-staff-tools.js) — Staff academy tools: Note coach, Practice shift and My practice record.
- [ui-step-video.js](../../src/ui-step-video.js) — A how-to video on a My day step: add, watch, caption and delete (item 70).
- [ui-stickers.js](../../src/ui-stickers.js) — Earns stickers from practice events, shows a calm card when one is new, and opens the sticker book.
- [ui-story-maker.js](../../src/ui-story-maker.js) — Make, play, share and print your own practice stories.
- [ui-story-player.js](../../src/ui-story-player.js) — Plays one story inside a window: work and community stories, chapters, town events and places.
- [ui-street.js](../../src/ui-street.js) — Walk down Main Street, look at the town map, plan a trip with a pretend map app, pack for the weather and book a ride (roadmap items 121–123, 128, 129 and 138).
- [ui-supporter-corner.js](../../src/ui-supporter-corner.js) — "For supporters": ten minutes together, tips for each kind of activity, and plans that fill My day and goals (roadmap item 188).
- [ui-supporter.js](../../src/ui-supporter.js) — Goals 2.0 and the supporter view (behind a 3-second hold).
- [ui-surprise.js](../../src/ui-surprise.js) — Today’s surprise, and the six before it (roadmap item 179).
- [ui-switch-keyboard.js](../../src/ui-switch-keyboard.js) — The picture keyboard that opens when switch scanning picks a text box.
- [ui-talk.js](../../src/ui-talk.js) — Talking and connecting: conversations, pretend phone and video calls, texting, the TownSquare social app, tone of voice, self-advocacy cards, the talk board and the practice partner.
- [ui-team-dashboard.js](../../src/ui-team-dashboard.js) — Supervisor data stays in this view.
- [ui-together.js](../../src/ui-together.js) — Play together: two people on one device, or one person and a character (roadmap item 175).
- [ui-tour.js](../../src/ui-tour.js) — The guided tour overlay: highlight ring plus a small dialog with Back, Next and Skip.
- [ui-travel.js](../../src/ui-travel.js) — Travel training: plan a bus trip on a map, read a timetable, and practice what to do on the bus.
- [ui-visit.js](../../src/ui-visit.js) — Runs the guided visit.
- [ui-word-games.js](../../src/ui-word-games.js) — Word and picture games (roadmap item 174).
- [ui-work-more.js](../../src/ui-work-more.js) — A whole work week, pay from the first form to payday, applying online, and following someone through a day (roadmap items 161, 165, 168 and 170).
- [ui-work.js](../../src/ui-work.js) — Work and careers: career explorer, resume builder, job application, a full workday, benefits basics, job coach mode and video modeling on My day steps.
- [video-store.js](../../src/video-store.js) — Video modeling: short videos (up to 30 seconds, 15 MB) of real tasks, attached to a My day step, with captions a supporter types.
- [visit-count.js](../../src/visit-count.js) — Private visit counts (roadmap item 84).
- [visit.js](../../src/visit.js) — "See the project in 2 minutes": seven stops for someone looking at the work, such as an employer.
- [voting.js](../../src/voting.js) — Voting practice (roadmap item 151): the path from signing up to the sticker, and a pretend town ballot.
- [weather.js](../../src/weather.js) — Made-up weather for the town (roadmap item 123).
- [word-games.js](../../src/word-games.js) — Match a word to a picture, first letters, a small crossword with picture clues, and odd one out (roadmap item 174).
- [work-supports.js](../../src/work-supports.js) — Changes people ask for at work, each with words to say (roadmap item 166).
- [work-week.js](../../src/work-week.js) — Five short days in one job (roadmap item 161).
- [workday-sim.js](../../src/workday-sim.js) — A full workday: get there, clock in, four tasks from your job track, a break, a change, asking for help and clocking out.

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

- [session.js](../../src/session.js): explicit reset and pause commands, shell-owned bindings, preserved initialization and speech cancellation order.
- [ui-legacy.js](../../src/ui-legacy.js): authored DSP Academy choices and optional reflection; Communication Lab transient tokens/typed message, local speech and pause. No persistence.

- [day.js](../../src/day.js) — Schedule transitions, reporting quiz and structured fictional examples.
- [ui-day.js](../../src/ui-day.js) — Client and staff dialogs with separate state lifetimes.


### Optional scenario transfer practice

- `src/scenario-depth.js` — curated source-ID index and immutable graph builder. `build(id)` rejects unknown IDs; each record supplies a unique complication and two concrete starting responses, then domain-sensitive later decisions and outcomes. It does not accept a participant draft, persist state, or change an existing scenario. All new graphs use `engine.js`.
- `src/ui-scenario-depth.js` — lazy native dialog renderer with optional narrated choices, separate earlier outcome recap, transient history, replay, stop, focus return, AAC and Quiet space. The original player stays open. The staff variant translates curated text only; translations require native-speaker review.
- `src/loader.js` / `src/doors.js` — the `depth` group ships only when a follow-up opens, keeping the first-load catalog unchanged.
- `tests/scenario-depth.test.js` and `browser-tests/scenario-depth.spec.js` — derive coverage from actual source catalogs and test stateful paths, refusal, immutability, mobile speech, focus and localization.


## Wave 1 scenario integrity

- [engine.js](../../src/engine.js) — Opt-in schema 1: author-stable choice and outcome IDs, declared bounded boolean facts, exclusive route groups, explicit voluntary exits, conditional feedback and ID-based selection. Legacy history fields and recorded-story keys are unchanged.
- [scenario-catalog.js](../../scripts/scenario-catalog.js) — CI-only source ownership and forward-flow adapters for the actual 424 curated sources. Activities using separate state machines retain their actual UI and transition functions.
- [scenario-audit.js](../../scripts/scenario-audit.js) — Bounded state-aware traversal and deterministic coverage ledger; reports unreachable conditional edges and variants with IDs and rejects over-budget graphs. Does not collect user behavior.
- [Wave 1 authoring checklist](../roadmap/wave-01-scenario-integrity.md) — Review boundaries, pilot inventory, remaining gaps and evidence gates.
