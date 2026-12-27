# The first two changes to try after review

[All 500](../../ROADMAP-501-1000.md) · [Getting help on my terms](26-having-a-say.md) · [How to build a trip](../../TOGETHER.md#how-to-build-a-trip)

These are two proposals in existing trips. The reading of jobs 49 and 51 included the rules, artwork and test paths at [9ccd43f](https://github.com/spgilm/PracticeWorld/tree/9ccd43f). The proposed paths below have not been built or played.

## 501 · Let me think about the price

**What happens today.** In Getting help → I lost my keys → A locksmith, choose Search → Price? (or Extras?). In [the rules](../../../src/lost-keys.js), both answers go from `price` to `door`. By the time I hear $95, Andre is there asking for ID. The picture and the words make a decision for me.

**Smallest change worth making.** Keep Andre on the phone for one more turn. Show the shop and $95 total together in [the drawing](../../../src/ui-lost-keys.js). Keep the explanation about the night call on the Extras? path. Offer “Come now” and “No thanks” with full accessible labels. Only a deliberate invitation leads to the existing doorstep scene. A refusal ends this call, without implying a second appointment. Keep the existing first and third rounds independent. No new price, ID data, service or real call is needed.

| Try | What to look for |
| --- | --- |
| Ask Omar, Search and Text Robin, each with both price questions | Six ways to get a quote. A phone is still shown, Andre is away and the door is shut. |
| Just come before the price | The existing explanation holds. It cannot dispatch Andre. |
| Open Words I can use, Talk or Quiet and return | The decision still waits. No automatic speech of the card or automatic yes. |
| Decline, then choose the round again | No charge, no ID question and no previous answer. A stale doorstep action cannot open a door. |
| Invite Andre | Preserve Show ID, asking for Andre’s ID and Omar’s introduction. All three original completed visits keep their $95 total. |

**Where the current checks will need care.** [The rules test](../../../tests/lost-keys.test.js) expects every ending to have a bill. Keep the exact set and price checks for accepted visits and assert a separate complete set for declined calls. Insert the acceptance press in the existing [touch and keyboard paths](../../../browser-tests/lost-keys.spec.js), and exercise a refusal with each input. The ID exchange is a separate decision in 502.

## 506 · I can go with Sofia and let her speak

**What happens today.** In Adventures → A day at the pool → Time to go, Get out → Ask Sofia and Get out → Front desk both end at [the same desk options](../../../src/pool-day.js). The player speaks, asks for a manager or shows Sofia’s note. I cannot simply stand by her.

**Smallest change worth making.** Let Sofia ask for the help she wants. Offer to stay beside her while she speaks for herself, or use existing ways to help at her invitation. Place her beside the desk and point her bubble toward her in [the picture](../../../src/ui-pool-day.js). Do not turn her line into a first-person message card for the player. Preserve the all-out response and all four existing reasons. Do not add a new claim about pool rules.

| Try | What to look for |
| --- | --- |
| Enter round three directly with a power chair, then choose Ask Sofia | Both people are visible. The covered lift is identifiable. A bystander can remain quiet. |
| Go to the desk directly | Sofia is still present and chooses the help she wants. The worker addresses her. |
| Stay alongside Sofia | Sofia’s own words are attributed to her. Her note stays private. No player speech, gesture or note display is required. |
| Replay by keyboard, then by touch | All three previous desk endings remain reachable. The new path has a distinct outcome in the text and picture. |

Extend [the rule paths](../../../tests/pool-day.test.js) and [the browser routes](../../../browser-tests/pool-day.spec.js). Ask before showing the note in 507. Preserve early exits and the player's own way of moving. For 510 also review the standing assumption in the shallow-end text.

## Shared files and evidence

- One editor at a time updates [the drawing paths](../../../scripts/draw-steps.js), [round offsets](../../../tests/draw-steps.test.js) and any shared lists. Update every route using the changed turn. Derive first-step positions from the new drawings. Retain the wrong-choice and stray-press assertions.
- Keep changes inside the existing lazy groups. Compare each with [its budget](../../../scripts/budgets.json). Leave history, sync, the topic lists and recorded stories unchanged.
- Before a factual change, record the wording, source, date and second reader’s verdict. For the fictional bill, independently check the offer and all accepted and refused outcomes. An unresolved fact waits.
- After Actions and deployment, repeat the paths on the served revision. Try 320 pixels with larger text and a power chair, 390 by 844 by touch and tablet by keyboard. Check Listen separately from physical phone audio. Leave the old behavior intact if the proposed branch cannot be made consistent.
