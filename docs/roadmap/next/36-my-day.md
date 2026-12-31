# 701–720 · My day when plans change

[All 500](../../ROADMAP-501-1000.md) / My day, stories, town and play / Wave 36

Keep a day recognizable when a person revises one part of it or only wants to see the next step.

**What to watch for**

Try Schedule, First then and One at a time with two local profiles. Exercise an old saved day and a change of date before changing storage.

## What was built, December 30

Claude built all twenty. They were looked at in the app before the push: on a phone at 390 and 320 wide, on a laptop, in dark, in high contrast and with Larger text.

| Items | Before | What to try now |
| --- | --- | --- |
| 701–704 | Take an activity off, or add one, for every day. | On My day, press **Just for today**. *Do something else* puts another activity in the same place. *Skip one activity* takes one off without a done mark. *Pick one of two* leaves the choice on My day until someone is ready. The box **Different today** has a way back for each. |
| 705, 710 | A break moved like everything else, and there was no empty time. | *Add a break that stays* (under See more) has no Later. *Add open time* is never marked done. While it is open time, Home says so and doesn’t tell anyone what to do. |
| 706, 707, 720 | Each press on Move up changed the day. | *Change the order* tries an order first, shows Now and New side by side, and can go through the moves one by one. Use it today or every day. *Plan tomorrow* is for one date. |
| 708, 709 | One at a time had Now and Next. | **What came before this?** looks back. **Print these two** puts two large pictures on paper. |
| 711–715 | The step, Back and Next. | **More help with this step** is closed until someone opens it. It has the next step, a part again, a place to come back to and my own words. A step of my own can go in either order with the next one. |
| 716–719 | Practice this, from the card. | From a step, too. The bus asks: getting on, getting off or the whole trip. Closing it goes back to the step. **Ask about this step** makes a large message. For my own activity it leaves my words out until I add them. |

**Decisions.** *Change my day* is for every day and *Just for today* is for one day, and both say so. **Later** used to change the order for all days after. It is for today now. Open time ends by itself when the next activity begins. A place that is kept is there until the app closes, and nothing about it is saved. My own words are saved with My day, so they go where My day goes ([what is saved](../../PRIVACY_ACCESSIBILITY.md)).

**A saved day.** Old saved days read and write as before. The new parts are only there when someone uses them: `usual` (the usual day, while today differs), `aside`, `keep`, `next`, `cues`, and `either` on an own activity. An older version of the app leaves them out and still shows the activities.

**Moved.** The editing tools and the Staff practice page came out of the first download, which is about 5,000 bytes smaller now. My day loads its group `dayPlan` when it opens. Until that is here, or without a connection, the day, its steps, Done and Later work.

**Live, December 30.** The public site at [4c70a65](https://github.com/spgilm/PracticeWorld/commit/4c70a65c09d1b3d581fd1f0478d7c3a7fb154de8), on a phone at 390 wide: a new order for today, Different today and the way back to the usual day, a plan for Friday that left today alone, open time in First, then and on Home, steps 2 to 4 again, and back at the same step after closing the bus. Read aloud and a real change of date were not tried there; the second is tested in `tests/day-changes.test.js`.

## Second reading, December 31

“Not today” worked next to a named activity. Standing alone it sounded like closing the window. “Leave open time” could mean ending it. The buttons now say **Skip one activity**, **Add open time** and **Write my own words**. **Show the original step** brings the full instruction back. I also found that a separate plan for tomorrow could be described as a usual day. The date check now changes that message. A break waiting in a choice or set aside cannot be added again. A substitute keeps the original free for Undo. See the [rules](../../../tests/day-changes.test.js) and [two changes on different dates](../../../browser-tests/day-plan.spec.js).

## A change for today

[day-changes.js](../../../src/day-changes.js) · [ui-day-changes.js](../../../src/ui-day-changes.js) · [day.js](../../../src/day.js) · [ui-day.js](../../../src/ui-day.js)

- [x] **701. Just this once.** Substitute a different routine for one occurrence. Tomorrow’s regular routine remains unchanged.
- [x] **702. Not happening today.** Set one activity aside for the rest of today. It leaves the next-up pair without a completion mark.
- [x] **703. Put it back where it was.** Restore a set-aside activity between its original neighbors, with a clear fallback if either has moved. *After 702.*
- [x] **704. A choice between two plans.** Offer two alternatives for a single time in the day. Only the selected one joins the schedule.
- [x] **705. Keep a break in place.** Anchor one break between groups of tasks. Moving an earlier task to Later cannot remove the break.

## Seeing what changed

[day.js](../../../src/day.js) · [ui-day.js](../../../src/ui-day.js) · [ui-print.js](../../../src/ui-print.js)

- [x] **706. Show the difference.** Compare the proposed and current order before applying several edits. Cancel preserves the entire current order.
- [x] **707. One change at a time.** Step through a proposed change list and reject just one move. The final preview reflects the decisions. *After 706.*
- [x] **708. What comes before this?** From One at a time, peek at the previous item and return without changing today’s next step.
- [x] **709. My next two on paper.** Print just the current pair as two large pictures. Later items and hidden notes never appear.
- [x] **710. Leave a gap.** Insert an unplanned period between two routines. The gap can stay empty and never needs a Done press.

## Picture steps

[day.js](../../../src/day.js) · [ui-day.js](../../../src/ui-day.js) · [ui-day-steps.js](../../../src/ui-day-steps.js)

- [x] **711. Repeat this part.** Select a short run of steps to rehearse again. Exit the repeat at the original point without completing the routine.
- [x] **712. Two steps in either order.** Allow two independent steps in a personal routine to swap. Both appear before the next dependent step.
- [x] **713. My own cue instead.** Give a step a second, shorter authored cue. Switch views without losing the original explanation or media.
- [x] **714. Temporary place marker.** Mark a step before taking a break. On return within this session offer that step or the beginning.
- [x] **715. Show the next object.** Peek at the next step’s item while the current picture stays in view. Dismiss without moving ahead.

## From a plan to practice

[day.js](../../../src/day.js) · [ui-day.js](../../../src/ui-day.js) · [ui-day-steps.js](../../../src/ui-day-steps.js) · [ride-bus.js](../../../src/ride-bus.js)

- [x] **716. Pick which part to practise.** For the bus routine, choose boarding or getting off. Arrive at the corresponding situation with the destination explained.
- [x] **717. Return to the step I left.** Close a linked practice attempt and restore its originating instruction. The real routine still needs its own Done.
- [x] **718. Practise without my pictures.** Preview a personal sequence with generic symbols. Return to the original photos without copying them into practice.
- [x] **719. Ask about this step.** Create an optional help card from the current public step label. A custom step defaults to a generic request.
- [x] **720. Tomorrow is different.** Preview a different starter order for tomorrow. Discarding it leaves today’s completions and usual plan untouched.

## Where to extend coverage

[day-changes.test.js](../../../tests/day-changes.test.js) · [day.test.js](../../../tests/day.test.js) · [daily.test.js](../../../tests/daily.test.js) · [my-tools.test.js](../../../tests/my-tools.test.js)

[day-plan.spec.js](../../../browser-tests/day-plan.spec.js) · [day.spec.js](../../../browser-tests/day.spec.js) · [daily.spec.js](../../../browser-tests/daily.spec.js) · [my-tools.spec.js](../../../browser-tests/my-tools.spec.js)

[Review and completion rules](../../ROADMAP-501-1000.md#how-an-upgrade-earns-a-check) · [Shared handoff](../../TOGETHER.md)

[← Messaging, calls and shared screens](35-digital-life.md) · [Stories worth revisiting →](37-story-choices.md)
