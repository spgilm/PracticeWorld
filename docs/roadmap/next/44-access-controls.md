# 861–880 · Touch, switch, keyboard and screen reader access

[All 500](../../ROADMAP-501-1000.md) / Outings, finding things and access / Wave 44

Reduce unintended selections and extra travel through controls while keeping the person in charge of speed.

**What to watch for**

Check small and large viewports, one and two switches, keyboard, dwell and reduced motion. Automated focus and name checks never certify device use.

## What changed, December 31

**One window for the finer choices: Switch, eye gaze, touch and keys** (in Settings, More for switch, eye gaze, touch and keys)

- **Switch.** One switch or two, what comes first (the page, the answers or the tools), a first stop that is two or three times as long, and a way back at the end of each row. The way back picks nothing.
- **Try a speed first.** Six pictures to practice on. Only they are scanned while someone tries, so nothing real can be picked. The old speed stays until someone presses Use this speed.
- **After a rest** the highlight goes on at the row used last. If that row is gone, it goes to the nearest part that is still there.
- **Eye gaze.** A marked place above the answers to rest the eyes. Slipping off an edge for a moment doesn’t start over. The next answer in the same place waits until the person has looked away. A window can ask for a second look before it closes.
- **Touch.** A tap near two things can show them bigger first. Go back leaves the screen as it was.

**Keys**

- **c** goes to the choices, past everything that explains, and back to the title. **b** goes between an answer and the tools in a trip, also after Quiet. **w** says the row and place of a button.
- The list of shortcuts shows what works in the window someone is in. The others are in a part to open.
- A key that is held down gives one answer. Someone can turn that off.
- The focus stays on the same answer when the answers change places. After deleting a talk board it goes to the board next to it.

**Without seeing the picture**

- In a trip, **Where things are in the picture** names each thing to pick and its side. **The question again** and **The last hint** bring those words back until the step changes.
- A payslip, the other papers and the paystub can be heard **one row at a time**, with the names of the columns.
- A moved activity is told by its neighbors: “Lunch is now between Laundry and Rest.”
- On the talk board, **Where is my last word?** says its row and place.

**What is kept.** The finer choices are in `scan-more.v1`, on this device. A hint, the tool used last and the place in a paper are gone when the window closes.

**Checked.** All nine jobs passed on [1ba56ef](https://github.com/spgilm/PracticeWorld/actions/runs/53024493365). The new browser tests found one mistake before that: after looking away, resting on the same button didn’t start again.

**Seen live on 1ba56ef, December 31.** In A night of camping, **c** opened the folded answers and went to the first one, **b** went to Hear step, Where things are told three things from left to right, and the list of keys showed only the five that work there. The window for switch, eye gaze, touch and keys, the payslip, the paystub and the board settings were looked at in pictures from the workflow, not live. Scanning, resting and tapping near two things were tried by the tests with keys and a mouse. Nobody has tried them with a real switch or eye gaze.

## Switch scanning

[scanner.js](../../../src/scanner.js) · [ui-switch-keyboard.js](../../../src/ui-switch-keyboard.js)

- [x] **861. Start in my chosen group.** Pick answers or tools as the initial scan group for a trip. Both groups remain reachable in a complete cycle.
- [x] **862. Leave a row without selecting.** Offer an explicit return from a scanned row to the groups. The current turn stays untouched.
- [x] **863. A slower first pass.** Choose a longer pause for the first highlighted item after a redraw. Manual two-switch movement stays manual.
- [x] **864. Repeat the last scan group.** After a missed pass, restart only the current logical group. If it disappeared, offer the nearest valid parent.
- [x] **865. Practise scan speed on a preview.** Try the current and proposed speeds on sample controls. Cancel uses the old speed without touching live answers.

## Pointer and eye gaze

[scanner.js](../../../src/scanner.js) · [ui-hobby-play.js](../../../src/ui-hobby-play.js) · [display.js](../../../src/display.js)

- [x] **866. A resting space for gaze.** Provide a neutral region near an answer row. Dwelling there resets progress without activating or dismissing anything.
- [x] **867. Lift before the next answer.** Offer a guard against holding through two redraws. A second choice at the same position waits for a fresh press.
- [x] **868. Steadier dwell near an edge.** Allow small movements inside one target without restarting progress. Crossing into another always starts a fresh dwell.
- [x] **869. Confirm a close by gaze.** Offer an optional second look before a dwell closes a draft. Keyboard Escape and deliberate taps remain direct.
- [x] **870. Pick from a magnified region.** Expand a crowded touch region into a small group of named controls. Cancel returns to the exact original view.

## Keyboard navigation

[keep-place.js](../../../src/keep-place.js) · [shortcuts.js](../../../src/shortcuts.js) · [ui-hobby-play.js](../../../src/ui-hobby-play.js)

- [x] **871. Return to my last tool.** A keyboard shortcut moves from a trip response to its tools and back to the same response, even after Quiet.
- [x] **872. Skip the long setup.** Jump from an expanded instruction set to the first active choice. A reverse jump returns to the heading.
- [x] **873. Track a choice that moves.** When a button row reflows, keep focus on the same action ID despite position and label changes.
- [x] **874. Recover after a removed control.** After deleting a custom board, focus its nearest surviving neighbor or the add control when the list empties.
- [x] **875. Shortcuts for the current window.** Show only shortcuts that apply in the top window. A printable key typed into a field stays text.

## Information without sight

[ui-hobby-play.js](../../../src/ui-hobby-play.js) · [ui-day.js](../../../src/ui-day.js) · [ui-aac.js](../../../src/ui-aac.js) · [read-highlight.js](../../../src/read-highlight.js) · [paths.js](../../../browser-tests/screen-reader/paths.js) · [kits-work.js](../../../src/kits-work.js)

- [x] **876. Describe reachable objects.** Request a short list of visible touch objects with their relative positions. Decorative objects stay out of the list.
- [x] **877. Read a table by row.** For a sample payslip, hear a selected row with its column names. Move one column without repeating the full table.
- [x] **878. Summarize a schedule move.** After moving a routine, announce the preceding and following items once. Include a useful first or last position.
- [x] **879. Hear a word’s grid position.** On request, give the Talk cell’s row and column after a layout change. Ordinary word selection stays concise.
- [x] **880. Review the last hint.** Recall a prior non-private hint inside the current step. It disappears when the step or active profile changes.

## Where to extend coverage

[scanner.test.js](../../../tests/scanner.test.js) · [switch-keyboard.test.js](../../../tests/switch-keyboard.test.js) · [keep-place.test.js](../../../tests/keep-place.test.js) · [ui-utils.test.js](../../../tests/ui-utils.test.js)

[access-everywhere.spec.js](../../../browser-tests/access-everywhere.spec.js) · [switch-keyboard.spec.js](../../../browser-tests/switch-keyboard.spec.js) · [keep-and-close.spec.js](../../../browser-tests/keep-and-close.spec.js)

[Review and completion rules](../../ROADMAP-501-1000.md#how-an-upgrade-earns-a-check) · [Shared handoff](../../TOGETHER.md)

[← Quiet space and listening](43-quiet-and-listen.md) · [Pictures that tell the same story →](45-pictures.md)
