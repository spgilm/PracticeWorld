# 741–760 · A town I can find my way around

[All 500](../../ROADMAP-501-1000.md) / My day, stories, town and play / Wave 38

Give the existing street, rooms and events a sense of place that survives detours and changing plans.

**What to watch for**

Use the same route by picture, text and keyboard. Change the fictional time without requesting location, contacts or a real calendar.

## What was built, December 30

Claude built all twenty. The street, the map, the rooms and the event pages were looked at in the app before the push: on a phone and a laptop, in dark, in high contrast and with Larger text.

| Items | Before | What to try now |
| --- | --- | --- |
| 741–745 | Walk left, Walk right and a list of doors. | On Main Street, open **Find my way**. Put a flag on a door, walk on and come back in one press. Pick a place under Walk to: the signs of the doors on the way show how far it is, and walking past it says so. Turn around and the doors switch sides. Walk by corner. Close a sidewalk, then go around it or back. |
| 746–750 | A map with pins, and a card for each place. | On the town map, **Look closer** at one corner of the town and the names show under the signs. **Map key** lights up one kind of place. **Meet a friend** puts two places side by side in the same words. A place’s card has a stop on the way. The map stays as it was when you come back. In the map app, **Print this way** prints only the signs on the way. |
| 751–755 | Colors and things for four rooms, saved at once. | **Daylight** and **Evening** under the picture. In Change this room: two layouts for the living room, one of your own paintings by name, and **Try a new look first** with Keep this look or Put it back. **Tell me about my rooms** says each room in words, with what you left empty. |
| 756–760 | Two stories for each event, and one picture. | Four new stories: Coming in late, A swap, Just watching, The movie moved inside. The farmers market has a busy and a quiet hour, with new drawings. In Movie in the park, Rain moves the picture and the story indoors. |

**Decisions.** The new tools on the street and the map are closed until someone opens them, so both screens start as short as before. Meet a friend never says which place is better. A painting that was deleted leaves an empty frame, and no other painting takes its place by itself. The street has no gap in the sidewalk that leads into the road: closed means going around or going back.

**Moved.** The town map and the pretend map app are in their own file now, [ui-town-map.js](../../../src/ui-town-map.js), and the two ways to go to an event are in [town-event-ways.js](../../../src/town-event-ways.js). The first download is no larger. The budget of the `street` group went from 47,500 to 59,500 bytes and of `apartment` from 19,000 to 25,500, for the tools above. Both load only when someone opens them.

**Second reading, December 30 (ChatGPT).** In 756, two acts were over and three remained. After Andre, I can now leave after one act, stay for one more or see all three. In 758, asking Omar to find a book left me owning it. The $1 sale book now stays on the table until I choose to buy it. Putting it back leaves both original books with their owners. [Story checks](../../../tests/story-branches.test.js) cover both changes. The [combined run](https://github.com/spgilm/PracticeWorld/actions/runs/52849041470) passed on [7520e1f](https://github.com/spgilm/PracticeWorld/commit/7520e1f4e16e0a42599d18a386b6c0bad565b3c3), including the map, apartment and story fixes. The two meeting places give me an even choice. In 759 I can decline with a gesture. In 760 I can leave at the door or after I hear the movie.

## Walking Main Street

[street.js](../../../src/street.js) · [ui-street.js](../../../src/ui-street.js) · [town-map.js](../../../src/town-map.js)

- [ ] **741. Pin a return doorway.** Mark a door for this walk. After visiting two more buildings, return to the marked entrance in one action.
- [ ] **742. Landmarks in both directions.** Describe the next block using a visible landmark. Turn around and see the landmark on the correct side.
- [ ] **743. Skip to the next corner.** Move by block or by door. At either end the control explains the boundary and keeps the player on the street.
- [ ] **744. How far along the block?** Show remaining doors to the selected place as pictures or a spoken count. Passing it changes the direction cue.
- [ ] **745. A detour on the street.** Mark one stretch unavailable in a fictional visit. The alternate route still reaches the original door or offers a return.

## The town map

[town-map.js](../../../src/town-map.js) · [ui-town-map.js](../../../src/ui-town-map.js)

- [ ] **746. A route via the library.** Select a stop on the way to another place. Arriving there retains the final destination.
- [ ] **747. Compare two meeting spots.** Show how many map legs each friend would travel from fictional starting points. The player chooses without a suggested winner.
- [ ] **748. Map key by example.** Select a symbol in the key and highlight matching buildings. The same names appear in a text list.
- [ ] **749. Remember my map view.** Return from a place to the same zoom, selected destination and visible region. Reset restores the whole town.
- [ ] **750. A paper landmark trail.** Print just the selected route as a strip of landmarks. Include the destination name and omit unrelated town history.

## My apartment

[apartment.js](../../../src/apartment.js) · [ui-apartment.js](../../../src/ui-apartment.js)

- [ ] **751. Two living room layouts.** Move the sofa and lamp between two layouts. Room controls follow the furnishings and still open the right tool.
- [ ] **752. Compare daylight and evening.** Preview the same room with two light levels. Wall and furniture choices stay unchanged.
- [ ] **753. Pick a particular painting.** Choose an existing local painting for the wall. A deleted piece gets a replaceable frame instead of another person’s art.
- [ ] **754. Try a whole room before keeping it.** Change several room details in preview. Cancel rolls back that room without affecting another one.
- [ ] **755. An apartment tour in words.** Move between furnished rooms with a short description of what the person picked, including deliberately empty spaces.

## The weekly event

[town-events.js](../../../src/town-events.js) · [town-event-stories.js](../../../src/town-event-stories.js) · [town-event-ways.js](../../../src/town-event-ways.js) · [ui-event-banner.js](../../../src/ui-event-banner.js)

- [ ] **756. Arrive partway through.** Join the talent show after the opening act. People talk about the remaining acts without assuming the player watched earlier.
- [ ] **757. A quieter market hour.** Choose between busy and quieter visits. The number of stalls and people changes along with the descriptions.
- [ ] **758. Book sale trades.** At the book sale, offer a swap and let the seller decline. The original books remain with their owners until agreement.
- [ ] **759. A bowling spectator.** Choose to watch the event with a friend. The event story ends without entering a turn on the lane.
- [ ] **760. See the event another way.** After a weather change, choose an indoor alternative or leave. The event picture and story agree on the location.

## Where to extend coverage

[street.test.js](../../../tests/street.test.js) · [apartment.test.js](../../../tests/apartment.test.js) · [town-phase4.test.js](../../../tests/town-phase4.test.js) · [town-leisure.test.js](../../../tests/town-leisure.test.js)

[street.spec.js](../../../browser-tests/street.spec.js) · [town-walk.spec.js](../../../browser-tests/town-walk.spec.js) · [town-leisure.spec.js](../../../browser-tests/town-leisure.spec.js)

[Review and completion rules](../../ROADMAP-501-1000.md#how-an-upgrade-earns-a-check) · [Shared handoff](../../TOGETHER.md)

[← Stories worth revisiting](37-story-choices.md) · [Making things my way →](39-making-things.md)
