/** ui-my-ride.js — The street with two blue vans, the phone that says which one, and the inside of the right one. */
/** @param {number} [round] Which situation to open with, from 0. */
function openMyRide(round) {
  "use strict";
  const { person, playerWheels } = hobbyPlay,
    { ink, paper, gold, teal, red, rect, circle, line, words, room, card, says, headphones, sheet, sign } = tripArt,
    { mine, other } = myRideTrip,
    onWheels = playerWheels();
  const blue = "#1d6dc2",
    dark = "#3a428d",
    glass = "#bdf1ff";
  /** The parked car in this street is blue, too. It's gone here, so that every blue thing is a van. */
  const street = room("street", "#d1c0a8") + rect(0, 262, 132, 46, "#345d8c") + rect(8, 285, 44, 4, "#ffe9b8");
  /** A license plate at x, y, white with dark words. */
  const plate = (x, y, t, size = 31) =>
    rect(x - 78, y - 25, 156, 50, ink, 9) + rect(x - 73, y - 20, 146, 40, "#fff", 6) + words(x, y + 11, t, size);
  const wheel = x => circle(x, 196, 28, "#1c2052") + circle(x, 196, 13, "#b5d7ee");

  /** A van from the side, 340 wide and 230 high. Its plate hangs below the back window, large enough to read. */
  function van(x, y, s, number, { driver, open, id } = {}) {
    return (
      `<g transform="translate(${x} ${y}) scale(${s})">` +
      `<path d="M8 62Q8 28 42 28H232Q254 28 268 48L302 102Q334 108 336 138V184Q336 196 324 196H20Q8 196 8 184Z" fill="${blue}" stroke="${ink}" stroke-width="6"/>` +
      `<path d="M11 160H333V184Q333 193 324 193H20Q11 193 11 184Z" fill="${dark}"/>` +
      rect(26, 50, 74, 52, glass, 8) +
      `<path d="M212 50H236Q246 50 252 60L280 104H212Z" fill="${glass}"/>` +
      (driver
        ? `<defs><clipPath id="ride-${id}"><path d="M212 50H236Q246 50 252 60L280 104H212Z"/></clipPath></defs><g clip-path="url(#ride-${id})">${person(driver, 237, 299, 252)}</g>`
        : "") +
      line("M212 50H236Q246 50 252 60L280 104H212Z", ink, 4) +
      (open
        ? rect(110, 42, 92, 148, "#222759", 6) +
          (onWheels ? "" : rect(122, 104, 58, 16, "#8a5a3c", 6) + rect(118, 116, 62, 34, "#a3704a", 6))
        : rect(118, 50, 76, 52, glass, 8) + line("M110 40V190M202 40V190M178 122h14", ink, 4)) +
      circle(327, 138, 9, gold) +
      rect(4, 124, 10, 28, red, 3) +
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
    rect(x + 16, y + 16, 72, 80, glass, 8) +
    `<clipPath id="ride-photo">${rect(x + 16, y + 16, 72, 80, glass, 8)}</clipPath><g clip-path="url(#ride-photo)">${person(mine.driver, x + 52, y + 309, 292)}</g>` +
    words(x + 144, y + 46, mine.driver, 32, teal) +
    `<g transform="translate(${x + 98} ${y + 48}) scale(.27)">${van(0, 0, 1)}</g>` +
    plate(x + 106, y + 132, mine.plate, 32);
  const ramp = `<path d="M458 296H552L528 350H430Z" fill="#83abc5" stroke="${ink}" stroke-width="5" stroke-linejoin="round"/>`;

  /** The player at the curb, between the phone and the van. */
  const atVan = person("Player", 274, 339, 236);
  const playerSays = (text, x = 274) => (onWheels ? says(text, x, 150, 44) : says(text, x));
  /** Round 1: compare, ask, get in, buckle up. */
  function finding({ step, ending, how }) {
    if (ending === "skip") return street + atVan + playerSays("No, thanks.");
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
      van(330, 84, 1.12, mine.plate, { driver: mine.driver, id: "a", open: step === "named" }) +
      (step === "named" && onWheels ? ramp : "") +
      app(8, 6) +
      atVan +
      (step === "named" ? says("For Jo!", 580, 112) : "") +
      (step === "named" && how === "card" ? card(50, 192, 158, "Who for?") : "")
    );
  }
  /** Round 2: the same blue, another plate and a driver who wants an answer fast. */
  function wrong({ step, ending }) {
    if (ending)
      return (
        street +
        van(330, 84, 1.12, mine.plate, { driver: mine.driver, id: "a" }) +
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
      (step === "asked" ? playerSays("Who for?") : step === "pushy" ? playerSays("No, thanks.") : "")
    );
  }
  /** Inside the van, with the side cut away: the player in the back, Riley at the wheel. */
  function inside({ step, ending, sound }) {
    const belt = ending === "buckle";
    const quiet = step !== "loud",
      phones = sound === "phones";
    return (
      street +
      `<path d="M22 122Q22 66 80 66H470Q512 66 536 98L604 196Q692 204 696 250V300Q696 322 674 322H44Q22 322 22 300Z" fill="${blue}" stroke="${ink}" stroke-width="7"/>` +
      `<path d="M46 128Q46 90 84 90H464Q500 90 518 114L580 204V292H46Z" fill="#eef2ee"/>` +
      rect(70, 108, 116, 74, glass, 10) +
      rect(236, 108, 116, 74, glass, 10) +
      `<path d="M404 108H458Q484 108 498 128L548 200H404Z" fill="${glass}"/>` +
      rect(46, 284, 536, 14, "#638fab") +
      (onWheels ? "" : rect(146, 176, 26, 104, "#4f7f9f", 10) + rect(150, 256, 110, 28, "#4f7f9f", 10)) +
      rect(388, 176, 26, 104, "#4f7f9f", 10) +
      rect(392, 256, 100, 28, "#4f7f9f", 10) +
      line("M536 288L548 214", ink, 9) +
      line("M526 214L572 222", ink, 13) +
      person("Player", 214, onWheels ? 300 : 306, 226, true, quiet ? undefined : "ears") +
      (onWheels ? straps : "") +
      person("Riley", 452, 306, 226, true) +
      (belt || round3(step, ending) ? line("M196 194L234 246", ink, 9) + line("M196 194L234 246", "#3f7294", 4) : "") +
      circle(132, 322, 32, "#1c2052") +
      circle(132, 322, 14, "#b5d7ee") +
      circle(584, 322, 32, "#1c2052") +
      circle(584, 322, 14, "#b5d7ee") +
      (quiet ? "" : music) +
      (phones ? headphones(214, onWheels ? 300 : 306, 226, true) : "")
    );
  }
  const round3 = (step, ending) => ["loud", "private", "turn"].includes(step) || ["ask", "share", "out"].includes(ending);
  /** A music note at x, y, size s, for the loud radio. */
  const note = (x, y, s) =>
    `<g transform="translate(${x} ${y}) scale(${s})">` +
    line("M0 30V-14L30 -22V22", ink, 7) +
    circle(-9, 31, 11, ink) +
    circle(21, 23, 11, ink) +
    "</g>";
  const music = note(330, 60, 1.25) + note(396, 34, 1) + note(268, 34, 1) + note(560, 66, 1.1);
  /** Two of the four straps that hold a wheelchair to the floor. The others are behind it. */
  const straps = line("M186 262L150 288M242 262L278 288", gold, 8) + rect(140, 282, 20, 12, ink, 3) + rect(268, 282, 20, 12, ink, 3);
  /** Round 3: a question, another way, and a stop where other people are. */
  function onTheWay(state) {
    const { step, ending } = state;
    if (ending === "out")
      return (
        room("bank", "#c3a77a") +
        person("Player", 160, 339, 243, false, "phone") +
        (state.sound === "phones" ? headphones(160, 339, 243) : "") +
        playerSays("I’m at the bank.", 160)
      );
    const line2 = { private: "By yourself?", turn: "", ask: "The bridge is closed.", share: "" }[ending || step];
    return (
      inside(state) + (line2 ? says(line2, 452, 128, 2) : "") + (step === "turn" ? arrows : "") + (ending === "share" ? phoneNote : "")
    );
  }
  const arrows =
    rect(560, 10, 144, 96, ink, 16) + rect(568, 18, 128, 80, paper, 10) + line("M650 84V58Q650 44 636 44H600m14-14l-14 14 14 14", teal, 11);
  const phoneNote = rect(266, 6, 214, 86, ink, 16) + rect(274, 14, 198, 70, paper, 10) + words(373, 60, "See you!", 32, teal);

  /** A notice on the phone: when it was sent, and the door. Today's is bright, yesterday's is gray (531). */
  const notice = (x, when, door, street, today) =>
    sign(
      when + ": pickup at the " + door.toLowerCase() + (street ? ", " + street : "") + ".",
      rect(x, 16, 270, 178, ink, 18) +
        rect(x + 8, 24, 254, 162, today ? paper : "#d9dde0", 12) +
        words(x + 135, 64, when, 30, today ? teal : "#456e8a") +
        words(x + 135, 112, door, 38, today ? ink : "#456e8a") +
        (today ? rect(x + 40, 124, 190, 7, gold, 3) : "") +
        (street ? words(x + 135, 162, street, 26) : "")
    );
  /** The time on the booking and the time now: the van is early, never the rider late (534). */
  const times = sheet(8, 186, 212, 92, words(114, 226, "Pickup 10:00", 26) + words(114, 262, "Now 9:45", 26, teal));
  /** The library sign where the ride ends. It says the door the player chose (535). */
  const entrance = door =>
    sign(
      "Library · " + door + ".",
      rect(470, 18, 236, 92, ink, 14) + rect(478, 26, 220, 76, paper, 9) + words(588, 58, "Library", 30) + words(588, 92, door, 24, teal)
    );
  /** Round 4: today's notice, a van that came early and a stop at another entrance. */
  function changed({ step, ending }) {
    if (step === "notice")
      return (
        street +
        notice(14, "Yesterday", "Front door", "", false) +
        notice(300, "Today", "Side door", "Elm Street", true) +
        person("Player", 652, 412, 222)
      );
    if (step === "early" || step === "early-named" || ending === "rebook") {
      const named = step === "early-named";
      return (
        street +
        (ending === "rebook" ? "" : van(330, 84, 1.12, mine.plate, { driver: mine.driver, id: "a", open: named })) +
        (named && onWheels ? ramp : "") +
        app(8, 6) +
        times +
        atVan +
        (named ? says("For Jo!", 580, 112) : ending === "rebook" ? playerSays("A later ride, please.") : "")
      );
    }
    // Still in the van. Riley says where they are, and the sign comes with the player’s choice.
    if (step === "short") return inside({ step }) + says("The back entrance.", 452, 128, 2);
    return (
      street +
      van(250, 84, 1.12, mine.plate, { driver: mine.driver, id: "a" }) +
      entrance(ending === "front" ? "Front door" : "Back entrance") +
      person("Player", 140, 339, 236)
    );
  }
  hobbyPlay.conversation({
    id: "my-ride",
    title: "Is this my ride?",
    round,
    trip: { ...myRideTrip, view: state => myRideTrip.view(state, onWheels) },
    scene: state => [finding, wrong, onTheWay, changed][state.round](state),
    /** The two vans are the choice, so the plates stand under them. */
    inScene: ({ step }, v) =>
      (step === "pick" && v.choices.map(([id, tag, name], i) => ({ id, tag, name, x: 236 + 244 * i, y: 118, w: 238, h: 310, ty: 388 }))) ||
      // The two notices are the choice: tap today's side door or yesterday's front door.
      (step === "notice" &&
        v.choices.map(([id, tag, name]) => ({ id, tag, name, x: id === "side" ? 296 : 10, y: 10, w: 280, h: 418, ty: 388 }))),
    story: ["Getting in a ride-share car", "skill-rideshare"],
    source: ["Uber’s safety tips for riders", "https://www.uber.com/info/rider-safety-tips/"],
    /** The note beside the scene. In round 3, how to get help if unsafe; otherwise, that no call is made. */
    reminder: ({ round }) =>
      round === 2 ? "If you feel unsafe, you can call 911. This is practice, and no call is made." : "Practice only. No ride is ordered."
  });
}
