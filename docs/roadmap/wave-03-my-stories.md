# Wave 3 · Coming back to a story (items 231–245)

Started December 22, 2026, after the stories began to branch ([Wave 2](wave-02-lived-consequences.md)). A story with several ways through it is worth coming back to. This page says what is built and what is left. CI and the live site are recorded in the handoff.

## Built

- **"My stories"** in Work and community practice (`src/my-stories.js`, `showShelf` in `src/ui-job-community.js`). A bar at the top opens it, and it is only there once something is in it. It holds four things:
  - **Go on where you stopped.** Every saved place, with a button to let go of it (231, 232, 234).
  - **My list.** Up to 12 stories. "Put on my list" is on the first step of a story. After a story on the list, "Next on my list" goes on, and anyone can leave at any time (236, 241).
  - **My notes.** "A note for myself" at the end of a story: up to 300 letters, never required, with "Delete my note" (242).
  - **Endings I found.** How many, with no goal, and "Forget the endings I found", which asks once before it does it (part of 239).
- **Two ways side by side** (229). After two different times through a story, the ending offers them next to each other: what was the same, and where they went apart. When the choice was the same and the answer wasn't, it says so.
- **My choices so far** (235). From the third step on, every choice with what followed and a button back to it. The same list is at the end.
- **What this series remembers** (238, 239). Under each chapter series someone has begun: the choices that come back later, in words (`memories` in `src/chapters.js`), and "Start this series again", which asks once. The other series stay as they are.
- **How many ways a story can end** is under its name in the list, and how many of them someone has found.

## What is stored, and where

| Key | What | Kept |
| --- | --- | --- |
| `practiceworld.story-places.v1` | which choices were picked, only after "Save my place" | 60 days, newest 20 |
| `practiceworld.my-stories.v1` | the list and the notes, only what someone put there | newest 40 notes |
| `practiceworld.story-endings.v1` | which endings were seen | newest 200 stories |

None of these are in the sync list (`KEYS` in `src/sync.js`), so they never leave the device by themselves. A backup file someone makes includes them.

**"What is saved here"** (245, 456, 464; `src/saved-things.js`) shows a person every kind of thing this browser keeps, in plain words, with its size and its technical names. One kind can be deleted without the others, and "Start fresh" deletes all of them. It asks once each time, and the setup lock hides the delete buttons. Privacy choices, other people on the device, and pictures and videos are changed where they were made. `tests/saved-things.test.js` compares the list with every key in the code, so a new key fails until someone says what it is.

## Next

1. **237** start from a later step, with a line that says what happened before.
2. **240** a way from an ending to the place in town where it happened.
3. **243 / 244** checks that the help, audio and display choices stay the same after a story is closed, repeated and opened again.
4. "My stories" for chapters, town events and Main Street. Their places are kept, but they are opened from their own screens.
