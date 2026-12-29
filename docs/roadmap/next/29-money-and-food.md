# 561–580 · Shopping and making money choices

[All 500](../../ROADMAP-501-1000.md) / Everyday choices / Wave 29

Show exactly what a decision changes in the basket, the receipt and the money left.

**What to watch for**

Use fictional integer cents. Compare all amounts before and after changing a choice. No real purchase, payment advice or financial details.

## The grocery list

[grocery-trip.js](../../../src/grocery-trip.js) · [ui-living.js](../../../src/ui-living.js) · [kits-home.js](../../../src/kits-home.js)

What is different at the store today is in `groceryTrip`: a sale on yogurt, small bags of rice and no bananas. Each sign shows only when that thing is on a list.

- [x] **561. Shop for two lists.** Combine a household list and a personal list. Removing a shared product leaves the personal quantity in the basket.
- [x] **562. A smaller package.** Compare a replacement by quantity and total. Taking it updates both the amount bought and what is still missing.
- [x] **563. Keep space for the bus fare.** Set aside a fare before shopping. The budget shows spendable money separately and lets the player undo the reserve.
- [x] **564. Sale for two.** Show the single-item price beside a two-item offer. Putting one back removes only the discount that depended on it.
- [x] **565. Finish at another shop.** Leave unavailable items on a second list. The first receipt includes only items actually taken.

## Mei’s checkout

[pay-checkout.js](../../../src/pay-checkout.js) · [ui-pay-checkout.js](../../../src/ui-pay-checkout.js)

566 is in “It costs too much”. 567, 568 and 569 are the new round “Check the price”, and 570 is “My refund”.

- [x] **566. Change which item stays.** Before paying, restore the removed coffee and take off shampoo instead. The total and bag follow the last choice.
- [x] **567. The card reader stops.** On an interrupted payment, check the displayed result before retrying. A completed transaction produces only one charge.
- [x] **568. A paper bag costs extra.** Offer a priced bag, a free alternative or no bag. The fee appears exactly once when selected.
- [x] **569. Wrong shelf price.** Compare the tag with the scan. Accept a correction or leave the item, with a different receipt for each.
- [x] **570. A refund is still pending.** Return with a receipt later and choose to check the refund status. A pending credit stays out of available cash.

## Ordering food

[order-counter.js](../../../src/order-counter.js) · [ui-order-counter.js](../../../src/ui-order-counter.js)

571 and 574 are the new round “The last one is gone”. 572, 573 and 575 are “Two orders”.

- [x] **571. The last sandwich is gone.** Morgan announces a sellout after selection. Reopen the menu or leave with no substitute chosen.
- [x] **572. A split order.** Order for two using separate picture cards. Ask Morgan to change the second bag. The first bag keeps its original contents.
- [x] **573. Two similar numbers.** Match a pickup slip to two called numbers. Asking for a visual signal leaves the other order on the counter.
- [x] **574. Change to takeout.** Change plans after ordering for here. The same food reappears in a bag without placing another order.
- [x] **575. Part of my meal is missing.** Point to the missing side on a receipt. Wait for it or accept an adjusted total without replacing the whole meal.

## Lending and saving

[lend-money.js](../../../src/lend-money.js) · [ui-lend-money.js](../../../src/ui-lend-money.js) · [money2.js](../../../src/money2.js) · [ui-money.js](../../../src/ui-money.js)

576 and 577 are the new round “Lunch money”, and 578 is “Bowling for three”. 579 and 580 are in the savings jar of Everyday money.

- [x] **576. A small repayment.** Apply a partial return to a fictional loan. Show money received and the remaining amount separately.
- [x] **577. A gift this time.** Choose a gift instead of a loan before handing over money. A later scene expects no repayment.
- [x] **578. One purchase together.** Agree on each share of an outing. If a friend changes their mind, show a new split for review before anyone pays.
- [x] **579. Pause a savings plan.** Skip a fictional contribution without losing past savings. Show the changed estimate without a missed-goal warning.
- [x] **580. Two jars, one deposit.** Divide one deposit between two goals. Moving part of it to the other jar never increases the combined total.

## Where to extend coverage

[pay-checkout.test.js](../../../tests/pay-checkout.test.js) · [order-counter.test.js](../../../tests/order-counter.test.js) · [lend-money.test.js](../../../tests/lend-money.test.js) · [living-phase6.test.js](../../../tests/living-phase6.test.js)

[pay-checkout.spec.js](../../../browser-tests/pay-checkout.spec.js) · [order-counter.spec.js](../../../browser-tests/order-counter.spec.js) · [lend-money.spec.js](../../../browser-tests/lend-money.spec.js) · [living-phase6.spec.js](../../../browser-tests/living-phase6.spec.js)

**Arithmetic, December 28.** Every amount is a made-up number of cents. Claude checked the sums by hand and in the tests above. A second reader hasn’t yet: does each round say the right total, and is the wording about the card reader and the refund plain enough?

[Review and completion rules](../../ROADMAP-501-1000.md#how-an-upgrade-earns-a-check) · [Shared handoff](../../TOGETHER.md)

[← Running and sharing a home](28-sharing-home.md) · [Speaking up at a visit or meeting →](30-visit-and-plan.md)
