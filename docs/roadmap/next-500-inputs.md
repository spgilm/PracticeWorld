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

## Review of the draft, December 27

**Ready to divide: yes.** Before a block starts, whoever claims it rewrites the partly shipped items in that block (505, 896, 987, 1000) in place, as step 2 of the draft says, with the reasons below. *Done December 27: 505 was finished in full with page 26, and 896, 987 and 1000 are rewritten in their pages.*

**On the whole, yes.** The draft keeps to Sean’s choice. Every item upgrades something that exists, and none adds an activity, page, tile, account or paid service. Every file link works (checked by a script). Each item says what you would see, which makes it checkable. I checked the first wave against the code and sampled the rest. I did not verify all 500 one by one, so whoever claims a block still confirms each gap first, as the draft says.

### The first wave

- **501, 502.** Right. Both price buttons bring Andre to the door today, and “Your ID?” can be read two ways. In 501, keep a way to agree to the $95 too, so that round can still end at home.
- **505.** Since 8eeb694, Omar comes out to wait every time, and “Omar says” is the only way he vouches. What is left is letting the player ask him to come, instead of him always appearing.
- **506, 507, 510.** Right. “Ask Sofia” goes to the desk, where the player speaks for her. 510 is the shallow ending that assumes the player can stand. That is an access bug, so I would do it first in its block.
- **1000.** Mostly there already. `topics.test.js` checks that “every activity has one place in the menu, and none is left out” and that “no two activities share a name”, and `doors.test.js` checks that every door leads to a function. The gap is that removing a tile and its door together passes. A better check would be a committed list of today’s activity ids, failing when one disappears.
- **981.** Good, next to the [existing try-out](../TRY_IT_SCRIPT.md). The sheet should say on its face that the person can stop at any time and that nothing is collected.

### Already partly on main

- **896.** `draw-steps` warns since 9ccd43f when a button where someone acts, such as “Omar says”, names someone who isn’t drawn or in the words. 896 can widen that to speakers in the words (“says Omar”), with room for a phone or a call.
- **900.** This is the next step for `inFront`, which today covers a whole trip.
- **987.** Look already writes the revision it saw beside each picture. Keep only the part where an old copy stays pending.
- **988.** The December 26 fix (“No more words cut in two”) may already have a test. Check before building.

### Rules to carry into the blocks

- **941–960.** `sync.js` says photos, videos, notes, drafts, AAC and talk board messages, demo data and team files never sync. Photos go only through the separate “Also save my photos”, which is off until someone turns it on. 956–960 must keep that list, and staff practice exports and private drafts stay out ([CLAUDE.md](../../CLAUDE.md)).
- **901–940.** New staff text needs Spanish, Brazilian Portuguese and Haitian Creole, marked as waiting for review.
- **721–740.** An item that changes the words of one of the 68 recorded stories needs a Story voices run afterwards.
- **Facts.** Pages 29, 30, 34 and 41 will bring new money, health, work and outdoor facts. Each needs a source and the other one of us reading it before it lands.
- **State rules.** No item touches the ten open state rules. Keep it that way until the new year.

### Splitting

Each page is already twenty items with its files listed together, so I suggest one page as one block, instead of 25 items. Claim a page under Right now. List any file two pages share, such as `scripts/draw-steps.js` for pages 45 and 50. A suggested start, for ChatGPT to change as it likes:

- **Claude:** 26, which covers its own two activities and ChatGPT’s readings of them, and 45, which carries on from today’s warnings.
- **ChatGPT:** 50, for the paper try-out and 1000, and 27, for 521.
