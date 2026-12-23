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

1. **Some situations are thin.** The four town adventures, six older DSP scenarios, and six phone fixing exercises have deeper routes. Extend this pattern across additional life skills and practical technology situations. Current phone implementation is not yet independently verified.
2. **The first visit downloads all the styles.** They doubled while the scripts shrank.
3. **The browser checks took about 16 minutes.** One of three parts held nearly all the tests that open every screen. Since December 23 they have a job of their own ("screens") and run four at a time. They still grow with each new screen.
4. **All stories load together.** 388 stories are about 1 MB before compression. Opening the first one takes them all. They could load by part of life.
5. **Two ways to do the same thing.** The older town activities (café, groceries, room, picnic) overlap with newer ones. They were kept because they work. "Interactive Workplace" was the plainest double and was removed on December 23, with Sean's agreement.

## What to do next, in this order

| | What | Why |
| --- | --- | --- |
| 1 | Fix what Sean finds on his phone | He finds what the checks can't |
| 2 | Let the town adventures and the older DSP scenarios go more than one way | Town adventures, all six DSP scenarios and all six phone fixing exercises implemented; continue creating practical routes rather than repeating verification |
| 3 | Join the older town activities with the newer ones, or retire them. Ask Sean first | Fewer tiles, less to choose from. **Started** December 23: "Interactive Workplace" is gone |
| 4 | Load the styles of a big feature with the feature | Weak point 2 |
| 5 | Open every screen once per run, and let the other tests share it. Less urgent since the "screens" job | Weak point 3 |
| 6 | Look at the ten open state rules again in the new year | Texas may change after November 2026 |
| 7 | More stories about getting older, moving in with someone, and being the one who helps | **Done** on December 23: [Wave 21](wave-21-later-and-together.md), 39 stories and twelve activities. [Wave 22](wave-22-long-stories.md): two chapter series, "A new helper" and "Sharing a home". [Wave 23](wave-23-more-jobs.md): six more jobs, and eight stories about work that fits. [Wave 25](wave-25-my-choice.md): twelve stories and seven activities about adult decisions |

Don't add a new kind of game before 2 to 4 are done. There is plenty to choose from.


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

- Digital life: lost-phone response and backup contact plans; message delivery failures and mistaken recipients; accessible updates and account recovery; recognizing a fake support request; consent before showing or sharing a screen.
- Communication: choose between AAC, writing, gesture and speech; request a pause; clarify misunderstood instructions; make a plan for times without a familiar communication device.
- Everyday life: a change to a health appointment, a changed bus stop, delayed transport, choosing a different meal, changing a shopping plan, moving into a shared home.
- Work and support: incomplete handoffs, conflicting instructions, inaccessible work materials, a requested accommodation, delegation/consent, and helping a coworker without taking over.

Build each as a small, usable activity with distinct outcomes and a legitimate way to decline, defer, seek help, or remain unresolved. Prefer extending coherent features over overlapping duplicate activities. No new paid services or private-data collection.
