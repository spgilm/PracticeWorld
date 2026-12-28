# 541–560 · Running and sharing a home

[All 500](../../ROADMAP-501-1000.md) / Everyday choices / Wave 28

Let people negotiate a routine together and see whose choice is still open.

**What to watch for**

Play both sides of an agreement. Compare a temporary exception with the regular plan without saving a housemate’s response.

## House agreements

[kits-home.js](../../../src/kits-home.js) · [chores.js](../../../src/chores.js) · [ui-living.js](../../../src/ui-living.js)

- [x] **541. One quiet evening.** Add a one-night quiet request. The fictional roommate can counter with a different time without rewriting the weekly agreement.
- [x] **542. Swap a chore.** Offer dishes in exchange for laundry. A refusal leaves both assignments intact and lets either person propose another day.
- [x] **543. Shared or mine.** Mark fridge shelves for shared or personal use. Someone asking for an item gets an explicit answer before it changes shelves.
- [x] **544. A guest stays longer.** Compare the agreed departure with a request for another hour. A housemate can suggest the café instead.
- [x] **545. Revisit one rule.** Reopen a single house agreement after a trial week. Keep the old and proposed terms visible until both parties agree.

## At my door

[at-my-door.js](../../../src/at-my-door.js) · [ui-at-my-door.js](../../../src/ui-at-my-door.js)

- [x] **546. A different repair worker.** The office names Ines but someone else arrives. Check the change or reschedule with the door closed.
- [x] **547. Only the sink.** Limit an invited repair visit to the kitchen. A second room request waits for its own answer.
- [x] **548. The office is closed.** When no one answers the verification call, end with an unconfirmed visit and a later check instead of an invitation.
- [x] **549. A parcel for next door.** Compare the fictional unit number with the label and redirect the delivery without opening the parcel.
- [x] **550. A visit outside.** Offer Omar time on the porch. The closing scene keeps the apartment private even if the visit continues.

## Sorting out laundry

[laundry-trip.js](../../../src/laundry-trip.js) · [ui-laundry-trip.js](../../../src/ui-laundry-trip.js)

- [x] **551. Remember my machine.** After leaving to read, identify the washer from a numbered token. Picking another person’s machine leaves it shut.
- [x] **552. The dryer is occupied.** Bring the clean load home or wait for a dryer. Neither route reruns the wash.
- [x] **553. A charge without a wash.** Show Ray the fictional charge next to the stopped machine. The result distinguishes a requested refund from a returned payment.
- [x] **554. A garment left behind.** Find someone else’s scarf before loading clothes. Hand it to Ray or leave it for collection without adding it to the player’s basket.
- [x] **555. Separate the loads.** Split two baskets by their picture labels. Finishing one leaves the other unwashed and available for later.

## A home that fits

[home-choice.js](../../../src/home-choice.js) · [ui-rights.js](../../../src/ui-rights.js) · [kits-home.js](../../../src/kits-home.js)

- [ ] **556. Try the route from home.** Compare two candidate homes by trip to the same fictional job, including a transfer on only one route.
- [ ] **557. A question for a viewing.** Mark a feature unknown and ask during a viewing. The new fact changes that home’s comparison only.
- [ ] **558. A room for my things.** Place a bed and a work table on a sample floor plan. Show whether the doorway remains clear in each layout.
- [ ] **559. What the rent leaves out.** Toggle included utilities on two fictional listings. Show the same-period totals and mark unknown charges separately.
- [ ] **560. A second visit.** Return at a different time of day. Keep the first impression next to the new observation and allow neither home.

## Where to extend coverage

[living-phase6.test.js](../../../tests/living-phase6.test.js) · [laundry-trip.test.js](../../../tests/laundry-trip.test.js) · [at-my-door.test.js](../../../tests/at-my-door.test.js) · [kits.test.js](../../../tests/kits.test.js)

[living-phase6.spec.js](../../../browser-tests/living-phase6.spec.js) · [laundry-trip.spec.js](../../../browser-tests/laundry-trip.spec.js) · [at-my-door.spec.js](../../../browser-tests/at-my-door.spec.js) · [kits.spec.js](../../../browser-tests/kits.spec.js)

[Review and completion rules](../../ROADMAP-501-1000.md#how-an-upgrade-earns-a-check) · [Shared handoff](../../TOGETHER.md)

[← When a trip changes](27-changing-route.md) · [Shopping and making money choices →](29-money-and-food.md)
