# Writing a story, activity or staff task

A short checklist for anything new (roadmap items 212, 215 and 230). The tests check the parts marked **T**.

## The choices

- Two to four choices at each step **(T)**. At least two of them are things a reasonable person might do.
- No choice is there only to be wrong. If one goes badly, the story shows what happens next and a way to fix it.
- A good choice can meet a "no", a busy person or bad luck. That is an `or` **(T)**.
- "No", "not now" and "I changed my mind" are real answers, for the player and for other people.
- Asking for help, doing it alone and waiting are all fine. Nothing says that one of them is more grown-up.

## The people

- Everyone is an adult, and everyone is made up **(T: known names and places)**.
- People talk to the person, not to the supporter.
- Nobody touches, moves or helps someone without asking first. In an emergency, they say what they are doing.
- A feeling is shown by what someone says and does. The story doesn't explain why someone feels it.
- No diagnosis, no blame, and no lesson at the end that tells someone who to be.

## What happens

- At least three endings, each at least two choices deep **(T)**. No loops **(T)**.
- A story about money, health, safety or a scam says how to check, and who to tell.
- Facts come from official pages. Put the page and the date in the wave note in `docs/roadmap/`.
- Phone numbers are 555-01xx, and web addresses end in `.example` **(T)**.

## The words

- Sentences of up to 20 words **(T)**. Plain words. Curly quotes **(T)**.
- The player side is in English. Staff text needs a row in Spanish, Brazilian Portuguese and Haitian Creole **(T)**, marked as not reviewed until a native speaker has read it.

## The pictures

- The picture shows where the step happens and who is there. When a part moves, say so with `at` and `with`.
- Use a place that exists in `src/places-art.js`. A new place needs its drawing, its talk board page and its name for screen readers.
- Don't add a picture only to fill space. If the picture and the words disagree, the words are right and the picture has to change.
- Never put a feeling on someone's face that the words don't show.

## When something changes later

- Keep the id. Saved places, endings and recordings use it.
- 68 stories have a recording (the groups in `scripts/story-voices.js`). In those, a changed line uses the device's voice until the "Story voices" workflow runs again. All other stories always use the device's voice.
- An ending that is gone is dropped from someone's list. Nothing else of theirs is lost **(T)**.
- Run `node scripts/story-list.js`, `node scripts/search-list.js`, `node scripts/search-more.js` and `node scripts/story-manifest.js`.

## Exceptions

Write an exception here with its reason. Known ones:

- The group "Loss and change" has stories without an `or`, because nothing should surprise someone there.
- Some short stories (106 of 388) end after two or three choices. That is on purpose: short practice is useful.
