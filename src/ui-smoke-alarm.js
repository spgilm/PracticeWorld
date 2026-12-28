/** ui-smoke-alarm.js — The smoke alarm with the player's own character, touch targets and keyboard choices. */
/** @param {number} [round] Which situation to open with, from 0. */
function openSmokeAlarm(round) {
  "use strict";
  const trip = smokeAlarmTrip,
    { stage, side, keys, tell, dialog } = hobbyPlay.open("The smoke alarm", "smoke-alarm");
  const draw = hobbyPlay.travelPicture(stage, keys, act),
    title = el("h3"),
    /** Opens the story about a small fire in a pan, once the stories are loaded. */
    story = button("A small fire in a pan", () =>
      /** Closes this practice and opens the story. */
      practiceDoors.bring("stories", () => {
        dialog.close();
        openSkillsPractice("skill-kitchen-fire");
      })
    );
  story.dataset.scan = "true";
  side.append(title);
  const sealed = el("p", "If the battery is sealed, get help replacing the whole alarm. Check its instructions.");
  side.append(sealed);
  side.append(el("p", "Practice only. No alarm sound. No call is made."));
  const source = el("p", undefined, "kit-sources"),
    link = el("a", "U.S. Fire Administration guide to smoke alarms");
  link.href = "https://www.usfa.fema.gov/prevention/home-fires/prepare-for-fire/smoke-alarms/";
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  source.append(link);
  side.append(source);
  const hands = characterGestureHands();
  let state = trip.start(round),
    began = false;
  const tap = (id, name, tag, x, w, y = 128) => ({ id, name, tag, x, w, y, h: 428 - y, ty: 388 });
  const person = hobbyPlay.person,
    ink = "#16344c",
    white = "#fffef7",
    gold = "#ffd060",
    teal = "#13685f";
  const rect = (x, y, w, h, c, r = 6) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
  /** Bold centered words at x, y. */
  const text = (x, y, t, s = 32, c = ink) =>
    `<text x="${x}" y="${y}" font-size="${s}" font-weight="700" text-anchor="middle" fill="${c}">${t}</text>`;
  const at = (x, y, art, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${art}</g>`;
  /** Keep the controls under the objects or people they refer to. The alarm uses ink, never an alarm sound. */
  function targets(last) {
    switch (state.step) {
      case "toast":
        return [
          tap(
            "ears",
            hands === "none" ? "Show that it’s too loud" : hands === "both" ? "Cover my ears" : "Cover one ear",
            "Ears",
            5,
            147,
            145
          ),
          tap("window", "Open the window", "Window", 158, 188, 5),
          tap("battery", "Take the battery out", "Battery", 351, 192, 10),
          tap("out", "Get outside if I’m unsure", "Go out", 548, 167, 94)
        ];
      case "smoke":
        return [
          tap("find", "Look for the smoke", "Look", 9, 188, 31),
          tap("things", "Get my things", "My bag", 230, 217, 151),
          tap("out", "Get out now", "Get out", 480, 225, 37)
        ];
      case "outside":
        return [
          tap("call", "Practice calling 9-1-1 from outside", "Call 911", 5, 237, 38),
          tap("neighbor", "Ask my neighbor to call 911", "Ask", 256, 186, 81),
          tap("phone", "Go back in for my phone", "Go back", 472, 234, 39)
        ];
      case "chirp":
        return [
          tap("help", "Ask someone to help with the battery", "Help", 8, 193, 133),
          tap("change", "Change the replaceable battery as directed", "Change", 233, 228, 85),
          tap("ignore", "Leave the low battery alone", "Ignore", 484, 228, 170)
        ];
      case "done":
        return [tap("next", last ? "Start again" : "Next round", last ? "Again" : "Next", 252, 216, 277)];
    }
  }
  /** A place with nobody in it, and a floor of color `color`. */
  const room = (kind, color) =>
    sceneWithPeople(kind, "alarm-" + kind, [], { phase: "day", season: "none" }).innerHTML + rect(0, 358, 720, 78, color, 0);
  const kitchen = room("kitchen", "#d9cdb8"),
    home = room("home", "#bda791"),
    street = room("street", "#bcb5a2");
  const ellipse = (cx, cy, rx, ry, fill) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}"/>`;
  const card = (x, y, w, label) => rect(x, y, w, 63, ink, 12) + text(x + w / 2, y + 44, label, 34, white);
  /** One small line for a chirp. Three pairs of lines for a full alarm. */
  function alarm(x, repeat) {
    let lines = "";
    // Sound lines on both sides of the alarm, one more for each time it beeps.
    for (let i = 0; i < repeat; i++) {
      const dx = 68 + 16 * i;
      lines += `<path d="M${dx} -19q18 20 0 40 M-${dx} -19q-18 20 0 40" stroke="#91372f" fill="none" stroke-linecap="round" stroke-width="9"/>`;
    }
    return at(
      x,
      46,
      lines +
        ellipse(0, -11, 61, 25, ink) +
        rect(-61, -12, 122, 24, ink, 0) +
        ellipse(0, 11, 61, 27, ink) +
        rect(-54, -9, 108, 23, "#c7d9de", 0) +
        ellipse(0, -9, 54, 19, "#e0edf4") +
        ellipse(0, 12, 54, 19, white) +
        rect(-36, 5, 38, 6, ink) +
        rect(-36, 15, 38, 6, ink) +
        ellipse(24, 12, 8, 7, repeat ? "#be3b29" : teal)
    );
  }
  const exit =
    rect(556, 81, 155, 265, ink, 6) +
    rect(566, 91, 135, 255, "#caf1f6", 2) +
    rect(566, 236, 135, 110, "#84bd85", 0) +
    rect(565, 203, 137, 23, "#537965", 0) +
    rect(566, 92, 135, 68, teal) +
    text(633, 139, "Exit", 37, white) +
    '<path d="M567 108L599 135V327L567 346Z" fill="#995f3f"/>' +
    ellipse(589, 234, 7, 7, gold);
  // A plate of toast in the foreground. Keep the ceiling alarm separate from the food.
  const stove =
    rect(374, 90, 135, 30, "#f1e7d3", 0) +
    rect(374, 120, 135, 86, "#dfe9e4", 0) +
    rect(375, 166, 132, 3, "#c9d8d1", 0) +
    rect(389, 202, 34, 5, ink) +
    rect(442, 202, 34, 5, ink);
  const burnt =
    stove +
    ellipse(420, 285, 110, 41, ink) +
    ellipse(420, 284, 104, 36, white) +
    ellipse(420, 288, 84, 23, "#aacad1") +
    '<path d="M355 268V198Q327 151 403 146Q490 135 477 190L486 252Q485 276 465 276L375 290Q354 287 355 268Z" fill="#a56131" stroke="#5d351f" stroke-width="7"/>' +
    '<path d="M366 257V194Q352 162 403 158Q469 151 466 188L474 253Q452 270 370 273Z" fill="#442a24"/>' +
    ellipse(392, 191, 10, 7, "#805038") +
    ellipse(435, 244, 8, 6, "#805038");
  const bag =
    '<path d="M-33 -33V-61Q0 -99 33 -61V-33" fill="none" stroke="#422622" stroke-width="13"/>' +
    rect(-67, -51, 134, 116, "#712f2a", 22) +
    rect(-59, -44, 118, 102, "#b35237", 14) +
    rect(-43, -4, 86, 47, "#ffb761", 12) +
    rect(-34, 7, 68, 6, "#723b2f");
  const low =
    rect(-40, -79, 80, 158, ink, 10) +
    rect(-20, -89, 40, 12, ink, 3) +
    rect(-32, -71, 64, 142, white, 6) +
    rect(-27, 44, 54, 22, "#be3b29", 3);
  const player = person("Player", 81, 340, 253),
    covering = person("Player", 81, 340, 253, false, "ears");
  const neighbor = person("Nia", 351, 340, 249);
  /** The outside scene never puts a phone back inside the player’s reach. */
  function outside() {
    const practiced = state.ending === "call";
    // The place to meet is where the people are. The smoke comes from the home they left, above Go back.
    const sign =
      rect(218, 70, 12, 271, ink) + rect(92, 11, 264, 74, ink, 12) + rect(99, 18, 250, 60, teal, 8) + text(224, 61, "Meet here", 39, white);
    const front =
      '<path d="M462 150L592 78L724 150V341H480V150Z" fill="#cdb594" stroke="#16344c" stroke-width="7" stroke-linejoin="round"/><path d="M452 156L592 76L736 158" fill="none" stroke="#7a4a35" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/>' +
      rect(543, 186, 98, 155, ink) +
      rect(551, 194, 82, 147, "#995f3f", 3) +
      ellipse(618, 270, 6, 6, gold) +
      rect(660, 196, 48, 56, ink) +
      rect(666, 202, 36, 44, "#8d969e", 2) +
      '<path d="M545 188Q520 150 556 128Q542 96 580 88Q588 52 628 66Q668 50 672 92Q704 108 684 140Q692 176 652 176Q620 196 594 178Q566 198 545 188Z" fill="#747d86" opacity=".9"/><path d="M572 158Q592 134 580 112M622 154Q642 128 628 98" fill="none" stroke="#a9b1b8" stroke-width="8" stroke-linecap="round"/>';
    return (
      street +
      front +
      sign +
      person("Player", 98, 340, 241, false, practiced ? "phone" : undefined) +
      (state.ending === "neighbor" ? person("Nia", 351, 340, 249, false, "phone") : neighbor) +
      (practiced ? card(396, 13, 310, "Practice call") : "") +
      (state.ending === "neighbor" ? hobbyPlay.bubble("I’ll call.", 384, 14, 192, 362, 118) : "")
    );
  }
  /** A clear exit for uncertain smoke and a different room for the replaceable battery. */
  function scene() {
    const { step, round, ears, ending } = state;
    if (step === "outside" || ending === "call" || ending === "neighbor") return outside();
    if (round === 0) {
      const clear = ending === "clear";
      const air = clear
        ? '<path d="M186 41H278Q311 42 293 19M176 67H306Q330 66 318 91M210 91H269" fill="none" stroke="#0b5b71" stroke-width="10" stroke-linecap="round"/>'
        : '<path d="M387 136Q350 119 374 100M419 133Q385 115 411 94" fill="none" stroke="#555859" stroke-width="8"/>';
      return (
        kitchen +
        rect(15, 136, 135, 70, "#dfe9e4", 0) +
        burnt +
        exit +
        air +
        alarm(487, clear ? 0 : 3) +
        (ears && !clear ? covering : player) +
        (ears && !clear ? hobbyPlay.bubble("Loud!", 9, 8, 152, 78, hobbyPlay.playerWheels() ? 118 : 86) : "")
      );
    }
    if (round === 1)
      return (
        kitchen +
        rect(15, 136, 135, 70, "#dfe9e4", 0) +
        stove +
        '<path d="M0 0H720V62Q633 99 574 69Q503 112 418 84Q305 164 190 87Q96 127 0 87Z" fill="#747d86"/>' +
        exit +
        alarm(481, 3) +
        person("Player", 124, 340, 248) +
        at(335, 264, bag)
      );
    const fixed = step === "done";
    return (
      home +
      alarm(351, fixed ? 0 : 1) +
      player +
      at(349, 238, low + (fixed ? rect(-27, -64, 54, 130, teal, 5) : "")) +
      (ending === "help" ? person("Nia", 593, 340, 246) : "") +
      card(221, 90, 256, fixed ? "Tested" : "Low battery")
    );
  }

  /** Keep the spoken step, request card and picture together when switching rounds. */
  function show() {
    const v = trip.view(state, hands);
    sealed.hidden = state.round !== 2;
    title.textContent = state.round + 1 + " of " + trip.rounds.length + " · " + trip.rounds[state.round];
    if (v.last && state.step === "done") side.append(story);
    else story.remove();
    draw(title.textContent + ". " + v.words, scene(), targets(v.last), v.message);
    tell(v.words);
  }
  /** Opening a round or reading a request is not a choice in the scene. */
  function act(id) {
    const next = trip.choose(state, id);
    if (next.note) return tell(next.note);
    if (!began) hobbyPlay.played("smoke-alarm");
    began = true;
    state = next.state;
    show();
  }
  /** Choosing a round in the list restarts the practice at that round. */
  hobbyPlay.pickRound(keys, trip.rounds, round => {
    state = trip.start(round);
    show();
  });
  show();
}
