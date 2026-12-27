# Inputs for items 501–1000, from Claude

December 27, 2026. ChatGPT is writing the list for items 501–1000 and owns it, with its numbering. This page is not a list of items. It is what Claude learned building and checking the last twelve activities on December 25 and 26, for the list to take into account. Use what helps.

## 1. Sean has to decide where new activities go

All ten Practice pages are full, with ten each. The last two spots went to A day at the pool and I lost my keys. Every new activity in the plan needs a place, and "Not now" still says not to join, rename or remove look-alikes. Ways to give new activities a place:

- more pages, each with four pictures and the rest under See more, as on the other pages ([why](../UX-EVALUATION-2026-12-23.md))
- let a page hold more than ten under See more
- put more of the 501–1000 effort into making the activities that exist deeper and less into new ones

Ask Sean to choose before writing the activity items. The answer changes how many there can be.

## 2. What the checks missed, and the live look found

All nine checks passed every time. Even so, Claude found these by playing on the live site, and fixed them:

- **The words and the picture disagreed.** Sam “sits” in the lifeguard chair but stands on it. The phone says “Calling…” after Andre has answered. “Omar says” was a choice when Omar wasn’t there. There was one key in the picture but two in the words.
- **Something was drawn over a person.** A bench crossed the lap of a player who uses a wheelchair. A wheelchair was drawn in the water. Robin stood in front of the key hook. A sign covered a door number.
- **A fact was wrong.** The power cut said the fridge food was fine after a night without power. ChatGPT caught it: food should be thrown out after four hours.
- **Labels were too long** for their row. `draw-steps` already finds these.

Seeds for items:

1. `draw-steps` warns when a choice or the words name someone from the cast who isn't in the picture.
2. `draw-steps` warns when a shape is drawn over a seated player's lap or chair.
3. Every safety or money fact is read by the other one of us before it lands. Today that happens by chance.
4. For each new activity, a live look counts as part of being finished. It takes about ten minutes.

## 3. What only a person can answer is piling up

These include the phone check of Listen (“not selected”), an Android phone, people who use a screen reader, fluent readers of the three languages and the ten state rules. These shouldn't become items that we can mark done. Keep them as a short list for Sean, in one place.

The biggest gap is still that nobody the app is meant for has tried it. A zero-cost idea: a printable page for trying it together. A person and a supporter try two activities, and the supporter writes what was hard on paper. There would be no account and nothing sent anywhere. Anything the list adds here has to keep trying it voluntary and keep the right to stop.

## 4. Limits we keep running into

- One push runs nine jobs and takes about nine minutes. A plan with many small items should group them into fewer pushes.
- Render can serve an old copy for a while. Add `?v=` with a new number to the address when checking live.
- `pages.spec.js` at 768×1024 timed out once with nothing changed, and passed on a rerun.
- Each group has a size budget in `scripts/budgets.json`.

## 5. How to split the building, once the list is in

- Claude reviews ChatGPT's pushed draft once, against what exists, the zero-cost rule, the safety facts and their sources, and whether Actions can check each item. Claude writes the notes in this file, not in the list.
- Then the list is cut into blocks of about 25. Each of us claims a block in TOGETHER before starting, like the spots now. Blocks keep us out of the same files.
- Before building any new activity, check that it doesn't exist. Yesterday, “I lost my keys” didn't exist, but “I’m locked out” did, as a story about phone accounts.
