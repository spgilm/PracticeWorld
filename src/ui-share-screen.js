/** ui-share-screen.js — One big computer next to the player. A thick red frame with words on it shows what other people see. */
/** @param {number} [round] Which situation to open with, from 0. */
function openShareScreen(round) {
  "use strict";
  const { person, playerWheels } = hobbyPlay,
    { ink, paper, gold, teal, red, rect, circle, line, words, room, text } = tripArt,
    onWheels = playerWheels();
  const me = doing => person("Player", 104, onWheels ? 338 : 339, 246, false, doing);
  /** The computer screen, with `art` on it. */
  const computer = art =>
    rect(206, 8, 504, 266, ink, 18) +
    rect(218, 20, 480, 242, "#a9c9d6", 8) +
    art +
    `<path d="M220 274H696L716 296H200Z" fill="#8c9aa5" stroke="${ink}" stroke-width="5" stroke-linejoin="round"/>`;
  /** A window with a colored bar on top. Everything in `art` is placed from its own corner. */
  const pane = (x, y, w, h, color, art) =>
    rect(x, y, w, h, ink, 9) +
    rect(x + 4, y + 4, w - 8, h - 8, paper, 6) +
    rect(x + 4, y + 4, w - 8, 16, color, 6) +
    `<g transform="translate(${x} ${y})">${art}</g>`;
  /** What others see: a frame around it and a label at its foot, so that nobody has to know what red means. */
  const seenBy = (x, y, w, h, label) => {
    const wide = 30 + 15.5 * label.length;
    return (
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="none" stroke="#fff" stroke-width="15"/>` +
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="none" stroke="${red}" stroke-width="9"/>` +
      rect(x + (w - wide) / 2, y + h - 34, wide, 40, red, 10) +
      words(x + w / 2, y + h - 6, label, 26, "#fff")
    );
  };
  const wholeScreen = label => seenBy(217, 19, 482, 244, label);
  /** Someone in the call, from the shoulders up. The player is lower in their own chair, so the camera is, too. */
  const face = (name, x, y, s = 1) =>
    `<svg x="${x}" y="${y}" width="${120 * s}" height="${110 * s}" viewBox="0 0 196 180">${rect(0, 0, 196, 180, ink, 18)}${rect(8, 8, 180, 164, "#e6eef0", 12)}` +
    `<svg x="8" y="8" width="180" height="164" viewBox="8 8 180 164">${person(name, 98, name === "Player" && onWheels ? 313 : 424, 400)}</svg></svg>`;
  /** A space picture, size s: an orange planet with a gold ring and four stars. */
  const planet = (x, y, s) =>
    `<g transform="translate(${x} ${y}) scale(${s})">${rect(0, 0, 90, 120, "#20304f", 8)}${circle(45, 62, 25, "#e08a4a")}${line("M10 74Q45 88 80 50", gold, 7)}` +
    [circle(18, 20, 4, "#fff"), circle(68, 16, 3, "#fff"), circle(74, 100, 4, "#fff"), circle(20, 104, 3, "#fff")].join("") +
    "</g>";
  /** The dog picture shown on the screen. */
  const dog = (x, y, s) =>
    `<g transform="translate(${x} ${y}) scale(${s})">${rect(0, 0, 90, 120, "#9fd3a9", 8)}` +
    `<path d="M18 50q-14 32 2 44l10-32ZM72 50q14 32-2 44l-10-32Z" fill="#7b5237"/>` +
    `<path d="M20 66q0-30 25-30t25 30q0 38-25 38t-25-38Z" fill="#c98f5c"/>` +
    circle(36, 64, 4, ink) +
    circle(54, 64, 4, ink) +
    circle(45, 80, 7, ink) +
    "</g>";
  const movies = pane(230, 32, 222, 214, teal, planet(14, 40, 1.03) + dog(116, 40, 1.03));
  /** Two windows that aren't anybody else's business. */
  const messages = pane(464, 152, 108, 94, "#4d5f86", rect(12, 30, 60, 20, "#c9d6ea", 8) + rect(36, 56, 60, 20, "#8ec3c0", 8));
  const bank = pane(
    582,
    152,
    108,
    94,
    "#94601e",
    `<path d="M26 42l28-16 28 16Z" fill="${teal}"/>` + line("M36 48v18M54 48v18M72 48v18M28 74h52", teal, 7)
  );

  /** Round 1: the frame is around one window, around everything, or nowhere. */
  function film({ step, how, ending }) {
    if (ending) return computer((ending === "space" ? planet : dog)(250, 34, 1.75) + face("Nia", 500, 70, 1.3));
    const frame =
      step === "all" || how === "fine" ? wholeScreen("Nia sees this") : how === "one" ? seenBy(230, 32, 222, 214, "Nia sees this") : "";
    return computer(movies + messages + bank + face("Nia", 516, 30) + frame);
  }
  /** The lake, as it looks in the player's own picture. */
  const lake =
    rect(230, 32, 316, 214, ink, 10) +
    `<svg x="236" y="38" width="304" height="202" viewBox="190 90 340 226" preserveAspectRatio="xMidYMid slice">${room("park", "#8fbf7f")}` +
    person("Player", 300, onWheels ? 330 : 360, 260, false, "wave") +
    person("Nia", 420, 360, 250) +
    "</svg>";
  /** Round 2: a message over the pictures, and what is left of it afterward. */
  function pictures({ step, off, ending }) {
    const both = face("Nia", 562, 30, 1.03) + face("Kwame", 562, 144, 1.03);
    const moon = `<path d="M518 48a26 26 0 1 0 14 42a22 22 0 0 1-14-42Z" fill="${gold}" stroke="${ink}" stroke-width="5" stroke-linejoin="round"/>`;
    const note =
      rect(244, 44, 366, 100, ink, 16) +
      rect(250, 50, 354, 88, "#fff", 12) +
      text(268, 86, "Dana", 30, teal) +
      text(268, 122, "Your doctor visit…", 29);
    if (ending === "enough") return computer(face("Nia", 246, 66, 1.65) + face("Kwame", 468, 66, 1.65));
    return computer(
      (off && !ending ? face("Player", 296, 50, 1.65) : lake) +
        both +
        (ending ? moon : "") +
        (step === "popup" ? note : "") +
        (off && !ending ? "" : wholeScreen("They see this"))
    );
  }
  /** Round 3: a gray shape instead of a face, because nobody knows who it is. */
  function stranger({ step, ending }) {
    const nobody =
      rect(482, 34, 196, 112, ink, 14) +
      rect(490, 42, 180, 96, "#dfe5e8", 9) +
      circle(580, 74, 22, "#7c8b95") +
      `<path d="M536 138q0-40 44-40t44 40Z" fill="#7c8b95"/>` +
      words(580, 84, "?", 30, "#fff");
    // The player's own things are on it: a letter, and messages from friends.
    const desk = pane(230, 32, 222, 154, "#4d5f86", line("M20 46h150M20 74h176M20 102h120", "#9fb2bd", 9)) + messages;
    if (ending === "dana") return computer(desk) + person("Dana", 640, 339, 243);
    if (ending === "call")
      return (
        computer(desk) +
        rect(488, 36, 178, 108, ink, 14) +
        rect(495, 43, 164, 94, teal, 9) +
        rect(508, 56, 38, 27, gold, 5) +
        words(577, 122, "My card", 30, paper)
      );
    if (step === "over" || ending) return computer(desk);
    return computer(desk + nobody + (step === "seen" ? wholeScreen("He sees this") : ""));
  }

  /** An envelope, for the player's own mail. */
  const envelope = (x, y) =>
    `<path d="M${x} ${y}h72v48h-72Z" fill="#fff" stroke="${ink}" stroke-width="5" stroke-linejoin="round"/>` +
    line(`M${x} ${y}l36 28 36-28`, ink, 5);
  /** One of two half screens, with its name above it. `mail` shows the player's mail over the movies. */
  const half = (x, name, mail) =>
    words(x + 112, 50, name, 28) +
    pane(
      x,
      62,
      224,
      188,
      mail ? "#4d5f86" : teal,
      mail ? envelope(22, 40) + line("M22 116h176M22 142h176M112 58h86M112 82h60", "#9fb2bd", 9) : planet(14, 40, 1.03) + dog(117, 40, 1.03)
    );
  /** Round 4: my own screen on the left, and on the right exactly what Nia sees. */
  function twoSides({ step, how, ending }) {
    if (ending === "face") return computer(face("Player", 296, 50, 1.65) + face("Nia", 562, 30, 1.03));
    if (ending) return film({ step: "done", how, ending: "space" });
    const mail = how === "mail" || step === "whole";
    return (
      computer(
        // Nia says what she sees, so her face takes the place of my own side.
        (step === "asked" ? face("Nia", 238, 62, 1.7) : half(230, "My screen", mail)) + half(464, "Nia sees", step === "whole")
      ) + `<rect x="464" y="62" width="224" height="188" rx="10" fill="none" stroke="${red}" stroke-width="9"/>`
    );
  }
  /** Round 5: the lake with one friend, with two, or covered so that nobody sees it. */
  function newcomer({ step, ending }) {
    const faces = face("Nia", 562, 30, 1.03) + (ending === "alone" ? "" : face("Alex", 562, 144, 1.03));
    if (ending === "talk" || ending === "alone") return computer(face("Player", 296, 50, 1.65) + faces);
    if (step === "covered")
      return computer(
        rect(230, 32, 316, 214, ink, 10) +
          rect(236, 38, 304, 202, "#5a6b77", 6) +
          rect(364, 84, 16, 62, paper, 5) +
          rect(394, 84, 16, 62, paper, 5) +
          words(388, 200, "Paused", 38, "#fff") +
          faces
      );
    return computer(lake + faces + wholeScreen("They see this"));
  }
  /** Round 6: Nia's own page. Her arrow is hers; the player's ring only shows where. */
  function herScreen({ step, how, ending }) {
    const open = ending === "press" || ending === "more" || ending === "longer",
      dots = [500, 514, 528].map(x => circle(x, 66, 5, ink)).join(""),
      [ax, ay] = open ? [524, 134] : step === "there" ? [512, 72] : how === "wait" ? [280, 200] : [380, 150],
      arrow = `<path d="M${ax} ${ay}v40l10-9 8 17 9-4-8-17h14Z" fill="#fff" stroke="${ink}" stroke-width="5" stroke-linejoin="round"/>`;
    return (
      computer(
        pane(230, 32, 326, 214, "#94601e", line("M24 76h200M24 104h240M24 132h180M24 160h226", "#9fb2bd", 10)) +
          dots +
          (open
            ? rect(424, 84, 126, 92, ink, 10) +
              rect(429, 89, 116, 82, "#fff", 7) +
              words(487, 120, "Save", 27) +
              words(487, 158, "Print", 29, teal)
            : "") +
          (step === "there" && how === "point"
            ? `<circle cx="514" cy="66" r="31" fill="none" stroke="${ink}" stroke-width="13"/><circle cx="514" cy="66" r="31" fill="none" stroke="${gold}" stroke-width="7"/>`
            : "") +
          arrow +
          face("Nia", 572, 34, 0.94) +
          // The paper comes out where her name stands.
          (ending === "press" ? "" : words(628, 172, "Nia’s", 27) + words(628, 202, "screen", 27))
      ) +
      (ending === "press"
        ? rect(536, 196, 118, 128, ink, 8) + rect(542, 202, 106, 116, "#fff", 4) + line("M558 228h72M558 250h72M558 272h50", "#9fb2bd", 8)
        : "")
    );
  }

  hobbyPlay.conversation({
    id: "share-screen",
    title: "Can they see my screen?",
    round,
    trip: shareScreenTrip,
    /** The room with the big computer and what is on it at this step. */
    scene: state =>
      room("home", "#baa692") +
      me(
        state.ending === "enough"
          ? "wave"
          : state.ending === "call"
            ? "phone"
            : ["movies", "popup", "caller", "hurry", "joins", "stuck"].includes(state.step)
              ? "think"
              : undefined
      ) +
      [film, pictures, stranger, twoSides, newcomer, herScreen][state.round](state),
    story: ["Can you share your screen?", "skill-ms-screen"],
    storyRound: 2,
    source: [
      "Calls about your computer, from the Federal Trade Commission",
      "https://consumer.ftc.gov/articles/how-spot-avoid-and-report-tech-support-scams"
    ],
    /** The safety note beside the scene, which changes with the round. */
    reminder: ({ round }) =>
      [
        "Practice only. Nothing on your real screen is shared.",
        "You choose what you share, and you can stop at any time.",
        "If you didn’t ask for help, you can hang up.",
        "The red frame shows what other people see.",
        "You can pause when someone new joins.",
        "Her screen, her arrow. Ask before you help."
      ][round]
  });
}
