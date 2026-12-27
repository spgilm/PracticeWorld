# 721–740 · Stories worth revisiting

[All 500](../../ROADMAP-501-1000.md) / My day, stories, town and play / Wave 37

Let a reader follow a decision, change it or revisit only part of a story without revealing a private note.

**What to watch for**

Use two paths that meet again, a skipped choice and an old save. Keep existing recorded lines and private drafts separate from authored speech.

## Reading one scene

[ui-story-player.js](../../../src/ui-story-player.js) · [story-looks.js](../../../src/story-looks.js) · [story-levels.js](../../../src/story-levels.js)

- [ ] **721. Who just spoke?** Open a speaker strip for the last exchange. It identifies the narrator separately from the people in the room.
- [ ] **722. What changed places?** When scenes move, compare the previous setting with the current one. A phone caller remains identified as remote.
- [ ] **723. Repeat the question alone.** Replay just the active prompt, leaving context and choices available separately. Repeating it never advances the story.
- [ ] **724. A picture for an unfamiliar word.** Open an authored illustration for a term in the question. Return to the same option with no answer selected.
- [ ] **725. Hold the explanation.** Pin one short explanation while looking through the remaining choices. It disappears on the next decision.

## Making sense of a path

[story-map.js](../../../src/story-map.js) · [my-stories.js](../../../src/my-stories.js) · [ui-story-player.js](../../../src/ui-story-player.js)

- [ ] **726. First difference.** Jump from a comparison to the earliest different decision, even when two routes have the same ending.
- [ ] **727. Where paths meet again.** Identify the first shared scene after a fork. Preserve different facts carried by each route.
- [ ] **728. Trace a detail back.** Select an authored detail in an ending and see which earlier choice introduced it. Missing context gets an explicit unknown.
- [ ] **729. Keep one path while trying another.** Hold a temporary reference path during replay. Abandoning the replay returns to that reference without an extra completion.
- [ ] **730. A map of only my route.** Collapse paths the person did not take. Expanding restores the original map without disclosing private answers.

## My stories and chapters

[my-stories.js](../../../src/my-stories.js) · [chapters.js](../../../src/chapters.js) · [story-extras.js](../../../src/story-extras.js)

- [ ] **731. Reorder a pair as a unit.** Move two adjacent stories together. They keep their order and no duplicate appears at the list limit.
- [ ] **732. Set one aside for this reading.** Skip a story for this session only. The next session restores its place in My stories.
- [ ] **733. A character refresher.** Before continuing a series, view who appeared in the chapters actually played. Exclude unseen people and future events.
- [ ] **734. Start without the recap.** Enter a later chapter without the optional recap. Established story facts stay intact and no previous lines play aloud.
- [ ] **735. A chapter from another route.** Preview a different prior outcome for a single reading. Leaving restores the original chapter history.

## Make a story

[story-maker.js](../../../src/story-maker.js) · [ui-story-maker.js](../../../src/ui-story-maker.js)

- [ ] **736. Insert a scene between two parts.** Choose the incoming choice to redirect. Other links still reach their intended scenes.
- [ ] **737. Copy a scene for another ending.** Duplicate a part and change its response. The source part and its outgoing choices remain intact.
- [ ] **738. Who can reach this ending?** Highlight all authored choices leading to a selected ending. Unreachable endings have a route back to the editor.
- [ ] **739. Move a scene safely.** Preview every affected link before rearranging parts. Cancel keeps all existing links.
- [ ] **740. Rehearse from here.** Play a draft from the selected scene. Close the rehearsal and return to the same field without publishing, sharing or overwriting.

## Where to extend coverage

[story-branches.test.js](../../../tests/story-branches.test.js) · [my-stories.test.js](../../../tests/my-stories.test.js) · [story-maker.test.js](../../../tests/story-maker.test.js)

[story-branches.spec.js](../../../browser-tests/story-branches.spec.js) · [my-stories.spec.js](../../../browser-tests/my-stories.spec.js) · [story-maker.spec.js](../../../browser-tests/story-maker.spec.js)

[Review and completion rules](../../ROADMAP-501-1000.md#how-an-upgrade-earns-a-check) · [Shared handoff](../../TOGETHER.md)

[← My day when plans change](36-my-day.md) · [A town I can find my way around →](38-around-town.md)
