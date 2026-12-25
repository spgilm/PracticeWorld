/** ui-my-ride.js — The street with two blue vans, the phone that says which one, and the inside of the right one. */
/** @param {number} [round] Which situation to open with, from 0. */
function openMyRide(round) {
  "use strict";
  const { person, bubble, playerWheels } = hobbyPlay,
    { mine, other } = myRideTrip,
    onWheels = playerWheels();
  const ink = "#16344c",
    paper = "#fffaf0",
    gold = "#ffc955",
    teal = "#176968",
    blue = "#3f6fa8",
    dark = "#294d79",
    glass = "#d5ecf2";
  const rect = (x, y, w, h, c, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" rx="${r}"/>`;
  const circle = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const line = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const words = (x, y, t, size = 34, c = ink) =>
    `<text x="${x}" y="${y}" font-size="${size}" font-weight="700" text-anchor="middle" fill="${c}">${t}</text>`;
  /** The parked car in this street is blue, too. It's gone here, so that every blue thing is a van. */
  const street =
    sceneWithPeople("street", "my-ride", [], { phase: "day", season: "none" }).innerHTML +
    rect(0, 262, 132, 46, "#4d5d70") +
    rect(8, 285, 44, 4, "#ffe9b8") +
    rect(0, 358, 720, 78, "#c9c1b6");
  const plate = (x, y, t, size = 31) =>
    rect(x - 78, y - 25, 156, 50, ink, 9) + rect(x - 73, y - 20, 146, 40, "#fff", 6) + words(x, y + 11, t, size);
  const wheel = x => circle(x, 196, 28, "#1d2833") + circle(x, 196, 13, "#c9d3da");

  /** A van from the side, 340 wide and 230 high. Its plate hangs below the back window, large enough to read. */
  function van(x, y, s, number, { driver, open, id } = {}) {
    return (
      `<g transform="translate(${x} ${y}) scale(${s})">` +
      `<path d="M8 62Q8 28 42 28H232Q254 28 268 48L302 102Q334 108 336 138V184Q336 196 324 196H20Q8 196 8 184Z" fill="${blue}" stroke="${ink}" stroke-width="6"/>` +
      `<path d="M11 160H333V184Q333 193 324 193H20Q11 193 11 184Z" fill="${dark}"/>` +
      rect(26, 50, 74, 52, glass, 8) +
      `<path d="M212 50H236Q246 50 252 60L280 104H212Z" fill="${glass}"/>` +
      (driver
        ? `<defs><clipPath id="ride-${id}"><path d="M212 50H236Q246 50 252 60L280 104H212Z"/></clipPath></defs><g clip-path="url(#ride-${id})">${person(driver, 237, 286, 252)}</g>`
        : "") +
      line("M212 50H236Q246 50 252 60L280 104H212Z", ink, 4) +
      (open
        ? rect(110, 42, 92, 148, "#1c2f42", 6) +
          (onWheels ? "" : rect(122, 104, 58, 16, "#8a5a3c", 6) + rect(118, 116, 62, 34, "#a3704a", 6))
        : rect(118, 50, 76, 52, glass, 8) + line("M110 40V190M202 40V190M178 122h14", ink, 4)) +
      circle(327, 138, 9, gold) +
      rect(4, 124, 10, 28, "#b8352f", 3) +
      wheel(78) +
      wheel(262) +
      (number ? plate(76, 134, number) : "") +
      "</g>"
    );
  }
  /** What the ride app shows, drawn large: who, which van and which plate. */
  const app = (x, y) =>
    rect(x, y, 212, 172, ink, 20) +
    rect(x + 8, y + 9, 196, 154, paper, 12) +
    words(x + 106, y + 46, mine.driver, 32, teal) +
    `<g transform="translate(${x + 60} ${y + 48}) scale(.27)">${van(0, 0, 1)}</g>` +
    plate(x + 106, y + 132, mine.plate, 32);
  /** A bubble wide enough for its words, kept inside the picture. */
  function says(text, toX, toY = 92, y = 6) {
    const w = Math.max(120, 64 + 19.5 * text.length);
    return bubble(text, Math.max(8, Math.min(712 - w, toX - w / 2)), y, w, toX, toY);
  }
  const ramp = `<path d="M458 296H552L528 350H430Z" fill="#9aa7b0" stroke="${ink}" stroke-width="5" stroke-linejoin="round"/>`;
  const card = (x, y) => rect(x, y, 138, 82, ink, 14) + rect(x + 7, y + 7, 124, 68, gold, 9) + words(x + 69, y + 53, "Who for?", 27);

  /** The player at the curb, between the phone and the van. */
  const atVan = person("Player", 274, 339, 236);
  /** Round 1: compare, ask, get in, buckle up. */
  function finding({ step, ending, how }) {
    if (step === "belt" || ending) return inside({ step, ending });
    if (step === "pick")
      return (
        street +
        van(240, 126, 0.68, mine.plate, { id: "a" }) +
        van(484, 126, 0.68, other, { id: "b" }) +
        app(8, 6) +
        person("Player", 78, 412, 222)
      );
    return (
      street +
      van(330, 84, 1.12, mine.plate, { driver: "Riley", id: "a", open: step === "named" }) +
      (step === "named" && onWheels ? ramp : "") +
      app(8, 6) +
      atVan +
      (step === "named" ? says("For you!", 580, 112) : "") +
      (step === "named" && how === "card" ? card(74, 192) : "")
    );
  }
  /** Round 2: the same blue, another plate and a driver who wants an answer fast. */
  function wrong({ step, ending }) {
    if (ending)
      return (
        street +
        van(330, 84, 1.12, mine.plate, { driver: "Riley", id: "a" }) +
        (ending === "tell" ? person("Ines", 140, 339, 240) : app(8, 6)) +
        atVan +
        says("It’s Riley!", 580, 112)
      );
    return (
      street +
      van(330, 84, 1.12, other, { driver: "Alex", id: "b" }) +
      (step === "checked" ? app(8, 6) : "") +
      atVan +
      (step === "checked" ? "" : says({ stop: "Get in!", asked: "For you!", pushy: "Come on!" }[step], 580, 112)) +
      (step === "asked" ? says("Who for?", 274) : step === "pushy" ? says("No, thanks.", 274) : "")
    );
  }
  /** Inside the van, with the side cut away: the player in the back, Riley at the wheel. */
  function inside({ step, ending, how }) {
    const belt = ending === "buckle";
    const quiet = step !== "loud",
      phones = how === "phones";
    return (
      street +
      `<path d="M22 122Q22 66 80 66H470Q512 66 536 98L604 196Q692 204 696 250V300Q696 322 674 322H44Q22 322 22 300Z" fill="${blue}" stroke="${ink}" stroke-width="7"/>` +
      `<path d="M46 128Q46 90 84 90H464Q500 90 518 114L580 204V292H46Z" fill="#eef2ee"/>` +
      rect(70, 108, 116, 74, glass, 10) +
      rect(236, 108, 116, 74, glass, 10) +
      `<path d="M404 108H458Q484 108 498 128L548 200H404Z" fill="${glass}"/>` +
      rect(46, 284, 536, 14, "#7c8b95") +
      (onWheels ? "" : rect(146, 176, 26, 104, "#6b7c88", 10) + rect(150, 256, 110, 28, "#6b7c88", 10)) +
      rect(388, 176, 26, 104, "#6b7c88", 10) +
      rect(392, 256, 100, 28, "#6b7c88", 10) +
      line("M536 288L548 214", ink, 9) +
      line("M526 214L572 222", ink, 13) +
      person("Player", 214, onWheels ? 300 : 306, 226, true, quiet ? undefined : "ears") +
      (onWheels ? straps : "") +
      person("Riley", 452, 306, 226, true) +
      (belt || round3(step, ending) ? line("M196 194L234 246", ink, 9) + line("M196 194L234 246", "#5d6f7c", 4) : "") +
      circle(132, 322, 32, "#1d2833") +
      circle(132, 322, 14, "#c9d3da") +
      circle(584, 322, 32, "#1d2833") +
      circle(584, 322, 14, "#c9d3da") +
      (quiet ? "" : music) +
      (phones ? headphones : "")
    );
  }
  const round3 = (step, ending) => ["loud", "private", "turn"].includes(step) || ["ask", "share", "out"].includes(ending);
  const note = (x, y, s) =>
    `<g transform="translate(${x} ${y}) scale(${s})">` +
    line("M0 30V-14L30 -22V22", ink, 7) +
    circle(-9, 31, 11, ink) +
    circle(21, 23, 11, ink) +
    "</g>";
  const music = note(330, 60, 1.25) + note(396, 34, 1) + note(268, 34, 1) + note(560, 66, 1.1);
  /** Over the ears, which are a little lower for someone on the van's own seat. */
  const ears = onWheels ? 160 : 167;
  const headphones =
    line(`M194 ${ears}v-6a20 22 0 0 1 40 0v6`, ink, 7) + rect(187, ears - 9, 13, 25, teal, 6) + rect(228, ears - 9, 13, 25, teal, 6);
  /** Two of the four straps that hold a wheelchair to the floor. The others are behind it. */
  const straps = line("M186 262L150 288M242 262L278 288", gold, 8) + rect(140, 282, 20, 12, ink, 3) + rect(268, 282, 20, 12, ink, 3);
  /** Round 3: a question, another way, and a stop where other people are. */
  function onTheWay(state) {
    const { step, ending } = state;
    if (ending === "out")
      return (
        sceneWithPeople("bank", "my-ride-bank", [], { phase: "day", season: "none" }).innerHTML +
        rect(0, 358, 720, 78, "#b9a990") +
        person("Player", 160, 339, 243) +
        says("I’m at the bank.", 160, 92)
      );
    const line2 = { private: "By yourself?", turn: "", ask: "The bridge is closed.", share: "" }[ending || step];
    return (
      inside(state) + (line2 ? says(line2, 452, 128, 2) : "") + (step === "turn" ? arrows : "") + (ending === "share" ? phoneNote : "")
    );
  }
  const arrows =
    rect(560, 10, 144, 96, ink, 16) + rect(568, 18, 128, 80, paper, 10) + line("M650 84V58Q650 44 636 44H600m14-14l-14 14 14 14", teal, 11);
  const phoneNote = rect(266, 6, 214, 86, ink, 16) + rect(274, 14, 198, 70, paper, 10) + words(373, 60, "I see you!", 32, teal);

  hobbyPlay.conversation({
    id: "my-ride",
    title: "Is this my ride?",
    round,
    trip: { ...myRideTrip, view: state => myRideTrip.view(state, onWheels) },
    scene: state => [finding, wrong, onTheWay][state.round](state),
    /** The two vans are the choice, so the plates stand under them. */
    inScene: ({ step }, v) =>
      step === "pick" && v.choices.map(([id, tag, name], i) => ({ id, tag, name, x: 236 + 244 * i, y: 118, w: 238, h: 310, ty: 388 })),
    story: ["Getting in a ride-share car", "skill-rideshare"],
    source: ["Uber’s safety tips for riders", "https://www.uber.com/info/rider-safety-tips/"],
    reminder: ({ round }) =>
      round === 2 ? "If you feel unsafe, you can call 911. This is practice, and no call is made." : "Practice only. No ride is ordered."
  });
}
