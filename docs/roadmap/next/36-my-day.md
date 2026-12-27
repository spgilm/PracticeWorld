# 701–720 · My day when plans change

[All 500](../../ROADMAP-501-1000.md) / My day, stories, town and play / Wave 36

Keep a day recognizable when a person revises one part of it or only wants to see the next step.

**What to watch for**

Try Schedule, First then and One at a time with two local profiles. Exercise an old saved day and a change of date before changing storage.

## A change for today

[day.js](../../../src/day.js) · [ui-day.js](../../../src/ui-day.js)

- [ ] **701. Just this once.** Substitute a different routine for one occurrence. Tomorrow’s regular routine remains unchanged.
- [ ] **702. Not happening today.** Set one activity aside for the rest of today. It leaves the next-up pair without a completion mark.
- [ ] **703. Put it back where it was.** Restore a set-aside activity between its original neighbors, with a clear fallback if either has moved. *After 702.*
- [ ] **704. A choice between two plans.** Offer two alternatives for a single time in the day. Only the selected one joins the schedule.
- [ ] **705. Keep a break in place.** Anchor one break between groups of tasks. Moving an earlier task to Later cannot remove the break.

## Seeing what changed

[day.js](../../../src/day.js) · [ui-day.js](../../../src/ui-day.js) · [ui-print.js](../../../src/ui-print.js)

- [ ] **706. Show the difference.** Compare the proposed and current order before applying several edits. Cancel preserves the entire current order.
- [ ] **707. One change at a time.** Step through a proposed change list and reject just one move. The final preview reflects the decisions. *After 706.*
- [ ] **708. What comes before this?** From One at a time, peek at the previous item and return without changing today’s next step.
- [ ] **709. My next two on paper.** Print just the current pair as two large pictures. Later items and hidden notes never appear.
- [ ] **710. Leave a gap.** Insert an unplanned period between two routines. The gap can stay empty and never needs a Done press.

## Picture steps

[day.js](../../../src/day.js) · [ui-day.js](../../../src/ui-day.js) · [ui-step-video.js](../../../src/ui-step-video.js)

- [ ] **711. Repeat this part.** Select a short run of steps to rehearse again. Exit the repeat at the original point without completing the routine.
- [ ] **712. Two steps in either order.** Allow two independent steps in a personal routine to swap. Both appear before the next dependent step.
- [ ] **713. My own cue instead.** Give a step a second, shorter authored cue. Switch views without losing the original explanation or media.
- [ ] **714. Temporary place marker.** Mark a step before taking a break. On return within this session offer that step or the beginning.
- [ ] **715. Show the next object.** Peek at the next step’s item while the current picture stays in view. Dismiss without moving ahead.

## From a plan to practice

[day.js](../../../src/day.js) · [ui-day.js](../../../src/ui-day.js) · [my-tools.js](../../../src/my-tools.js)

- [ ] **716. Pick which part to practise.** For the bus routine, choose boarding or getting off. Arrive at the corresponding situation with the destination explained.
- [ ] **717. Return to the step I left.** Close a linked practice attempt and restore its originating instruction. The real routine still needs its own Done.
- [ ] **718. Practise without my pictures.** Preview a personal sequence with generic symbols. Return to the original photos without copying them into practice.
- [ ] **719. Ask about this step.** Create an optional help card from the current public step label. A custom step defaults to a generic request.
- [ ] **720. Tomorrow is different.** Preview a different starter order for tomorrow. Discarding it leaves today’s completions and usual plan untouched.

## Where to extend coverage

[day.test.js](../../../tests/day.test.js) · [daily.test.js](../../../tests/daily.test.js) · [my-tools.test.js](../../../tests/my-tools.test.js)

[day.spec.js](../../../browser-tests/day.spec.js) · [daily.spec.js](../../../browser-tests/daily.spec.js) · [my-tools.spec.js](../../../browser-tests/my-tools.spec.js)

[Review and completion rules](../../ROADMAP-501-1000.md#how-an-upgrade-earns-a-check) · [Shared handoff](../../TOGETHER.md)

[← Messaging, calls and shared screens](35-digital-life.md) · [Stories worth revisiting →](37-story-choices.md)
