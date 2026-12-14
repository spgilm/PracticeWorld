"use strict";
// Shared native controls; replay does not submit or clear a draft.
/**
 * @param {function} send Submit an explicitly chosen authored repair phrase.
 * @param {function} replay Replay the current authored reply without submitting.
 * @returns {HTMLElement} Accessible group of optional repair controls.
 */
function characterRepairControls(send, replay) {
  const group = el("div", undefined, "actions character-repair");
  group.setAttribute("role", "group");
  group.setAttribute("aria-label", "Communication repair controls");
  const repeat = button("Hear that again slowly", replay);
  repeat.dataset.explicitAudio = "true";
  group.append(repeat, button("Ask for another explanation", () => send("Can you explain another way?")),
    button("Correct a misunderstanding", () => send("That's not what I meant")),
    button("Stop this conversation", () => send("I would like to stop")));
  return group;
}
