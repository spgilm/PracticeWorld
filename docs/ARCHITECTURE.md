# How PracticeWorld is put together

Plain HTML, CSS and JavaScript. No framework, no build step to read past, and nothing to install to run it. What each file is for is in the [module reference](MODULE_REFERENCE.md). What to watch out for is in the [handoff](PHASE_8_HANDOFF.md).

## From a press to a new screen

```text
a press  ->  ui-something.js  ->  something.js  ->  new state  ->  draw again  ->  focus, announce
             (the screen)         (the rules)                                      then maybe sound or movement
```

1. A **screen file** (`ui-*.js`) makes real buttons and fields with `button()` and `el()`, and listens to them.
2. It asks a **rules file** what happens. Rules are functions that take a state and return a new one. They don't touch the page, so Node can test them. A move that isn't allowed returns the same state.
3. The screen draws itself again from the new state. The keyboard stays on the control that was used, and what changed is said to screen readers (`src/keep-place.js`).
4. Sound and movement come last. Nothing waits for them, so they can be off.

All scripts are classic deferred scripts and share one global scope. `index.html` lists them in order, and `src/app.js` comes last because it starts the app. A rules file ends with a line that also makes it a Node module.

## Two kinds of screen

| | On the page | In a window |
| --- | --- | --- |
| Examples | Home, town, hobbies, cooking | Stories, games, My day, Staff academy |
| Who draws it | `render()` in `src/app.js` looks at `mode` and calls the right function, which fills `#screen` | The feature's own `open…()` function, in a `<dialog>` from `dayWorkspace.open(title)` |
| State | Shared variables at the top of `src/app.js` | Inside the function, gone when the window closes |
| Reset and pause | `src/session.js` | Closing the window |

Any screen can open by itself, from search or a link such as `#go=open:sort` (`src/deep-link.js`). So a screen can't count on another one having been there first.

## What loads when

The first visit gets what Home needs. Everything else waits in a **group** until someone opens it.

- `src/loader.js` lists the groups and their files. `loadGroup("kits")` loads one, with the groups it needs first.
- `src/doors.js` puts a small stand-in where each big feature's function will be. Calling it loads the group and then runs the real function, which takes the stand-in's place.
- Screens drawn on the page can load late, too. `render()` in `src/app.js` brings the group `townWalk` when someone comes back to the town before its files are here. Until then the old screen stays, with everything on it.
- Only the last thing someone picked may open. `practiceDoors.pick()` remembers where they were, and `bring()` asks again when the files have arrived. Another page, another window or Stop means they don't want it any more.
- `scripts/build.js` joins each group into one file and leaves out comments, so comments cost visitors nothing.
- Voices, translations and photos come from jsDelivr for the exact commit, with this site as the fallback.
- `sw.js` keeps the first files for use without internet, as one set in a place of its own, and the rest when the browser is idle. It answers what is saved, what is missing and how much is still to come (`manifest.json` has the size of each file).

Sizes and limits: [module map](MODULE_MAP.md) and [performance report](PERFORMANCE_REPORT.md).

## Stories

A story is a graph of steps. `src/engine.js` walks it. A choice can lead somewhere (`next`), remember a fact (`sets`), depend on one (`needs`, `unless`, `when`), or have more than one way to go (`or`). `wayFor` picks between those by what happened before, never by chance. Stories live in `src/stories-*.js`, and other ways to go are added from `src/story-paths-*.js`. `src/ui-story-player.js` plays all of them. How to write one: [the writing guide](AUTHORING.md).

**How they travel.** The source keeps every story in `src/stories-*.js` and `src/job-community.js`. The build turns them into an index (names, pictures, lengths, endings) and one file for each group of stories (`scripts/story-packs.js`). Lists use the index. Before a story plays, `storyPacks.start(id, …)` in `src/story-packs.js` brings its group. So `jobCommunity.stories` has no `nodes` on the published site: ask `storyPacks` for them. A story is written the same way as before.

## Pictures

People, places and things are drawn in code as SVG, so they fit any size and theme. `sceneWithPeople(place, class, people)` makes a scene. `characterIllustration()` draws a person from the options in `src/avatar.js`, in clothes from `src/clothes.js`. Rooms are in `src/places-art.js`, places outdoors in `src/places-outdoors.js`. A picture is decoration unless it has a name; the words around it carry the meaning.

## What features tell each other

`practiceEvents` in `src/events.js` is a small noticeboard: "a story ended", "a place was visited". Stickers, goals, the photo album and town growth listen. The feature that announces doesn't know who does.

## What is kept

| Where | What |
| --- | --- |
| `localStorage`, keys that start with `practiceworld.` | What a person made or chose. `src/saved-things.js` lists every key and shows them on the "What is saved here" screen |
| `localStorage`, keys that start with `pw-` | Bookkeeping for the account, sync and visit counts. Never in a backup, never copied between players |
| IndexedDB | Photos, videos and interview recordings |
| Supabase | Only for people who sign in and turn sync on. The keys in `src/sync.js`, and nothing else |

Pretend money, bags and drafts live in memory and go when the visit ends. The full list, with where each thing can go: [data map](DATA_MAP.md). Why: [privacy and accessibility](PRIVACY_ACCESSIBILITY.md).

## The parts of the town that share a wallet

The walkable town keeps one pretend wallet in `src/personal-world.js`. `market-play.js` asks it before moving anything from the basket to the cupboard, so a purchase that doesn't go through changes nothing. Packing moves one thing from the cupboard to the picnic bag, and serving uses it up. The café is free play and touches neither.

## How to follow an action through the code

1. Find the words on the button in `src/ui-*.js`.
2. See what it calls. If it's `act("something")`, the rules are in the file without `ui-` in its name.
3. Read the matching case there: what it checks, and what it returns.
4. The tests have the same name: `tests/something.test.js` for the rules, `browser-tests/` for the screen.

## Older notes

[The first architecture page](archive/pre-maintenance/ARCHITECTURE.md) and [the long module list](archive/MODULE_REFERENCE-2026-12.md) are in the archive.
