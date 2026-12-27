# 761–780 · Making things my way

[All 500](../../ROADMAP-501-1000.md) / My day, stories, town and play / Wave 39

Give creators more control over one part of a piece without losing the rest of their work.

**What to watch for**

Open an old creation first. Edit a copy, undo a change and go back to the original. Keep media local and sounds off until requested.

## Paint studio

[paint.js](../../../src/paint.js) · [ui-paint.js](../../../src/ui-paint.js)

- [ ] **761. Mirror my brush.** Choose a mirror line and draw one stroke. Both halves undo together, including a stroke exactly on the line.
- [ ] **762. Select a stamp again.** Move an earlier stamp with directional controls. Marks drawn after it retain their order.
- [ ] **763. A stencil I can lift.** Constrain marks to one outline. Removing the stencil leaves the clipped drawing and restores free painting.
- [ ] **764. Pick a color from my picture.** Choose an existing mark by touch or from a list. The next mark uses its named color without altering the source.
- [ ] **765. Try a different background.** Preview paper colors under the drawing. Cancel restores the original without adding a stroke to Undo.

## Make a mosaic

[mosaic.js](../../../src/mosaic.js) · [ui-mosaic.js](../../../src/ui-mosaic.js)

- [ ] **766. Swap two tile colors.** Choose any two numbered tiles and exchange colors. One undo reverses the swap.
- [ ] **767. A repeating border.** Select two colors for an alternating edge. Only the boundary tiles change in preview.
- [ ] **768. Keep these tiles.** Lock a few tiles before asking for an idea. Suggestions change the other tiles and leave the locks visible.
- [ ] **769. A pattern over the color.** Assign stripes or dots to a color. The pattern survives reopening and is described on each matching tile.
- [ ] **770. Two versions in the gallery.** Save a variation beside its original. A full gallery offers a choice without dropping an older piece.

## Comic maker

[comic.js](../../../src/comic.js) · [ui-comic.js](../../../src/ui-comic.js)

- [ ] **771. A silent panel.** Tell one part with a gesture and expression alone. Reading the panel describes the action without invented dialogue.
- [ ] **772. Who speaks first?** Reverse the speaking order without swapping characters’ positions. Bubble order, reading and print agree.
- [ ] **773. Reuse the room.** Start the next panel with the same background and cast but empty bubbles. Changing the new panel leaves the old one alone.
- [ ] **774. A close-up.** Frame a person or prop in one panel. The original full scene returns on reset and the text stays readable.
- [ ] **775. One ending in two ways.** Preview an alternate last panel without replacing the saved ending. Keep one explicitly or cancel both edits.

## Beat maker

[music-maker.js](../../../src/music-maker.js) · [ui-music-maker.js](../../../src/ui-music-maker.js)

- [ ] **776. Listen to one row.** Isolate the drum while the other rows remain visible. Restore the whole loop on the same beat.
- [ ] **777. Shift a rhythm.** Move one row left or right with wraparound. The other five rows remain unchanged.
- [ ] **778. Two patterns to alternate.** Switch between two eight-beat patterns at a loop boundary. Stop cancels a pending switch.
- [ ] **779. Try a softer mix.** Change the relative level of a single sound with a visual level indicator. Muting a row preserves its marks.
- [ ] **780. Build a reply.** Copy the first four beats into the last four and edit the reply independently. Undo restores the previous second half.

## Where to extend coverage

[create-play.test.js](../../../tests/create-play.test.js) · [mosaic.test.js](../../../tests/mosaic.test.js) · [music-maker.test.js](../../../tests/music-maker.test.js) · [creative-world.test.js](../../../tests/creative-world.test.js)

[create-play.spec.js](../../../browser-tests/create-play.spec.js) · [games-and-making.spec.js](../../../browser-tests/games-and-making.spec.js) · [creative-world.spec.js](../../../browser-tests/creative-world.spec.js)

[Review and completion rules](../../ROADMAP-501-1000.md#how-an-upgrade-earns-a-check) · [Shared handoff](../../TOGETHER.md)

[← A town I can find my way around](38-around-town.md) · [Games, gardens and pets →](40-play-and-pets.md)
