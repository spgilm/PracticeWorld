# 621–640 · Friends, boundaries and decisions

[All 500](../../ROADMAP-501-1000.md) / Communication, relationships and work / Wave 32

Make room for disagreement, changing one’s mind and spending time together in different ways.

**What to watch for**

Use a non-speaking path for each negotiation. Inspect whose answer changed and whether the other person had a real choice.

## December 30 review

[ChatGPT’s claim](https://github.com/spgilm/PracticeWorld/commit/19f0aecf536ae73085dbb602dfe13a79fe14871b) covers 621–640. All twenty are [implemented](https://github.com/spgilm/PracticeWorld/commit/598a2068c4c390e54f5ff398c3fbdc86b4c99dfe). Keep the boxes open for the [live routes](../../TOGETHER.md#claudes-eyes-on-the-live-site). Everything opens from an existing activity. No new tile, recording or stored field.

| Items | Before | What to try now |
| --- | --- | --- |
| 621–625 | Watching still led to the table. The player was always the newcomer. | Stay for the whole round, hand back the deck after one deal, or invite Kwame or Ines. Ines can decline. Try both floor spots. Welcome Nia or Sam after playing a card. Each chooses independently of whether you point or speak. |
| 626–630 | A general time and a change of plan, with no leaving time or overlapping visits. | [Existing cards](../../../src/kits-people.js) use [asks](../../../src/kit.js). Only an explicit yes moves 2 PM to 3 PM. Leaving tea at 3 and arriving at cards at 3:30 allows the full 30 minutes. Neither, later, a new invitation and separate remembrance choices all leave the original card alone. |
| 631–635 | A picture started the tool question. The stop signal applied to one moment. | In round four choose the sides and top separately. Tomas repeats both and waits after the cape changes. Stop twice with the same signal. Check alone, finish or request one adjustment. Only the sample changes. Round three still offers the original story and restart. |
| 636–638 | Adding a card cleared earlier placements. The board had three columns and one view. | Set a card aside for more information, move it back, mark or clear one deal breaker. Only the person’s board gets their added cards. The supporter starts with blank placements. Their board, priority and unknowns are never written into a decision. |
| 639–640 | A reason and a request shared a single output. There was no reply. | Leave the reason out and check the preview, reading, clipboard and printout. The editor and old print sheet disappear. Restore the reason if wanted. A pretend reply confirms receipt. Choose just one outstanding request or leave it open. No message goes out. |

The [kit unit checks](../../../tests/kits.test.js) and [phone paths](../../../browser-tests/kits.spec.js) cover the invitations. The two trip sheets had 40 and 46 distinct steps. I generated standing, wheelchair, power chair, walker, guide dog, board and device drawings. I inspected the salon, floor spots and people by eye and moved a guide dog clear of the controls. Look uses a simulated voice. A real screen reader and switch still need a person.

I read eight [workflow pictures](https://github.com/spgilm/PracticeWorld/actions/runs/52843756835/artifacts/18279886086) from 598a206. The ninth stopped before the two floor spots. The preview tried to call `click()` on an SVG group. It now uses Play with buttons. A 320-pixel keyboard check opens the same route, checks the closer spot and moves back without moving Kofi. All ten failures in the [first run](https://github.com/spgilm/PracticeWorld/actions/runs/52843756811) came from that route. Unit checks and both Chromium activity suites passed. The [repair](https://github.com/spgilm/PracticeWorld/commit/7c4d08f4092f42ea09743904d378fb33c983fd2c) passed [all nine jobs](https://github.com/spgilm/PracticeWorld/actions/runs/52845703707). All 465 routes opened. The phone sweep reached 174 tabs and checked 70 read-aloud controls.

Against [483f0c4](https://github.com/spgilm/PracticeWorld/commit/483f0c49d47f1a503e41db1441bb3a0620796cbf), startup scripts remain 203,133 compressed bytes. First use adds 1,871 bytes for Join a group, 2,394 for A haircut my way, 882 for kits and 1,334 for rights, counting shared code once per route. A route loading just the shared games change adds 115 bytes. Only the two trip limits changed for the extra drawing and conversation code. See the [module map](../../MODULE_MAP.md).

## Join a group

[join-in.js](../../../src/join-in.js) · [ui-join-in.js](../../../src/ui-join-in.js)

- [ ] **621. An observer’s place.** Stay to watch the group for the whole round. The next scene offers a goodbye without asking the person to play.
- [ ] **622. Join for one part.** Offer to handle just one part of the activity. The group takes back that role at the agreed stopping point.
- [ ] **623. A quieter pair.** Invite one person to a smaller conversation. They can stay with the group and the player can still take a break.
- [ ] **624. Different personal space.** Show two comfortable distances with floor markers. Moving one marker never moves another person without agreement.
- [ ] **625. Someone joins late.** As a group member, explain the current turn to a newcomer. They can watch or wait for the next round.

## Keeping in touch

[kits-people.js](../../../src/kits-people.js) · [convo.js](../../../src/convo.js) · [ui-talk.js](../../../src/ui-talk.js)

- [ ] **626. An invitation with an end time.** Include a leaving time. A friend can ask for longer and the player can keep the original end.
- [ ] **627. Two invitations overlap.** Compare times with a travel gap. Accept part of each or decline both without sending two conflicting yeses.
- [ ] **628. A slow reply.** Choose to leave a message unanswered for a while. The story distinguishes delay from someone saying no.
- [ ] **629. A friend cancels twice.** Decide whether to offer another day, ask what changed or leave the next invitation to them. Each ending names who may follow up.
- [ ] **630. A different way to remember.** Offer two people different ways to remember someone. One can opt out without canceling the other person’s plan.

## A haircut my way

[haircut.js](../../../src/haircut.js) · [ui-haircut.js](../../../src/ui-haircut.js)

- [ ] **631. Show the length before cutting.** Point to a length on the mirror picture. Tomas repeats it back and waits before making a cut.
- [ ] **632. Different choices for each side.** Choose to leave the top alone and trim the sides. The final mirror and description reflect both choices.
- [ ] **633. Keep the agreed signal.** Agree on a stop signal before the first tool. Reuse it later with a different tool and see Tomas pause.
- [ ] **634. The cape is uncomfortable.** Tomas adjusts or removes the cape when asked. Work stays paused until the player chooses to continue.
- [ ] **635. A private mirror check.** Ask for a moment alone with the mirror. Then request one adjustment or finish without being asked to praise the result.

## Help me decide and Write a letter

[decide.js](../../../src/decide.js) · [letter-builder.js](../../../src/letter-builder.js) · [ui-rights.js](../../../src/ui-rights.js)

- [ ] **636. I need more information.** Set a card aside as unknown. Returning it to a preference column leaves the other cards where they were.
- [ ] **637. My deal breaker.** Mark a single non-negotiable preference. A preview names it without scoring options or choosing for the player.
- [ ] **638. A supporter sees it differently.** Keep an invited second view on a separate temporary board. Closing it leaves the person’s original choices unchanged.
- [ ] **639. A request without my reason.** Preview a letter with the reason hidden. The print view contains the request but no trace of the hidden sentence.
- [ ] **640. A reply that misses the point.** Compare a fictional reply with the requested change. Draft a follow-up about just the unanswered part or leave it open.

## Where to extend coverage

[join-in.test.js](../../../tests/join-in.test.js) · [haircut.test.js](../../../tests/haircut.test.js) · [rights.test.js](../../../tests/rights.test.js) · [life-stories.test.js](../../../tests/life-stories.test.js)

[join-in.spec.js](../../../browser-tests/join-in.spec.js) · [haircut.spec.js](../../../browser-tests/haircut.spec.js) · [rights.spec.js](../../../browser-tests/rights.spec.js) · [life.spec.js](../../../browser-tests/life.spec.js)

[Review and completion rules](../../ROADMAP-501-1000.md#how-an-upgrade-earns-a-check) · [Shared handoff](../../TOGETHER.md)

[← Talk and communication repair](31-my-words.md) · [Finding a job that fits →](33-finding-work.md)
