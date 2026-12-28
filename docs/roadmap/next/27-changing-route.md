# 521–540 · When a trip changes

[All 500](../../ROADMAP-501-1000.md) / Everyday choices / Wave 27

Practice the part between learning that a plan has changed and deciding what to do next.

**What to watch for**

Use the existing fictional routes in both directions. Compare the sign, destination, spoken stop and player position after each change.

## Route 7 to the grocery store

[ride-bus.js](../../../src/ride-bus.js) · [ui-ride-bus.js](../../../src/ui-ride-bus.js) · [travel.js](../../../src/travel.js)

- [x] **521. The stop moved.** At Town Square a temporary sign moves the boarding point. Follow it or ask the driver, then board only from the temporary stop.
- [x] **522. Right number, wrong direction.** Show two 7s with different end signs. The Bank-bound bus can pass without losing the Grocery Store goal.
- [x] **523. No stop display.** Blank the display for one leg. A driver reminder or the rider’s picture strip identifies the same next stop.
- [x] **524. Room for my chair.** When both spaces are occupied, ask about the next bus or wait. The occupied spaces stay occupied on this bus.
- [x] **525. A stop request already lit.** A second rider rings for Grocery Store. Confirm the lit request without needing another press or missing the stop.

## Travel training across town

[travel.js](../../../src/travel.js) · [ui-travel.js](../../../src/ui-travel.js)

- [x] **526. Time to change buses.** Allow extra transfer time. A tight connection at Town Square moves to the next feasible departure.
- [x] **527. Compare two departures.** Put two proposed departures side by side, including arrival and wait. Picking either retains the exact displayed legs.
- [x] **528. Missed the connection.** Restart the second leg at the actual transfer time. The completed first leg stays visible without being repeated.
- [x] **529. The last bus has gone.** If no connection remains, mark the missing leg and let the player keep the partial plan or choose another day.
- [x] **530. A return trip of my own.** Reverse a completed itinerary at a chosen time and recompute both lines. The outward itinerary remains available.

## A ride I booked

[ride-booking.js](../../../src/ride-booking.js) · [ui-street.js](../../../src/ui-street.js) · [my-ride.js](../../../src/my-ride.js) · [ui-my-ride.js](../../../src/ui-my-ride.js)

- [x] **531. The pickup entrance changed.** Compare two fictional pickup notices and point out the changed door while keeping the driver check.
- [x] **532. Request missing from the booking.** The confirmation omits a requested ramp. Correct the booking or leave it pending without confirming an unsuitable ride.
- [x] **533. Keep the ride home.** Cancel just the outbound leg. The return card still shows its own pickup time and status.
- [x] **534. Driver arrives early.** At an early pickup the driver can wait or the rider can rebook. The story never reports the rider as late.
- [x] **535. The ride stops short.** At a different entrance, ask for the planned drop-off or accept the new one. The final sign matches that choice.

## Inside the building

[elevator.js](../../../src/elevator.js) · [ui-elevator.js](../../../src/ui-elevator.js)

- [x] **536. One elevator is closed.** Choose the working car or ask for another accessible route. The closed car never opens.
- [x] **537. Two sets of doors.** Use a front or rear exit cue at the library. The picture and words identify the same open side.
- [x] **538. Going to parking.** Add a return leg from the clinic to P. The lobby can pass without ending the ride.
- [x] **539. A button I cannot reach.** Point to the floor on a card and ask another rider to press it. Only the requested floor lights up.
- [x] **540. My friend is still downstairs.** When one person fits, confirm where to reunite or wait together. The friend appears only after their own ride.

## Where to extend coverage

[ride-bus.test.js](../../../tests/ride-bus.test.js) · [travel-meeting.test.js](../../../tests/travel-meeting.test.js) · [street.test.js](../../../tests/street.test.js) · [my-ride.test.js](../../../tests/my-ride.test.js) · [elevator.test.js](../../../tests/elevator.test.js)

[ride-bus.spec.js](../../../browser-tests/ride-bus.spec.js) · [travel-plan.spec.js](../../../browser-tests/travel-plan.spec.js) · [street.spec.js](../../../browser-tests/street.spec.js) · [my-ride.spec.js](../../../browser-tests/my-ride.spec.js) · [elevator.spec.js](../../../browser-tests/elevator.spec.js)

[Review and completion rules](../../ROADMAP-501-1000.md#how-an-upgrade-earns-a-check) · [Shared handoff](../../TOGETHER.md)

[← Getting help on my terms](26-having-a-say.md) · [Running and sharing a home →](28-sharing-home.md)
