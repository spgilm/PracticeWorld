# Waves 1 to 4 · What was left (items 211–260)

Started December 22, 2026. The other items of these waves were done before and have their own notes.

| Item | What it is | Where |
| --- | --- | --- |
| 211 | Every step of a story has "Back to scenarios", the X and Escape. A browser test leaves from the middle. | `browser-tests/story-extras.spec.js` |
| 212 | A saved place or ending that no longer fits is let go, and nothing else is lost. Tested. | `src/story-places.js`, `docs/AUTHORING.md` |
| 213 | Each story card says how long it is, in choices and never in minutes: "Medium · 3 to 5 choices". | `src/story-extras.js` |
| 214 | **[Story manifest](../STORY_MANIFEST.md):** places, people, talk board page, activities, picture steps, follow-ups and recordings for 311 stories. A test keeps it up to date. | `scripts/story-manifest.js` |
| 215, 230 | **[Writing guide](../AUTHORING.md)** with a checklist and the known exceptions. All stories were read by a script for two things: help given without asking, and people talking over someone. Two lines changed. This was not a full read by a person. | `docs/AUTHORING.md` |
| 217 | Two or more reasonable choices at each step is in the checklist. The story checks fail for a step with one choice. | `tests/` |
| 218 | **"What does each one take?"** Time, money and effort, on 20 decisions. No choice is marked as better. | `src/story-extras.js` |
| 223, 228 | At the end: who helped this time (someone whose job it is, someone you know, or you looked it up). | `src/ui-story-player.js` |
| 233 | **My story journal:** the day and the ending. Off until someone turns it on. Each line, or all of it, can be deleted. | `src/ui-job-community.js` |
| 237 | **"Start later in this story"** tells what happened first, then goes to the last big choice. | `src/ui-story-player.js` |
| 239 | Chapters: go back to one chapter, start one series or start them all, each with Undo or a question first. | `src/chapters.js` |
| 240 | An ending can lead to that place on Main Street. | `src/ui-story-player.js` |
| 243, 244 | Help, audio and display are kept apart from story progress. Going back, repeating, leaving and opening again were tested before; going back a chapter is new. | `tests/story-extras.test.js` |
| 247 | A saved word can go on a board for work, the doctor, out in town, home or friends. Boards can be printed. | `src/ui-aac.js` |
| 250 | A talk waits as long as it takes. A test lets two minutes go by. | `browser-tests/story-extras.spec.js` |
| 251, 252 | The two checks above, and the "Asking first" rule in the writing guide. | `docs/AUTHORING.md` |
| 253 | Pretend talks, calls and texts can be answered by tapping, typing, speaking or with the talk board. | `src/ui-say-it.js`, `src/ui-talk.js` |
| 255 | The talk board has Undo, after Clear, too. | `src/ui-aac.js` |
| 256 | **"I want to stop talking"** says one line. The words can be changed. | `src/ui-aac.js` |
| 257 | A page of words for a partner or supporter, only if someone turns it on. | `src/aac-boards.js` |
| 258 | Tone of voice: "It could be…", and always a second meaning and a way to ask. | `src/tone.js` |
| 259 | After a talk: what they said is known, what they thought isn't. | `src/ui-talk.js` |
| 260 | Undo, partner page and closing line are in the board tests. | `tests/story-extras.test.js` |
