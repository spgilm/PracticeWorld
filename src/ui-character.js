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

/**
 * Original decorative portrait; pose represents authored dialogue state, not emotion inference.
 * @param {string} name Authored character identity.
 * @param {string} pose Authored display pose.
 * @returns {SVGElement} Decorative SVG with no accessible or interactive duplicate.
 */
function characterIllustration(name, pose) {
  const palette = {
    Jordan: ["#b67c58","#342c29","#386d70"], Sam: ["#e2b18d","#815c43","#75668e"],
    Alex: ["#986244","#292728","#496c99"], Morgan: ["#d4a17d","#51332b","#936044"],
    Casey: ["#edc19e","#8c6749","#527d60"], Riley: ["#b57c61","#332c39","#835d77"]
  };
  const [skin,hair,shirt] = Object.hasOwn(palette,name) ? palette[name] : palette.Jordan;
  const svg = document.createElementNS("http://www.w3.org/2000/svg","svg");
  svg.setAttribute("viewBox","0 0 160 180");
  svg.setAttribute("aria-hidden","true");
  svg.classList.add("character-illustration");
  svg.dataset.character = Object.hasOwn(palette,name) ? name : "Jordan";
  // All inserted shapes/colors are authored constants or selected from the finite palette.
  svg.innerHTML = '<rect width="160" height="180" rx="18" fill="#dce9df"/><circle cx="80" cy="77" r="54" fill="#f3ead7"/><path d="M18 180V155Q24 126 58 122H102Q136 126 142 155V180Z" fill="'+shirt+'"/><rect x="68" y="103" width="24" height="31" rx="8" fill="'+skin+'"/><ellipse cx="80" cy="72" rx="37" ry="49" fill="'+hair+'"/><ellipse cx="80" cy="79" rx="31" ry="39" fill="'+skin+'"/><path d="M45 67Q46 25 80 28Q114 29 116 65Q100 61 87 47Q72 65 45 67Z" fill="'+hair+'"/><circle cx="48" cy="82" r="7" fill="'+skin+'"/><circle cx="112" cy="82" r="7" fill="'+skin+'"/><circle cx="68" cy="77" r="3" fill="#342d2b"/><circle cx="92" cy="77" r="3" fill="#342d2b"/><path d="M80 80L77 91H83" fill="none" stroke="#63483b" stroke-width="1.8"/>';
  const mouth = pose === "speaking" ? '<ellipse cx="80" cy="101" rx="7" ry="4" fill="#69423a"/>'
    : '<path d="M73 101Q80 104 87 101" fill="none" stroke="#69423a" stroke-width="2" stroke-linecap="round"/>';
  svg.innerHTML += mouth;
  return svg;
}
