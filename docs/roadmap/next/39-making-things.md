# 761–780 · Making things my way

[All 500](../../ROADMAP-501-1000.md) / My day, stories, town and play / Wave 39

Give creators more control over one part of a piece without losing the rest of their work.

**What to watch for**

Open an old creation first. Edit a copy, undo a change and go back to the original. Keep media local and sounds off until requested.

## What was built, December 30

Claude built all twenty. They were looked at in the app before the push: on a phone at 390 and 320 wide, on a laptop, in dark, in high contrast and with Larger text.

| Items | Before | What to try now |
| --- | --- | --- |
| 761–765 | Draw, shapes, stamps and coloring in. | On a blank page, open **More ways to paint**. *Mirror my painting* and *Paint inside a shape* stay on until you turn them off, and a line under the picture says so. *Use a color from my picture* and *Move a stamp or a shape* take a tap on the picture or a choice from a list. *Change the paper* is a try until you press Use this paper. |
| 766–769 | Pick a color, tap a tile, or ask for an idea. | Open **More to try**. *Swap two tiles* puts numbers on them. *Keep some tiles* puts a lock on them, so an idea or a border leaves them alone. *Make a border* shows it first. *Add stripes or dots* goes with a color, so two colors can be told apart by their pattern. |
| 770 | The thirteenth mosaic pushed out the oldest one without a word. | Hang a second version of the same design: both, or only the new one. A full gallery asks which one comes down, and *Keep them all* is the first choice. |
| 771–774 | Everyone had a line to say, the left person first. | Open **More for this box**. *No words in this box*, who talks first (numbers show it), someone or something up close, and *Use this room again*. |
| 775 | Another ending was made in the same place as the comic. | On a comic you kept, press **Try another ending**, then compare. Keep the first, the other or both. |
| 776, 777, 779, 780 | Pads on or off. | Open **Change one sound**: hear only that one, make it softer or off, move it one beat, or copy beats 1 to 4 as the start of an answer. |
| 778 | One part of eight beats. | **Part 1** and **Part 2** above the beats. While the song plays, the other part waits for the first beat. |

**Decisions.** Only one of the new things is open at a time, and the usual buttons step aside while it is. Whatever stays switched on (the mirror, the stencil, a lock, one sound alone) has a line that says so, with the button that turns it off. No sound can be louder than it was before; the steps are Off, Soft, Medium and Full. A box without words keeps none, so a shared comic never carries words that nobody can see. A tile with a lock can't be painted by hand either, because a lock that opens by itself isn't one.

**What is saved.** Old pictures, mosaics, comics and songs read and write as before. The new parts are only there when someone uses them: `m` and `in` on a mark and `{t: "move"}` in a painting, `locks` and `patterns` in a mosaic, `quiet`, `turn` and `close` in a box, `two` and `levels` in a song. An older version of the app leaves them out and still opens the rest.

**Live, December 30.** The public site at [b2e3541](https://github.com/spgilm/PracticeWorld/commit/b2e3541915e81f6606f785e1864e2ddbfc030c28), on a phone at 390 wide: a tree and its twin, a flower that moved, yellow paper, two tiles with a lock after an idea, a border, two mosaics side by side in the gallery, a box up close, two endings kept, a softer drum one beat later, and part 1 waiting for the first beat. Nobody has listened to it there: how soft Soft sounds is a question for a person with a phone.

## Second reading, December 31

The player picked a shape. “Lift the stencil” introduced an object the player never chose. **Paint anywhere** says what the next stroke can do, and the message confirms the old paint stays. In **More for this box**, “Who talks first?” and “How close?” fit the picture. Turning off words is reversible during editing. Saving the silent box removes the words, so it now says so while the player can still change their mind. The [phone paths](../../../browser-tests/making.spec.js) check both the old paint and the return of the joke.

## Paint studio

[paint.js](../../../src/paint.js) · [ui-paint.js](../../../src/ui-paint.js)

- [x] **761. Mirror my brush.** Choose a mirror line and draw one stroke. Both halves undo together, including a stroke exactly on the line.
- [x] **762. Select a stamp again.** Move an earlier stamp with directional controls. Marks drawn after it retain their order.
- [x] **763. A stencil I can lift.** Constrain marks to one outline. Removing the stencil leaves the clipped drawing and restores free painting.
- [x] **764. Pick a color from my picture.** Choose an existing mark by touch or from a list. The next mark uses its named color without altering the source.
- [x] **765. Try a different background.** Preview paper colors under the drawing. Cancel restores the original without adding a stroke to Undo.

## Make a mosaic

[mosaic.js](../../../src/mosaic.js) · [ui-mosaic.js](../../../src/ui-mosaic.js)

- [x] **766. Swap two tile colors.** Choose any two numbered tiles and exchange colors. One undo reverses the swap.
- [x] **767. A repeating border.** Select two colors for an alternating edge. Only the boundary tiles change in preview.
- [x] **768. Keep these tiles.** Lock a few tiles before asking for an idea. Suggestions change the other tiles and leave the locks visible.
- [x] **769. A pattern over the color.** Assign stripes or dots to a color. The pattern survives reopening and is described on each matching tile.
- [x] **770. Two versions in the gallery.** Save a variation beside its original. A full gallery offers a choice without dropping an older piece.

## Comic maker

[comic.js](../../../src/comic.js) · [ui-comic.js](../../../src/ui-comic.js)

- [x] **771. A silent panel.** Tell one part with a gesture and expression alone. Reading the panel describes the action without invented dialogue.
- [x] **772. Who speaks first?** Reverse the speaking order without swapping characters’ positions. Bubble order, reading and print agree.
- [x] **773. Reuse the room.** Start the next panel with the same background and cast but empty bubbles. Changing the new panel leaves the old one alone.
- [x] **774. A close-up.** Frame a person or prop in one panel. The original full scene returns on reset and the text stays readable.
- [x] **775. One ending in two ways.** Preview an alternate last panel without replacing the saved ending. Keep one explicitly or cancel both edits.

## Beat maker

[music-maker.js](../../../src/music-maker.js) · [ui-music-maker.js](../../../src/ui-music-maker.js)

- [x] **776. Listen to one row.** Isolate the drum while the other rows remain visible. Restore the whole loop on the same beat.
- [x] **777. Shift a rhythm.** Move one row left or right with wraparound. The other five rows remain unchanged.
- [x] **778. Two patterns to alternate.** Switch between two eight-beat patterns at a loop boundary. Stop cancels a pending switch.
- [x] **779. Try a softer mix.** Change the relative level of a single sound with a visual level indicator. Muting a row preserves its marks.
- [x] **780. Build a reply.** Copy the first four beats into the last four and edit the reply independently. Undo restores the previous second half.

## Where to extend coverage

[making.test.js](../../../tests/making.test.js) · [create-play.test.js](../../../tests/create-play.test.js) · [mosaic.test.js](../../../tests/mosaic.test.js) · [music-maker.test.js](../../../tests/music-maker.test.js) · [creative-world.test.js](../../../tests/creative-world.test.js)

[making.spec.js](../../../browser-tests/making.spec.js) · [create-play.spec.js](../../../browser-tests/create-play.spec.js) · [games-and-making.spec.js](../../../browser-tests/games-and-making.spec.js) · [creative-world.spec.js](../../../browser-tests/creative-world.spec.js)

[Review and completion rules](../../ROADMAP-501-1000.md#how-an-upgrade-earns-a-check) · [Shared handoff](../../TOGETHER.md)

[← A town I can find my way around](38-around-town.md) · [Games, gardens and pets →](40-play-and-pets.md)
