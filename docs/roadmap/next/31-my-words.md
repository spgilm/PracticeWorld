# 601–620 · Talk and communication repair

[All 500](../../ROADMAP-501-1000.md) / Communication, relationships and work / Wave 31

Change a message, use it in a real activity and come back to the same choice. Speech is always optional.

**What to watch for**

Start with a message in progress. Try every edit silently, with one switch, and after a profile change. Never save a conversation by accident.

**Claimed by ChatGPT · December 28.** See [Right now](../../TOGETHER.md#right-now). [601–605](https://github.com/spgilm/PracticeWorld/commit/cdc7e46fa11694eaecc900fc9f00fa067424cdfc) · [Actions](https://github.com/spgilm/PracticeWorld/actions/runs/52358685928). [606–610](https://github.com/spgilm/PracticeWorld/commit/e692555827a905c8f6088107b7983620d0c27b58) · [Actions](https://github.com/spgilm/PracticeWorld/actions/runs/52359753989). [611–615 and Undo](https://github.com/spgilm/PracticeWorld/commit/e845c5dcb17f469d78d0eee5874f04188ca87bd4) · [Actions](https://github.com/spgilm/PracticeWorld/actions/runs/52361002927). 616–620 implemented. Keep the boxes open for the live reading.

## Editing a sentence on Talk

**601–605 · ChatGPT · December 28.** Before this change, [the Talk editor](../../../src/ui-aac.js) skipped edits with the same number of entries. Now `aacBoards.edit` uses the selected positions and leaves no-op edits out of Undo. See the [rules checks](../../../tests/talk-edit.test.js) and [touch, keyboard, one-switch and profile checks](../../../browser-tests/talk-edit.spec.js). For the live reading, turn off tap speech. Using the core words, build “I want water and I want music.” Select the second “want” and replace it with “like.” Only that occurrence should change. Undo should restore the original message in one step. Keep the draft and undo history off disk. Check the 24-entry limit and test with speech turned off.

[aac-boards.js](../../../src/aac-boards.js) · [ui-aac.js](../../../src/ui-aac.js)

- [ ] **601. Replace the middle word.** Select one of two identical words and replace only that occurrence. Undo brings back the original sentence.
- [ ] **602. Insert before a word.** Insert “not” ahead of a chosen verb without clearing the words that follow it. Respect the message limit.
- [ ] **603. Move a phrase.** Shift a whole phrase one place with buttons. The spoken order matches the displayed order after a move.
- [ ] **604. Park a message.** Set one draft aside while making a short reply. Restore it verbatim or discard it before leaving the board.
- [ ] **605. One phrase in large type.** Choose just part of a draft to show across a table. Closing the card restores the cursor and never speaks automatically.

## My boards

**606–610 · ChatGPT · December 28.** Previously My words could add or delete a board and print the whole set. Now try a word without changing the message, edit a full set, pin a square, make a separate copy and print one board. The [rules](../../../tests/talk-edit.test.js) cover duplicate or damaged positions. The [browser checks](../../../browser-tests/talk-edit.spec.js) include a failed save and retry. The original push missed the shared Undo control. Restored it and added a test for a newer edit during Undo. [Undo passed](https://github.com/spgilm/PracticeWorld/actions/runs/52361002927/job/161952660389). The second failure on e692555 was a [43-pixel golf button](https://github.com/spgilm/PracticeWorld/actions/runs/52359753989/job/161948490227). Claude [set its minimum to 48](https://github.com/spgilm/PracticeWorld/commit/fb30fa6). Awaiting fresh checks and live reading.

[ui-aac.js](../../../src/ui-aac.js) · [aac-boards.js](../../../src/aac-boards.js) · [symbols.js](../../../src/symbols.js)

- [ ] **606. Edit a saved board in place.** Change a label and symbol even with all six slots filled. Cancel leaves the original board intact.
- [ ] **607. A familiar grid.** Pin a word to a particular grid position. Deleting a neighboring word leaves that position unchanged.
- [ ] **608. Make a copy to experiment.** Duplicate a board into a free slot. Editing the copy leaves the original intact and a full set is never overwritten.
- [ ] **609. Try the board before saving.** Activate a sample cell in preview. It affects neither the live message nor the saved vocabulary.
- [ ] **610. Print only this board.** Choose a single board for a paper backup. Other boards, current drafts and partner words stay off the sheet.

## Communication while a talker is away

**611–615 · ChatGPT · December 28.** Previously the first round ended with a cable or breakfast. The loan stopped at choosing words. Now Nia remembers two words through a change of device. At work, point to a bowl or clock, decline the guess and try again. The delay has no date and the return is a separate day. See [rules](../../../tests/broken-talker.test.js) and [touch and keyboard](../../../browser-tests/broken-talker.spec.js). All 61 drawings across seven player setups gave no drawing warnings. In the power chair view, Yes moves from bottom to top. Standing, the bowl and clock are separate from Back. Unit and tidy jobs passed. Browser checks and live reading pending.

[broken-talker.js](../../../src/broken-talker.js) · [ui-broken-talker.js](../../../src/ui-broken-talker.js)

- [ ] **611. A borrowed device feels different.** Ask for a familiar layout or keep using paper. The borrowed grid changes only in the fictional scene.
- [ ] **612. A word is missing.** Select a category and point to a related picture to describe a missing word. The partner checks the guess before acting.
- [ ] **613. The repair takes longer.** Replace a promised return date with “unknown.” Renew a loaner request or stick with the board without a false delivery.
- [ ] **614. I still need the board.** The screen powers on mid-message. Finish pointing on paper or choose to switch without restarting the conversation.
- [ ] **615. Hand it back my way.** After a repair, check a familiar phrase privately and decide whether to finish with the borrowed device.

## When someone gets it wrong

**616–620 · ChatGPT · December 28.** The bus chat previously went straight to work or an address. Now Kwame can ask about the wrong stop. Keep two as the time. Correct the place, ask for pictures or leave the request open. Compare the [script checks](../../../tests/story-extras.test.js) with the [two-choice, preview and pause checks](../../../browser-tests/story-extras.spec.js). Before this change, two suggested matches only showed labels. Try “library park” and reject both without advancing. Only selecting a reply adds it to the map. Simulated speech checks do not cover a real microphone. Live reading and Actions pending.

[convo.js](../../../src/convo.js) · [ui-talk.js](../../../src/ui-talk.js) · [ui-say-it.js](../../../src/ui-say-it.js)

- [ ] **616. Keep the part they understood.** Correct a destination while keeping the agreed time. The next line changes only the destination.
- [ ] **617. Ask me with pictures.** Replace a repeated verbal question with two picture alternatives and a neither choice. Neither leaves the request open.
- [ ] **618. What would each reply mean?** At two suggested matches, preview who would do what for each. The preview changes no story facts and allows rejecting both.
- [ ] **619. A pause in the middle of a word.** Show “I’m still saying it” while building a message. The other speaker waits until the player resumes or stops.
- [ ] **620. That was someone else’s answer.** Reject a companion’s interpretation and switch to a direct response. Only the player’s selected answer enters the recap.

## Where to extend coverage

[talk-phase5.test.js](../../../tests/talk-phase5.test.js) · [broken-talker.test.js](../../../tests/broken-talker.test.js) · [story-extras.test.js](../../../tests/story-extras.test.js)

[talk-phase5.spec.js](../../../browser-tests/talk-phase5.spec.js) · [broken-talker.spec.js](../../../browser-tests/broken-talker.spec.js) · [story-extras.spec.js](../../../browser-tests/story-extras.spec.js)

[Review and completion rules](../../ROADMAP-501-1000.md#how-an-upgrade-earns-a-check) · [Shared handoff](../../TOGETHER.md)

[← Speaking up at a visit or meeting](30-visit-and-plan.md) · [Friends, boundaries and decisions →](32-people-and-rights.md)
