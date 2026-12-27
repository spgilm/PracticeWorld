# 861–880 · Touch, switch, keyboard and screen reader access

[All 500](../../ROADMAP-501-1000.md) / Outings, finding things and access / Wave 44

Reduce unintended selections and extra travel through controls while keeping the person in charge of speed.

**What to watch for**

Check small and large viewports, one and two switches, keyboard, dwell and reduced motion. Automated focus and name checks never certify device use.

## Switch scanning

[scanner.js](../../../src/scanner.js) · [ui-switch-keyboard.js](../../../src/ui-switch-keyboard.js)

- [ ] **861. Start in my chosen group.** Pick answers or tools as the initial scan group for a trip. Both groups remain reachable in a complete cycle.
- [ ] **862. Leave a row without selecting.** Offer an explicit return from a scanned row to the groups. The current turn stays untouched.
- [ ] **863. A slower first pass.** Choose a longer pause for the first highlighted item after a redraw. Manual two-switch movement stays manual.
- [ ] **864. Repeat the last scan group.** After a missed pass, restart only the current logical group. If it disappeared, offer the nearest valid parent.
- [ ] **865. Practise scan speed on a preview.** Try the current and proposed speeds on sample controls. Cancel uses the old speed without touching live answers.

## Pointer and eye gaze

[scanner.js](../../../src/scanner.js) · [ui-hobby-play.js](../../../src/ui-hobby-play.js) · [display.js](../../../src/display.js)

- [ ] **866. A resting space for gaze.** Provide a neutral region near an answer row. Dwelling there resets progress without activating or dismissing anything.
- [ ] **867. Lift before the next answer.** Offer a guard against holding through two redraws. A second choice at the same position waits for a fresh press.
- [ ] **868. Steadier dwell near an edge.** Allow small movements inside one target without restarting progress. Crossing into another always starts a fresh dwell.
- [ ] **869. Confirm a close by gaze.** Offer an optional second look before a dwell closes a draft. Keyboard Escape and deliberate taps remain direct.
- [ ] **870. Pick from a magnified region.** Expand a crowded touch region into a small group of named controls. Cancel returns to the exact original view.

## Keyboard navigation

[keep-place.js](../../../src/keep-place.js) · [shortcuts.js](../../../src/shortcuts.js) · [ui-hobby-play.js](../../../src/ui-hobby-play.js)

- [ ] **871. Return to my last tool.** A keyboard shortcut moves from a trip response to its tools and back to the same response, even after Quiet.
- [ ] **872. Skip the long setup.** Jump from an expanded instruction set to the first active choice. A reverse jump returns to the heading.
- [ ] **873. Track a choice that moves.** When a button row reflows, keep focus on the same action ID despite position and label changes.
- [ ] **874. Recover after a removed control.** After deleting a custom board, focus its nearest surviving neighbor or the add control when the list empties.
- [ ] **875. Shortcuts for the current window.** Show only shortcuts that apply in the top window. A printable key typed into a field stays text.

## Information without sight

[ui-hobby-play.js](../../../src/ui-hobby-play.js) · [ui-day.js](../../../src/ui-day.js) · [ui-aac.js](../../../src/ui-aac.js) · [read-highlight.js](../../../src/read-highlight.js) · [paths.js](../../../browser-tests/screen-reader/paths.js) · [kits-work.js](../../../src/kits-work.js)

- [ ] **876. Describe reachable objects.** Request a short list of visible touch objects with their relative positions. Decorative objects stay out of the list.
- [ ] **877. Read a table by row.** For a sample payslip, hear a selected row with its column names. Move one column without repeating the full table.
- [ ] **878. Summarize a schedule move.** After moving a routine, announce the preceding and following items once. Include a useful first or last position.
- [ ] **879. Hear a word’s grid position.** On request, give the Talk cell’s row and column after a layout change. Ordinary word selection stays concise.
- [ ] **880. Review the last hint.** Recall a prior non-private hint inside the current step. It disappears when the step or active profile changes.

## Where to extend coverage

[scanner.test.js](../../../tests/scanner.test.js) · [switch-keyboard.test.js](../../../tests/switch-keyboard.test.js) · [keep-place.test.js](../../../tests/keep-place.test.js) · [ui-utils.test.js](../../../tests/ui-utils.test.js)

[access-everywhere.spec.js](../../../browser-tests/access-everywhere.spec.js) · [switch-keyboard.spec.js](../../../browser-tests/switch-keyboard.spec.js) · [keep-and-close.spec.js](../../../browser-tests/keep-and-close.spec.js)

[Review and completion rules](../../ROADMAP-501-1000.md#how-an-upgrade-earns-a-check) · [Shared handoff](../../TOGETHER.md)

[← Quiet space and listening](43-quiet-and-listen.md) · [Pictures that tell the same story →](45-pictures.md)
