/** ui-lost-phone.js — A living room with two places to look, the desk at the library, and a message on a friend's phone. */
/** @param {number} [round] Which situation to open with, from 0. */
function openLostPhone(round) {
  "use strict";
  const { person, playerWheels } = hobbyPlay,
    { ink, paper, gold, teal, red, rect, circle, line, words, room, chair, card, says, bigPhone, message, reply } = tripArt,
    onWheels = playerWheels(),
    blue = "#3f6fa8";
  const star = tripArt.symbol(
    "Star: it marks your phone",
    `<path d="M0-20L6-7 20-6 9 4 13 18 0 10-13 18-9 4-20-6-6-7Z" transform="translate(34 66)" fill="${gold}"/>`
  );
  /** The lost phone, from the back: blue with a star, the same in every round. */
  const mine = (x, y, s = 1) =>
    `<g transform="translate(${x} ${y}) scale(${s})">${rect(0, 0, 66, 112, ink, 13)}${rect(5, 5, 56, 102, blue, 9)}${rect(12, 12, 20, 20, ink, 6)}${star}</g>`;
  /** The same phone from the front, open: a dog in a hat. */
  const opened = (x, y) =>
    rect(x, y, 106, 180, ink, 20) +
    rect(x + 8, y + 9, 90, 162, "#cfe8df", 13) +
    `<path d="M${x + 24} ${y + 84}q-16 34 2 48l10-34ZM${x + 82} ${y + 84}q16 34-2 48l-10-34Z" fill="#7b5237"/>` +
    `<path d="M${x + 27} ${y + 102}q0-30 26-30t26 30q0 40-26 40t-26-40Z" fill="#c98f5c"/>` +
    circle(x + 43, y + 100, 4, ink) +
    circle(x + 63, y + 100, 4, ink) +
    circle(x + 53, y + 117, 7, ink) +
    rect(x + 24, y + 68, 58, 9, red, 4) +
    rect(x + 35, y + 40, 36, 32, red, 5);
  /** Lines on both sides of something that shakes. */
  const shaking = (x, y) => {
    const d = `M${x - 62} ${y - 26}q-14 26 0 52M${x - 84} ${y - 38}q-20 38 0 76M${x + 62} ${y - 26}q14 26 0 52M${x + 84} ${y - 38}q20 38 0 76`;
    return line(d, ink, 15) + line(d, gold, 7);
  };
  const home = room("home", "#baa692");
  /** A winter coat on its hook: long sleeves, a collar, buttons and two pockets. */
  const edge = `stroke="${ink}" stroke-width="6" stroke-linejoin="round"`;
  const coat =
    rect(34, 56, 128, 14, "#7b5237", 7) +
    line("M98 66v18", ink, 8) +
    `<path d="M66 100L36 126 22 236H50L72 150ZM130 100L160 126 174 236H146L124 150Z" fill="#96291f" ${edge}/>` +
    `<path d="M74 92H122L142 116 156 288H40L54 116Z" fill="${red}" ${edge}/>` +
    `<path d="M74 88L98 122 122 88 134 104 98 144 62 104Z" fill="#96291f" ${edge}/>` +
    line("M98 146V286M58 222h24M114 222h24", ink, 5) +
    [166, 200, 234, 262].map(y => circle(108, y, 5, gold)).join("");

  /** Round 1: what someone looks for is hidden, and the place that shakes shows where. */
  function atHome({ step, how, ending }) {
    if (step === "bag")
      return (
        home +
        person("Player", 170, 339, 243) +
        `<path d="M390 138q0-48 48-48t48 48" fill="none" stroke="${ink}" stroke-width="12"/>` +
        rect(340, 134, 196, 164, ink, 26) +
        rect(348, 142, 180, 148, "#8a5a3c", 20) +
        rect(562, 116, 118, 62, ink, 8) +
        rect(568, 122, 106, 50, paper, 5) +
        words(621, 157, "BUS", 31, teal) +
        rect(566, 198, 76, 32, ink, 6) +
        rect(571, 203, 66, 22, "#8fd0b0", 3) +
        line("M572 262l96-14", ink, 12)
      );
    if (step === "look")
      return (
        home +
        coat +
        person("Player", 246, 339, 236, false, "think") +
        (how === "ring" ? person("Kwame", 330, 339, 236, false, "phone") + shaking(446, 184) + says("Bzz!", 446, 146) : "")
      );
    if (step === "found" || ending)
      return (
        home +
        person("Player", 170, 339, 243, false, ending ? undefined : "up") +
        (ending === "spot"
          ? rect(392, 262, 240, 18, "#7b5237", 6) +
            rect(412, 278, 16, 58, "#5f3d28") +
            rect(596, 278, 16, 58, "#5f3d28") +
            mine(478, 142, 1) +
            `<path d="M430 208H594Q586 264 512 264T430 208Z" fill="${teal}" stroke="${ink}" stroke-width="6"/>`
          : mine(476, 96, 1.5)) +
        (ending === "loud" ? shaking(526, 180) + says("Ring! Ring!", 526, 96) : "")
      );
    return home + person("Player", 200, 339, 243, false, "shrug");
  }
  /** Everything behind the desk is cut off by its top, so that nobody floats. */
  const library = room("library", "#b9a78f");
  /** The library desk with `who` behind it, cut off at the desk's top. */
  const desk = who =>
    `<svg width="720" height="226" viewBox="0 0 720 226">${person(who, 566, 346, 243)}</svg>` +
    rect(440, 218, 264, 118, "#5f3d28", 8) +
    rect(448, 236, 248, 92, "#a3704a", 5) +
    rect(430, 214, 284, 20, "#7b5237", 8);
  /** The phone of the library has a cord. In a call, the player holds the receiver to one ear. */
  const cord = rect(462, 188, 74, 28, ink, 8) + line("M462 176q37-22 74 0", ink, 15);
  /** The phone ringing at `x`, lower for someone using wheels. */
  function calling(x) {
    const y = onWheels ? 190 : 123;
    return (
      rect(462, 188, 74, 28, ink, 8) +
      line(`M${x + 36} ${y + 26}Q${x + 90} 260 462 206`, ink, 5) +
      line(`M${x + 30} ${y - 18}q18 20 2 42`, ink, 14)
    );
  }
  const computer =
    rect(322, 44, 372, 224, ink, 16) +
    rect(334, 56, 348, 200, "#dcebf0", 8) +
    rect(490, 266, 36, 40, ink) +
    rect(430, 302, 156, 16, ink, 8) +
    rect(356, 70, 304, 172, blue, 18) +
    words(508, 122, "Lost", 42, "#fff") +
    words(508, 168, "Please call", 32, "#fff") +
    words(508, 214, "555-0148", 38, gold);

  /** Round 2: the desk, a number, and Nia, who comes either way. */
  function away({ step, how, ending }) {
    if (step === "out") return library + desk("Rosa") + person("Player", 240, 339, 243, false, "shrug");
    if (step === "minute") return library + seated(360);
    if (step === "back")
      return (
        library +
        person("Player", 190, 339, 243, false, "think") +
        rect(340, 232, 300, 20, "#7b5237", 8) +
        rect(364, 250, 18, 86, "#5f3d28") +
        rect(598, 250, 18, 86, "#5f3d28") +
        `<path d="M490 220Q450 196 404 208V166Q450 154 490 178Q530 154 576 166V208Q530 196 490 220Z" fill="${paper}" stroke="${ink}" stroke-width="7" stroke-linejoin="round"/>` +
        line("M490 180v36", ink, 5)
      );
    if (ending === "lock") return library + person("Player", 170, 339, 243) + computer;
    if (["stay", "work", "note", "later"].includes(ending))
      return (
        library +
        person("Nia", 420, 339, 243, false, "wave") +
        person("Player", 280, 339, 243) +
        (ending === "note" ? card(16, 160, 166, "Nia at 4") : "") +
        says(ending === "later" ? "Let’s go home." : "There you are!", 420, 98)
      );
    return (
      library +
      desk("Rosa") +
      person("Player", 270, 339, 243) +
      (step === "called" ? calling(270) + hobbyPlay.caller("Nia", 22, 4) : cord) +
      (step === "called" && how === "card" ? card(24, 176, 178, "555-0148") : "") +
      (ending === "number" ? card(316, 128, 144, "555-0148") : "") +
      says(
        ending === "number" ? "I’ll call Nia." : { desk: "Do you want to call?", none: "We can wait.", called: "I’ll find you!" }[step],
        // Nia's words come out of the receiver. Rosa speaks from behind the desk.
        step === "called" ? 312 : 566,
        onWheels && step === "called" ? 160 : 98,
        onWheels && step === "called" ? 56 : 6
      )
    );
  }
  const seated = x => (onWheels ? "" : chair(x)) + person("Player", x, onWheels ? 339 : 322, 246, true);

  /** Round 3: Nia's phone is large, because the message is what this is about. */
  function found({ step, ending }) {
    const nia = home + person("Player", 104, onWheels ? 338 : 339, 246, false, ["message", "hurry"].includes(step) ? "think" : undefined);
    if (step === "message") return nia + bigPhone("Unknown number", "#6d7f8c", message(92, ["We found your phone!", "Send the PIN."]));
    if (step === "hurry")
      return nia + bigPhone("Unknown number", "#6d7f8c", message(84, ["We found it."]) + message(156, ["Hurry!", "Just the PIN."]));
    if (step === "still") return home + person("Player", 210, 339, 243, false, "shrug") + person("Nia", 330, 339, 243);
    if (step === "library")
      return (
        nia +
        bigPhone(
          "Library",
          teal,
          `<svg x="232" y="84" width="196" height="190" viewBox="0 0 196 190">${rect(0, 0, 196, 190, "#cfe3ea", 16)}${person("Rosa", 98, 424, 400)}</svg>` +
            words(560, 160, "What does", 34) +
            words(560, 204, "it look like?", 34)
        )
      );
    if (ending === "stop")
      return nia + bigPhone("Phone company", "#4d5f86", reply(92, "I lost my phone.") + message(170, ["We stopped your", "number."]));
    return (
      library +
      desk("Rosa") +
      person("Player", 170, 339, 243, false, ending ? "up" : undefined) +
      (ending ? opened(300, 100) : mine(300, 100, 1.6)) +
      says(ending ? "It’s yours!" : "Is this the one?", 566, 98)
    );
  }

  hobbyPlay.conversation({
    id: "lost-phone",
    title: "Where is my phone?",
    round,
    trip: lostPhoneTrip,
    scene: state => [atHome, away, found][state.round](state),
    /** The coat and the sofa are the choice, so their names stand under them. */
    inScene: ({ step }, v) =>
      step === "look" &&
      v.choices.map(([id, tag, name], i) => ({ id, tag, name, x: [8, 378][i], y: 50, w: [184, 334][i], h: 378, ty: 388 })),
    story: ["I left my phone on the bus", "skill-dg-gone"],
    source: ["Messages about a lost phone, from Switzerland’s cyber security office", "https://www.bacs.admin.ch/en/25w44-en"],
    /** The safety note beside the scene, which changes with the round and step. */
    reminder: ({ round }) =>
      [
        "Practice only. No phone is called.",
        "A card in your wallet can hold a number you need.",
        "Your PIN opens your phone. Only you need it."
      ][round]
  });
}
