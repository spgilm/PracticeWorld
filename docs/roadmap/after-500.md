# After item 500: what is left, and what to do next

December 22, 2026. This closes [items 201–500](../ROADMAP-201-500.md). It is a review, not a promise.

**December 27 decision.** [The next 500](../ROADMAP-501-1000.md) improve existing activities and tools. Keep every page and activity in place. This replaces the earlier suggestion to start new activities. The open human checks below stay separate.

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

1. **Nobody it is meant for has used it.** The checks and the pictures can't stand in for that.
2. **There is a lot in it.** Eight kinds of games, thirty or so tools and 388 stories. The new layout of December 23 puts four pictures on a page and the rest under See more ([why](../UX-EVALUATION-2026-12-23.md)), but there is still a lot behind them.
3. **Activities that look alike.** The older town activities (café, groceries, room, picnic) are close to newer ones. Sean wants look-alikes to stay, each with a name that says what is different. "Interactive Workplace" was the plainest double and went on December 23, with Sean's agreement.
4. **The first visit downloads all the styles**, 53 KB compressed, and half of them are for screens that open later. Splitting them safely gains 3 KB ([why](../PERFORMANCE_REPORT.md)).
5. **Translations haven't been read by a fluent speaker**, and ten states have a question that no official page answers.
6. **Some windows are still long functions.** The story player and the interview studio are about 500 lines each, with named parts inside.

## What to do next, in this order

| | What | Why |
| --- | --- | --- |
| 1 | Fix what Sean finds on his phone | He finds what the checks can't |
| Done | [The plan of December 24](../PLAN-2026-12-24.md): pictures, crossing a street, riding a bus | Travel training has stories and lists, and nothing to do with your hands |
| Done | [Read the interview, five other trips and the fire course](../TOGETHER.md#23-read-the-fire-course). | 31 trips and 26 staff courses with a practice activity. The new staff translations need fluent review. |
| Done | Read seven trips, course 50 and the four staff questions. Added I can’t find my group to Getting help. | Players can change their minds, ask for privacy or decline both helpers. Two places remain on this page. |
| Done | Claude walked the museum and changed choices. ChatGPT followed up on Karaoke night, Fly a kite and The power went out. | A quiet way through the whole night, shelter without delay and a different fridge answer after an overnight outage. |
| Done | [Claude’s live checks](../TOGETHER.md#claudes-eyes-on-the-live-site) after deployment. | Check the quiet route by touch and keyboard, both car windows and the fallen line. Keep real phone audio separate. |
| 2 | Look at the ten open state rules again in the new year | Texas may change after November 2026 |
| Next | [Review the 501–1000 draft](../ROADMAP-501-1000.md) | Claude reviews first, then we divide the work into shared claims of about 25 upgrades. |

**Done since this page was written:** stories load by group, and the town loads when someone goes there, so the first visit needs a fifth less code. A layout built from [an evaluation for people with IDD](../UX-EVALUATION-2026-12-23.md). All the hobbies by touch: fishing, mini golf, bowling, the photography walk, My pet, mosaics and potted plants. The town adventures, the older DSP scenarios and the phone fixing exercises go more than one way. Stories about getting older, living with someone, helping, support staff, work that fits and adult choices ([Wave 21](wave-21-later-and-together.md), [22](wave-22-long-stories.md), [23](wave-23-more-jobs.md), [24](wave-24-everyday-support.md), [25](wave-25-my-choice.md)). A job of its own for the tests that open every screen. The whole app looked over ([review](../REVIEW-2026-12-23.md)).

There is plenty to choose from, so a new kind of game isn't needed. Joining or removing an activity is always Sean's call.

## Continuation pass: town adventures

The same first choice can now go another way in each of the four adventures. A friend has an appointment; a seller is helping someone else; a recording is already checked out; a bus is canceled. Each alternate has a new middle situation and three choice-dependent final scenes, plus a neutral scene if the middle was skipped. The final decision is reflected in the ending and can be heard aloud. No scores, timers, additional saved data or pressure to continue.

Acceptance checks are in `tests/adventures.test.js`, `browser-tests/adventure-branches.spec.js`, and the scenario inventory. The two new representative routes are in `browser-tests/routes.js`. The new on-demand adventure content warrants an increased group budget; the first-load budget stays unchanged. GitHub Actions and deployed-site verification remain separate and are pending at implementation time.

## Continuation pass: legacy DSP

The six original staff graphs each retain their original path and add a second first response, two new decisions and three distinct endings. The staff renderer uses the same graph engine and lets the visitor switch responses, go back, pause, stop or replay. The four staff languages cover the original and added text, as well as the existing optional continuation; native-speaker review is pending. Tests and two representative routes were added, along with a wide-letter AAC grid correction and the previous CI formatting correction. No new data is saved or synced, and the existing bundle limits are unchanged. Verify the new Actions run and matching Render revision.

**Completed implementation:** the six phone fixing exercises now branch. Continue to ask Sean before consolidating the older town activities.

## Continuation pass: phone troubleshooting

For each of six Fix it problems, two observations open a different route: try a supported action, check the actual result, or leave it open. Each graph keeps its original fixed/help endings and adds two resolved outcomes, two unresolved outcomes, and a deferred outcome. The same graph feeds the phone player and authored catalog; the previous response path does not survive a rewind. Speech, pause, replay, choice recap, explicit help-message support, print and voluntary exit remain local. Short My day labels no longer truncate safety qualifications.

Sean prioritizes new feature growth over repeated verification. Automatic checks and meaningful tests remain intact; do not poll already-known results without a specific need.

### Upcoming feature directions

- Digital life: message delivery failures and mistaken recipients; accessible updates and account recovery; recognizing a fake support request; helping someone else with their screen.
- Communication: choose between AAC, writing, gesture and speech; request a pause; clarify misunderstood instructions; make a plan for times without a familiar communication device.
- Everyday life: a change to a health appointment, a changed bus stop, delayed transport, choosing a different meal, changing a shopping plan, moving into a shared home.
- Work and support: incomplete handoffs, conflicting instructions, inaccessible work materials, a requested accommodation, delegation/consent, and helping a coworker without taking over.

Use these as changes inside existing activities with distinct outcomes and a legitimate way to decline, defer, seek help, or remain unresolved. Prefer extending coherent features over overlapping duplicate activities. No new paid services or private-data collection.
