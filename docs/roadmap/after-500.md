# After item 500: what is left, and what to do next

December 22, 2026. This closes [items 201–500](../ROADMAP-201-500.md). It is a review, not a promise.

## What only a person can do

| Item | What is ready | What is missing |
| --- | --- | --- |
| 264, 269 | Android's back gesture and the phone keyboard | someone with an Android phone, five minutes |
| 276 | "Check the voice" and a page to write on | the lines in [the device checklist](../DEVICE_CHECKLIST.md) |
| 298, 299, 300 | A walk through Home, the talk board, a story and settings for TalkBack, VoiceOver and NVDA | someone who uses one. The weekly "Screen readers" workflow lets NVDA and VoiceOver read five paths, which is not the same |
| 442 | A review sheet for each language | a fluent speaker of Spanish, Brazilian Portuguese or Haitian Creole |
| 453 | A list of the state rules nobody could confirm | an answer from the state's own office |

Nobody with an intellectual or developmental disability has tried the app as part of this work. No document may say so.

## What is weak

1. **Some situations are thin.** The four town adventures and six older DSP scenarios have deeper routes; the six phone fixing exercises remain to be expanded. The combined fixes still require CI and live review.
2. **The first visit downloads all the styles.** They doubled while the scripts shrank.
3. **The browser checks take about 15 minutes.** The tests that open every screen grow with each new screen.
4. **Two ways to do the same thing.** The older town activities (café, groceries, room, picnic) overlap with newer ones. They were kept because they work.

## What to do next, in this order

| | What | Why |
| --- | --- | --- |
| 1 | Fix what Sean finds on his phone | He finds what the checks can't |
| 2 | Let the town adventures and the older DSP scenarios go more than one way | Town adventures and all six DSP scenarios implemented; verify the combined CI run and deployed site |
| 3 | Join the older town activities with the newer ones, or retire them. Ask Sean first | Fewer tiles, less to choose from |
| 4 | Load the styles of a big feature with the feature | Weak point 2 |
| 5 | Open every screen once per run, and let the other tests share it | Weak point 3 |
| 6 | Look at the ten open state rules again in the new year | Texas may change after November 2026 |
| 7 | More stories about getting older, moving in with someone, and being the one who helps | Not covered by the 311 stories so far |

Don't add a new kind of game before 2 to 4 are done. There is plenty to choose from.


## Continuation pass: town adventures

The same first choice can now go another way in each of the four adventures. A friend has an appointment; a seller is helping someone else; a recording is already checked out; a bus is canceled. Each alternate has a new middle situation and three choice-dependent final scenes, plus a neutral scene if the middle was skipped. The final decision is reflected in the ending and can be heard aloud. No scores, timers, additional saved data or pressure to continue.

Acceptance checks are in `tests/adventures.test.js`, `browser-tests/adventure-branches.spec.js`, and the scenario inventory. The two new representative routes are in `browser-tests/routes.js`. The new on-demand adventure content warrants an increased group budget; the first-load budget stays unchanged. GitHub Actions and deployed-site verification remain separate and are pending at implementation time.

## Continuation pass: legacy DSP

The six original staff graphs each retain their original path and add a second first response, two new decisions and three distinct endings. The staff renderer uses the same graph engine and lets the visitor switch responses, go back, pause, stop or replay. The four staff languages cover the original and added text, as well as the existing optional continuation; native-speaker review is pending. Tests and two representative routes were added, along with a wide-letter AAC grid correction and the previous CI formatting correction. No new data is saved or synced, and the existing bundle limits are unchanged. Verify the new Actions run and matching Render revision.

**Next practical depth task:** the six phone fixing exercises, keeping safe troubleshooting, deferral, and escalation available. Continue to ask Sean before consolidating the older town activities.
