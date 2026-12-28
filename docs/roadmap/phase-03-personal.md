# Phase 3: Getting started and making it yours (items 21–30)

*File names are as this plan had them. Where the code lives now is noted beside a name, and [the module reference](../MODULE_REFERENCE.md) lists every file as it is.*

Back to the [finished roadmap](../archive/ROADMAP-100-steps-2026-12.md). Shared conventions are at the top of [phase 1](phase-01-first-impression.md).

Build item 26 (several players) early in this phase, because it changes how every module saves data.

---

## 21. Who's using this?

- **See:** After the front door, a short picture setup asks three questions:
  - Who's here? (me, me with a helper, staff)
  - How do you like to read? (pictures first, short words, full text)
  - How many choices at once? (2 or 4)
  - It can be skipped, and run again from Play preferences.
- **How:** `setup-wizard.js` has `settingsFor(answers)`, which returns display, reading and choice settings. These are applied through `practiceDisplay` and the new reading settings from item 23.
- **Files:**
  - New: `src/setup-wizard.js`, `src/ui-setup-wizard.js`
  - Changed: `src/ui-front-door.js`, `src/ui-recreation.js`
- **Tests:**
  - Unit: every answer combination maps to valid settings.
  - Browser:
    - Skipping keeps the defaults.
    - Choosing "pictures first" turns on the text-first class and auto read-aloud.
- **Size:** M
- **Needs:** 2, 23

## 22. Interests

- **See:** Pick favorite things from 16 picture tiles: music, sports, cooking, animals, games, art, movies, outdoors, cars, fashion, tech, reading, dancing, gardening, faith and community, and helping others. Suggestions and the story order lean toward them.
- **How:**
  - `interests.js` holds the list and `rank(items, interests)`, a stable sort by matching tags.
  - Stories, places, games and job cards get a `tags` array (data only).
  - Saved in `practiceworld.interests.v1`.
- **Files:**
  - New: `src/interests.js`, `src/ui-interests.js`
  - Changed: tags added in `src/job-community.js`, `src/town-events.js` and the game modules
- **Tests:**
  - Unit: ranking is stable; every interest tags at least 3 items.
  - Browser: picking "animals" moves the animal shelter story up the list.
- **Size:** M
- **Needs:** none

## 23. Reading level and choice count

- **See:**
  - **Pictures first:** big pictures, one short line, and read-aloud starts on its own.
  - **Short:** short sentences.
  - **Full:** today's text.
  - **Two choices:** stories show two choices plus "More choices" when there are more.
- **How:**
  - Story nodes and choices get an optional `short` field. The UI uses it when the reading level isn't Full, and otherwise falls back to the full text.
  - A one-time content pass writes `short` lines for all 68 stories, with a 10-word limit checked by a test.
  - Choice count is a display setting in `practiceDisplay`.
- **Files:**
  - Changed: `src/job-community.js` (short text), `src/ui-job-community.js`, `src/display.js`, `src/ui-recreation.js`
- **Tests:**
  - Unit: every `short` line is 10 words or fewer.
  - Browser:
    - The Short level shows the short prompt.
    - Two choices shows two buttons and a "More choices" button.
- **Size:** L (content)
- **Needs:** none

## 24. Try this today

- **See:** One card on Home: "Try this today: Order at the café". It also offers "Something else" and "Not now". The suggestion comes from My day, interests, things not tried yet and this week's event.
- **How:** `suggest.js` has `pick(date, profile)`, deterministic for each day, and skips anything dismissed today.
- **Files:**
  - New: `src/suggest.js`
  - Changed: `src/app.js`
- **Tests:**
  - Unit: the same day gives the same pick; a dismissed item isn't picked again.
  - Browser: the card opens the suggested item.
- **Size:** S
- **Needs:** 18, 22

## 25. Goals 2.0

- **See:** Choose goals from 30 pictures, such as "Order food by myself", "Ride the bus" or "Make a friend at work". Each goal shows the stories, routines and games that help, and how many times you've practiced. There are no percentages.
- **How:**
  - `goals.js` holds the goal library with links (story ids, routine ids, game ids) and `practiceCount(goal, activityLog)`.
  - It extends the goals already in My tools and reads the activity log from item 27.
- **Files:**
  - New: `src/goals.js`
  - Changed: `src/my-tools.js`, `src/ui-my-tools.js`
- **Tests:**
  - Unit: every link exists; counts come from the log.
  - Browser: adding a goal and finishing a linked story raises the count.
- **Size:** M
- **Needs:** 27 (activity log)

## 26. Several players on one device

- **See:** A shared tablet can hold several people. Each picks their own picture and an optional nickname, and their My day, stickers, avatar and settings stay separate. Switching is a big "Who's playing?" screen with no passwords. A supporter can lock switching.
- **How:**
  - `profiles.js` wraps storage: `store.get(key)` and `store.set(key, value)` map to `practiceworld.p.<profileId>.<key>`.
  - Every module that touches `localStorage` directly moves to `store`, which is a mechanical change.
  - A first-run migration copies today's keys into profile 1.
  - Backup files carry the profile list.
- **Files:**
  - New: `src/profiles.js`, `src/ui-profiles.js`
  - Changed: every module using `localStorage` (one pass), `src/backup.js`
- **Tests:**
  - Unit:
    - Two profiles never see each other's keys.
    - The migration is lossless and only runs once.
    - The backup round-trip keeps both profiles.
  - Grep test: no `localStorage.` outside `profiles.js` and the known allowlist.
  - Browser: switching profiles swaps My day.
- **Size:** L
- **Needs:** none. Do it early in this phase.

## 27. Supporter view

- **See:** A supporter page for each player:
  - what was practiced this week, by area (counts, not scores)
  - goals and stickers earned
  - private supporter notes
  - the setup lock
  - "Print summary"
  - Everything stays on the device unless sync is on (item 82).
- **How:**
  - `activity-log.js` records `{date, type, id}` for events from item 11, keeping at most 1,000 entries per profile.
  - `supporter-summary.js` (now `weekly` in `src/activity-log.js`) turns the log into weekly counts.
  - The view opens behind the existing hold-to-unlock.
- **Files:**
  - New: `src/activity-log.js`, `src/supporter-summary.js` (now `src/activity-log.js`), `src/ui-supporter.js`
- **Tests:**
  - Unit: the cap holds; weekly grouping crosses month ends correctly.
  - Browser:
    - The view needs the hold-to-unlock.
    - It shows a story finished earlier.
    - Print works.
- **Size:** M
- **Needs:** 11, 26

## 28. Share a setup

- **See:** "Set up another device" makes a link or QR code. Opening it on a second device copies settings, My day and choices (not stickers or notes) after an "Add this setup?" question.
- **How:**
  - `share-setup.js` has `encode(setup)`, which compresses JSON (the built-in `CompressionStream` where available, plain base64 otherwise) into `#setup=…`.
  - `decode(hash)` validates with the same rules as `practiceBackup.parse`.
  - The QR code comes from a small vendored MIT library (about 20 KB, loaded on demand). The link is always shown too.
  - Nothing goes through a server.
- **Files:**
  - New: `src/share-setup.js`, `src/ui-share-setup.js`, `src/vendor/qrcode.js` (now `src/qrcode-vendor.js`) (MIT, license file kept)
- **Tests:**
  - Unit: the encode/decode round-trip; anything over 2,000 characters is refused with a clear message; a bad hash is rejected.
  - Browser: opening a `#setup=` link asks before replacing anything.
- **Size:** M
- **Needs:** 26

## 29. Simple mode

- **See:** Home shows only three huge buttons (My day, Talk, Play) and Gus. Everything else is one "More" button away. A supporter can turn it on, and it can be locked.
- **How:** A `simple` display setting, with a separate Home render path in `app.js`. The `organizeHome` groups are hidden behind More.
- **Files:**
  - Changed: `src/app.js`, `src/display.js`, `src/ui-recreation.js`
- **Tests:**
  - Browser:
    - Simple mode shows 3 buttons.
    - More reveals the rest.
    - The spoken scan reaches all three buttons first.
    - It's still on after a reload.
- **Size:** S
- **Needs:** none

## 30. My own photos

- **See:** Add a real photo to any My day activity or step, to About me, to "my places" (my bus stop, my job) and to talk buttons. Take it with the phone camera or pick a file. The photo shows instead of, or next to, the drawing.
- **How:**
  - `photo-store.js` uses IndexedDB: `put(blob)` returns an id, plus `get(id)` and `remove(id)`.
  - Photos are resized on the device to at most 512 px (canvas, JPEG or WebP, 0.8 quality) and are about 60 KB each.
  - Backups can include photos (a checkbox showing the size).
  - Photos never leave the device unless sync (item 82) is on and photos are turned on there.
- **Files:**
  - New: `src/photo-store.js`, `src/ui-photo-picker.js`
  - Changed: `src/ui-day.js`, `src/ui-my-tools.js`, `src/ui-aac.js`, `src/backup.js`
- **Tests:**
  - Unit (with a fake IndexedDB): store, get and delete; resize keeps the aspect ratio.
  - Browser:
    - Uploading a test image shows it on the step.
    - Delete removes it.
    - The backup with photos round-trips.
- **Size:** M
- **Needs:** 26
- **Watch:** Ask the browser for persistent storage (`navigator.storage.persist()`) so photos aren't cleared, and show how much space is used.
