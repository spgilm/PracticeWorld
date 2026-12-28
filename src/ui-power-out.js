/** ui-power-out.js — Home in the dark with a flashlight beam, the power company's outage map, the fridge and the toaster, and a fallen line on the street the next day. */
/** @param {number} [round] Which situation to open with, from 0. */
function openPowerOut(round) {
  "use strict";
  const { person, playerWheels } = hobbyPlay,
    { ink, paper, gold, red, rect, circle, line, words, room, says } = tripArt,
    onWheels = playerWheels();
  const shape = (d, c, edge = 5) => `<path d="${d}" fill="${c}" stroke="${ink}" stroke-width="${edge}" stroke-linejoin="round"/>`;
  const me = (x, doing) => person("Player", x, 339, 243, false, doing),
    friend = (name, x, doing) => person(name, x, 339, 243, false, doing);
  /** Where the player's hand is, so a light or a phone can be drawn in it. */
  const hand = x => [x + 36, onWheels ? 268 : 232];
  /** Night with no power: everything darker, except what comes after. */
  const dark = `<rect width="720" height="436" fill="#0e162c" opacity=".62"/>`;
  /** A flashlight in the hand and its beam. */
  const beam = ([x, y], to = 1) =>
    `<path d="M${x} ${y}L${x + 260 * to} ${y - 90}L${x + 260 * to} ${y + 60}Z" fill="#ffec96" opacity=".42"/>` +
    rect(x - 8, y - 7, 26, 14, "#5b6670", 4);
  /** A phone held up, with a screen that glows. */
  const phone = ([x, y], glow = true) => rect(x - 4, y - 44, 30, 52, ink, 6) + rect(x, y - 40, 22, 40, glow ? "#e8f3ff" : "#3d4a5c", 3);
  /** A big phone screen on the right, to show what's on it. */
  const screen = inside =>
    rect(470, 34, 200, 266, ink, 26) + rect(482, 54, 176, 226, paper, 12) + rect(548, 40, 44, 6, "#5b6670", 3) + inside;
  /** A text from someone, on that screen. */
  const text = (from, msg) =>
    screen(
      words(570, 82, from, 20) + rect(494, 96, 152, 96, "#dceefc", 14) + words(570, 130, msg[0], 18) + words(570, 158, msg[1] || "", 18)
    );
  /** A toaster at x, y. */
  const toaster = (x, y) =>
    rect(x, y, 70, 46, "#c9d1d9", 12) + line(`M${x + 16} ${y + 6}h38M${x + 16} ${y + 16}h38`, ink, 4) + rect(x + 70, y + 16, 10, 8, ink, 2);
  /** A TV at x, y, its screen lit when on. */
  const tv = (x, y, on) =>
    rect(x, y, 170, 104, ink, 8) +
    rect(x + 10, y + 10, 150, 84, on ? "#8fd0e6" : "#28303c", 4) +
    line(`M${x + 85} ${y + 104}v18M${x + 50} ${y + 122}h70`, ink, 6);
  /** A lamp at x, y, glowing when on. */
  const lamp = (x, y, on) =>
    (on ? `<circle cx="${x}" cy="${y + 10}" r="56" fill="#ffec96" opacity=".35"/>` : "") +
    shape(`M${x - 26} ${y + 24}L${x - 16} ${y - 16}H${x + 16}L${x + 26} ${y + 24}Z`, on ? "#ffe9a8" : "#e7d8b5", 4) +
    line(`M${x} ${y + 24}V${y + 110}M${x - 22} ${y + 110}H${x + 22}`, ink, 6);
  /** A table with cards on it. */
  const cards = (x, y) =>
    rect(x, y, 230, 18, "#a3704a", 5) +
    [0, 1, 2]
      .map(
        i => `<g transform="rotate(${-12 + i * 12} ${x + 80 + i * 34} ${y - 14})">${rect(x + 66 + i * 34, y - 34, 30, 42, paper, 4)}</g>`
      )
      .join("") +
    line(`M${x + 30} ${y + 18}V${y + 90}M${x + 200} ${y + 18}V${y + 90}`, "#7b5237", 8);
  /** A red battery radio at x, y, with its sound waves. */
  const radio = (x, y) =>
    rect(x, y, 120, 70, red, 12) +
    circle(x + 36, y + 36, 20, "#5b6670") +
    rect(x + 70, y + 18, 34, 10, paper, 3) +
    line(`M${x + 20} ${y}l20 -36`, ink, 4) +
    line(`M${x + 140} ${y + 10}q14 -16 0 -32M${x + 156} ${y + 18}q24 -26 0 -52`, gold, 5);
  /** A pole with its line fallen across the sidewalk, and sparks where it lies. A glow under the line keeps it easy to see on a phone. */
  const fallen = (spark = true) =>
    (spark ? line("M600 74Q520 140 470 330Q430 350 330 344", "rgba(255,196,60,.6)", 30) : "") +
    line("M600 60V330", "#7b5237", 14) +
    line("M566 74H634", "#7b5237", 10) +
    line("M600 74Q520 140 470 330Q430 350 330 344", ink, 7) +
    line("M634 74Q690 80 730 70M566 74Q500 70 440 78", ink, 4) +
    (spark
      ? [
          [460, 326],
          [372, 340]
        ]
          .map(([x, y]) => shape(`M${x} ${y}l-16 -26l22 8l-4 -28l20 26l-22 -6Z`, gold, 3))
          .join("")
      : "");

  /** Round 1: the lights go out, is it only you, and who to tell. */
  function lightsOut({ step, how, ending }) {
    const home = room("home", "#baa692");
    if (step === "dark")
      return (
        home +
        tv(470, 130, false) +
        rect(430, 250, 90, 90, "#a3704a", 6) +
        rect(456, 216, 10, 34, paper, 3) +
        rect(476, 224, 10, 26, paper, 3) +
        dark +
        me(200, "think")
      );
    if (step === "look") return home + tv(470, 130, false) + dark + me(150, "out") + (how === "phone" ? phone(hand(150)) : beam(hand(150)));
    if (step === "report") {
      const neighbor = how === "omar";
      return (
        home +
        dark +
        me(110, "out") +
        (how === "app"
          ? phone(hand(110)) +
            screen(rect(494, 80, 152, 130, "#d4e7c9", 8) + shape("M520 110h96v70h-96Z", "#e57373", 3) + words(570, 236, "Outage", 20))
          : beam(hand(110), neighbor ? 0.7 : 1)) +
        (neighbor ? friend("Omar", 450) + beam([486, 232], -0.7) : "")
      );
    }
    if (ending === "robin") return home + dark + me(110, "out") + phone(hand(110)) + text("Robin", ["Do you need", "anything?"]);
    return (
      home +
      dark +
      me(110, "out") +
      phone(hand(110)) +
      (ending === "help" ? friend("Omar", 290) + beam([326, 232], 0.7) : "") +
      says("A crew is on the way.", ending === "help" ? 200 : 110, 100)
    );
  }

  /** Round 2: the fridge, the toaster and the TV, and an evening by flashlight. */
  function inTheDark({ step, ending }) {
    const kitchen = room("kitchen", "#b8c4a8");
    if (step === "fridge") return kitchen + dark + me(200, "think") + beam(hand(200));
    if (step === "plug")
      return (
        room("home", "#baa692") +
        tv(440, 110, false) +
        toaster(330, 246) +
        rect(300, 292, 130, 48, "#a3704a", 6) +
        lamp(650, 160, false) +
        dark +
        me(110, "out") +
        beam(hand(110))
      );
    if (step === "pass") return room("home", "#baa692") + dark + me(200) + beam(hand(200));
    if (ending === "cards")
      return (
        room("home", "#baa692") +
        dark +
        me(150) +
        friend("Omar", 560) +
        cards(240, 260) +
        `<circle cx="355" cy="210" r="90" fill="#ffec96" opacity=".32"/>`
      );
    if (ending === "radio") return room("home", "#baa692") + dark + me(170) + radio(380, 250);
    // Bedtime: the flashlight waits on the table by the bed.
    return (
      room("home", "#baa692") +
      dark +
      rect(20, 250, 74, 90, "#a3704a", 6) +
      rect(36, 234, 40, 16, "#5b6670", 4) +
      rect(104, 214, 30, 136, "#a3704a", 8) +
      rect(130, 318, 420, 32, "#a3704a", 6) +
      rect(140, 272, 100, 44, paper, 18) +
      rect(232, 260, 318, 62, "#7c8fb5", 18) +
      me(630)
    );
  }

  /** Round 3: a line down on the sidewalk, who to tell, and the power back on. */
  function lineDown({ step, how, ending }) {
    const street = room("street", "#c9c1b6");
    const distantLine = `<g transform="translate(228 12) scale(.76)">${fallen()}</g>`;
    if (step === "wire") return street + distantLine + me(100);
    if (step === "tell")
      return (
        street +
        distantLine +
        me(100, "out") +
        (how === "warn" ? friend("Walt", 230, "wave") : "") +
        // Omar from next door is out too, because one of the choices asks him to call.
        friend("Omar", how === "warn" ? 340 : 240) +
        phone(hand(100))
      );
    if (step === "back") return room("home", "#baa692") + tv(470, 130, false) + lamp(650, 150, true) + me(200, "wave");
    if (ending === "fridge") return room("kitchen", "#b8c4a8") + me(200, "think") + says("Don’t taste it.", 200, 100);
    if (ending === "plug")
      return (
        room("home", "#baa692") +
        tv(440, 110, true) +
        toaster(330, 246) +
        rect(300, 292, 130, 48, "#a3704a", 6) +
        lamp(650, 160, true) +
        me(150)
      );
    return (
      room("home", "#baa692") + lamp(650, 150, true) + me(110, "out") + phone(hand(110)) + text("Robin", ["Great news!", "Thank you!"])
    );
  }

  hobbyPlay.conversation({
    id: "power-out",
    title: "The power went out",
    round,
    trip: powerOutTrip,
    scene: state => [lightsOut, inTheDark, lineDown][state.round](state),
    source: [
      "Power outages, from the CDC",
      "https://www.cdc.gov/natural-disasters/response/what-to-do-protect-yourself-during-a-power-outage.html"
    ],
    /** A reminder for the round, such as to use a flashlight and tell the power company. */
    reminder: ({ round, step }) =>
      [
        "Use a flashlight, not candles, and tell the power company.",
        "Keep the fridge shut. If you use something that needs power, like a breathing machine, make a plan with your doctor.",
        step === "wire" || step === "tell"
          ? "Stay far back. Call 911. This is practice. No call is made."
          : "Don’t taste food to see if it’s safe."
      ][round]
  });
}
