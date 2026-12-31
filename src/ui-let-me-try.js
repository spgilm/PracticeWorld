/** ui-let-me-try.js — A jar and a pot in the kitchen, a street corner, and shelves with cups. What the helper does is always in the picture. */
/** @param {number} [round] Which situation to open with, from 0. */
function openLetMeTry(round) {
  "use strict";
  const { person, playerWheels } = hobbyPlay,
    { ink, paper, gold, teal, red, rect, circle, line, words, room, says } = tripArt;
  const outlined = (d, c) => `<path d="${d}" fill="${c}" stroke="${ink}" stroke-width="6" stroke-linejoin="round"/>`;
  const at = (x, y, art, s = 1, turn = 0) => `<g transform="translate(${x} ${y}) scale(${s}) rotate(${turn})">${art}</g>`;
  const kitchen = room("kitchen", "#d6b783"),
    corner = room("crossing", "#d1bda3"),
    hall = room("home", "#c6a37e");
  /** The table that the big things stand on. */
  const table = rect(380, 292, 330, 18, "#7b5237", 6) + rect(396, 310, 18, 34, "#5f3d28") + rect(676, 310, 18, 34, "#5f3d28");

  /** A jar of tomato sauce around 0,0, with its lid on or beside it. */
  const jar = open =>
    outlined("M-58 -66Q-72 -56 -72 -36V72Q-72 90 -54 90H54Q72 90 72 72V-36Q72 -56 58 -66Z", "#d33419") +
    rect(-54, -78, 108, 18, "#e9eef0", 4) +
    rect(-52, -18, 104, 68, paper, 6) +
    circle(0, 8, 19, red) +
    line("M0 -10q8-9 16-6", "#057d43", 6) +
    words(0, 45, "Sauce", 24) +
    (open ? "" : rect(-62, -106, 124, 34, ink, 8) + rect(-56, -100, 112, 22, gold, 5));
  const turning =
    line("M-74 -122Q0 -156 74 -122M74 -122l-4-22M74 -122l-22 2", ink, 14) +
    line("M-74 -122Q0 -156 74 -122M74 -122l-4-22M74 -122l-22 2", gold, 7);
  /** A pot from the side, with sauce in it and a wooden spoon that leans to whoever stirs. */
  const pot = (lean = -1) =>
    line(`M0 -30L${lean * 74} -140`, ink, 20) +
    line(`M0 -30L${lean * 74} -140`, "#c98f5c", 11) +
    `<ellipse cx="0" cy="-34" rx="104" ry="24" fill="${ink}"/><ellipse cx="0" cy="-34" rx="94" ry="16" fill="#d33419"/>` +
    outlined("M-104 -32V54Q-104 78 -80 78H80Q104 78 104 54V-32Q60 -8 0 -8T-104 -32Z", "#5470a6") +
    line("M-106 4h-22M106 4h22", ink, 16);
  const plate = `<ellipse cx="0" cy="0" rx="62" ry="15" fill="${ink}"/><ellipse cx="0" cy="-3" rx="54" ry="10" fill="#fff"/>`;

  /** The kitchen round with Kwame: the jar, the pot, and who does each part. */
  function cook({ step, how, ending }) {
    const kwame = (x, doing) => person("Kwame", x, 339, 243, false, doing);
    const me = (x, doing) => person("Player", x, 339, 243, false, doing);
    if (step === "jar")
      return kitchen + me(110) + kwame(300, "point") + table + at(540, 200, jar(false)) + says("Let me do that!", 300, 98);
    if (step === "try") return kitchen + kwame(110) + me(300, "point") + table + at(540, 200, jar(false) + turning);
    if (step === "shown")
      return kitchen + me(110, "think") + kwame(300, "point") + table + at(540, 200, jar(false)) + says("Tap, then turn.", 300, 98);
    if (step === "pot") return kitchen + me(110, how === "him" ? undefined : "up") + kwame(300, "point") + table + at(565, 214, pot());
    if (ending === "stir") return kitchen + me(110) + kwame(300, "point") + table + at(565, 214, pot());
    if (ending === "job")
      return (
        kitchen +
        kwame(110, "wave") +
        me(280, "point") +
        table +
        at(580, 214, pot(), 0.92) +
        at(420, 284, plate, 0.62) +
        says("On it!", 110, 98)
      );
    return kitchen + kwame(110) + me(300, "point") + table + at(565, 214, pot()) + says("Sorry!", 110, 98);
  }

  /** The stranger stands close at first, and further away once the player has said how it should be. */
  function street({ step, ending }) {
    /** She faces the player, so a hand she holds out goes to them. */
    const her = (x, doing) => `<g transform="translate(${2 * x} 0) scale(-1 1)">${person("Ines", x, 339, 243, false, doing)}</g>`,
      me = doing => person("Player", 190, 339, 243, false, doing);
    // Her hand is on the player's arm. For someone who sits, her own arm hangs down to reach it.
    const near = playerWheels() ? 250 : 302,
      holds = her(near, playerWheels() ? undefined : "point");
    if (step === "arm") return corner + me() + holds + says("I’ll help you!", near, 98);
    if (step === "okay") return corner + me("think") + holds + says("Now we wait!", near, 98);
    if (step === "step") return corner + me() + her(400, "point");
    if (step === "stop") return corner + me("up") + her(400, "shrug") + says("I only want to help.", 400, 98);
    if (ending === "ask") return corner + me() + her(400) + says("I’ll ask next time.", 400, 98);
    if (ending === "beside") return corner + me() + her(330);
    if (ending === "leave") return corner + person("Player", 250, 339, 243, false, "book");
    return corner + me() + her(640);
  }

  /** A shopping bag. */
  const bag = (x, y, s = 1) =>
    at(
      x,
      y,
      line("M-26 -58q0-34 26-34t26 34", ink, 8) +
        outlined("M-34 -62L-46 -98 -24 -90 -8 -106 0 -64Z", "#34a236") +
        rect(8, -96, 24, 50, "#f7aa0a", 10) +
        outlined("M-56 -62H56L48 62H-48Z", "#ebac4b"),
      s
    );
  /** Two shelves in the player's kitchen, next to a small window with sun. */
  const cup = (x, y, c) => at(x, y, line("M22 -38q24 0 22 16t-24 14", ink, 8) + outlined("M-26 -50H26L21 0H-21Z", c));
  /** Shelves with cups. `high` puts the cups on the top shelf. */
  const shelves = high =>
    rect(388, 12, 320, 284, ink, 12) +
    rect(396, 20, 304, 268, "#fcdda6", 7) +
    rect(396, 132, 304, 16, "#a3704a") +
    rect(396, 270, 304, 18, "#a3704a") +
    [
      [452, teal],
      [544, gold],
      [636, red]
    ]
      .map(([x, c]) => cup(x, high ? 130 : 268, c))
      .join("") +
    (high
      ? line("M548 250V178M548 178l-22 24M548 178l22 24", ink, 16) + line("M548 250V178M548 178l-22 24M548 178l22 24", gold, 8)
      : rect(420, 78, 68, 54, "#69cac6", 6) +
        rect(504, 62, 56, 70, "#f7aa0a", 6) +
        words(454, 114, "Tea", 25) +
        words(532, 106, "Rice", 23));

  /** The home round: Omar offers to help with the shopping bags and with putting things away. */
  function home({ step, ending }) {
    const omar = (x, doing) => person("Omar", x, 339, 243, false, doing),
      me = (x, doing) => person("Player", x, 339, 243, false, doing);
    if (step === "bags") return hall + me(130) + omar(330) + bag(480, 278) + bag(610, 278) + says("Do you want some help?", 330, 98);
    if (step === "which") return hall + me(130, "think") + omar(330) + bag(480, 278) + bag(610, 278) + says("I’ve got this one.", 330, 98);
    if (step === "inside")
      return kitchen + me(130) + omar(300) + table + bag(480, 228) + bag(612, 228) + says("Shall I put it away?", 300, 98);
    if (step === "cups") return kitchen + me(110, "shrug") + omar(290, "point") + shelves(true);
    if (ending === "keep") return kitchen + me(110, "think") + omar(290) + shelves(true);
    if (ending === "return" || ending === "why") return kitchen + me(110) + omar(290, ending === "why" ? "up" : undefined) + shelves(false);
    if (ending === "enough") return kitchen + me(200, "wave") + shelves(false);
    return hall + me(300, "wave") + bag(480, 278) + bag(610, 278) + omar(120, "wave");
  }

  hobbyPlay.conversation({
    id: "let-me-try",
    title: "Let me try first",
    round,
    trip: letMeTryTrip,
    scene: state => [cook, street, home][state.round](state),
    story: ["When people help too much", "skill-calm-plan-people"],
    /** The safety note beside the scene, which changes with the round and step. */
    reminder: ({ round }) =>
      [
        "You can try first and still ask for help.",
        "You can say or show “Stop.” If someone won’t let go, ask someone nearby for help.",
        "A yes to one thing isn’t a yes to everything."
      ][round]
  });
}
