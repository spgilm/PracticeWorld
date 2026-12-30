# 581–600 · Speaking up at a visit or meeting

[All 500](../../ROADMAP-501-1000.md) / Everyday choices / Wave 30

Keep the person in control of a changed appointment, their communication and the written record.

**What to watch for**

Use fictional scheduling and communication examples only. Keep cards local. Show a blank or private path alongside the fully filled one.

## A changed appointment

[check-in.js](../../../src/check-in.js) · [ui-check-in.js](../../../src/ui-check-in.js) · [kits-health.js](../../../src/kits-health.js)

All five are in Check in for a visit. 581, 582 and 584 are the new round “My visit has moved”, 585 is “My ride is coming” and 583 is the start of “A new door”. A check mark means it is sure and a question mark means someone still has to answer. `kits-health.js` didn’t need a change.

- [x] **581. Which letter is newer?** Compare two notices with the same appointment reference. Highlight exactly which day, time or room changed.
- [x] **582. A time does not work.** Ask for another slot or call later. The proposed replacement stays unconfirmed until accepted.
- [x] **583. The new clinic entrance.** Use a picture of the other entrance or ask Dana to meet there. The old waiting room stays out of the arrival scene.
- [x] **584. I need the interpreter too.** When the visit moves, check interpreter availability separately. The new time can stay open while the answer is pending.
- [x] **585. The ride is already coming.** After a delay, check a fictional return window and choose to keep it, request a change or wait for confirmation.

## Checking in with Dana

[check-in.js](../../../src/check-in.js) · [ui-check-in.js](../../../src/ui-check-in.js)

586 and 587 are in “A new door”. 588, 589 and 590 are “My name and two forms”. The pretend name is Robin Hall, and the letter that is different stands on yellow.

- [x] **586. A visual turn signal.** Choose a number card in place of listening for a name. Dana shows that number at the chosen waiting spot.
- [x] **587. Only part of the visit together.** Invite a companion for check-in only. A later question goes to the player in private.
- [x] **588. My name is wrong on the list.** Compare two made-up name cards and ask Dana to correct one. The corrected card follows the player to the next step.
- [x] **589. Two forms, two answers.** Choose independently for two fictional requests. Agreeing to one leaves the second unsigned.
- [x] **590. A copy before I decide.** Take a sample form away to read. The ending shows a copy and an outstanding decision, with no signature.

## Showing what I mean

[health-cards.js](../../../src/health-cards.js) · [body-map.js](../../../src/body-map.js) · [ui-health.js](../../../src/ui-health.js)

591, 594 and 595 are in My health cards: “Show only this part”, “After the visit” and “Practice my signal”. 592 and 593 are in Show where it hurts. A second place is saved in `also` of the same card, so a card from before still opens.

- [x] **591. Show one part of a card.** Select just the communication section for a temporary view. Closing returns to the full draft without deleting anything.
- [x] **592. Two places feel different.** Give two body areas different descriptions on one temporary card. Clearing one leaves the other unchanged.
- [x] **593. It comes and goes.** Apply a pattern to a selected feeling. The card separates what is happening now from what happened earlier.
- [x] **594. A question still open.** Mark one visit question for another time. A temporary takeaway separates answered and unanswered questions without adding advice.
- [x] **595. Practise my stop signal.** Try the chosen break signal with a fictional provider. They pause and wait for another explicit choice before continuing.

## My plan meeting

[plan-meeting.js](../../../src/plan-meeting.js) · [ui-plan-meeting.js](../../../src/ui-plan-meeting.js) · [meeting.js](../../../src/meeting.js)

Two new rounds in At my plan meeting: “My item first” (596, 597) and “Is that what I said?” (598, 599, 600). `meeting.js` didn’t need a change.

- [x] **596. Put my item first.** Move a subject ahead of the team’s agenda. The first spoken question follows the new order.
- [x] **597. Two goals sound alike.** Compare “more time with friends” with “more group events.” Choosing one keeps the other out of the agreement.
- [x] **598. Read back one change.** Have the team repeat the edited line. Correcting it again leaves the previous wording visibly superseded.
- [x] **599. I disagree with that note.** Keep the player’s statement alongside a different staff view. The summary shows disagreement without turning it into consent.
- [x] **600. Who will follow up?** Choose a person to check back or leave the role open. An unassigned task stays open in the fictional recap.

## Where to extend coverage

[check-in.test.js](../../../tests/check-in.test.js) · [health.test.js](../../../tests/health.test.js) · [plan-meeting.test.js](../../../tests/plan-meeting.test.js) · [rights.test.js](../../../tests/rights.test.js)

[check-in.spec.js](../../../browser-tests/check-in.spec.js) · [health.spec.js](../../../browser-tests/health.spec.js) · [plan-meeting.spec.js](../../../browser-tests/plan-meeting.spec.js) · [rights.spec.js](../../../browser-tests/rights.spec.js)

[Review and completion rules](../../ROADMAP-501-1000.md#how-an-upgrade-earns-a-check) · [Shared handoff](../../TOGETHER.md)

[← Shopping and making money choices](29-money-and-food.md) · [Talk and communication repair →](31-my-words.md)
