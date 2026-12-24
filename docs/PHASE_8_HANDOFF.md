# PracticeWorld handoff

For whoever works on this next. It says how things are **now**. What each session did is in the [handoff log](archive/HANDOFF-LOG-2026-12.md), and what visitors were told is in [the changelog](../CHANGELOG.md). [Current main](https://github.com/spgilm/PracticeWorld/commits/main/) comes before anything written here.

*(The file keeps its old name, because other pages and saved prompts link to it.)*

## Start here

1. Read [CLAUDE.md](../CLAUDE.md): what Sean wants and doesn't want.
2. Fetch main. Someone else may have worked on it an hour ago.
3. Go on from **Pick up here**, just below. The longer list is **Next**, at the end of this page.

**Where things stand, December 23, 2026.** Items 1–500 are built, except the ones that need a person ([list](roadmap/after-500.md)). The whole app was then looked over: every screen in pictures, every button pressed, the code and the documents. [The review](REVIEW-2026-12-23.md) says what was found, what was fixed and what is still weak. The same day the layout was rebuilt from [an evaluation for people with IDD](UX-EVALUATION-2026-12-23.md): one menu that never moves, and four pictures on every page with the rest under See more. What someone uses most comes first the next time they open the app. Fishing, mini golf and bowling are played by touching the picture.

| In the app | | |
| --- | --- | --- |
| 388 short stories, 68 with a recorded voice | 89 hands-on activities | 21 job tracks, 27 career cards |
| 47 staff courses, 15 hard conversations | Rules for 50 states and Washington, DC | 94 stickers, 30 goals |

## Pick up here

*Written December 23, 2026, 7:30 pm (Sean's time), by Claude for ChatGPT. When you hand over, replace this part with yours and move this one to the [log](archive/HANDOFF-LOG-2026-12.md).*

**Nothing is half done.** The last code commit is `bd850c0`. All nine jobs passed ([run 51470244042](https://github.com/spgilm/PracticeWorld/actions/runs/51470244042)), and it is live. No workflow is running.

**Leave the old branches alone.** There are 26 besides main, and two draft pull requests from mid-December ([#1](https://github.com/spgilm/PracticeWorld/pull/1) and [#2](https://github.com/spgilm/PracticeWorld/pull/2)). Both are 344 commits behind main, so merging one would bring old code back. Closing them or deleting a branch is up to Sean, and nobody has asked him yet.

### The next job: two more hobbies played by touch

Sean found the arrow buttons in Paint studio clunky, because he could already touch the page. That led to fishing, mini golf and bowling, which used to be rows of buttons and are now played by touching the picture. Claude offered these two as the next ones. Sean hasn't picked or turned down either, so if he asks for something else, that comes first:

**Photography walk** (`recRoom === "photo"` in `src/ui-recreation.js`). Now it is four buttons, "Take a photo of Garden" and so on. An idea for it, not a decision:

- Pick a place, and its picture fills the window. Tap what you like, and a frame goes around it. That is the photo.
- When a neighbor is in the frame, ask first: "May I take your picture?" They can say no. That is worth practicing.
- Keep it or take another. No photo is bad, blurry or late.
- Kept photos go in the photo album. `src/album.js` saves a photo as a description, not as a picture, and draws it again. Its `settings` list has no lake and no gallery yet, and a frame needs a new field that `clean()` checks.

**My pet** (`personalRoom === "pets"` in `src/ui-personal.js`). Now it is a list: choose, play, brush, rest, sit. An idea for it:

- Tap the pet to pet it. Tap the brush, the ball or the bed in the room to use it.
- The pet can walk away, and that is fine.
- Keep everything it can do today: six kinds of pets, growing, tricks, "Just sit with my pet," coming along on outings, Pet school and the vet. The saved data (`practiceworld.pet.v1`, `src/pet-care.js`) stays as it is.
- It never gets sick, sad or hungry because someone stayed away.

**How to build them.** Commit `f3e4bc8` did this for the first three, so its file list is your checklist. The four code commits after it (`a469a12`, `bef84e2`, `9c94c1c`, `388e017`) fixed what it got wrong, so copy from main, not from that commit. In short:

1. The rules go in a file without any drawing, like `src/hobby-rules.js`, with unit tests.
2. The window comes from `hobbyPlay.open()` in `src/ui-hobby-play.js`. It gives you the picture on one side, a message under it, and "Play with buttons," which stays folded for a finger or a mouse and opens for a keyboard, a switch or eye gaze.
3. A group in `src/loader.js`, a door and a tile in `src/doors.js`. Take the old line out of `doors` in `src/ui-pages.js`, or the activity is there twice.
4. The old way in keeps working. `openRecreation("fishing")` now opens the window. The town square (`src/ui-explore.js`), the recreation center (`src/ui-downtown.js`) and search have their own ways in.
5. Take the old version out, with its tests and styles, so there is one.

**It is finished when** a finger alone can do everything, a keyboard alone can do everything and never loses its place, nothing is timed or graded, it works at 320 pixels and with larger text, and the name on the tile is the name on the screen.

### Small things that are left

- Bowling has two names: "Go bowling" on its tile, "Bowling lounge" on its window and in town. One of them should go.
- Search doesn't find Make a mosaic by "creative studio" or Potted plants by "community garden," their old names. The words are in `scripts/search-list.js`.
- The saved pictures and the tour film are from `bdefdf4`, just before the new names. Make them again after the next change to the look, not before.

### What Sean asked for today

- **Four pictures on a page, what someone uses most first, the rest under See more.** Claude added two things to that: favorites come before the most used, and the order never changes while someone is using the app.
- **Different names for activities that look alike.** He doesn't see them as doubles. Each got a name and a first line that say what is different. Ask him before joining or removing any.
- **No clunky buttons for what a finger or a mouse can already do.** Claude folded the arrow buttons away instead of removing them, because some people can't play without them.

### What went wrong today, so it doesn't again

- **A ball froze on its first frame.** The clock of `requestAnimationFrame` can start just before the tap, which made the first step negative. `hobbyPlay.move()` handles it, so use that.
- **The checks passed, and the angler was still cut in half** at the edge of the picture. Look at a new screen on the live site before calling it done.
- **Redrawing the buttons drops the keyboard's place.** After `replaceChildren`, move the focus to the button that took the old one's place, as `actions()` does in `src/ui-fishing.js`.
- **In browser tests:** `reducedMotion` goes inside `contextOptions`. A window has a second, hidden `role="status"`, so look for `.hobby-say`. A picked choice counts its ✓ as part of its name, so don't match it exactly.
- **"Save the new pictures" and "Tour video" push to main** when they finish. Don't push code while one of them runs.

## The app in a minute

Plain HTML, CSS and JavaScript, no framework. The scripts are classic deferred scripts that share one global scope, and `src/app.js` runs last. A file named `something.js` holds rules or content and can run in Node. A file named `ui-something.js` draws it.

- [Architecture](ARCHITECTURE.md): how a press becomes a new screen, and who owns what.
- [Module reference](MODULE_REFERENCE.md): what every file is for, taken from the comment at its top. [Module map](MODULE_MAP.md): what loads when, and how big it is. Scripts make both.
- [Style guide](STYLE_GUIDE.md): the eleven style files and the shared layouts.

## Adding things

| To add | Do this |
| --- | --- |
| **A story** | Its text in one of the `src/stories-*.js` files, following [the writing guide](AUTHORING.md), and a line in `src/scenario-depth.js`. The second word there has to be a kind that already exists (travel, home, work, money, health and so on) |
| **Another way a story can go** | `src/story-paths-*.js`, not the story's first version. `or` gives a choice a second response. `wayFor` in `src/engine.js` picks it, and it is never random |
| **A hands-on activity** | An entry in one of the `src/kits-*.js` files. `src/ui-kit-kinds.js` draws all seven kinds |
| **A job** | A routine in `src/day.js` with its story in `practiceTargets`, pictures in `src/symbols.js`, a card in `src/careers.js`, a task in `src/job-tasks.js`, and a line in `handsOnTask` in `src/ui-job-community.js` |
| **A staff course** | About ten files. The commit that added `src/staff-courses-care.js` shows them all |
| **Staff words** | A row in one of the `src/staff-lang-*.js` files in Spanish, Portuguese and Haitian Creole, or a test fails |
| **A big feature** | A group in `src/loader.js`, a door in `src/doors.js`, a tile in the same file, a picture in `src/ui-picture-tiles.js` and a place in `src/topics.js`. Never list its files in `index.html` too |
| **Something on a page of the menu** | Its id in `src/topics.js`, on one page only. The first four are what a newcomer sees, and the rest is under See more. Ten on a page at most. If it has no tile in `src/doors.js`, it needs a door in `src/ui-pages.js` |
| **A screen** | Its name in `browser-tests/routes.js`, so the checks open it |
| **Something that is saved** | A `practiceworld.*` key, listed in `src/saved-things.js`, then `node scripts/data-map.js` |
| **A setting** | `practiceSettings.register()`, and its id under `places` in `src/settings-registry.js` |
| **An outside address** | The content security policy in `index.html`, or the browser blocks it |

After adding, run `node scripts/story-list.js`, `search-list.js`, `story-manifest.js`, `data-map.js`, `module-map.js` and `module-reference.js`. Tests fail when these lists are old. `node scripts/module-map.js --budgets` sets new size limits after a part grew on purpose.

**Use what is there.** `hobbyPlay` (a picture to touch, with buttons for a keyboard or a switch folded beside it), `pressedBy.buttons()` (was the last press a keyboard, a switch or eye gaze?), `pageChoices` (tabs), `pickRow` (pick one or many), `sortBoard` (put things where they go), `storySpread` and `playSpread` (picture on one side, things to do on the other), `showCardBig`, `undoNote`, `phoneFrame`, `sceneWithPeople`, `printSheet`, `announce`. Most are in `src/ui-utils.js`.

## Easy to get wrong

- **Pictures don't move during a visit.** `src/most-used.js` counts what gets opened, on the device only, and the order is worked out when the app opens. Don't sort by anything that changes while someone is looking. A test that needs an activity past the first four opens See more first (`seeMore` in `browser-tests/frame-kit.js`).
- **The frame stays put.** Find, Listen, Quiet, Settings, the five menu buttons and Back never move, hide or change their words. `home()` goes back to the page an activity was opened from. `mainPages.show("home")` goes Home.
- **Most browser tests start on the long list** ("See everything"), because their saved settings make it Home (`browser-tests/fixtures/catalog-open-state.json`). Tests for the menu and the short pages start clean: `browser-tests/pages.spec.js`.
- **A window with nothing behind it.** Search and direct links open any screen on its own. Don't count on the town, a player or an earlier screen being there. `startWalk()` in `src/app.js` begins a town walk when there is none.
- **Arrow buttons beside something people can touch.** They look clunky to anyone with a finger or a mouse, and some people can't play without them. Fold them away and open them for whoever needs them, as in `src/ui-paint.js` and `src/ui-hobby-play.js`.
- **A button that does nothing.** If it can't help yet, say why. `scripts/press-everything.js` finds the silent ones.
- **Long words in narrow tiles.** A label that is a sentence needs a row of its own on a phone. In a sorting task with four boxes, "Customer" and "Wheelchair" don't fit.
- **A sticker or message sent before its window opens** ends up behind it. Open the window first, then call `practiceEvents.emit`.
- **One error while a file loads** stops every `const` after it in the same joined file. A top-level `const` isn't on `globalThis`, so write `typeof X === "undefined" ? require(…) : X`.
- **Focus.** Call `render(); focusTitle();` after an action. On the same screen it goes back to the control that was used, not to the title.
- **Saying it once.** `announce()` is heard inside an open window too. Don't add another live region for the same words.
- **Safari counts width differently.** Give a grid `minmax(0,1fr)`, and no negative margin inside a scrolling window.
- **A check mark drawn by CSS** joins the button's name unless you write `content:"✓"; content:"✓" / "";`.
- **Text a person typed** goes in with `textContent`, never as HTML, and is never sent to an outside voice.
- **`sw.js`** keeps the page and its first scripts as one set. Anything the page starts with has to be in `index.html`.
- **Saved data:** check `typeof` before a pattern. `/^x$/.test(["x"])` is true.

## Sound and voices

- Nothing speaks or plays before a tap. `soundFx.ambient(place, {asked: true})` is only for right after one.
- Our own text may use any voice on the device. What a person typed or put on the talk board uses local voices only.
- 68 stories have a recording (the groups in `scripts/story-voices.js`). The rest use the device's voice on purpose: a recorded story is about 0.25 MB, the repository is at 43 MB, and jsDelivr stops serving it at 50 MB. After changing the words of a recorded story, run the "Story voices" workflow. It records only what changed.

## Checks and going live

- **No tests on your own machine.** Push to main. GitHub Actions runs the unit tests, Prettier, ESLint and types (`tidy`), two sets of browser tests, every screen (`screens`), accessibility (`access`) and Safari's engine (`webkit`). Render puts a commit live when all of them pass. A change to documents alone skips the browser jobs.
- **`tidy` fails on one unformatted file** and keeps the whole commit off the site. Run `npx prettier@3.10.3 --write "src/*.js" "scripts/*.js" "*.js"`. Without Prettier, the job prints the changes it wants.
- **`[skip ci]`** commits have no checks. Render sometimes deploys them at once and sometimes not at all. Don't put one on top of unchecked work.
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

Only what `src/sync.js` names, and only after someone signs in and turns sync on: My day, display settings, stickers, goals, academy progress and the resume, and photos if they turn that on too. Everything else stays: health cards, the body map, calm plan, decisions, letters, paintings, comics, stories someone made, the garden, interview recordings, staff notes and team files. Account and sync bookkeeping uses `pw-*` keys, so a backup or a player switch never copies a login. [The data map](DATA_MAP.md) lists every key.

Team files from staff hold a code instead of a name. They are read into the view and not kept.

## Next

[After item 500](roadmap/after-500.md) has the order. In short:

1. Fix what Sean finds on his phone.
2. The Play screens that are still rows of buttons: the photography walk and My pet first (**Pick up here** has the details), then Make a mosaic and Potted plants.
3. The older café, groceries, room and picnic are close to newer ones. **Ask Sean before joining or removing any.** He wants activities that look alike to stay, each with a name that says what is different: Beat maker and Write a melody, Paint studio and Make a mosaic, My garden and Potted plants, My pet and Play with a pet.
4. Load the styles and the stories of a big part when that part opens.
5. Ten states have an open question: AR, GA, IA, MI, NC, NV, OR, TX, UT and VT. Look again in the new year, at official pages only.

**Don't suggest again:** the one-page project sheet, or calling it version 2. Sean dropped both.
