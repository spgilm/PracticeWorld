# 881–900 · Pictures that tell the same story

[All 500](../../ROADMAP-501-1000.md) / Outings, finding things and access / Wave 45

Keep people, objects, mobility aids and communication cues consistent with the choices on screen.

**What to watch for**

Use the existing cast and drawing warnings. Review intended overlaps by hand across standing and seated views. A warning-free drawing can still tell the wrong story.

## People and perspective

[ui-character.js](../../../src/ui-character.js) · [character-props.js](../../../src/character-props.js) · [trip-art.js](../../../src/trip-art.js)

- [ ] **881. A turn toward the speaker.** Choose a speaking character at the desk. Their gaze and the listener’s orientation follow the exchange without rotating a mobility aid away.
- [ ] **882. A natural reach.** Align the player’s hand with a counter object from both standing and seated poses. A reachable alternative stays available.
- [ ] **883. A visible communication board.** When a cast member uses their board, keep its face visible and orient it toward the intended listener.
- [ ] **884. A clear stop gesture.** Show an open hand above the counter for a stop request. The hand remains visible with a sleeve, prosthesis or seated pose.
- [ ] **885. Who is beside me?** Adapt companion spacing to the player’s chair, walker or guide dog. Neither person loses their face or distinguishing aid.

## Objects with a story

[trip-art.js](../../../src/trip-art.js) · [ui-lost-keys.js](../../../src/ui-lost-keys.js) · [ui-laundry-trip.js](../../../src/ui-laundry-trip.js) · [ui-pay-checkout.js](../../../src/ui-pay-checkout.js)

- [ ] **886. Keys that change hands.** Show the spare going from the chosen helper to the player. On the key-box path show its location without revealing a code.
- [ ] **887. Which clothes are mine?** Carry a chosen pattern from laundry basket to the correct washer, dryer and folded stack. Keep the cue legible in grayscale.
- [ ] **888. Belt to bag.** At checkout, move only purchased items through the belt and bag. A removed item cannot reappear in the bag.
- [ ] **889. Every receipt has a sender.** Keep the receipt in the cashier’s hand until offered and in the player’s hand or bag only after acceptance.
- [ ] **890. Which side of a call?** Show a consistent remote frame for a phone speaker. The same character loses the frame after arriving in person.

## Picture controls

[ui-hobby-play.js](../../../src/ui-hobby-play.js) · [ui-picture-tiles.js](../../../src/ui-picture-tiles.js) · [trip-art.js](../../../src/trip-art.js)

- [ ] **891. A key to the symbols.** Reveal the meaning of a trip symbol in place. Dismissing the explanation never performs the pictured action.
- [ ] **892. Highlight only what changed.** Offer a still outline around the changed object in two similar scenes. Keep every action available with no animation.
- [ ] **893. Focus the busy picture.** Dim scenery while retaining the active object, relevant person and essential sign. Restore the original view with one press.
- [ ] **894. Read a small sign up close.** Enlarge an in-scene sign with a text equivalent. Closing it restores the same focus and scene.
- [ ] **895. A different view of the same object.** Toggle a close view and room view of checkout items. Both expose the same selected item and price.

## Checks on the drawing tools

[draw-steps.js](../../../scripts/draw-steps.js) · [look.js](../../../scripts/look.js) · [trip-art.js](../../../src/trip-art.js)

- [x] **896. Who is speaking here, in the words?** `draw-steps` already warns when a button where someone acts, such as “Omar says”, names someone who isn’t drawn or in the words (since 9ccd43f). Widen it to a speaker in the step’s own words (“says Omar”) who isn’t drawn, and accept an explicit phone, text or call. *Rewritten December 27: the button half shipped with page 26.*
- [ ] **897. Protect the face too.** Report a prop covering a face on a sampled path. A person naturally behind a window remains visible in the control example.
- [ ] **898. Count what the words promise.** Allow a step to declare a number of props. A drawing of one key for two requested keys reports the step and difference.
- [ ] **899. Match the phone state.** Identify a phone still showing Calling after an answered line. A genuine unanswered call passes the same check.
- [x] **900. Narrow the overlap exceptions.** Scope an intended foreground exception to its scene and shape. A second accidental bar in that trip must still be reported.

## Where to extend coverage

[draw-steps.test.js](../../../tests/draw-steps.test.js) · [people.test.js](../../../tests/people.test.js) · [story-looks.test.js](../../../tests/story-looks.test.js) · [visual.test.js](../../../tests/visual.test.js)

[character.spec.js](../../../browser-tests/character.spec.js) · [cartoon-ui.spec.js](../../../browser-tests/cartoon-ui.spec.js) · [visual.spec.js](../../../browser-tests/visual.spec.js) · [layout-sweep.spec.js](../../../browser-tests/layout-sweep.spec.js)

[Review and completion rules](../../ROADMAP-501-1000.md#how-an-upgrade-earns-a-check) · [Shared handoff](../../TOGETHER.md)

[← Touch, switch, keyboard and screen reader access](44-access-controls.md) · [Staff practice that follows the person →](46-staff-practice.md)
