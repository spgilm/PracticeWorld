# Phase 2: Play and fun (items 11–20)

*File names are as this plan had them. Where the code lives now is noted beside a name, and [the module reference](../MODULE_REFERENCE.md) lists every file as it is.*

Back to the [finished roadmap](../archive/ROADMAP-100-steps-2026-12.md). Shared conventions are at the top of [phase 1](phase-01-first-impression.md).

The rule for this phase: rewards are for trying, exploring and finishing. They are never for picking the "right" answer, never lost, never timed and never ranked.

---

## 11. Sticker book and calm celebrations

- **See:**
  - A sticker book with about 60 illustrated stickers in themed pages (Places, Routines, Stories, Games, Events).
  - You get a sticker the first time you visit a place, finish a routine, reach any ending of a story or try a game.
  - When one is earned, a small card slides up with the sticker and its name, and it can be read aloud.
  - Play preferences sets celebrations to Calm (default), Full (gentle confetti) or Off.
- **How:**
  - `events.js` is a tiny publish/subscribe module: `practiceEvents.emit(type, detail)` and `on(type, fn)`.
  - Existing modules emit `place-visited`, `routine-done`, `story-ended`, `game-tried` and `course-done`.
  - `stickers.js` holds the catalog (`id`, `title`, `page`, `rule: {event, match}`) and `award(event, earned)`, which returns new sticker ids. Earned stickers are saved in `practiceworld.stickers.v1`.
  - Sticker art is small SVG built from the existing symbols and cast.
- **Files:**
  - New: `src/events.js`, `src/stickers.js`, `src/ui-stickers.js`
  - Changed: `src/ui-job-community.js`, `src/ui-day.js`, `src/ui-explore.js` and the games (emit events), `src/ui-recreation.js` (celebration setting)
- **Tests:**
  - Unit:
    - Awarding twice gives the sticker once.
    - No rule mentions a correct or wrong answer.
    - Every sticker has art and a page.
  - Browser:
    - Finishing a story shows the card once.
    - Celebrations Off shows no animation.
    - The book lists the earned sticker.
- **Size:** L
- **Needs:** none

## 12. A town that grows

- **See:**
  - The town map changes as stickers add up: a fountain appears, a mural, string lights, and new shops "open" (they unlock stories added in Phase 4).
  - My apartment gets a "Decorate" button with the unlocked items: plants, posters, a rug.
  - Nothing ever locks again.
- **How:** `town-growth.js` has `unlocked(stickerCount)`, which returns features at 5, 10, 20, 30, 45 and 60 stickers. The map and apartment renderers read it.
- **Files:**
  - New: `src/town-growth.js`
  - Changed: `src/ui-explore.js`, `src/ui-personal.js`, `src/places-art.js`
- **Tests:**
  - Unit: unlocks only grow with more stickers; every feature has art.
  - Browser: seeding 10 stickers shows the fountain.
- **Size:** M
- **Needs:** 11

## 13. Memory match and Find it

- **See:**
  - **Memory match:** flip cards to find pairs of picture symbols or town people. You pick 6, 8 or 12 cards. There's no timer, and each flip is read aloud.
  - **Find it:** a busy scene and a short picture list (for example, milk, bread, an apple). Find each item. Switch users get a list mode where each item is scanned.
- **How:**
  - `game-memory.js` has `deal(seed, size)` and `flip(state, i)`.
  - `game-find.js` holds scenes with item hotspots as SVG groups with `data-item`.
  - A seeded random generator makes tests repeatable.
- **Files:**
  - New: `src/game-memory.js`, `src/ui-game-memory.js` (now `src/ui-games.js`), `src/game-find.js`, `src/ui-game-find.js` (now `src/ui-games.js`)
  - Changed: `src/app.js` (a Games section on the Play page)
- **Tests:**
  - Unit: a deal always has pairs; flip rules; every find-it item exists in its scene.
  - Browser:
    - A whole memory game can be finished with the keyboard.
    - Find it works with Tab and Enter.
    - A game-tried sticker is awarded.
- **Size:** M
- **Needs:** 11

## 14. Bus route puzzle

- **See:** A small town grid. Lay bus stops and roads to get someone from home to the library, park or job. There are 8 levels, a hint button and no moves counter.
- **How:**
  - `game-route.js` holds levels as grids, with `isConnected(grid, from, to)` checked by breadth-first search.
  - Each level ships with a known solution so tests can prove it can be solved.
  - The art reuses the travel map style from `ui-travel.js`.
- **Files:**
  - New: `src/game-route.js`, `src/ui-game-route.js` (now `src/ui-games.js`)
- **Tests:**
  - Unit: every level has a solution; the validator rejects broken paths.
  - Browser: level 1 can be finished with the keyboard (arrow keys move the cursor, Enter places a piece).
- **Size:** M
- **Needs:** 13 (shared game frame)

## 15. Sort it

- **See:** Put things where they go: lights and darks for laundry, recycling, trash or compost, and grocery aisles. Drag, tap-then-tap, or use the keyboard. A wrong bin just says "Try another bin" with a hint.
- **How:** `game-sort.js` holds data sets, each with `bins` and `items` (one correct bin per item). It is the shared engine for laundry (52) and groceries (54).
- **Files:**
  - New: `src/game-sort.js`, `src/ui-game-sort.js` (now `src/ui-games.js`)
- **Tests:**
  - Unit: every item has exactly one bin.
  - Browser: a full set can be sorted with tap-then-tap and with the keyboard.
- **Size:** S
- **Needs:** 13

## 16. Lemonade stand

- **See:** Run a lemonade stand. Customers order 1 to 3 cups, pay, and you give change by picking bills and coins, with a next-dollar helper. An optional "make the lemonade" picture recipe comes first.
- **How:**
  - `lemonade.js` creates seeded customers and works out change with `practiceMoney` (`money.js`).
  - The art reuses the park scene plus a stand.
- **Files:**
  - New: `src/lemonade.js`, `src/ui-lemonade.js` (now `src/ui-games.js`)
  - Changed: `src/places-art.js` (the stand)
- **Tests:**
  - Unit: change is correct for every generated customer; amounts stay at or under $10.
  - Browser: serve 3 customers with the keyboard.
- **Size:** M
- **Needs:** 13

## 17. Story chapters

- **See:**
  - Two story series with the same characters each time: "My first job" (5 chapters, with Pat and Alex) and "Moving into my apartment" (5 chapters, with Rosa and a landlord).
  - Later chapters remember earlier choices: "Last time you asked Pat for a checklist. It's on the wall now."
- **How:**
  - `chapters.js` holds arcs. Each chapter is a story in the existing engine format plus `sets: {flag: value}` on choices and `if: flag` on nodes.
  - Flags are saved per arc in `practiceworld.chapters.v1`.
  - Chapters unlock in order but can be replayed.
- **Files:**
  - New: `src/chapters.js`, `src/ui-chapters.js`
  - Changed: `src/engine.js` (optional flag support, backward compatible)
- **Tests:**
  - Unit:
    - Every chapter has at least 3 endings.
    - Every flag a node reads is set somewhere earlier.
    - Engine stories without flags behave exactly as before.
  - Browser: a choice in chapter 1 changes a line in chapter 2.
- **Size:** L
- **Needs:** none

## 18. Weekly town events

- **See:**
  - Each week the town has an event, such as a farmers market, talent show, bowling night, library book sale, community garden day, summer fair, snow day (winter only) or holiday lights (December).
  - Home shows the banner, and the event has its own scene, two stories and a sticker.
  - Past events stay in "Past events", so nothing is missed.
- **How:** `town-events.js` has `eventFor(date)`, which rotates by ISO week and swaps in seasonal events only in season. Event stories use the existing engine.
- **Files:**
  - New: `src/town-events.js`, `src/ui-town-events.js` (now `src/ui-event-banner.js`)
  - Changed: `src/app.js` (Home banner)
- **Tests:**
  - Unit:
    - Every week of a year maps to an event.
    - Seasonal events only appear in season.
    - All event stories pass the story checks.
  - Browser: a forced date shows the right banner.
- **Size:** L
- **Needs:** 11

## 19. Pets 2.0

- **See:**
  - Your pet grows (young, grown, older) as you care for it across days.
  - It learns 5 tricks through play, has a vet visit story and can come along on park and café outings.
- **How:**
  - Extends the pet state in `personal-world.js`, which today is session-only: a cat, dog or rabbit with play, brush and rest.
  - Adds saved `careDays`, `stage(careDays)` and `tricks` in `practiceworld.pet.v1`.
  - The pet's art is passed to `sceneWithPeople` as an extra.
- **Files:**
  - Changed: `src/personal-world.js`, `src/ui-personal.js`, `src/ui-character.js`
- **Tests:**
  - Unit: stage boundaries; tricks unlock with play counts.
  - Browser: the pet appears in a park scene once "bring my pet" is on.
- **Size:** M
- **Needs:** 11

## 20. Photo album

- **See:** Fun moments are saved to an album as small pictures (you at the café, your pet at the park, the talent show). Flip through them, read the captions aloud and print a page.
- **How:**
  - `album.js` saves descriptors, not images: `{setting, cast, caption, date}`. They are drawn again when the album opens.
  - The album keeps the newest 200 entries in `practiceworld.album.v1`. It listens to events from item 11.
- **Files:**
  - New: `src/album.js`, `src/ui-album.js` (now `src/ui-chapters.js`)
- **Tests:**
  - Unit: the cap holds; descriptors are valid.
  - Browser: finishing an event adds a photo; printing calls `printSheet`.
- **Size:** M
- **Needs:** 11
