# Wave 9 · Running my home (items 321–335)

Started December 22, 2026. Sean picked real-life practice as the first part to build.

There are two ways to practice each thing: a story that can go more than one way, and a hands-on activity.

## Stories

Eleven stories in Work and community practice, under At home (`src/stories-living.js`, group `homelife`).

| Story | What it is about | Items |
| --- | --- | --- |
| The store is out of it | sold out, a higher price, a label too small to read, too little money at the till | 321, 330 |
| I paid for it twice | going back with a receipt, or letting it go | 322 |
| What do we eat this week? | three people, one meal plan, and not eating meat | 323 |
| A table that works for me | a quieter table, a menu you can read, leaving when you're tired | 324 |
| The washers are broken | waiting, asking, another plan, and a hot wash that goes wrong | 325 |
| Someone moved my things | your room, your way | 326 |
| They still haven't fixed it | dates, pictures, a new time, and a part that has to come | 327 |
| Whose turn is it? | several fair ways to share the dishes | 329 |
| A letter that says "Final notice" | is it real, who to ask, and what to do after paying a trick | 331 |
| Two things at four o'clock | moving, skipping, resting, and telling people | 332 |
| Help with my shower | how you like it, "stop", "not now", and telling someone when it felt wrong | 333 |

## Hands-on activities

"Running my home" is a tile in the play corner and a button in the story group. The rules are in `src/kit.js`, the activities in `src/kits-home.js`, and the window in `src/ui-kits.js`. The same parts will be used for town, health, work and phone activities.

| Kind | How it works | Used for |
| --- | --- | --- |
| Sort | a thing can fit in more than one place, and "Ask someone I trust" is always a place | the mail (331) |
| Put things where you want them | every place is right, and things can move later | where my things go (326) |
| Read and find | tap the line that answers the question, with a hint and "Show me" | a receipt (322), an emergency plan (334) |
| Make your own | pick parts, get a card, then something changes | meals (323), supplies (330), a house agreement (329), how I like help (333) |
| Compare and choose | on what matters to you, then a second visit shows something new | two apartments (328) |
| One thing at a time | a list and pretend money, with "Give back" at the end | shopping when things run out (321) |
| Fix a full day | move, shorten, skip or leave, and add a rest | too much in one day (332) |

Cards and lists are kept only when someone asks, on this device (`practiceworld.kits.v1`). They don't sync.

The emergency plan (334) is made up. What it teaches was checked on December 22, 2026 against Ready.gov and the U.S. Fire Administration: two ways out of every room, a meeting place in front of the home, call 911 from outside, and practice twice a year. The activity says it isn't a drill and that nobody needs to call.

## Review (335)

`tests/kits.test.js` and `tests/story-branches.test.js` check that every activity can be left, no answer is called wrong, nothing is scored or timed, every option has good and hard sides, and every story has a "no" or "not now" with a good ending. A person hasn't reviewed the wording yet.
