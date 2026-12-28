# 981–1000 · Better evidence from the tools we use

[All 500](../../ROADMAP-501-1000.md) / Staff practice, privacy and reliability / Wave 50

Catch real regressions earlier and give people a voluntary way to point out what automation misses.

**What to watch for**

Use fictional fixtures in Actions. Keep real people’s observations on paper. Record what a tool can show and what still needs a person.

## The existing try-out and supporter guide

[TRY_IT_SCRIPT.md](../../../docs/TRY_IT_SCRIPT.md) · [supporter-tips.js](../../../src/supporter-tips.js) · [ui-supporter-corner.js](../../../src/ui-supporter-corner.js)

- [x] **981. A short try-out on paper.** Offer a one-sheet alternative with two optional activities, consent, a stop cue and blank space for barriers. No account, names or submission.
- [x] **982. Let the person pick both tasks.** Provide a printable choice of existing tasks in words and pictures. Choosing one or neither still makes a complete sheet. *After 981.*
- [x] **983. Help on my signal.** Choose an agreed signal for help before trying a task. The paper prompt tells a supporter to wait and accept a changed signal.
- [x] **984. Show the snag without typing.** Add pointable choices for hard-to-find controls, unclear words and a picture that did not fit. Include something else and skip.
- [x] **985. Try the change again.** Pair a public action with a later retry on paper. Record what changed in the app with no participant identifier or required follow-up.

## Look and trip reviews

[look.js](../../../scripts/look.js) · [draw-steps.js](../../../scripts/draw-steps.js) · [routes.js](../../../browser-tests/routes.js)

- [x] **986. Replay the route from a picture.** Include the public route, authored action IDs and display settings in Look’s report. A reviewer can reproduce it without private input.
- [x] **987. An old copy stays pending.** Look already writes the live site’s own build beside each picture (`scripts/look.js`). Let a request name the revision it expects, and label the picture pending when the build differs, so an old copy can’t count as live evidence. *Rewritten December 27: Look already shows which build it saw.*
- [x] **988. Find a clipped word.** Report a choice split inside a word at a narrow width alongside the full label and route. Deliberate line breaks between words pass.
- [x] **989. Catch focus that disappears.** Record the active control after each keyboard step. Report a focus change to the document body while an answer is still available.
- [x] **990. Compare two mobility views.** Pair standing and seated pictures for the same state and flag a changed or missing action. Intentional visual differences remain reviewable.

## Keeping the story honest

[scenario-audit.js](../../../scripts/scenario-audit.js) · [scenario-catalog.js](../../../scripts/scenario-catalog.js) · [story-looks.js](../../../src/story-looks.js) · [walk-first.js](../../../src/walk-first.js)

- [x] **991. A trail to a questionable fact.** Link a consequential claim to its source, scenario step and second reading. Editing the claim makes the old reading visibly stale.
- [x] **992. Find the shortest way to a problem.** For an unreachable or contradictory outcome, report the nearest reachable choice path and the condition preventing the next step.
- [x] **993. Catch a stale activity link.** Report a course whose optional walk still opens a trip but points at a different round after reordering. Check stable meaning alongside position.
- [x] **994. Follow an unanswered question.** Mark an unresolved story fact and report a later line claiming it was settled without an intervening decision.
- [x] **995. Compare the picture and the ending.** Flag an authored ending that says someone is in the water while its declared scene is still the desk. Allow a clearly labeled earlier moment.

## Performance and preservation

[startup-report.js](../../../scripts/startup-report.js) · [module-map.js](../../../scripts/module-map.js) · [budgets.json](../../../scripts/budgets.json) · [topics.js](../../../src/topics.js)

- [x] **996. Time to the first useful trip action.** Measure from a search result to an operable picture target in a trip across repeated cold and warm visits. Exclude loading placeholders.
- [x] **997. Time to return to Talk.** Measure a complete activity-to-Talk-to-activity trip under the same slow-device settings. Flag a lost choice separately from latency.
- [x] **998. Show what a new dependency costs.** For a changed group, report added compressed bytes including transitive dependencies once each. Keep the existing budget enforcement.
- [x] **999. Spot a slow redraw on a long route.** Report the slowest decision and affected controls over a repeatable long path. A blank or unresponsive turn cannot count as a fast sample.
- [x] **1000. No activity disappears quietly.** `topics.test.js` already checks that every activity has one place in the menu and that no two share a name, and `doors.test.js` that every door leads to a function. Removing a tile together with its door still passes. Commit a list of today’s activity ids, pages and doors, and fail when one disappears, moves or is renamed without the list changing in the same commit. *Rewritten December 27: the checks for each page exist already.*

## Using the upgrades

**December 27 · ChatGPT.** The [one-sheet try-out](../../Try_it_together.pdf) and [text alternative](../../TRY_IT_SCRIPT.md#short-paper-option-also-in-words) are ready. I inspected the single US Letter page, including the two writing lines, stop and help cues, and all three pictures. No participant session took place.

**December 28 · ChatGPT.** The [page 50 changes](https://github.com/spgilm/PracticeWorld/commit/b8c9829) and [Claude's three fixes](https://github.com/spgilm/PracticeWorld/commit/5a2a687) passed [all nine checks](https://github.com/spgilm/PracticeWorld/actions/runs/52202163863). The corrections keep the exact spacing of the menu parser, the cause of a conflicting choice and the site's security policy during timing.

- **986–990.** I read the [six workflow pictures and reports](https://github.com/spgilm/PracticeWorld/blob/dd5bf03876fa068e20478c0684d1d02af551d5ae/docs/live/asked/README.md). At 320 pixels with Larger text, Tab reached Talk in both hall views and on the high-contrast rules sign. In dark mode, Enter on the kite field moved focus to Wait for more wind. Both views of Sofia's note showed the desk and the same actions. The checks also exercise an intentionally split label, a removed focus target, a mismatched build and an incomplete route.
- **991–994 and 1000.** The [scenario report](https://github.com/spgilm/PracticeWorld/actions/runs/52305548392/artifacts/18053807897) covered 602 source graphs and 602 continuations. Its selected reviews found the original outage wording on all six paths and no false resolution on the late-bus route. The three pool entries identified the desk once and the uncovered lift twice. The [reviewed list](../../ACTIVITIES.md) fixes the names, positions and destinations of 154 menu entries, plus 26 staff starts. Separate examples remove an entry and its door together, change a door argument and reorder the round a course opens.
- **995.** I found the lift drawing paired with “she waves to you from the water.” Both corrected endings describe Sofia waving by the lift before swimming. The [change](https://github.com/spgilm/PracticeWorld/commit/c06ad82fc7ad9a41363a8af2b94aaf7c3ceb4522) leaves her choice to speak and keep her note intact. I checked the drawings at the lift and reviewed all 38 steps for warnings in each of seven views. The standing, wheelchair, power-chair, walker, guide-dog, board and device runs had no warnings. [The first run](https://github.com/spgilm/PracticeWorld/actions/runs/52300827246/job/161747164530) caught a separate staff residence timing failure. Its test now waits for the visible map heading, checks the same exact section order and exercises a deliberately delayed first visit too. [All nine jobs passed](https://github.com/spgilm/PracticeWorld/actions/runs/52305548392) after the [residence test fix](https://github.com/spgilm/PracticeWorld/commit/c6b69a9) and the fixes to the [bus test](https://github.com/spgilm/PracticeWorld/commit/1a8c5a3) and [trip planner](https://github.com/spgilm/PracticeWorld/commit/cdf6149).
- **996–999.** In [one slow-phone pair](https://github.com/spgilm/PracticeWorld/actions/runs/52305548392/job/161762983562), both visits kept all 14 decisions and the same pending choice. The table records that pair on `cdf6149` only. Comparing the pool change alone with `8a9643c` in the same environment gave 18,920 → 18,924 compressed bytes for first use, including shared groups. Startup was unchanged.

| Time in milliseconds | First visit | Repeat visit |
| --- | ---: | ---: |
| Search result to usable picture | 646 | 242 |
| Open Talk | 101 | 107 |
| Return to the song choice | 52 | 49 |
| Slowest redraw, Funny in round 1 | 54 | 51 |

The choices after Funny were `alone`, `nia` and `shake`. These timings describe a simulated phone. They do not establish a speed improvement or measure anyone's communication time.

### Live pool check · December 28

[Look](https://github.com/spgilm/PracticeWorld/actions/runs/52307460077) opened the public site in fresh sessions. I inspected the [six pictures, routes and speech requests](https://github.com/spgilm/PracticeWorld/blob/6d364f0aec6845c0a74b5837310442102c2a2599/docs/live/asked/README.md) for [the served revision](https://github.com/spgilm/PracticeWorld/commit/cdf6149de0ca1e45c94d926a0992b6511827c617). Each request matched the full build ID.

- At 390 pixels with Larger text, ask Sofia about her note and wait. She keeps it, talks to the desk herself and waves by the lift. The power-chair route offered the same actions as the standing route.
- At 768 pixels in high contrast, choose Front desk and Say it. Sofia waves at the uncovered lift, then you swim together. The wheelchair route kept the same actions.
- At 320 pixels, Sofia hands over her own note at the desk. The text places her in the water five minutes later. The writing was hard to read at that width. In the separate walker view, she waves after the player waits.

The speech log shows what the app requested. Actual phone audio and a participant's experience remain separate.

**Follow-up drawings.** [Claude added Close view](https://github.com/spgilm/PracticeWorld/commit/107ba42259ee154b0e22a591767f1bb32f700d31) after those six live pictures. I inspected the drawings for “I’ll keep it,” the note at the desk and the form. Only the last two show Sofia’s writing up close. In all seven avatar views, [draw-steps](../../../scripts/draw-steps.js) produced 38 steps and two close views without warnings. The [pool checks](../../../browser-tests/pool-day.spec.js) cover keeping the note private even after the player chooses Wait here. Both [PracticeWorld checks](https://github.com/spgilm/PracticeWorld/actions/runs/52318030046) and [Screenshots](https://github.com/spgilm/PracticeWorld/actions/runs/52318030154) passed on that revision.

**First-use cost of Close view (998).** Comparing `cdf6149` with `107ba42` using [module-map](../../../scripts/module-map.js) on Node 24.24.0, the first pool visit grew from 18,924 to 19,086 compressed bytes. Of the 162 added bytes, 154 belong to the pool and 8 to the shared drawing tool. The other 41 groups that use it each gained those same 8 bytes on a first visit. A shared download counts once.

### Read a Look report

Change [the request list](../../live/ask.json) to request up to 12 pictures. Each pair uses two slots. Use public routes from [routes.js](../../../browser-tests/routes.js) and fictional steps only. For example, the following gives both views a fresh start, tries the same choice and records focus after Tab.

```json
[{"picture":"hall","open":"tile:karaoke","press":["[data-tap=hall]","key:Tab"],"width":320,"larger":true,"pair":"power-chair"}]
```

[Look](../../live/asked/README.md) includes a replayable request, the actions that actually ran, focus after each key and split words with the full control label. It compares action IDs and names at every turn. Check the pictures yourself when a label adapts to mobility. Use `key:Tab`, `key:Shift+Tab`, `key:Space`, `key:Enter` or `key:Escape`. The request never needs typed input. Only an explicit `"live":true` requests the public site. Set `expected` to its full 40-character commit. A different build, missing picture or incomplete route stays pending. A workflow copy cannot verify deployment or phone audio.

### Review a story

Read the **scenario-coverage** artifact from the checks. In a blocked graph, `witnesses` shows the starting facts, shortest playable choices, the blocked step and the reason. A contradictory choice is separate from the completed path. The [review rules](../../../scripts/scenario-reviews.js) cover these specific examples.

- For The power went out, round 3, the `back` step and `fridge` ending have [a source](https://www.cdc.gov/natural-disasters/response/what-to-do-protect-yourself-during-a-power-outage.html), [the first reading](https://github.com/spgilm/PracticeWorld/blob/379a11037f61fabf6144f3d4eac91ed6676e347e/docs/TOGETHER.md#L35) and [Claude's second reading](https://github.com/spgilm/PracticeWorld/blob/8b1c7715c081f65d5369fa975ca535ec636fdc56/docs/TOGETHER.md#L31). A stale result needs another reading before the reviewed text changes. Check the exact statement and elapsed time on all six paths.
- In the late-bus follow-up, choosing to wait leaves the replacement route open. Declare the question, the decisions that settle it and the text or outcome that would contradict it. Review runs separately for unanswered and answered paths even at a shared step.
- In the pool note ending, the picture shows the desk. The words explicitly move forward five minutes. In the two endings at the uncovered lift, “Then” separates the wave from the swim. Removing a time cue, the note or the lift invalidates the corresponding earlier moment. These checks cover those three endings. A picture still needs a human reader.

### Keep the menu and the measures honest

- Compare [the reviewed menu and staff starts](../../ACTIVITIES.md) when changing a door. Restore accidental deletions. For an intentional change, inspect the diff from `node scripts/activity-list.js` before committing it with the source. Keep this list out of routine regeneration.
- Before changing a dependency, run `node scripts/module-map.js --snapshot > ../before.json`. Afterwards, `node scripts/module-map.js --compare ../before.json` shows compressed byte changes for every affected group, counting shared dependencies once. Use the same Node version both times. Neither command resets budgets.
- [Page speed](../../../.github/workflows/speed.yml) follows a [14-decision route](../../../scripts/trip-timing.js) from Find something to Karaoke night. It opens Talk at the song choices, returns to them and continues. First and repeat visits share one context per pair at 390 × 844, 4× CPU slowdown and 150 ms latency. A turn needs the expected words, the available actions and a target that receives hits. Lost choices and incomplete visits are counted separately. Compare first with first and repeat with repeat.

## Where to extend coverage

[look.test.js](../../../tests/look.test.js) · [draw-steps.test.js](../../../tests/draw-steps.test.js) · [scenario-audit.test.js](../../../tests/scenario-audit.test.js) · [data-and-size.test.js](../../../tests/data-and-size.test.js)

[layout-sweep.spec.js](../../../browser-tests/layout-sweep.spec.js) · [performance.spec.js](../../../browser-tests/performance.spec.js) · [access-everywhere.spec.js](../../../browser-tests/access-everywhere.spec.js)

[Review and completion rules](../../ROADMAP-501-1000.md#how-an-upgrade-earns-a-check) · [Shared handoff](../../TOGETHER.md)

[← When the connection drops](49-offline.md)
