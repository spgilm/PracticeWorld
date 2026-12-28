/** ui-dog-walk.js — Pickle, a small dog with a big tail, at Ray's home, on a hot street and in the park. */
/** @param {number} [round] Which situation to open with, from 0. */
function openDogWalk(round) {
  "use strict";
  const { person, playerWheels } = hobbyPlay,
    { ink, gold, red, rect, circle, line, room, chair, says } = tripArt,
    onWheels = playerWheels(),
    fur = "#c98f5c",
    cream = "#f4ead8",
    grass = "#56886f";
  const shape = (d, fill, edge = 5) => `<path d="${d}" fill="${fill}" stroke="${ink}" stroke-width="${edge}" stroke-linejoin="round"/>`;
  /**
   * Pickle looks to the right, with his collar at 0,0 and his feet at 66. `mood` is "happy", "shy" or "run".
   * A happy tail is up and wags. A shy one hangs, and his ears lie back.
   */
  function dog(x, y, { s = 1, flip, mood = "happy" } = {}) {
    const shy = mood === "shy",
      run = mood === "run",
      tail = shy ? "M-96 14Q-116 26 -108 52" : "M-96 2Q-122 -12 -114 -44";
    const legs = run ? "M-88 26L-122 48L-114 60L-70 40ZM-4 28L34 50L26 62L-22 42Z" : "M-92 24L-90 66H-70L-66 34ZM-26 30L-24 66H-4L0 26Z";
    const back = run ? "M-74 28L-104 60L-92 68L-54 40ZM-20 30L8 64L-6 70L-36 42Z" : "M-76 26L-72 62H-56L-52 32ZM-12 28L-6 62H10L12 24Z";
    return (
      `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">` +
      line(tail, ink, 19) +
      line(tail, fur, 10) +
      (mood === "happy" ? line("M-136 -46q-8 14 -2 28M-94 -56q10 8 10 20", ink, 5) : "") +
      shape(back, "#a3704a") +
      shape("M-98 8Q-98 -18 -70 -18H-10Q18 -18 16 14Q14 42 -14 42H-70Q-98 40 -98 8Z", fur) +
      `<path d="M-84 37Q-46 22 6 30Q0 39 -14 39H-70Z" fill="${cream}"/>` +
      shape(legs, fur) +
      `<g transform="${shy ? "translate(-4 14) rotate(12)" : ""}">` +
      shape("M-14 -8Q-22 -58 20 -62Q52 -62 56 -36L76 -28Q82 -12 62 -8L34 0Q8 10 -14 -8Z", fur) +
      `<path d="M52 -31L73 -25Q76 -14 61 -11L38 -5Q34 -22 52 -31Z" fill="${cream}"/>` +
      circle(74, -26, 7, ink) +
      circle(36, -38, 5, ink) +
      (shy ? line("M28 -50l12 -4", ink, 4) : line("M50 -10q8 4 14 -2", ink, 4)) +
      shape(shy ? "M8 -56Q-30 -54 -36 -30Q-14 -26 8 -38Z" : "M2 -58Q-28 -40 -18 -6Q6 -10 14 -44Z", "#7b5237") +
      "</g>" +
      line("M-16 -4Q0 14 20 8", ink, 15) +
      line("M-16 -4Q0 14 20 8", red, 8) +
      circle(4, 16, 7, gold) +
      "</g>"
    );
  }
  /** From the player's hand to the collar. It hangs a little. */
  const leash = (x, toX, toY) => {
    const y = onWheels ? 268 : 232,
      d = `M${x + 36} ${y}Q${(x + 36 + toX) / 2} ${Math.max(y, toY) + 34} ${toX} ${toY}`;
    return line(d, ink, 9) + line(d, red, 4);
  };
  const me = (x, doing) => person("Player", x, 339, 243, false, doing);
  const park = room("park", grass);
  /** A squirrel at x, y, with a bushy tail. */
  const squirrel = (x, y) =>
    `<g transform="translate(${x} ${y})">` +
    shape("M-16 20Q-52 16 -46 -22Q-38 -52 -14 -40Q-28 -22 -12 2Z", "#b5632f") +
    shape("M-14 24Q-20 -8 4 -14Q0 -36 20 -36Q38 -34 38 -20Q36 -8 22 -8Q26 12 14 24Z", "#d07f45") +
    circle(25, -24, 4, ink) +
    "</g>";
  /** A dog treat shaped like a bone, at x, y. */
  const treat = (x, y) =>
    line(`M${x - 10} ${y}h20`, ink, 17) +
    [-13, 13].map(d => circle(x + d, y - 6, 9, ink) + circle(x + d, y + 6, 9, ink)).join("") +
    line(`M${x - 10} ${y}h20`, cream, 8) +
    [-13, 13].map(d => circle(x + d, y - 6, 5, cream) + circle(x + d, y + 6, 5, cream)).join("");

  /** Round 1: Ray's sofa, then the street in the sun. */
  function before({ step, ending }) {
    if (step === "hot")
      return (
        room("street", "#c9c1b6") +
        circle(549, 75, 58, gold) +
        [0, 45, 90, 135, 180, 225, 270, 315].map(a => `<g transform="rotate(${a} 549 75)">${line("M549 6v-18", gold, 10)}</g>`).join("") +
        [420, 480, 540, 600, 660].map(x => line(`M${x} 298q-12 -12 0 -24t0 -24`, red, 7)).join("") +
        leash(190, 366, 286) +
        me(190, "out") +
        dog(362, 273)
      );
    if (ending === "grass")
      return park + me(180) + leash(180, 432, 306) + `<g transform="rotate(180 400 290)">${dog(400, 290, { s: 1.1 })}</g>`;
    if (ending === "evening")
      return room("street", "#c9c1b6") + rect(0, 0, 720, 436, "rgba(38,40,92,.28)") + leash(220, 396, 286) + me(220) + dog(392, 273);
    const ray = person("Ray", 590, 316, 246, true, step === "asked" ? "out" : undefined);
    return (
      room("home", "#baa692") +
      ray +
      me(150) +
      dog(420, 273, { flip: ending !== "no", mood: "happy" }) +
      says({ home: "Would you walk him?", asked: "He’s shy." }[step] || "No problem.", 590, 152, 50)
    );
  }
  /** Round 2: how Pickle stands says as much as the words. */
  function petting({ step, ending }) {
    if (step === "stranger" || step === "shy")
      return (
        park +
        person("Andre", 560, 339, 243) +
        dog(150, 273, { mood: "shy", flip: true }) +
        leash(300, 156, 288) +
        me(300) +
        says(step === "shy" ? "Is he OK?" : "Can I pet him?", 560, 98)
      );
    if (ending === "refuse") return park + leash(230, 396, 286) + me(230) + dog(392, 273) + person("Andre", 620, 339, 243, false, "wave");
    return (
      park +
      leash(170, 356, 286) +
      me(170) +
      person(
        "Andre",
        ending === "enough" ? 626 : 470,
        339,
        243,
        false,
        ending === "enough" ? "wave" : ending === "side" ? "out" : undefined
      ) +
      dog(ending === "enough" ? 370 : 400, 273) +
      (ending === "enough" ? says("Thanks, Pickle!", 626, 98) : "")
    );
  }
  /** The garden gate, with its latches drawn when shut. */
  const gate = shut =>
    [0, 1, 2, 3, 4].map(i => rect(612 + i * 24, 212, 12, 110, ink, 4)).join("") +
    (shut ? line("M606 236H716M606 290H716", ink, 10) : "") +
    rect(594, 190, 16, 138, ink, 4);
  /** Round 3: he's far away, he looks back, he comes home. */
  function away({ step, how, ending }) {
    if (step === "slip" || step === "game")
      return (
        park +
        gate(false) +
        person("Omar", 556, 322, 214) +
        me(110, step === "game" ? "out" : "up") +
        dog(step === "game" ? 420 : 340, 262, { mood: "run", s: 0.95 }) +
        line(step === "game" ? "M206 238h58M196 268h54" : "M156 246h40M150 274h44", "#fff", 7) +
        (step === "slip" ? squirrel(462, 286) : "")
      );
    if (step === "near")
      return (
        park +
        gate(how === "help") +
        person("Omar", 556, 322, 214, false, how === "help" ? "wave" : undefined) +
        me(120, "out") +
        dog(330, 273, { flip: true }) +
        says("Pickle!", 120, onWheels ? 160 : 98, onWheels ? 56 : 6)
      );
    if (step === "back") return park + leash(240, 402, 286) + me(240) + dog(398, 273) + (how === "treat" ? treat(496, 262) : "");
    if (step === "ray" || ["tell", "later"].includes(ending))
      return (
        room("home", "#baa692") +
        person("Ray", 590, 316, 246, true, ending === "tell" ? "out" : undefined) +
        me(150) +
        shape("M452 318H532L520 344H464Z", "#3f6fa8") +
        `<ellipse cx="492" cy="319" rx="38" ry="7" fill="#aee0ee"/>` +
        dog(410, 273) +
        says(ending === "tell" ? "Me, too!" : ending === "later" ? "Thank you!" : "How was it?", 590, 152, 50)
      );
    if (ending === "sit")
      return park + (onWheels ? "" : chair(250)) + person("Player", 250, onWheels ? 339 : 322, 246, true) + dog(344, 273, { flip: true });
    return park + leash(260, 400, 286) + me(260) + dog(396, 273) + squirrel(648, 96);
  }

  hobbyPlay.conversation({
    id: "dog-walk",
    title: "Walk the dog",
    round,
    trip: dogWalkTrip,
    scene: state => [before, petting, away][state.round](state),
    source: ["How to meet a dog, from the ASPCA", "https://www.aspca.org/pet-care/dog-care/dog-bite-prevention"],
    /** The safety note beside the scene, which changes with the round. */
    reminder: ({ round }) =>
      [
        "On hot days, pick a cool place or wait until it cools down.",
        "You can say no for a dog. He can’t say it in words.",
        "Dogs run after things. It’s nobody’s fault."
      ][round]
  });
}
