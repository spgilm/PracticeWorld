# Wave 2 — stories that really branch

[Back to roadmap](../ROADMAP-201-500.md). Sean's request on December 22, 2026: build out the decision trees "so there's multiple ways the situation could potentially go which is more realistic". Wave 1 added a follow-up after each story. This wave changes the stories themselves.

## What a story can do now

- **The same choice can go more than one way.** A choice keeps its first response and can list others in `or: [{next, feedback, sets, mood}]`. The first time, it goes as written. After that, `wayFor` in `src/engine.js` picks a way that can still end somewhere new. "Like real life" may start with any of them. It is never random, so a test and a replay give the same result.
- **A later part can be another time, place and person.** A step can have `time` ("The next day"), `at` (a place) and `with` (who is there). The picture changes, and `time` shows as a line between what happened and what comes next.
- **The picture follows the story's own time of day,** not the player's clock (`hour` in `src/acting.js`). A story can set `hour` when its words don't say it.
- **Choices carry into later chapters.** A chapter's `needs`, `unless` and `when` can read a flag from an earlier chapter. `src/chapters.js` works out which ones (`carries`), and the audit starts a chapter with each of them.
- **The end shows a map** (`src/story-map.js`): where you went, the endings you found, and the ones that are still open. "Same choice, another day" goes back to the last choice that can go another way. "Endings I found" lists them side by side in words.

- **"Inside a story"** (`branches.html`, `branches.js`, data from `scripts/build-branches.js`) is a public page that draws every branch of twelve situations and walks through them. The build makes its data from the stories, so it can't fall behind.

## What was written

| Source | Before | Now |
| --- | --- | --- |
| 32 town event stories | 1 decision, 2 endings each | 3–5 decisions, 3 or more endings |
| 2 text threads (friend, supervisor) | 1 decision | 3–4 decisions, 5–6 endings |
| 111 short work and community stories | 2 decisions | 3–6 decisions, 3 or more endings |
| 123 longer work and community stories | always went the same way | each has a choice that can go another way |
| 19 calls, texts and posts, 6 conversations | 1–2 decisions, or one way through | 30 choices that can go another way |
| 41 staff scenarios | 2 or more decisions | the best first answer can go another way; Spanish, Brazilian Portuguese and Haitian Creole are waiting for native review |
| 8 staff talks | 2 decisions, 3 endings | the best first answer can meet a harder reply, with one more step and a fourth ending; same languages, same review |
| 21 situations in "Practice real situations", 8 role practices | always went the same way | the best first answer can go another way, with one more step (`src/practice-paths.js`) |
| The vet visit | 2 decisions, 4 endings | up to 8 decisions, 10 endings, with a bill, a phone call and a second thought at home |
| 33 chapters | 2 decisions | 3 or more, and 21 choices that depend on an earlier chapter |

Branches for the community stories are in `src/story-paths-life.js`, `-places.js`, `-work.js`, `-jobs.js`, `-care.js` and `-more.js`, for the chapters in `src/story-paths-chapters.js`, and for calls, texts and conversations in `src/story-paths-phone.js`. `src/story-paths.js` adds them, so the first version of each story stays readable in its own file.

## Rules for writing a branch

- Other people decide for themselves. They can say no, be busy, be wrong, or be in a bad mood, and that isn't the player's fault.
- A choice that goes badly can be repaired at the next step or on the next day. No ending says "wrong".
- "No", "not now", "I changed my mind" and "I need a break" are choices like any other, and they have good endings.
- Money, time, buses and closed doors are real limits. There is always a second way.
- Danger has a cost in the story, and help comes. Nobody is blamed for being hurt, cheated or bullied.
- The four stories about loss have more steps but no surprises (`or`), on purpose. A test checks this.
- At most four choices, at most 20 words in a sentence, and every branch reachable (`tests/story-branches.test.js`).

## Roadmap items

- **216** delayed consequences, **219** repairs with more than one step, **220** reversible choices, **221** uncertain information, **222** refusals, **223** help escalation, **224** negotiation, **225** other people's choices, **226** limits, **227** open endings: in the stories above. The sources that still have the first version are listed under "Next".
- **217 / 218** more than one good way and trade-offs: in many stories, not yet reviewed one by one.
- **228** recap: "See my choices" lists each choice and what followed, without a grade.
- **229** comparing: the map, "Endings I found", and two ways side by side (see [Wave 3](wave-03-my-stories.md)).
- **230** review: the automatic checks run in CI. A person still has to read the stories.
- **231 / 232 / 234** save my place: a button from the second step on. It keeps the picked choices only, on this device, shows where it was before going on, and lets go after 60 days, at the end, or when the story has changed (`src/story-places.js`).
- **238** choices across chapters: built, with flags kept per series.

## Post-500 continuation

The four town adventures now support alternate first responses, route-dependent last scenes, and distinct endings through `src/adventures.js`. Their existing stateful practice controls remain instead of moving them into the story player. The forward graph adapter in `scripts/scenario-catalog.js` audits those real transitions, including skipping, and represents each alternate as an `or`. The adventure commit passed unit coverage but failed formatting and a wide-letter AAC assertion; the following continuation addresses both.

All six original DSP graphs now also include a deterministic alternate first response, two additional decisions, and three alternative endings. Their actual graph edges are audited; the renderer lets the visitor change the last response, go back, pause, or leave. Original paths, optional reflections, and follow-ups remain. The four-language staff catalog covers these graphs and follow-ups. The combined rerun and native-language/live/device review are pending. The six phone fixing exercises now also branch: two alternate observations each, distinct resolutions and still-open outcomes, and a deferred exit. The phone player and catalog share the actual graph. The existing general checklist, optional follow-up, and help outcome remain beside the new rewind, pause, spoken path, and help message controls. The new implementation is awaiting the normal automatic checks; Sean prefers feature growth over redundant CI/deployment polling.

## Next

1. The follow-ups from Wave 1: only the ten pilots have text of their own in the middle steps.
2. Run Story voices after story text changes. It ran on December 22 after the branches were written, so every line of the 68 recorded stories has its recording again.
