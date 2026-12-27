# 741–760 · A town I can find my way around

[All 500](../../ROADMAP-501-1000.md) / My day, stories, town and play / Wave 38

Give the existing street, rooms and events a sense of place that survives detours and changing plans.

**What to watch for**

Use the same route by picture, text and keyboard. Change the fictional time without requesting location, contacts or a real calendar.

## Walking Main Street

[street.js](../../../src/street.js) · [ui-street.js](../../../src/ui-street.js) · [town-map.js](../../../src/town-map.js)

- [ ] **741. Pin a return doorway.** Mark a door for this walk. After visiting two more buildings, return to the marked entrance in one action.
- [ ] **742. Landmarks in both directions.** Describe the next block using a visible landmark. Turn around and see the landmark on the correct side.
- [ ] **743. Skip to the next corner.** Move by block or by door. At either end the control explains the boundary and keeps the player on the street.
- [ ] **744. How far along the block?** Show remaining doors to the selected place as pictures or a spoken count. Passing it changes the direction cue.
- [ ] **745. A detour on the street.** Mark one stretch unavailable in a fictional visit. The alternate route still reaches the original door or offers a return.

## The town map

[town-map.js](../../../src/town-map.js) · [ui-main-street.js](../../../src/ui-main-street.js) · [ui-street.js](../../../src/ui-street.js)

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

[town-events.js](../../../src/town-events.js) · [town-event-stories.js](../../../src/town-event-stories.js) · [ui-event-banner.js](../../../src/ui-event-banner.js)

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
