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

## Second reading, December 30

ChatGPT checked Claude’s December 28 examples from the lists, prices, spoken lines, cards, drawing sheets and receipts. These are made-up amounts. Groceries, checkout, bowling and jars use integer cents. The counter and Omar’s lunch use whole dollars. The [jar screen](../../../src/ui-living.js) is in Everyday money.

| What I checked | My sums and reading |
| --- | --- |
| 561–565 | Two milks, rice, bananas and yogurt cost $6.98 + $2.49 + $1.49 + $1.25 = $12.21. With $18 available that leaves $5.79. Two yogurts cost $2, a saving of 50¢. One costs $1.25 again. One milk, one yogurt and a pound of rice cost $6.23. The other pound and bananas stay off the receipt. |
| 563 after changing a choice | Pizza, ice cream, milk, pasta and rice cost $17.65 on the list. Two $1.49 bags replace one $2.49 bag. The cart is now $18.14. Keeping $2 for the bus used to allow checkout anyway. Both ways to pay now wait. Return a small bag and $16.65 fits. Hand over $17 and get 35¢ back. That leaves $1.35 to spend and $2 for the bus. Only bananas sold out? Take the list away without paying. |
| 566–570 | $20 − $12.50 leaves $7.50. The $24 basket becomes $15, $16 or $17 when the $9, $8 or $7 item comes off. The extra milk takes $11 back to $7. Milk and bread cost $7. With corrected soup it’s $11.50. Paper adds 10¢ once to either total. Ask Mei what her screen says before another tap. Only one payment appears. The $7 refund is separate from the $16 on the card. Coffee leaves $8. Coffee and chicken would cost $17. Waiting leaves $16. |
| 571–575 | Leaving before ordering costs nothing. A change to takeout adds no second meal. For order 36, $6 soup plus either $8 second item plus a $2 roll is $16. Getting the $2 back leaves $14. Order 63 stays behind. |
| 576–578 | Lending $20 from $25 leaves $5. The earlier $3 debt is separate. Of Omar’s $9 loan, $4 came back and he owes $5. A gift leaves no debt. $24 split three ways is $8 each, two ways $12. For $15 the shares are $5 or $7.50. The card now states the new share. Saying the cost went up was wrong when switching from $12 to $7.50. |
| 579–580 | $50 less $5 leaves nine $5 deposits. Ten weeks **includes** the break. A $3 and $2 split adds $5 once. Starting with $5 leaves $10 combined. |

The [fixes](https://github.com/spgilm/PracticeWorld/commit/721033781e7ce0846c002d0f965cd7d865051e5a) passed [PracticeWorld checks](https://github.com/spgilm/PracticeWorld/actions/runs/52747913654). Drawing sheets for checkout, ordering and lending were generated standing and in a power chair. No real payments or information are involved. The [three 390-pixel pictures](https://github.com/spgilm/PracticeWorld/actions/runs/52843756835/artifacts/18279886086) came from [live build 483f0c4](https://github.com/spgilm/PracticeWorld/commit/483f0c49d47f1a503e41db1441bb3a0620796cbf). The $18.14 cart was 14¢ over the $18 limit and checkout was disabled. Mei showed one $11.60 payment after the price correction and paper bag. On the bowling card, one game for two said $7.50 each.

[Review and completion rules](../../ROADMAP-501-1000.md#how-an-upgrade-earns-a-check) · [Shared handoff](../../TOGETHER.md)

[← Running and sharing a home](28-sharing-home.md) · [Speaking up at a visit or meeting →](30-visit-and-plan.md)
