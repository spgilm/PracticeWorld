/** ui-first-shift.js — Start my shift with the player's own character, touch targets and keyboard choices. */
/** @param {number} [round] Which situation to open with, from 0. */
function openFirstShift(round) {
  "use strict";
  const trip = firstShiftTrip,
    { stage, side, keys, tell, dialog } = hobbyPlay.open("Start my shift", "first-shift");
  const draw = hobbyPlay.travelPicture(stage, keys, act),
    title = el("h3"),
    /** Opens the story about a first day at work, once the stories are loaded. */
    story = button("My first day at work", () =>
      /** Closes this practice and opens the story. */
      practiceDoors.bring("stories", () => {
        dialog.close();
        openSkillsPractice("skill-first-day");
      })
    );
  story.dataset.scan = "true";
  side.append(title);
  let state = trip.start(round),
    began = false;
  const tap = (id, name, tag, x, w, y = 128) => ({ id, name, tag, x, w, y, h: 428 - y, ty: 388 });
  const person = hobbyPlay.person,
    ink = "#1b2150",
    white = "#fffef7",
    gold = "#ffd061",
    teal = "#08695f";
  const rect = (x, y, w, h, c, r = 6) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
  /** Bold centered words at x, y. */
  const text = (x, y, t, s = 32, c = ink) =>
    `<text x="${x}" y="${y}" font-size="${s}" font-weight="700" text-anchor="middle" fill="${c}">${t}</text>`;
  const at = (x, y, art, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${art}</g>`;

  /** A label and the object just above it are a single large target. */
  function targets(last) {
    if (state.step === "done" && state.round === 2)
      return hobbyPlay.answerRow([
        ["next", "Again", "Start again"],
        ["more", "More", "Which job comes first?"]
      ]);
    if (state.round >= 3 && state.step !== "done") return hobbyPlay.answerRow(trip.view(state).choices);
    switch (state.step) {
      case "clock":
        return [tap("clock", "Clock in", "Clock in", 153, 222, 96), tap("floor", "Go to the store floor", "Store", 503, 211, 18)];
      case "apron":
        return [tap("wear", "Put on my apron and badge", "Put on", 201, 246, 99)];
      case "list":
        return [
          tap("start", "Start my shift", "Start", 4, 155, 282),
          tap("read", "Read it again", "Read", 162, 307, 50),
          tap("ask", "Ask Sofia about the list", "Ask Sofia", 470, 242, 77)
        ];
      case "maker":
        return [tap("guess", "Guess how to use it", "Guess", 169, 264, 129), tap("ask", "Ask Sofia to show me", "Show me", 454, 256, 65)];
      case "show":
        return [tap("try", "I’ll try", "I’ll try", 169, 264, 129), tap("again", "Show me again", "Again", 454, 256, 65)];
      case "label":
        return [tap("retry", "Try again", "Try again", 166, 264, 110), tap("show", "Show Sofia", "Show Sofia", 444, 271, 65)];
      case "spill":
        return [
          tap("leave", "Walk away", "Leave", 6, 188, 276),
          tap("sign", "Put up the wet floor sign", "Sign", 197, 249, 108),
          tap("tell", "Tell Sofia", "Tell Sofia", 466, 246, 69)
        ];
      case "warn":
        return [tap("tell", "Tell Sofia", "Tell Sofia", 462, 250, 69)];
      case "okay":
        return [tap("minute", "I need a minute", "A minute", 29, 290, 270), tap("ok", "I’m OK", "I’m OK", 427, 267, 270)];
      case "break":
        return [tap("ready", "I’m ready", "I’m ready", 197, 326, 259)];
      case "clean":
        return [tap("hands", "Pick up the glass by hand", "By hand", 152, 252, 254), tap("broom", "Get the broom", "Broom", 407, 181, 82)];
      case "done":
        return [tap("next", last ? "Start again" : "Next round", last ? "Again" : "Next", 233, 254, 284)];
    }
  }
  /** A place with nobody in it, and a floor of color `floor`. */
  const room = (kind, floor) =>
    '<svg width="720" height="360" viewBox="0 0 720 360">' +
    sceneWithPeople(kind, "shift-" + kind, [], { phase: "day", season: "none" }).innerHTML +
    "</svg>" +
    rect(0, 358, 720, 78, floor, 0);
  const lounge =
      room("breakroom", "#eddec1") +
      '<circle cx="414" cy="52" r="18" fill="#fffef7"/><path d="M414 37V52L403 58" stroke="#1b2150" stroke-width="4" fill="none"/>',
    store = room("store", "#e8d8b8");
  const tick =
    '<path d="M-21 0L-6 14L22 -16" fill="none" stroke="#006553" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>';
  const clock =
    rect(-81, -85, 162, 186, ink, 19) +
    rect(-68, -72, 136, 69, "#acfdcf", 10) +
    text(0, -24, "8:00", 44) +
    rect(-62, 13, 124, 13, "#0f1041") +
    rect(-49, 34, 98, 53, gold, 10) +
    text(0, 73, "IN", 39);
  const badge = rect(-36, -21, 72, 42, white, 5) + rect(-30, -15, 22, 30, gold) + rect(-2, -11, 31, 7, ink) + rect(-2, 3, 21, 6, ink);
  const apron =
    '<path d="M-36 -58C-33 -129 33 -129 36 -58" stroke="#004b40" stroke-width="15" fill="none"/><path d="M-40 -60H40L48 0L79 106H-79L-48 0Z" fill="#0e7868" stroke="#004b40" stroke-width="6"/>' +
    rect(-44, 21, 88, 58, "#6ae0ab", 11) +
    at(18, -34, badge, 0.82);
  // The same apron sits below the chin on a seated or standing character.
  const uniform = (x, floor, tall) => at(x, floor - tall * (hobbyPlay.playerWheels() ? 0.342 : 0.634), apron, tall / 632);
  const clipboard = (first = "Fill the shelf", second = "Sweep") =>
    rect(-150, -102, 300, 204, ink, 16) +
    rect(-143, -95, 286, 190, white, 11) +
    rect(-58, -110, 116, 26, teal, 10) +
    text(0, -34, first, 34) +
    text(0, 18, second, 34) +
    text(0, 71, "Break at 10", 34);
  /** The name badge is a picture only. We never put the player's name on it. */
  function before() {
    const { step } = state;
    let art = lounge + person("Player", 94, 335, 258) + person("Sofia", step === "clock" ? 434 : 583, 339, 280);
    if (step === "clock")
      return (
        art +
        at(264, 198, clock) +
        rect(494, 25, 199, 80, teal, 12) +
        text(560, 76, "Store", 34, white) +
        '<path d="M621 65H667M646 43L670 65L646 87" fill="none" stroke="white" stroke-width="10"/>'
      );
    if (step === "apron") return art + at(319, 210, apron);
    art += at(318, 166, clipboard()) + uniform(94, 335, 258);
    if (state.list === "ask" && step === "list") art += hobbyPlay.bubble("Shelf first.", 471, 38, 237, 573, 138);
    if (step === "done") art += at(321, 307, tick);
    return art;
  }
  const maker =
    rect(-78, -50, 156, 135, ink, 18) +
    rect(-66, -39, 132, 45, "#b3fcea") +
    text(0, -5, "$2", 35) +
    rect(-53, 21, 106, 48, gold, 13) +
    text(0, 55, "Print", 32);
  const sticker = rect(-48, -26, 96, 52, white, 4) + text(0, 14, "$2", 38);
  /** Demonstrate the two actions and show where the sticker actually lands. */
  function labels() {
    const { step, checked } = state;
    let art = store + person("Player", 93, 339, 268) + uniform(93, 339, 268) + person("Sofia", 572, 339, 286);
    if (step === "label" || step === "done") {
      const straight = checked === "retry";
      if (checked) art += hobbyPlay.bubble("Good that you checked.", 135, 27, 462, 562, 131);
      return (
        art +
        rect(222, 133, 207, 191, "#b55203", 12) +
        rect(230, 141, 191, 174, "#f39203", 7) +
        rect(303, 141, 45, 78, "#ffe4b3", 0) +
        at(326, 250, '<g transform="rotate(' + (straight ? 0 : -19) + ')">' + sticker + "</g>") +
        (straight ? at(396, 165, tick, 0.75) : "")
      );
    }
    if (step === "show")
      art += hobbyPlay.bubble("1. Print     2. Peel", 154, 30, 422, 555, 136) + at(319, 158, sticker) + rect(268, 184, 102, 14, ink, 4);
    return art + at(319, 244, maker);
  }
  const sign =
    '<path d="M-32 -77H32L62 73H-62Z" stroke="#7f4202" stroke-width="7" fill="#fed65d" stroke-linejoin="round"/>' +
    rect(-19, -65, 38, 10, ink) +
    text(0, 5, "!", 54) +
    text(0, 48, "Wet", 32);
  // Orange, with the broken jar and its label, so it is clear at once that this is tomato sauce.
  const sauce =
    '<ellipse cy="4" rx="94" ry="24" fill="#e06112"/><ellipse cx="62" cy="-10" rx="44" ry="17" fill="#e06112"/><ellipse cx="30" cy="4" rx="38" ry="8" fill="#ff881c"/>' +
    '<path d="M-72 -10V-66L-56 -52L-40 -74L-24 -56L-8 -70V-10Q-8 2 -40 2Q-72 2 -72 -10Z" fill="#d5f9ff" stroke="#363e73" stroke-width="4" stroke-linejoin="round"/>' +
    '<path d="M-69 -22H-11V-10Q-11 -1 -40 -1Q-69 -1 -69 -10Z" fill="#e06112"/>' +
    rect(-70, -46, 60, 25, white, 2) +
    '<circle cx="-40" cy="-33" r="9" fill="#d73723"/><path d="M-48 -41L-40 -38L-32 -41L-38 -45Z" fill="#019032"/>' +
    '<path d="M18 -4L31 -28L43 -2ZM56 -8L78 -31L90 -12Z" fill="#d5f9ff" stroke="#363e73" stroke-width="4" stroke-linejoin="round"/>' +
    '<ellipse cx="112" cy="4" rx="22" ry="8" fill="#dcb00c" stroke="#363e73" stroke-width="4"/>';
  const broom =
    rect(-8, -188, 16, 184, ink) +
    rect(-11, -199, 22, 53, teal) +
    '<path d="M-26 -16H26L55 43H-55Z" fill="#febc45" stroke="#8e5409" stroke-width="5"/><path d="M-13 14L-22 43M13 14L22 43" stroke="#8e5409" stroke-width="6"/>' +
    rect(-36, -23, 72, 28, teal);
  const pan = '<path d="M-16 -51H16L49 -6L-49 -6Z" fill="#2fc5be" stroke="#323a6e" stroke-width="6"/>' + rect(-8, -91, 16, 52, ink);
  /** The sign stays until cleanup. A pause really takes the player away from the spill. */
  function spill() {
    const { step } = state;
    if (step === "break")
      return (
        lounge +
        person("Player", 433, 331, 263) +
        uniform(433, 331, 263) +
        at(311, 182, rect(-58, -60, 116, 120, teal, 31) + rect(-25, -31, 18, 62, white) + rect(7, -31, 18, 62, white))
      );
    const cleaning = step === "clean" || step === "done";
    let art = store + person("Player", 89, 337, 254) + uniform(89, 337, 254) + person("Sofia", 620, 339, 278);
    if (step !== "done")
      art +=
        at(339, 315, sauce, 0.92) +
        (step === "spill" ? at(222, 246, '<g transform="rotate(-9) scale(.5 .84)">' + sign + "</g>") : at(207, 235, sign, 0.92));
    if (cleaning) art += at(479, 290, broom) + at(566, 339, pan, 0.8);
    if (step === "done") art += hobbyPlay.bubble("Things break. It’s OK.", 143, 20, 478, 602, 139);
    if (step === "okay") art += hobbyPlay.bubble("Are you OK?", 412, 28, 282, 605, 138);
    return art;
  }
  /** The order on the clipboard changes only after confirmation. Empty and full sections have numbers. */
  function priorities() {
    const { step, filled = 0 } = state,
      changed = step === "sweep" || step === "stock" || filled;
    let art = store + person("Player", 98, 336, 236) + person(step === "priority" ? "Omar" : "Sofia", 610, 336, 242);
    if (step === "stock" || filled) {
      art += rect(181, 96, 358, 183, ink, 10);
      for (let i = 1; i <= 3; i++) {
        const x = 244 + (i - 1) * 116;
        art += rect(x - 52, 108, 104, 110, white) + text(x, 259, i, 34, white);
        if (i <= filled) art += rect(x - 43, 128, 86, 90, "#b55203") + rect(x - 10, 128, 20, 42, gold);
      }
      return art;
    }
    return art + at(354, 180, changed ? clipboard("Sweep", "Fill the shelf") : clipboard());
  }
  /** Repeat a silent gesture by showing its starting position before the result again. */
  function printOne() {
    const { step, format } = state;
    let art = store + person("Player", 94, 337, 238) + person(["printed", "paused"].includes(step) ? "Omar" : "Sofia", 622, 337, 248);
    const soup =
      rect(-44, -53, 88, 106, "#bd3219", 10) + rect(-44, -53, 88, 13, ink) + rect(-44, 40, 88, 13, ink) + text(0, 13, "Soup", 32, white);
    if (step === "small") return art + rect(248, 125, 198, 57, white) + text(347, 160, "Soup · Shelf 3 · $2", 18);
    if (step === "readable")
      return (
        art +
        rect(183, 55, 344, 230, white, 16) +
        (format === "picture" ? at(355, 126, soup) : text(355, 146, "Soup", 68)) +
        text(355, 245, "Shelf 3 · $2", 46)
      );
    art += rect(225, 22, 240, 54, white) + text(345, 60, "Soup · 3", 34);
    const demo = step === "printDemo" || step === "peelDemo",
      peeled = step === "done" || step === "peelDemo";
    art += at(345, 231, maker);
    if (step !== "ready" && !(step === "repeatDemo" && state.replay === "printDemo"))
      art += at(peeled ? 500 : 345, peeled ? 156 : 153, sticker);
    if (demo)
      art +=
        '<path d="M0 -51V-6M-16 -22L0 -6L16 -22" transform="translate(' +
        (peeled ? "500 122" : "270 268) rotate(-90") +
        ')" fill="none" stroke="#b52c16" stroke-width="10"/>';
    return art;
  }
  /** The picture for this round. */
  function scene() {
    return [before, labels, spill, priorities, printOne][state.round]();
  }

  /** Keep the spoken step, request card and picture together when switching rounds. */
  function show() {
    const v = trip.view(state);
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
    if (!began) hobbyPlay.played("first-shift");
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
