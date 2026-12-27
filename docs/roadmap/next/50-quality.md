# 981–1000 · Better evidence from the tools we use

[All 500](../../ROADMAP-501-1000.md) / Staff practice, privacy and reliability / Wave 50

Catch real regressions earlier and give people a voluntary way to point out what automation misses.

**What to watch for**

Use fictional fixtures in Actions. Keep real people’s observations on paper. Record what a tool can show and what still needs a person.

## The existing try-out and supporter guide

[TRY_IT_SCRIPT.md](../../../docs/TRY_IT_SCRIPT.md) · [supporter-tips.js](../../../src/supporter-tips.js) · [ui-supporter-corner.js](../../../src/ui-supporter-corner.js)

- [ ] **981. A short try-out on paper.** Offer a one-sheet alternative with two optional activities, consent, a stop cue and blank space for barriers. No account, names or submission.
- [ ] **982. Let the person pick both tasks.** Provide a printable choice of existing tasks in words and pictures. Choosing one or neither still makes a complete sheet. *After 981.*
- [ ] **983. Help on my signal.** Choose an agreed signal for help before trying a task. The paper prompt tells a supporter to wait and accept a changed signal.
- [ ] **984. Show the snag without typing.** Add pointable choices for hard-to-find controls, unclear words and a picture that did not fit. Include something else and skip.
- [ ] **985. Try the change again.** Pair a public action with a later retry on paper. Record what changed in the app with no participant identifier or required follow-up.

## Look and trip reviews

[look.js](../../../scripts/look.js) · [draw-steps.js](../../../scripts/draw-steps.js) · [routes.js](../../../browser-tests/routes.js)

- [ ] **986. Replay the route from a picture.** Include the public route, authored action IDs and display settings in Look’s report. A reviewer can reproduce it without private input.
- [ ] **987. An old copy stays pending.** Look already writes the live site’s own build beside each picture (`scripts/look.js`). Let a request name the revision it expects, and label the picture pending when the build differs, so an old copy can’t count as live evidence. *Rewritten December 27: Look already shows which build it saw.*
- [ ] **988. Find a clipped word.** Report a choice split inside a word at a narrow width alongside the full label and route. Deliberate line breaks between words pass.
- [ ] **989. Catch focus that disappears.** Record the active control after each keyboard step. Report a focus change to the document body while an answer is still available.
- [ ] **990. Compare two mobility views.** Pair standing and seated pictures for the same state and flag a changed or missing action. Intentional visual differences remain reviewable.

## Keeping the story honest

[scenario-audit.js](../../../scripts/scenario-audit.js) · [scenario-catalog.js](../../../scripts/scenario-catalog.js) · [story-looks.js](../../../src/story-looks.js) · [walk-first.js](../../../src/walk-first.js)

- [ ] **991. A trail to a questionable fact.** Link a consequential claim to its source, scenario step and second reading. Editing the claim makes the old reading visibly stale.
- [ ] **992. Find the shortest way to a problem.** For an unreachable or contradictory outcome, report the nearest reachable choice path and the condition preventing the next step.
- [ ] **993. Catch a stale activity link.** Report a course whose optional walk still opens a trip but points at a different round after reordering. Check stable meaning alongside position.
- [ ] **994. Follow an unanswered question.** Mark an unresolved story fact and report a later line claiming it was settled without an intervening decision.
- [ ] **995. Compare the picture and the ending.** Flag an authored ending that says someone is in the water while its declared scene is still the desk. Allow a clearly labeled earlier moment.

## Performance and preservation

[startup-report.js](../../../scripts/startup-report.js) · [module-map.js](../../../scripts/module-map.js) · [budgets.json](../../../scripts/budgets.json) · [topics.js](../../../src/topics.js)

- [ ] **996. Time to the first useful trip action.** Measure from a search result to an operable picture target in a trip across repeated cold and warm visits. Exclude loading placeholders.
- [ ] **997. Time to return to Talk.** Measure a complete activity-to-Talk-to-activity trip under the same slow-device settings. Flag a lost choice separately from latency.
- [ ] **998. Show what a new dependency costs.** For a changed group, report added compressed bytes including transitive dependencies once each. Keep the existing budget enforcement.
- [ ] **999. Spot a slow redraw on a long route.** Report the slowest decision and affected controls over a repeatable long path. A blank or unresponsive turn cannot count as a fast sample.
- [ ] **1000. No activity disappears quietly.** `topics.test.js` already checks that every activity has one place in the menu and that no two share a name, and `doors.test.js` that every door leads to a function. Removing a tile together with its door still passes. Commit a list of today’s activity ids, pages and doors, and fail when one disappears, moves or is renamed without the list changing in the same commit. *Rewritten December 27: the checks for each page exist already.*

## Where to extend coverage

[look.test.js](../../../tests/look.test.js) · [draw-steps.test.js](../../../tests/draw-steps.test.js) · [scenario-audit.test.js](../../../tests/scenario-audit.test.js) · [data-and-size.test.js](../../../tests/data-and-size.test.js)

[layout-sweep.spec.js](../../../browser-tests/layout-sweep.spec.js) · [performance.spec.js](../../../browser-tests/performance.spec.js) · [access-everywhere.spec.js](../../../browser-tests/access-everywhere.spec.js)

[Review and completion rules](../../ROADMAP-501-1000.md#how-an-upgrade-earns-a-check) · [Shared handoff](../../TOGETHER.md)

[← When the connection drops](49-offline.md)
