/** ui-at-my-door.js — The apartment stays on this side of the door. A round viewer shows the hall outside. */
function openMyDoor(round) {
  "use strict";
  const ink = "#17384b",
    paper = "#fff8ec",
    brass = "#ffc955";
  const { person, bubble, playerWheels } = hobbyPlay;
  const rect = (x, y, w, h, c, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" rx="${r}"/>`;
  const circle = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const label = (x, y, t) => `<text x="${x}" y="${y}" font-size="34" font-weight="700" fill="${ink}" text-anchor="middle">${t}</text>`;
  const home = sceneWithPeople("home", "at-my-door", [], { phase: "day", season: "none" }).innerHTML + rect(0, 358, 720, 78, "#baa692");
  /** Only an invitation opens the entry. A shut door has a peephole and a brass latch. */
  function entrance(open) {
    const frame = rect(222, 18, 174, 270, ink, 5) + rect(228, 24, 162, 260, paper) + rect(236, 32, 146, 250, "#673c2c");
    const mat =
      '<path d="M222 291H396L427 330H195Z" fill="#1b6766"/><path d="M223 298H397M212 320H411" stroke="#9ddbd0" stroke-width="5"/>';
    if (open)
      return (
        frame +
        rect(242, 38, 134, 241, "#cee6ec") +
        rect(242, 215, 134, 64, "#89acb7") +
        '<path d="M241 37L291 58V260L241 282Z" fill="#ad5233"/>' +
        circle(282, 165, 7, brass) +
        mat
      );
    return (
      frame +
      rect(242, 38, 134, 241, "#af5334") +
      rect(254, 52, 110, 98, "#8b402b", 5) +
      rect(260, 58, 98, 85, "#c26942", 4) +
      rect(254, 184, 110, 83, "#914029", 5) +
      rect(260, 190, 98, 70, "#c26942", 4) +
      circle(309, 100, 15, brass) +
      circle(309, 100, 9, ink) +
      rect(348, 143, 20, 38, ink, 8) +
      circle(358, 162, 8, brass) +
      rect(322, 157, 38, 10, brass, 4) +
      mat
    );
  }
  /** The bag moves down to the hall floor without crossing the threshold. */
  function bag(down) {
    return (
      `<g transform="translate(${down ? 566 : 548} ${down ? 203 : 183})">` +
      `<path d="${down ? "M14 5V-15H51V5" : "M4 3L0 -12H34L56 3"}" fill="none" stroke="#17384b" stroke-width="8" stroke-linejoin="round"/>` +
      rect(-4, -4, 78, 61, ink, 12) +
      rect(1, 1, 68, 51, brass, 9) +
      rect(10, 18, 50, 24, "#cc632e", 6) +
      rect(15, 18, 40, 5, paper, 2) +
      "</g>"
    );
  }
  /** A close view of the visitor, or the whole person and bag when its position matters. */
  function viewer({ round, step }) {
    // Ines, Omar, Harjit or the delivery driver, who holds up a box with its label.
    const personOutside =
      round === 2
        ? person("Omar", 521, 257, 205) + bag(step !== "stay")
        : person(["Ines", "Omar", "Omar", "Harjit", "Rosa"][round], 548, 615, 559) + (round === 4 ? parcel : "");
    return (
      '<path d="M326 100L489 46V164Z" fill="#fff6d6" stroke="#17384b" stroke-width="5"/>' +
      circle(550, 151, 139, ink) +
      circle(550, 151, 132, brass) +
      '<defs><clipPath id="door-view"><circle cx="550" cy="151" r="125"/></clipPath></defs><g clip-path="url(#door-view)">' +
      rect(423, 24, 254, 254, "#d9f0f2") +
      rect(423, 175, 254, 47, "#8ec3c0") +
      rect(423, 222, 254, 57, "#7498a4") +
      personOutside +
      "</g>" +
      rect(467, 273, 166, 55, ink, 20) +
      rect(472, 278, 156, 45, paper, 16) +
      label(550, 312, "Outside")
    );
  }
  /** The box the driver holds up, with the unit on its label (549). */
  const parcel =
    rect(466, 196, 168, 82, "#b07a46", 6) + rect(526, 196, 48, 82, "#c99a62") + rect(486, 210, 82, 50, paper, 6) + label(527, 248, "4B");
  /** The player's own door number, to compare with the label. */
  const myNumber = rect(9, 8, 200, 64, paper, 18) + label(109, 52, "Door 4A");
  /** Outside on the porch with Omar. The door behind them is closed, so home stays private (550). */
  const porch = () =>
    rect(0, 0, 720, 436, "#cfe8ef") +
    rect(0, 60, 720, 280, "#d9c7ae") +
    entrance(false) +
    rect(0, 330, 720, 106, "#9c8a74") +
    rect(0, 330, 720, 10, "#7d6c58") +
    person("Player", 480, 392, 243) +
    person("Omar", 630, 392, 243) +
    bubble("Nice out here.", 440, 7, 250, 630, 150);
  /** A handset with no number or dialer. The office is reached on a number the player already has. */
  function phone(x, y) {
    return (
      `<g transform="translate(${x} ${y})">` +
      rect(-37, -57, 74, 114, ink, 14) +
      rect(-29, -47, 58, 82, "#aee6dd", 8) +
      circle(0, 45, 6, paper) +
      '<path d="M-13 -34Q-29 -27 -8 2T22 17L11 4L5 8Q-11 -6 -10 -16L-3 -20Z" fill="#176968"/></g>'
    );
  }
  const calendar =
    rect(455, 85, 180, 164, ink, 19) +
    rect(462, 92, 166, 150, paper, 13) +
    rect(462, 96, 166, 38, "#bc542f", 6) +
    rect(488, 68, 15, 46, ink, 7) +
    rect(585, 68, 15, 46, ink, 7) +
    '<path d="M496 186H590M558 154L590 186L558 218" stroke="#176968" stroke-width="15" stroke-linejoin="round" stroke-linecap="round" fill="none"/>';
  /** What a no was for: the sofa and something to drink, or the same in their own chair. */
  const settled = doing =>
    home +
    entrance(false) +
    '<path d="M448 160Q520 146 592 160L600 262Q520 276 440 262Z" fill="#f1d9ae" stroke="#d8b878" stroke-width="5" stroke-linejoin="round"/>' +
    person("Player", 520, playerWheels() ? 337 : 316, 243, true, doing);
  /** The door, the viewer and the location of the visitor share one decision. */
  function scene(state) {
    const { step, ending } = state;
    const invited = ["let", "visit", "five"].includes(ending);
    const base = home + entrance(invited) + person("Player", 117, 337, 243);
    if (invited)
      return (
        base +
        person(ending === "let" ? "Ines" : "Omar", 525, 337, 253) +
        bubble(ending === "five" ? "Five minutes." : "Come in.", 9, 7, ending === "five" ? 254 : 194, 117, 91)
      );
    // Harjit was let in for the sink, and asks about another room (547).
    if (step === "sink")
      return (
        home +
        entrance(true) +
        person("Player", 117, 337, 243) +
        person("Harjit", 525, 337, 253) +
        bubble("The bathroom, too?", 330, 7, 330, 525, 91)
      );
    if (ending === "porch") return porch();
    if (ending === "another" || ending === "unsure") return base + calendar;
    if (ending === "asked") return base + phone(232, 191) + bubble("Office", 22, 10, 202, 221, 137);
    if (ending === "later" || ending === "tomorrow") return base + calendar;
    if (ending === "help") return settled() + phone(655, 200) + bubble("I’m here.", 500, 45, 203, 655, 151);
    if (["quiet", "no", "rest"].includes(ending)) return settled(ending === "quiet" ? undefined : "cup");
    if (step === "done" || step === "leaving") return base;
    const outside = base + viewer(state);
    if (step === "ring") return outside + phone(232, 191) + bubble("No answer", 22, 10, 240, 221, 137);
    if (step === "changed") return outside + phone(232, 191) + bubble("We sent Harjit.", 22, 10, 290, 221, 137);
    if (step === "parcel") return outside + myNumber;
    if (step === "knock" || step === "worker")
      return (
        outside +
        '<path d="M203 98Q174 128 203 158M180 86Q139 128 180 170" stroke="#17384b" stroke-width="11" fill="none" stroke-linecap="round"/>' +
        rect(9, 8, 190, 64, paper, 18) +
        label(104, 53, "Knock")
      );
    if (step === "checked" || step === "support")
      return outside + phone(232, 191) + bubble(step === "checked" ? "Office" : "I’m here.", 22, 10, 202, 221, 137);
    if (step === "waiting") return outside + bubble("Please wait.", 9, 7, 248, 117, 91);
    if (step === "bag") return outside + bubble(state.answer === "no" ? "No." : "I need time.", 9, 7, 245, 117, 91);
    if (step === "again") return outside + bubble("Not today.", 9, 7, 205, 117, 91);
    return outside;
  }
  hobbyPlay.conversation({
    id: "my-door",
    title: "Someone’s at my door",
    round,
    trip: myDoorTrip,
    scene,
    story: ["Someone at my door", "skill-stranger"],
    source: ["Southborough’s guide to visitors at the door", "https://www.southboroughma.gov/391/Personal-Security"],
    /** The note beside the scene: a reminder that no call is made, at the steps where a call would be. */
    reminder: ({ round, step }) =>
      (round === 0 && ["repair", "waiting", "checked"].includes(step)) || ["ring", "changed"].includes(step)
        ? "Practice only. No call is made."
        : ""
  });
}
