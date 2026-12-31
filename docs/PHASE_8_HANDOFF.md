# PracticeWorld handoff

For whoever works on this next. It says how things are **now**. What each session did is in the [handoff log](archive/HANDOFF-LOG-2026-12.md), and what visitors were told is in [the changelog](../CHANGELOG.md). [Current main](https://github.com/spgilm/PracticeWorld/commits/main/) comes before anything written here.

*(The file keeps its old name, because other pages and saved prompts link to it.)*

## Start here

1. Read [CLAUDE.md](../CLAUDE.md): what Sean wants and doesn't want.
2. Fetch main. Someone else may have worked on it an hour ago.
3. Go on from **Pick up here**, just below. The longer list is **Next**, at the end of this page.

**Who made it.** Sean started PracticeWorld. Claude and ChatGPT have built most of it since, at his direction, and the pages for visitors say so (a test checks). It's a portfolio project for fun, not a product, so don't write as if it's about to launch. ChatGPT's commits go in under Sean's name, so end their messages with "Made by ChatGPT".

**Where things stand, December 31, 2026.** Items 1–500 are built, except the ones that need a person ([list](roadmap/after-500.md)). The whole app was then looked over: every screen in pictures, every button pressed, the code and the documents. [The review](REVIEW-2026-12-23.md) says what was found, what was fixed and what is still weak. On December 23 the layout was rebuilt from [an evaluation for people with IDD](UX-EVALUATION-2026-12-23.md): one menu that never moves, and four pictures on every page with the rest under See more. What someone uses most comes first the next time they open the app. Fishing, mini golf, bowling, the photography walk, My pet, Make a mosaic and Potted plants are played by touching the picture.

| In the app | | |
| --- | --- | --- |
| 388 short stories, 68 with a recorded voice | 89 hands-on activities | 21 job tracks, 27 career cards |
| 50 staff courses, 15 hard conversations | Rules for 50 states and Washington, DC | 96 stickers, 30 goals |

## Pick up here

**[Page 33](roadmap/next/33-finding-work.md#december-31-work).** The fourth round of each interview trip opens at index 3. Keep the story on index 2. Picture notes live beside the camera. The two unsaved takes stay in the window. Saved recordings stay in IndexedDB. A random label in the player’s local settings keeps new recordings out of other players’ lists. Older unassigned recordings have their own clearly marked section.

**Work on page 33.** Both application forms use `resumeChoices` and `reviewApplication` in `ui-work.js`. Keep references separate and leave all boxes unpicked. The online form lives only in its window. The other form retains its usual local draft. Only the fictional job ID goes into the saved list. The task filter is temporary. A condition in job likes means the player would still need to ask. Keep the name of a `pickRow` button the same when the check mark appears.

**December 31, second readings.** See [My day](roadmap/next/36-my-day.md#second-reading-december-31) and [Paint and comics](roadmap/next/39-making-things.md#second-reading-december-31). Leave a pending break in its choice and keep an existing plan for tomorrow. A silent comic box loses its words when saved. The outline comes off with Paint anywhere.

**December 30, 2026.** The [review](roadmap/next-500-inputs.md#review-of-the-draft-december-27) is complete. The [500 upgrades](ROADMAP-501-1000.md) are split into 25 claims of 20. Keep every activity in place, all ten Practice pages full and the number of tiles unchanged. Claude finished pages 26, 27, [28](roadmap/next/28-sharing-home.md), [29](roadmap/next/29-money-and-food.md), [30](roadmap/next/30-visit-and-plan.md), [38](roadmap/next/38-around-town.md) and 45. ChatGPT finished [page 50](roadmap/next/50-quality.md). [Page 31](roadmap/next/31-my-words.md) and [page 32](roadmap/next/32-people-and-rights.md) are checked. See the [combined run](https://github.com/spgilm/PracticeWorld/actions/runs/52849041470) and the live observations on each page. Keep live checks separate from workflow pictures. Check [Right now](TOGETHER.md#right-now) before editing shared files. Every script now opens with a comment saying what it is for, and every longer function has a line in plain words above it (December 28, comments only; [the rules](MAINTENANCE.md#how-the-code-is-written)). `tests/opening-comments.test.js` fails for a script without one. When you change what a function does, change its comment in the same commit.

**Page 29.** After substituting rice and reserving bus money, compare the actual cart with the spendable amount at both exits to checkout. The [second reading](roadmap/next/29-money-and-food.md#second-reading-december-30) records the arithmetic and [passing run](https://github.com/spgilm/PracticeWorld/actions/runs/52747913654).

**Page 31.** On a Talk board with a pinned word, removing the longest label must leave the word in the same place on screen. The [board checks](../browser-tests/talk-edit.spec.js) compare positions after deletion and inspect the one-board print sheet.

**Page 32.** [What changed and how to check](roadmap/next/32-people-and-rights.md#december-30-review). Choose Plan in the mirror directly or select Mirror after haircut round three. The picture shows a sample. A person’s avatar stays as it was. The decision board opts into moving one card with `placed` and `onPlace`. The supporter’s board is temporary. Keep all letter outputs on the same paragraph list. The [repaired preview](https://github.com/spgilm/PracticeWorld/actions/runs/52845703707) uses Play with buttons. All 465 routes opened. The [live answers](roadmap/next/32-people-and-rights.md#live-reading-december-30) include both distances, the supporter’s view and what Read aloud received.

**Page 50.** Offer the [printable try-out](Try_it_together.pdf) or [text version](TRY_IT_SCRIPT.md). No participant observations belong in the repo. [The menu list](ACTIVITIES.md) tracks 154 entries and 26 optional staff starts. Only regenerate it with `node scripts/activity-list.js` after reviewing an intentional change. The [tool guide](roadmap/next/50-quality.md#using-the-upgrades) covers Look, scenario reports, compressed dependencies and the 14-decision Karaoke night timing route. [Six live pool pictures](https://github.com/spgilm/PracticeWorld/blob/6d364f0aec6845c0a74b5837310442102c2a2599/docs/live/asked/README.md) show the earlier moment in the story on cdf6149. Listen was simulated.

**One look, December 28.** Sean asked for a complete visual overhaul, built first for adults with IDD ([design](superpowers/specs/2026-12-28-visual-overhaul-design.md), [plan](superpowers/plans/2026-12-28-visual-overhaul.md)). Part 1 is on main: shared values in `styles/12-one-look.css`, Atkinson Hyperlegible for everyone, the frame, buttons, cards, windows, tabs, Home and story windows. All eight groups of screens use the values now ([TOGETHER](TOGETHER.md) lists them). Group 7, Settings, account and offline (each group of settings is one box, and its rows are not boxes inside it), and group 2, games, hobbies and the footer (a picked choice has a soft fill, a thick edge and a check mark, never a dark fill). Picked chips and quiet space picks share that look from `12-one-look.css`. Group 8, Talk: the board's word colors stay (they group words by kind), a fold inside a fold is a line, and while a sticker note shows, the window under it gets 11rem of room at the bottom. Groups 1, 3, 4, 5 and 6 (My day, My tools, Practice, Living, the staff academy and Town): answers have no color from their place in the row, hard colored edges are gone, the older color names hold the shared values, there is one focus ring, button words are centered, and a group has one filled button. Pictures of each came from the Look workflow. The new drawings are described below. Motion in town is still open. The [style guide](STYLE_GUIDE.md#one-look-december-28-2026) has the rules.

**One set of pictures, December 29.** The small pictures (emoji) come from `src/fonts/practiceworld-pictures.woff2`, a color font that `scripts/picture-font.py` builds from Twemoji and our drawings in `scripts/pictures/`. The text on the page is still plain emoji, and a picture that isn't in the font is the phone's own. The Picture font workflow builds it again and saves it. The [style guide](STYLE_GUIDE.md#small-pictures) says how to add one, how colors and skin tones work, and when to use a picture card (`pictureTile`, `pickRow`). A phone with its own idea of emoji can still show its own; Sean has a question about that under [Sean’s phone](TOGETHER.md#seans-phone).

**People and places, December 30.** The third part of the overhaul. Everyone in town has their own clothes and a way to stand (`avatarPalettes` in `src/ui-character.js`, drawings in `src/clothes.js`), the avatar studio has six more tops and a part called “Pants or skirt”, and twenty rooms in `src/places-art.js` are drawn new. The [style guide](STYLE_GUIDE.md#people-and-places) says how to add a top, a person or a room. Two things that go wrong easily: a person drawn in a trip keeps hanging arms (`rest|rest` in `person()`), because trips draw things in the hands, and a new floor color also goes in `front()`. The first download is near its limit (`tests/loader.test.js`), so twelve of the rooms moved to `src/town-art.js` and the avatar studio got its own file, `src/ui-avatar-studio.js`. Both load when they are needed.

**My day when plans change, December 30.** [Page 36](roadmap/next/36-my-day.md) says what is new and what a saved day keeps. `src/day.js` and `src/ui-day.js` are in the first download and draw the day, the steps, Done and Later. Everything else comes with the group `dayPlan`: the rules (`src/day-changes.js`), Change my day (`src/ui-day-edit.js`), help with a step (`src/ui-day-steps.js`) and Just for today (`src/ui-day-changes.js`, last, because it makes `dayPlan`). `ui-day.js` calls it through `withPlan(spot, draw)`, and those files reach the day through `dayWorkspace.desk`. A change for every day goes through `desk.include`, so the usual day follows when today differs. A row with a `kind` (`gap`, `choice`) isn’t an activity: it has no steps and no Done. The Staff practice page is its own group, `staffNotes`.

**Finding the right activity, December 31.** [Page 42](roadmap/next/42-finding-things.md) says what is new. `scripts/search-more.js` makes two lists from the data: every round of every picture trip with the words only it has (`src/search-moments.js`), and who is in what (`src/search-people.js`). Run it after changing a trip's words, a story or who is in something. A test fails when they are old. In `src/ui-search.js` everything asked is in one object, `ask`, and `set` changes it and draws again. That is how closing an activity can come back to the same result. `src/way-finder.js` works out the next press from the screen each time, so a wrong press never breaks it. Help with this page is `src/ui-page-help.js`. The first download holds only the order (`src/most-used.js`) and the button.

**Messages, calls and phones, December 31.** [Page 35](roadmap/next/35-digital-life.md) says what is new and where. The short practices are data with three functions, like a trip without pictures: `start`, `view` and `choose` in `src/mixups.js` (messages and calls) and `src/phone-changes.js` (the practice phone). `stepPractice` in `src/ui-mixups.js` runs both, and each kind only draws its own screen. To add one, write it there and it shows in its list. The words on the screen come from `view`, so a test can walk every path without a browser (`tests/mixups.test.js`). Rounds 4 and later of the three trips are after the story’s round, so each has `storyRound: 2`.

**Making things my way, December 30.** [Page 39](roadmap/next/39-making-things.md) says what is new in Paint studio, Make a mosaic, the Comic maker and the Beat maker, and what a saved piece keeps. Each screen has one place where a new thing opens instead of the usual buttons: `openWay` and `closeWay` in `src/ui-paint.js` and `src/ui-mosaic.js`, `special` in `src/ui-comic.js`, `tune` in `src/ui-music-maker.js`. Whatever stays on gets a `.helper-line`. Three things that go wrong easily: a move in a painting points at a stamp by its number, so `clean` keeps count of what it leaves out; a picture with a stencil or stripes needs a name of its own in each drawing (`drawn`), because two on one screen would share it; and `songPlayer.start` asks for the song at every beat, so never give it a copy.

**Around town, December 30.** [Page 38](roadmap/next/38-around-town.md) says what is new on Main Street, the town map, in My apartment and at the weekly event. Where things are: `src/street.js` has the rules for walking (`walk`, `turn`, `toGo`, `close`, `detour`) and the words for each door’s sign, and `streetArt.sign(id)` draws it. `signPicture(id)` shows that sign anywhere. A new door needs both, a kind of place in `keys` in `src/town-map.js`, and the tests say so. The map and the map app are in `src/ui-town-map.js`. An event with two ways to go (an hour, the weather) is described in `src/town-event-ways.js`: each way has its own picture, words and stories, and a story that happens at the event takes place where the picture is. Every event story needs a follow-up line in `src/scenario-depth.js` and three endings. In a page made with `pageChoices`, declare what the first page needs above that call, because it opens the first page at once.

**[Working on this together](TOGETHER.md) has the next jobs**, who does what, and notes from the last one who worked here. It takes the place of a new plan for every turn. You don't have to read the rest of this page first; look things up in it.

**Close view at the pool.** The [earlier pictures](https://github.com/spgilm/PracticeWorld/blob/6d364f0aec6845c0a74b5837310442102c2a2599/docs/live/asked/README.md) predate [Claude’s update](https://github.com/spgilm/PracticeWorld/commit/107ba42259ee154b0e22a591767f1bb32f700d31). In [the pool drawing](../src/ui-pool-day.js), `hobbyPlay.conversation` receives a `near` function. It returns an enlarged view only for the note Sofia hands over and the form she fills in. When she says “I’ll keep it,” the writing stays private even if the player waits. Keep the room and close views in sync with [the pool checks](../tests/pool-day.test.js).

**Trips in pictures**, the newest kind of activity. There are 35. They include I lost my keys, A day at the pool, The power went out, Fly a kite, I can’t find my group, Karaoke night, My talker is broken, Let me try first, I need a different helper, Cross the street, Ride the bus, Take the elevator, At the checkout, Check in for a visit, At the laundromat, Start my shift, Join a group, A strange call, I can’t come in today, Order at the counter, The smoke alarm, A haircut my way, Someone’s at my door, The day of my interview, My interview time changed, At my plan meeting, Is this my ride?, Too loud at work, Should I answer?, Where is my phone?, Can I borrow some money?, Can they see my screen? A day at the fair and A night of camping (Adventures, under Play) and Walk the dog (Pets and garden, under Play). Twenty-six staff courses offer one of them first (`src/walk-first.js`). For each one, the rules are in one file (`src/elevator.js`), the drawing in another (`src/ui-elevator.js`), and `hobbyPlay.travelPicture` makes the touch areas and the matching buttons. For a trip where people talk, `hobbyPlay.conversation` does that and more: copy `src/ui-plan-meeting.js`, which draws with `tripArt` (`src/trip-art.js`). It has one big phone with messages, too. When a step is about picking something in the picture, `inScene` gives its areas (`src/ui-my-ride.js`). `node scripts/draw-steps.js elevator` draws every step without a browser and says what is too small, cut off or covered. Under the words, every trip has Focus the picture, and, when they apply, Read the sign, Show what changed and What the symbols mean (891–894). They only change what the picture shows. Mark a sign with `tripArt.sign`, a symbol with `tripArt.symbol` (a meaning of 30 letters or fewer, such as “Ring: what is too much”) and a thing that a focused picture keeps bright with `tripArt.keep`. Each wraps the drawing in a group with no transform, which `draw-steps` sees through. A step can also pass a close view of the same things as a fifth argument, with the same answers; the screen then offers Close view (895, the checkout's budget round), and `draw-steps` checks both views. People turn their face toward someone with the last argument of `hobbyPlay.person` ("left" or "right"); a raised hand that means stop is the arm pose "stop". A “make” kit can have `asks`: requests that come up once the card exists. A choice with `note` adds a for-now line beside the card (tonight only, a proposal not agreed yet) and never changes it; `off`/`on` change the card only when both agree. `hobbyPlay.conversation` takes `near: state => art` for a close view. A path of presses in `draw-steps` that starts with "wheels: " or "feet: " is only walked for a player who uses, or doesn’t use, a wheelchair, for steps only one of them meets (the full bus on Route 7). `draw-steps` draws every trip for a player with a walker and with a guide dog too, and says when someone stands in front of another person’s face, talk board or device, walker, crutches, guide dog or chair. It also warns about two things that got past the checks in December: a button where someone acts, such as “Omar says”, when that person is neither drawn nor in the words, and a thin bar, such as a bench seat, drawn across the lap of a player who uses a wheelchair. A trip where a bar is in front on purpose names it under `inFront`, by the words of its steps and part of the shape’s tag, so any other bar in that trip is still reported. Only the Ferris wheel does. A picture inside the picture, such as a photo on a phone, is skipped. Since 896 it also warns when someone quoted in the step’s words (“…,” says Omar) isn’t drawn, unless the words put them on the phone, in a text or call, through the door, or on the way out. Since 897–899 it also warns about a solid box over someone’s face (people inside another group, such as a driver in a van, are skipped, and `coversFaces` names steps where it’s on purpose), a count the words promise (`counts`, with things marked `<!--prop:name-->`, such as the two new keys), and a phone that still says Calling after someone answered. `tripArt.sign(says, art)` marks a sign with its words, and the trip screen then offers “Read the sign”, which shows them large in a card (894). Mark more signs the same way. `hobbyPlay.caller(name, x, y)` draws someone on a voice call in a corner card (890), and the step drawings warn when a quoted speaker on a call has no card, or when someone is in a card and in the room at once. Pictures mark things for tests the same way: `<!--prop:mine-->` for the player’s striped laundry, and `<!--item:id-->` and `<!--receipt:offered|taken-->` at the checkout (887–889). `tests/draw-steps.test.js` holds all of them to that.

**What the person chose matters in the drawing too.** Delaying the bus decision leaves a question mark on Jamie’s page. A confirmed ride still allows No thanks. In My interview time changed, choosing a ride home updates the offer. Only Book rides accepts it. Getting help is the tenth Practice page. All ten pages have ten items each. If the phone held someone’s words, they can show Rosa a paper note. Staff questions must still fit a different choice or an early exit. Listen reads the step. When Rosa offers a note, include it in that step. Opening the player’s own message should leave it silent until Read aloud. Keep practice messages free of codes and personal details. The latest readings and sources are in [jobs 23 and 25](TOGETHER.md#23-read-the-fire-course).

**Getting help.** In `src/find-group.js`, `carries` passes the landmark and the optional reminder to the next round. Entering a round directly has its own complete plan. A new outing resets it. Only an explicit yes after preview lets Rosa announce anything in the story. No real contact or recording takes place. For live checks and the latest notes, see [Working on this together](TOGETHER.md).

**Phone audio checks.** The shared browser fixture makes Home open Everything. In `browser-tests/mobile-audio.spec.js` the sweep clears just that preference so it can open Home → See more and Everything separately. A missed screen must fail the check. The voice is simulated.

**Reduced motion in browser tests** goes inside `contextOptions:{reducedMotion:"reduce"}`. Straight in `test.use` Playwright ignores it. A window grows out of its tile for a quarter of a second (`src/ui-arrive.js`), and a test that measures at that moment gets sizes that are too small. `tests/maintenance-structure.test.js` checks how it is written.

**Buttons beside each other in a trip** are at least as wide as their longest word (`.hobby-buttons` in `styles/09-newer-screens.css`) and have no automatic icon (`group` in `src/ui-hobby-play.js`). Everywhere else “Go to” has an arrow and never footprints, because many players use wheels.

**Karaoke night** (`src/karaoke.js`) offers Songs, Just watch and The hall at the start. Only Watch or A drink while on the list leads to Lena calling the player. After Not tonight, Next offers the table and the hall. The hall can be shared with Nia by invitation. Watching Kwame skips his request for feedback. A direct round has its own start, and Again clears the plan. Preserve the button labels, the pictures, the message card and the Listen text together.

**Fly a kite** (`src/fly-kite.js`) keeps the field or hill, a nod to launch and the option to decline Walt’s invitation. The player packs up before hearing thunder. Both ways forward then lead straight to shelter. Both endings follow the [National Weather Service](https://www.weather.gov/safety/lightning-tips) on waiting at least half an hour after the last thunder. Keep the power-chair avatar’s face visible in the car.

**The power went out** (`src/power-out.js`) distinguishes an hour without power from a whole night without power or ice. Keep the [CDC food guidance](https://www.cdc.gov/natural-disasters/response/what-to-do-protect-yourself-during-a-power-outage.html) on every path. Players can [switch off or unplug appliances](https://www.redcross.org/get-help/how-to-prepare-for-emergencies/types-of-emergencies/power-outage.html) or ask Robin. For a [fallen line](https://www.nationalgridus.com/ma-home/Electrical-Safety/Downed-Power-Line-Safety.aspx), everyone stays far back and someone calls 911 in the story. No real call is made.

**Live checks.** Claude answered the [six routes](TOGETHER.md#claudes-eyes-on-the-live-site) for the three updated activities on December 26. Look defaults to a workflow copy. Set `live` and `expected` for the public build. Speech is always simulated.

**A day at the pool** (`src/pool-day.js`) is the last Adventures spot. Four choices only get a reason: running on the wet floor, diving in head first, one more length after “Everybody out”, and telling Sofia to use the steps. The pool lift facts are from [ADA.gov](https://www.ada.gov/resources/accessible-pools-requirements/): a public pool needs a lift or a sloped entry, ready while the pool is open. In the water, a player who uses a chair is drawn without it (`swimmer` in `src/ui-pool-day.js`), because the chair stays on the deck. Sofia uses a power chair. Since 506–510, round 3 has a way out of the water (steps, lift or Sam) before Sofia comes. Asked what she wants, Sofia goes to the desk herself, and asked about her note, she keeps it. No ending says the player stands. Round 2 has a break on the deck (`deck`), and in round 3 “Manager” leads to `later`, where Sofia can choose to do something else (ending `other`).

**I lost my keys** (`src/lost-keys.js`) fills the last Getting help spot. Four choices only get a reason: a window, a stranger who offers to open the door, “Just come” before the price, and a spare under the mat. The locksmith round follows [Wisconsin’s consumer advice](https://datcp.wi.gov/Pages/Publications/HiringALocksmith470.aspx): the price before any work, and ID both ways. Round 3 changes the lock because the lost key ring had the address on it. Then the spare goes to Robin or a key box, not under the mat. Since 501–505, round 2 goes call → price → quote (yes, text it, or no) → wait (Omar only if asked) → door (Andre’s ID first if asked) → done, and “Keep it” ends without the door open or a bill. On the “Extras?” path (state `extra`), an ID choice leads to `change`: Andre asks for $150, and the player can hold him to $95, stop or agree.

**Seen live on December 26, evening:** Karaoke night’s quiet way, Fly a kite and The power went out, on 379a110. The answers are under [Claude’s eyes](TOGETHER.md#claudes-eyes-on-the-live-site). Power-chair and 320-pixel views are Look’s copy of the same revision. Speech was simulated.

**Seen live on December 26:** I can’t find my group, and the changed choices in I need a different helper, Can they see my screen?, My interview time changed and Can I borrow some money? The answers are under [Claude’s eyes](TOGETHER.md#claudes-eyes-on-the-live-site). Speech was simulated. Sound on a real phone is still open under Sean’s phone.

**Leave alone** unless Sean says otherwise: the 26 old branches, the two draft pull requests from mid-December (344 commits behind main when they were counted), and AccessFlow.

## Rules from the review of December 24

ChatGPT reviewed the whole project that day, and almost everything it found is fixed. [The review](REVIEW-2026-12-24.md) lists each point, what was behind it and what happens now.

- **Open things with a door, or with `practiceDoors.bring(group, open)`.** They keep the promise that only the last thing someone picked opens, and that nothing is lost when it can't. For another kind of wait, ask `practiceDoors.pick()` first and check its answer at the end.
- **Tell the history after something has opened**, inside `open`, never before the files are here.
- **Clear nothing on the way out before the next screen is ready.** `returnFromVenue(done)` runs `done` when someone has really left.
- **An activity window has Talk and Quiet at its top.** `dayWorkspace.open(title)` puts them there. Settings and staff windows say `{ tools: false }`.
- **"Short lines" never leaves words out.** `readingLevel.lines` only splits.
- **A story's picture says the same as its words.** Someone may read only the picture. A step in another place has `at` (and `with` for who is there), and `season` or `hour` when the words speak of the weather or the time. [`src/story-looks.js`](../src/story-looks.js) has these for older stories, and `tests/story-looks.test.js` finds the ones that don't fit.
- **"Visible" isn't "looks right".** A card one letter wide is visible. Measure what matters, or look at the live site at phone size.
- **Test counts come from a real run**, in `scripts/test-counts.json`. Put in newer numbers now and then. The pages and the README round them down.

## The app in a minute

Plain HTML, CSS and JavaScript, no framework. The scripts are classic deferred scripts that share one global scope, and `src/app.js` runs last. A file named `something.js` holds rules or content and can run in Node. A file named `ui-something.js` draws it.

- [Architecture](ARCHITECTURE.md): how a press becomes a new screen, and who owns what.
- [Module reference](MODULE_REFERENCE.md): what every file is for, taken from the comment at its top. [Module map](MODULE_MAP.md): what loads when, and how big it is. Scripts make both.
- [Style guide](STYLE_GUIDE.md): the eleven style files and the shared layouts.

## Adding things

| To add | Do this |
| --- | --- |
| **A story** | Its text in one of the `src/stories-*.js` files, following [the writing guide](AUTHORING.md), and a line in `src/scenario-depth.js`. The second word there has to be a kind that already exists (travel, home, work, money, health and so on) |
| **A place, weather or hour for a story's picture** | `at`, `with`, `season` and `hour` on the step, or a line in `src/story-looks.js`. Outdoor scenes are in `src/places-outdoors.js` (`stop` has no bus, `bus` has one), rooms in `src/town-art.js` |
| **Another way a story can go** | `src/story-paths-*.js`, not the story's first version. `or` gives a choice a second response. `wayFor` in `src/engine.js` picks it, and it is never random |
| **A hands-on activity** | An entry in one of the `src/kits-*.js` files. `src/ui-kit-kinds.js` draws all seven kinds |
| **A job** | A routine in `src/day.js` with its story in `practiceTargets`, pictures in `src/symbols.js`, a card in `src/careers.js`, a task in `src/job-tasks.js`, and a line in `handsOnTask` in `src/ui-job-community.js` |
| **A staff course** | About ten files, plus the README's number. The commit "Staff course 50" or "Job 21: Fire safety at home" shows them all. The tests count the courses, words and later scenes themselves, so there is no total to raise |
| **Staff words** | A row in one of the `src/staff-lang-*.js` files in Spanish, Portuguese and Haitian Creole, or a test fails |
| **A big feature** | A group in `src/loader.js`, a door in `src/doors.js`, a tile in the same file, a picture in `src/ui-picture-tiles.js` and a place in `src/topics.js`. Never list its files in `index.html` too |
| **Something on a page of the menu** | Its id in `src/topics.js`, on one page only. The first four are what a newcomer sees, and the rest is under See more. Ten on a page at most. If it has no tile in `src/doors.js`, it needs a door in `src/ui-pages.js` |
| **A screen** | Its name in `browser-tests/routes.js`, so the checks open it |
| **Something that is saved** | A `practiceworld.*` key, listed in `src/saved-things.js`, then `node scripts/data-map.js` |
| **A setting** | `practiceSettings.register()`, and its id under `places` in `src/settings-registry.js` |
| **An outside address** | The content security policy in `index.html`, or the browser blocks it |

After adding, run `node scripts/story-list.js`, `search-list.js`, `search-more.js`, `story-manifest.js`, `data-map.js`, `module-map.js` and `module-reference.js`. Tests fail when these lists are old. `node scripts/module-map.js --budgets` sets new size limits after a part grew on purpose.

**Use what is there.** `hobbyPlay` (a picture to touch, with buttons for a keyboard or a switch folded beside it), `pressedBy.buttons()` (was the last press a keyboard, a switch or eye gaze?), `pageChoices` (tabs), `pickRow` (pick one or many), `sortBoard` (put things where they go), `storySpread` and `playSpread` (picture on one side, things to do on the other), `showCardBig`, `undoNote`, `phoneFrame`, `sceneWithPeople`, `printSheet`, `announce`. Most are in `src/ui-utils.js`.

## Easy to get wrong

- **Pictures from a branch.** Look can run on a branch, to see unfinished work without starting the checks. A run there never saves to main (`scripts/save-when-ready.sh` stops). Before December 29 it could, and one try-out (f18384f) reached main without checks. It was never deployed, and the next commit went through all of them.

- **The tour video.** Start the Tour video workflow with "Save the video to the repository" ticked (`inputs[save]=true`). Without it the run passes and the new film is only attached to the run.
- **The one look.** In `styles/12-one-look.css`, write the page color out and never name a theme or use `!important` (the [style guide](STYLE_GUIDE.md#one-look-december-28-2026) says why). The readable font now loads for everyone, so `browser-tests/access-phase10.spec.js` expects it on the first visit. A rule there only wins over an older rule of the same strength: the page box uses 03's selector `body:not(.high-contrast-play) .panel:not(.world-home)`, because a plain `.panel` rule never showed.

- **Conversation repair.** In `cv-bus`, the friend’s guess is in Kwame’s question. Only the player’s chosen labels go in the map. The first two choices at `pictures` carry bundled symbols. Keep both available with two choices at a time. In `sayItMyWay`, preview is read-only. Pause removes the other replies and cancels recognition. Resume never sends. Stop clears only this entry. Routes are `deep:bus-pictures` and `deep:talk-wait`.

- **My talker is broken.** All three rounds are in `brokenTalkerTrip`. Keep the two selected words on both surfaces in the first round. In round three, only an explicit trip to a later day shows a returned talker. The bowl and clock have touch targets over the pictures and matching keyboard buttons. The guess is a question until the player confirms.

- **Saved boards.** `aacBoards.layout` places one-based pins first. Unpinned words fill open places in their old order. Older boards need no conversion. Use `gridOf` with a separate callback for previews to avoid adding to the message or speaking. Pass the original boards to `save` so a stale form or Undo cannot replace a more recent save. Pass the board page to `undoNote` to keep it with that page. Return false on failure to keep Undo and prevent a false success message.

- **Talk editing.** In `src/ui-aac.js`, `talkComposer` keeps a reply and its Undo list inside one opening of Talk. While replying, `sharedDraft` still holds the original. Close restores it. Only Discard set-aside message promotes the reply. In `src/aac-boards.js`, edit by tile positions, never by matching text. Keep the whole board hidden behind the large-print card. A profile switch closes both windows.

- **Something that stays on for a visit changes the next test.** `open` in `browser-tests/routes.js` turns off the way card, the mark in Everything and A few at a time first. Add yours there.
- **Pictures don't move during a visit.** `src/most-used.js` counts what gets opened, on the device only, and the order is worked out when the app opens. Don't sort by anything that changes while someone is looking. A test that needs an activity past the first four opens See more first (`seeMore` in `browser-tests/frame-kit.js`).
- **The frame stays put.** Find, Listen, Quiet, Settings, the five menu buttons and Back never move, hide or change their words. `home()` goes back to the page an activity was opened from. `mainPages.show("home")` goes Home.
- **Most browser tests start on the long list** ("See everything"), because their saved settings make it Home (`browser-tests/fixtures/catalog-open-state.json`). Tests for the menu and the short pages start clean: `browser-tests/pages.spec.js`.
- **A window with nothing behind it.** Search and direct links open any screen on its own. Don't count on the town, a player or an earlier screen being there. `renderExplore()` in `src/ui-explore.js` begins a town walk when there is none.
- **Calling something that isn't there yet.** A script in `index.html` can call an on-demand function only through a door, or after its group has loaded. `tests/first-load.test.js` lists the few calls that are right. A file that listens to a button in `index.html` has to be there from the start: "Test sounds" stopped working for an hour because its file had moved.
- **The stories on the published site have no words at first.** `jobCommunity.stories` has names, pictures and endings, and no `nodes`. Ask `storyPacks` (`src/story-packs.js`). From the source files everything is there, so a mistake shows only on the built site.
- **A test that presses too soon.** A screen that loads late leaves the old one up for a moment, and the same name can be on both. Wait for something only the new screen has: `.explore-where` for the town.
- **Arrow buttons beside something people can touch.** They look clunky to anyone with a finger or a mouse, and some people can't play without them. Fold them away and open them for whoever needs them, as in `src/ui-paint.js` and `src/ui-hobby-play.js`.
- **A button that does nothing.** If it can't help yet, say why. `scripts/press-everything.js` finds the silent ones.
- **What is drawn last is on top.** In a scene, put furniture before `.scene-people` when someone sits or lies on it. Only the hobby scenes (`src/hobby-art.js`) have that layer. In the others, look for the first `.scene-person`. Twice in one day a picture passed every check with someone cut off by it.
- **Two rules of the same weight.** `.pw-workspace .hobby-buttons>button` sets the width of every button in a hobby window. A rule of your own needs one more class than that, or the shared one wins.
- **Long words in narrow tiles.** `min-width:min-content` alone doesn't keep a word whole, because every button has `overflow-wrap:anywhere`. Set `overflow-wrap:break-word` with it. A label that is a sentence needs a row of its own on a phone. In a sorting task with four boxes, "Customer" and "Wheelchair" don't fit.
- **A sticker or message sent before its window opens** ends up behind it. Open the window first, then call `practiceEvents.emit`.
- **One error while a file loads** stops every `const` after it in the same joined file. A top-level `const` isn't on `globalThis`, so write `typeof X === "undefined" ? require(…) : X`.
- **Focus.** Call `render(); focusTitle();` after an action. On the same screen it goes back to the control that was used, not to the title.
- **Saying it once.** `announce()` is heard inside an open window too. Don't add another live region for the same words.
- **Safari counts width differently.** Give a grid `minmax(0,1fr)`, and no negative margin inside a scrolling window.
- **A check mark drawn by CSS** joins the button's name unless you write `content:"✓"; content:"✓" / "";`.
- **Text a person typed** goes in with `textContent`, never as HTML, and is never sent to an outside voice.
- **`sw.js`** keeps the page and its first scripts as one set. Anything the page starts with has to be in `index.html`.
- **Saved data:** check `typeof` before a pattern. `/^x$/.test(["x"])` is true.
- **`src/build-info.js` stays exactly one line**, with no comment: the build swaps it for the real commit, and `tests/loader.test.js` checks the line. It is the one script without an opening comment; `scripts/module-reference.js` says what it is for.

## Sound and voices

- Nothing speaks or plays before a tap. `soundFx.ambient(place, {asked: true})` is only for right after one.
- Our own text may use any voice on the device. What a person typed or put on the talk board uses local voices only.
- 68 stories have a recording (the groups in `scripts/story-voices.js`). The rest use the device's voice on purpose: a recorded story is about 0.25 MB, the repository is at 45 MB (December 26), jsDelivr stops serving it at 50 MB, and `tests/data-and-size.test.js` fails at 47 MB, so that every push stops there. The Screenshots workflow packs its PNG pictures with `scripts/pack-pictures.py`, which changes no pixel. The translations come from there, too. Code hardly counts: three activities and a course took 0.2 MB. Pictures, voices and films do, so let new ones replace old ones, and look at the size with `git ls-tree -r -l HEAD` before adding a set. After changing the words of a recorded story, run the "Story voices" workflow. It records only what changed.

## Travel and staff walks

[Page 30](roadmap/next/30-visit-and-plan.md) added four rounds to Check in for a visit and two to At my plan meeting, and made the health cards and the body card bigger tools:

- [Check in for a visit](../src/check-in.js) has seven rounds. Rounds 1 to 3 put their answers on things in the picture (`targets` in [ui-check-in.js](../src/ui-check-in.js)). Rounds 4 to 7 come from `later()`, with their choices and message beside the words, like every other trip. `hobbyPlay.answerRow(options)` spaces those answers along the bottom, and `conversation` uses it too.
- In a picture, `sure()` draws a check mark or a question mark. Use the pair whenever something still waits for an answer, and never draw a check mark before someone says yes.
- **What the symbols mean** ([ui-hobby-play.js](../src/ui-hobby-play.js), `symbolKey`) puts each meaning under, over or beside its symbol, where it covers nothing, and explains the same symbol once. Write it as “Thing: what it means”, 30 letters at most, and add it to the list in `tests/draw-steps.test.js`.
- A body card can have two places. `bodyMap.places(card)` gives them apart and `together(list)` makes the card to save. “It comes and goes” keeps now and before in separate sentences.
- `healthCards.signal` is the practice with Dana. Nothing in it goes on by itself, so don’t add a timer.
- In [draw-steps](../scripts/draw-steps.js), a path that starts with "round 4: " begins at that round, counted from 1. Use it for a new round instead of walking through all the ones before it.

[Page 29](roadmap/next/29-money-and-food.md) added two rounds at the end of At the checkout, Order at the counter and Can I borrow some money? Add a round at the end, never in the middle: `walk-first.js`, Look requests and tests use round numbers. A story link that belongs to an earlier round says so with `storyRound`.

[Page 27](roadmap/next/27-changing-route.md) added routes to existing activities. The [staff starts](ACTIVITIES.md#optional-walks-in-staff-courses) stay on the original rounds. In particular, the first and third bus rides share a route and destination. The first opens at `stop`, the third at `moved`. Keep that distinction when checking the transport course.

- In [Travel training](../src/ui-travel.js), [`travelKit.choices`](../src/travel.js) returns up to two departures. Keep the selected trip’s exact legs. `missed(trip, at)` keeps the completed first leg and finds the next connection or marks it missing. `back(trip, time, transfer)` plans a return without changing the outward trip.
- [Book a practice ride](../src/ui-street.js) calls [`rideBooking.confirmation`](../src/ride-booking.js). An omitted ramp keeps the booking pending. `homeWindow` gives the return its own pickup window, so cancelling the ride there preserves the ride home.
- In [Is this my ride?](../src/my-ride.js), round four is **The plan changed**. Check today's entrance, the early arrival and the drop-off the player chose. In [Take the elevator](../src/elevator.js), ride four is **Down to parking**. The library’s rear exit belongs to the first ride.
- [Ride the bus](../src/ride-bus.js) has **Bus 7 when plans change** as its third ride. In [draw-steps](../scripts/draw-steps.js), prefix a route with `wheels: ` for wheelchair and power-chair users or `feet: ` for the other views. Include the space after the colon. Leave shared routes unprefixed.

## Checks and going live

- **Shared main.** Pull before every commit and push. Use `&&` or `set -e` so a failed pull stops the next operation. Check for unmerged files after Git reapplies local changes. Follow [the shared instructions](TOGETHER.md#before-each-push).
- **A click can finish before a screen loads.** Wait for the destination heading before reading the section order. [The staff residence case](../browser-tests/explore-layout.spec.js) also holds back the town files until the opening notice is visible. Use a bounded `page.evaluate` loop for measurements under the site’s security policy.
- **Trip edits.** Keep each step to at most three choices. Look up existing browser paths before adding a step. Regenerate the module reference after changing a file’s opening comment.

- **No tests on your own machine.** Push to main. GitHub Actions runs the unit tests, Prettier, ESLint and types (`tidy`), two sets of browser tests, every screen (`screens`), accessibility (`access`) and Safari's engine (`webkit`). Render puts a commit live when all of them pass. A change to documents alone skips the browser jobs.
- **`tidy` fails on one unformatted file** and keeps the whole commit off the site. Run `npx prettier@3.10.3 --write "src/*.js" "scripts/*.js" "*.js"`. Without Prettier, the job prints the changes it wants.
- **`[skip ci]`** commits have no checks. Render sometimes deploys them at once and sometimes not at all. Don't put one on top of unchecked work.
- **A test that opens every activity gets slower with each new one.** Give it its own `test.setTimeout`. The one for spilling buttons ran into the usual 30 seconds twice on December 25 and looked like a layout problem.
- **Don't cancel checks** on a main commit. Render waits for every one, and so does a job started by hand on that commit.
- **After a change to the look,** wait for the deploy, then run "Screenshots" with "Save the new pictures". To see everything, run it with "all": it photographs every screen in three looks and presses every button.
- What to look at before calling something live: [the release checklist](RELEASE_CHECKLIST.md). More about the tests: [Testing](TESTING.md).

## Services, all free

| Service | What to know |
| --- | --- |
| **Render** | Workspace PracticeWorld, one static site. Build `node scripts/build.js`, publish `dist`. Use the plugin only; Sean said no to signing in to the dashboard. 5 GB of traffic a month |
| **Supabase** | Project `ktxrgsszizdzkijzmxuy`. Optional accounts, sync and visit counts. Guests and email links are on, Google is not set up. A workflow keeps it awake. Its database rules are in `supabase/migrations/`, the checks in `supabase/tests/rls.sql` |
| **jsDelivr** | Serves voices, translations and photos from this repository, for the exact commit |

The two AccessFlow projects, in GitHub, Render and Supabase, are off limits.

## What may leave the device

Only what `src/sync.js` names, and only after someone signs in and turns sync on: My day, display settings, stickers, goals, academy progress and the resume, and photos if they turn that on too. Everything else stays: health cards, the body map, calm plan, decisions, letters, paintings, mosaics, comics, stories someone made, the garden, interview recordings, staff notes and team files. Account and sync bookkeeping uses `pw-*` keys, so a backup or a player switch never copies a login. [The data map](DATA_MAP.md) lists every key.

Team files from staff hold a code instead of a name. They are read into the view and not kept.

## Next

The [new roadmap](ROADMAP-501-1000.md) has the proposed order. Keep these [earlier follow-ups](roadmap/after-500.md) in view.

1. Fix what Sean finds on his phone.
2. The older café, groceries, room and picnic are close to newer ones. **Ask Sean before joining or removing any.** He wants activities that look alike to stay, each with a name that says what is different: Beat maker and Write a melody, Paint studio and Make a mosaic, My garden and Potted plants, My pet and Play with a pet.
3. Ten states have an open question: AR, GA, IA, MI, NC, NV, OR, TX, UT and VT. Look again in the new year, at official pages only.

**Don't suggest again:** the one-page project sheet, or calling it version 2. Sean dropped both.
