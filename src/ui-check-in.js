/** ui-check-in.js — A clinic desk, a waiting room, letters at home and forms, with private, non-speaking ways to take a turn. */
function openCheckIn() {
  "use strict";
  const C = checkInTrip,
    { stage, side, keys, tell } = hobbyPlay.open("Check in for a visit", "check-in");
  const draw = hobbyPlay.travelPicture(stage, keys, act),
    title = el("h3"),
    note = el("p");
  side.append(title, note);
  let began = false;
  let state = C.start(0, hobbyPlay.playerWheels());
  const tap = (id, name, tag, x, w, y = 108) => ({ id, name, tag, x, y, w, h: 428 - y, ty: 390 });
  /** Both ways to communicate lead to the same next question. */
  function targets(v) {
    if (state.round > 2)
      return hobbyPlay.answerRow(
        state.step === "done" ? [["next", v.last ? "Again" : "Next", v.last ? "Start again" : "Next round"]] : v.choices
      );
    const chair = tap("chair", v.wheels ? "Wait by the chairs" : "Take a chair", v.wheels ? "By chairs" : "Chair", 8, 275);
    const enter = tap("go", "Go in", "Go in", 411, 294, 40);
    switch (state.step) {
      case "arrive":
        return [tap("desk", "Go to the desk", "Desk", 412, 300, 66), chair];
      case "name":
        return [tap("say", "Say my name", "Say it", 8, 291), tap("card", "Show my card", "Card", 413, 299)];
      case "birth":
        return [tap("say", "Say my birthday", "Say it", 8, 291), tap("write", "Write it down", "Write", 413, 299)];
      case "where":
        return [chair, tap("plant", v.wheels ? "Wait by the plant" : "Stand by the plant", "Plant", 284, 226)];
      case "rosa":
        return [tap("wait", "Wait for my turn", "Wait", 8, 391), enter];
      case "called":
        return [enter];
      case "long":
        return [tap("ask", "Ask how long or show a card", "Ask", 412, 300, 58), tap("wait", "Keep waiting", "Wait", 8, 313)];
      case "time":
        return [
          tap("here", "Wait here", "Here", 8, 210),
          tap("quiet", "Wait somewhere quiet", "Quiet", 222, 220),
          tap("day", "Come another day", "New date", 448, 264)
        ];
      case "form":
        return [tap("ask", "Ask what it says or show a card", "Ask", 395, 317, 32), tap("sign", "Sign it", "Sign", 8, 296, 24)];
      case "decide":
        return [
          tap("sign", "Sign it", "Sign", 8, 220, 40),
          tap("trust", "Ask someone I trust", "Get help", 237, 226),
          tap("no", "Not today", "Not today", 472, 240)
        ];
      case "done":
        return [tap("next", "Next round", "Next", 205, 307)];
    }
  }
  const person = hobbyPlay.person,
    ink = "#262d60";
  const box = (x, y, w, h, c, r = 8) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
  /** Bold centered words at x, y. */
  const text = (x, y, t, s = 32, c = ink) =>
    `<text x="${x}" y="${y}" font-size="${s}" fill="${c}" font-weight="700" text-anchor="middle">${t}</text>`;
  const room =
    sceneWithPeople("clinic", "check-in-room", [], { phase: "day", season: "none" }).innerHTML + box(0, 358, 720, 78, "#d2ab7f", 0);
  const desk =
    '<svg width="720" height="160" overflow="hidden" viewBox="0 0 720 160">' +
    person("Dana", 520, 282, 232) +
    "</svg>" +
    box(429, 162, 276, 98, "#916141", 2) +
    box(422, 160, 290, 16, "#67472e", 4) +
    box(466, 184, 133, 48, "#fff8df") +
    text(532, 219, "Dana");
  const pen =
    '<path d="M0 0L60 -60" stroke="#262d60" stroke-width="16"/><path d="M2 -2L50 -50" stroke="#eca219" stroke-width="10"/><path d="M-10 10L-4 -6L6 4Z" fill="#262d60"/>';
  /** A card with only a symbol and a paper with a line. Neither can show private information. */
  function card(write) {
    return (
      box(469, 245, 179, 100, ink, 12) +
      box(474, 250, 169, 90, "#fffaf0", 9) +
      (write
        ? box(489, 318, 133, 4, ink) + '<g transform="translate(559 312)">' + pen + "</g>"
        : '<circle cx="517" cy="280" r="17" fill="#067874"/>' +
          box(490, 299, 54, 28, "#067874", 13) +
          box(556, 273, 69, 8, ink) +
          box(556, 291, 49, 8, ink))
    );
  }
  const talk =
    hobbyPlay.bubble("", 72, 262, 162, 153, 352) + [115, 153, 191].map(x => `<circle cx="${x}" cy="294" r="10" fill="${ink}"/>`).join("");
  /** A new date: a calendar with one day marked. */
  const calendar =
    box(60, 22, 178, 150, ink, 14) +
    box(65, 27, 168, 140, "#fffaf0", 10) +
    box(65, 27, 168, 34, "#cb2720", 10) +
    [100, 198].map(x => box(x - 4, 14, 8, 26, ink, 4)).join("") +
    [...Array(12)].map((_, i) => box(81 + (i % 4) * 37, 73 + Math.floor(i / 4) * 31, 26, 22, i === 6 ? "#f7b319" : "#bfe4f2", 4)).join("");
  /** A calmer room, with a sofa and a lamp. */
  const calmRoom =
    box(0, 0, 720, 264, "#cef1e6", 0) +
    box(0, 252, 720, 14, "#6cb0b2", 0) +
    box(0, 266, 720, 170, "#d6b083", 0) +
    '<ellipse cx="300" cy="316" rx="236" ry="34" fill="#a4d9cc"/>' +
    box(36, 152, 213, 119, "#067874", 22) +
    box(26, 196, 30, 92, "#066460", 12) +
    box(229, 196, 30, 92, "#066460", 12) +
    box(39, 254, 207, 32, "#3d457e") +
    box(296, 128, 8, 170, ink, 3) +
    box(274, 292, 52, 10, ink, 5) +
    '<path d="M274 74H326L346 132H254Z" fill="#ffcd5d" stroke="#262d60" stroke-width="4"/>' +
    box(60, 24, 164, 62, ink, 8) +
    box(65, 29, 154, 52, "#fffaf0", 5) +
    text(142, 66, "Quiet", 32);
  /** The mark appears only after the player gives permission. */
  function form(signed) {
    return (
      box(24, 31, 188, 253, ink) +
      box(31, 38, 174, 239, "#fffaf0") +
      box(80, 17, 83, 33, "#0e7d7b") +
      text(118, 94, "Form", 34) +
      [0, 1, 2].map(i => box(47, 117 + i * 23, i === 2 ? 92 : 138, 8, "#67b0c9")).join("") +
      box(48, 246, 138, 4, ink) +
      (signed
        ? '<path d="M76 207L106 231L159 179" fill="none" stroke="#0d7460" stroke-width="13" stroke-linecap="round"/>'
        : '<g transform="translate(108 233)">' + pen + "</g>")
    );
  }
  // Dana's words point to Dana. Words the player can ask with point to that choice.
  const says = (words, w) => hobbyPlay.bubble(words, 466 - w, 24, w, 494, 84),
    ask = (words, w) => hobbyPlay.bubble(words, 562 - w / 2, 270, w, 562, 356);

  // ── Rounds 4 to 7 ──
  const A = tripArt,
    GRAY = "#82b7d4";
  /** A drawing made smaller or larger, with its corner at x, y. */
  const at = (x, y, size, art) => `<g transform="translate(${x} ${y}) scale(${size})">${art}</g>`;
  const you = (x, doing, look) => person("Player", x, 340, 236, false, doing, look);
  /** Is it sure? A check mark, or a question mark while someone still waits for an answer. */
  const sure = (x, y, yes) =>
    A.symbol(
      yes ? "Check: it is sure" : "Question: not sure yet",
      A.circle(x, y, 27, ink) +
        A.circle(x, y, 22, yes ? "#0e7d45" : A.gold) +
        (yes ? A.line(`M${x - 10} ${y + 1}l7 8 14-17`, "#fff", 7) : A.words(x, y + 13, "?", 36))
    );
  /**
   * One of the two letters, 220 by 262: when it was sent, the visit's number, the day, the time and the room.
   * @param {boolean} fresh The newer letter.
   * @param {boolean} [marked] Show in yellow what is new in it.
   */
  const letter = (fresh, marked) => {
    const new1 = art => (marked && fresh ? A.symbol("Yellow: what is new", art) : "");
    return (
      A.sheet(0, 0, 220, 262) +
      A.rect(7, 7, 206, 58, fresh || !marked ? A.teal : "#4a84a0", 7) +
      A.words(110, 48, fresh ? "Sent May 5" : "Sent May 1", 33, "#fff") +
      A.words(110, 98, "Visit 12", 29) +
      A.words(110, 142, "Thursday", 34) +
      new1(A.rect(24, 153, 172, 44, A.gold, 9)) +
      A.words(110, 187, fresh ? "4:00" : "2:00", 36) +
      (marked && fresh ? A.rect(24, 203, 172, 44, A.gold, 9) : "") +
      A.words(110, 237, fresh ? "Room 5" : "Room 3", 34) +
      (marked && !fresh ? A.rect(7, 65, 206, 190, "#ffffff8c") : "")
    );
  };
  /** Small pictures for a line of plans: the visit, the interpreter's signing hands, or a car. */
  const icons = {
    visit: A.rect(0, 0, 52, 52, A.teal, 11) + A.line("M26 12v28M12 26h28", "#fff", 10),
    interpreter:
      A.line("M14 34l-8-16M22 28l-4-20M31 28l2-20M38 34l9-16", "#8a5a3c", 9) +
      '<path d="M8 32Q26 20 44 32V44Q26 60 8 44Z" fill="#8a5a3c"/>',
    ride:
      '<path d="M2 36V26L12 24L18 10H38L46 24L52 28V36Z" fill="#cb2720"/>' +
      A.rect(20, 14, 16, 10, "#c5f0ff", 2) +
      A.circle(14, 38, 8, ink) +
      A.circle(41, 38, 8, ink)
  };
  /** One line of plans: its picture, a few words, and whether it is sure. */
  const plan = (x, y, icon, says, yes, w = 330) =>
    A.sheet(x, y, w, 80) + at(x + 18, y + 14, 1, icons[icon]) + A.text(x + 84, y + 51, says, 32) + sure(x + w - 42, y + 40, yes);
  const short = { letter: "Thu 4:00", friday: "Fri 10:00", monday: "Mon 1:00" };
  /** Round 4: at home with two letters, then on the phone with Dana. */
  function moved({ step, ending, time }) {
    const home = A.room("home", "#c6a37e");
    if (step === "letters" || step === "moved")
      return (
        home +
        you(112, "think", "right") +
        at(232, 28, 1.02, letter(false, step === "moved")) +
        at(472, 28, 1.02, letter(true, step === "moved"))
      );
    if (ending === "later")
      return home + you(150) + at(330, 40, 0.98, `<g transform="rotate(-5)">${letter(false)}</g>`) + at(374, 24, 1.02, letter(true));
    const booked = step !== "slots" && step !== "asked" && ending !== "open";
    const onPhone = !ending;
    return (
      home +
      you(120, onPhone ? "phone" : undefined, "right") +
      (onPhone ? hobbyPlay.caller("Dana", 560, 10) : "") +
      (step === "slots"
        ? plan(212, 34, "visit", "Fri 10:00", false) + plan(212, 126, "visit", "Mon 1:00", false)
        : step === "asked"
          ? plan(212, 34, "visit", short[time], false) + plan(212, 126, "visit", "Thu 4:00", true)
          : plan(ending ? 260 : 212, 34, "visit", ending === "open" ? "No time yet" : short[time], booked, ending ? 380 : 330)) +
      (step === "both" || ["hold", "open"].includes(ending)
        ? plan(ending ? 260 : 212, 126, "interpreter", "Interpreter", false, ending ? 380 : 330)
        : "") +
      (ending === "ride" ? plan(260, 126, "ride", short[time], true, 380) : "")
    );
  }
  /** A clock on the wall. The hours and minutes are easier to see than to read. */
  const clock = (x, y, hour, minute) => {
    const hand = (turn, long, w) => {
      const a = (turn - 0.25) * 2 * Math.PI;
      return A.line(`M${x} ${y}L${(x + long * Math.cos(a)).toFixed(1)} ${(y + long * Math.sin(a)).toFixed(1)}`, ink, w);
    };
    return (
      A.circle(x, y, 46, ink) +
      A.circle(x, y, 39, A.paper) +
      [0, 3, 6, 9].map(h => A.circle(x + 31 * Math.sin((h * Math.PI) / 6), y - 31 * Math.cos((h * Math.PI) / 6), 3.4, ink)).join("") +
      hand((hour + minute / 60) / 12, 19, 8) +
      hand(minute / 60, 29, 5)
    );
  };
  /** Round 5: Dana at the desk, the clock, and which ride is sure. */
  function rideHome({ step, ending }) {
    const asked = step === "requested",
      done = !!ending;
    return (
      room +
      desk +
      you(120, asked ? "phone" : undefined, "right") +
      (ending === "text" ? "" : plan(172, 100, "ride", "3:00–3:30", true, 300)) +
      (asked || ending === "text" ? plan(172, ending ? 100 : 188, "ride", "4:00–4:30", ending === "text", 300) : "") +
      (done ? "" : clock(182, 50, 2, step === "late" ? 20 : 50)) +
      (step === "late"
        ? says("30 minutes", 226)
        : step === "soon"
          ? says("You’re next", 212)
          : ending === "keep"
            ? says("You first", 196)
            : "")
    );
  }
  /** The green door, with its number. `ajar` shows the room behind it. */
  const greenDoor = (x, y) =>
    A.rect(x, y, 122, 236, "#005236", 5) +
    A.rect(x + 9, y + 9, 104, 227, "#05945b", 3) +
    A.rect(x + 31, y + 26, 60, 66, "#b4ecff", 5) +
    A.circle(x + 98, y + 134, 7, A.gold);
  /** The other side of the building: another floor, other walls and two seats by the window. */
  const sideRoom =
    A.rect(0, 0, 720, 300, "#f1deb5") +
    A.rect(0, 288, 720, 14, "#c89659") +
    A.rect(0, 302, 720, 134, "#7fab95") +
    A.rect(22, 40, 186, 128, ink, 6) +
    A.rect(30, 48, 170, 112, "#ace7fe", 3) +
    '<path d="M30 132Q70 108 112 126T200 120V160H30Z" fill="#77c269"/>' +
    A.rect(112, 48, 6, 112, ink) +
    A.rect(14, 166, 202, 11, "#b77954", 4) +
    greenDoor(582, 62);
  /** A card with the number that goes with the player's turn. */
  const seven = (x, y) =>
    A.symbol(
      "Seven: your number",
      A.rect(x, y, 78, 92, ink, 11) + A.rect(x + 6, y + 6, 66, 80, A.gold, 7) + A.words(x + 39, y + 66, "7", 58)
    );
  /** Round 6: a closed door, another room, and how much of the visit Lena is there for. */
  function newDoor({ step, ending, how, spot, lena }) {
    if (step === "closed")
      return (
        A.rect(0, 0, 720, 330, "#d9b481") +
        [40, 104, 168, 232, 296]
          .map(
            (y, i) =>
              A.rect(0, y, 720, 3, "#c59b65") +
              [...Array(9)].map((_, n) => A.rect(n * 90 + (i % 2) * 45, y - 61, 3, 61, "#c59b65")).join("")
          )
          .join("") +
        A.rect(0, 326, 720, 110, "#aeb6b5") +
        A.rect(292, 22, 236, 56, A.teal, 8) +
        A.words(410, 61, "Town Clinic", 34, "#fff") +
        A.rect(330, 92, 160, 236, "#31386c", 5) +
        A.rect(341, 103, 66, 225, "#52bee9", 3) +
        A.rect(413, 103, 66, 225, "#52bee9", 3) +
        A.sign(
          "The front door is closed. Use the green door.",
          A.sheet(306, 142, 208, 118, A.words(410, 190, "Closed", 36, A.red) + A.words(410, 236, "Green door", 32, "#076d42"))
        ) +
        A.line("M546 200h92m-26-26l26 26-26 26", "#076d42", 15) +
        you(140, "think", "right")
      );
    const inside = sideRoom;
    if (step === "call")
      return inside + you(250, undefined, "right") + person("Dana", 470, 340, 236, false, "wave", "left") + A.says("Number or name?", 470);
    if (step === "spot")
      return (
        inside +
        person("Dana", 262, 340, 236, false, undefined, "right") +
        you(410, undefined, "left") +
        (how === "number" ? seven(456, 196) : "")
      );
    const near = spot === "window";
    if (step === "turn")
      return (
        inside +
        person("Lena", near ? 250 : 330, 340, 230) +
        you(near ? 120 : 460, undefined, near ? "right" : "left") +
        person("Dana", near ? 420 : 200, 340, 236, false, undefined, near ? "left" : "right") +
        (how === "number" ? seven(near ? 460 : 82, 168) : A.says("Your turn", near ? 420 : 200))
      );
    const lenaIn = (lena === "all" && !["out", "pass"].includes(ending)) || ending === "stay";
    return (
      A.rect(0, 0, 720, 300, "#d3eee9") +
      A.rect(0, 288, 720, 14, "#6cb0b2") +
      A.rect(0, 302, 720, 134, "#aacbc5") +
      greenDoor(588, 62) +
      (lenaIn
        ? person("Lena", 130, 340, 226, false, undefined, "right")
        : at(619, 88, 1, `<svg width="60" height="66" viewBox="315 100 90 99">${person("Lena", 360, 339, 243)}</svg>`)) +
      you(lenaIn ? 272 : 210, ending === "pass" ? "stop" : undefined, "right") +
      person("Dana", 462, 340, 236, false, "clipboard", "left") +
      A.says(
        step === "private"
          ? lena === "all"
            ? "Can Lena hear?"
            : "Just for you."
          : { why: "It helps.", pass: "That’s OK." }[ending] || "Thank you.",
        462
      )
    );
  }
  /** The last name in letter tiles, so two names are easy to compare. The letter that is different stands on yellow. */
  const name = (x, y, last, marked) =>
    A.text(x, y, "Robin", 40) +
    [...last]
      .map((letter, i) => {
        const tile =
          A.rect(x + 132 + i * 50, y - 38, 44, 52, ink, 8) +
          A.rect(x + 136 + i * 50, y - 34, 36, 44, i === 1 && marked ? A.gold : "#fff", 5);
        return (i === 1 && marked ? A.symbol("Yellow: a different letter", tile) : tile) + A.words(x + 154 + i * 50, y, letter, 36);
      })
      .join("");
  /** Dana's list above the player's card, 380 by 252. */
  const twoNames = fixed =>
    A.sheet(0, 0, 380, 118, A.text(22, 40, "Dana’s list", 27, "#276382")) +
    name(26, 94, fixed ? "Hall" : "Hill", !fixed) +
    A.rect(0, 134, 380, 118, ink, 12) +
    A.rect(7, 141, 366, 104, "#d1f5e9", 7) +
    A.text(22, 174, "My card", 27, "#076355") +
    name(26, 228, "Hall", !fixed);
  /**
   * One of the two forms, 230 by 262, with what the player answered.
   * @param {number} n 1 is about test results and 2 is about a photo.
   * @param {string} [answer] "yes" is signed, "no" stays empty and "copy" goes home to read.
   */
  const paperForm = (n, answer) =>
    A.sheet(0, 0, 230, 262) +
    A.words(115, 48, "Form " + n, 35, A.teal) +
    (n === 1
      ? A.rect(34, 78, 50, 62, ink, 6) +
        A.rect(39, 83, 40, 52, "#fff", 3) +
        A.line("M47 98h24M47 110h24M47 122h14", GRAY, 5) +
        A.line("M96 109h38m-13-13l13 13-13 13", ink, 7) +
        A.circle(172, 96, 18, "#a8714f") +
        '<path d="M140 146Q140 116 172 116T204 146Z" fill="#fff" stroke="#1b2150" stroke-width="5"/>'
      : A.rect(64, 68, 102, 84, "#8a5a3c", 6) +
        A.rect(73, 77, 84, 66, "#c5f0ff", 3) +
        A.circle(115, 101, 15, "#c48d68") +
        `<path d="M88 143Q88 118 115 118T142 143Z" fill="${A.teal}"/>`) +
    A.line("M30 226h170", ink, 4) +
    (answer === "yes"
      ? A.symbol("Name: you signed", A.line("M48 214c10-34 18-34 20-8s14 8 18-14 14 16 18 14 12-30 20-12 14 14 40 2", "#3b41a4", 7))
      : answer === "no"
        ? A.symbol("No: you didn’t sign", A.words(115, 214, "No", 44, A.red))
        : answer === "copy"
          ? A.symbol("Copy: read it at home", A.rect(44, 172, 142, 48, A.gold, 9) + A.words(115, 207, "Copy", 34))
          : A.line("M36 206l13 13m0-13l-13 13", A.red, 6));
  /** Round 7: a name to compare, and two questions with their own answers. */
  function nameAndForms({ step, ending, one, two }) {
    const names = step === "list" || step === "right";
    if (names) return room + desk + you(112, undefined, "right") + at(172, 48, 0.77, twoNames(step === "right"));
    return (
      room +
      (ending ? "" : desk) +
      you(ending ? 116 : 96, ending ? undefined : "think", "right") +
      (step === "results" ? at(212, 40, 1, paperForm(1)) : "") +
      (step === "photo" ? at(152, 152, 0.48, paperForm(1, one)) + at(268, 40, 0.9, paperForm(2)) : "") +
      (ending ? at(222, 38, 1, paperForm(1, one)) + at(470, 38, 1, paperForm(2, two)) : "")
    );
  }
  /** The papers of a step up close, for whoever wants to read them. */
  function closeUp({ round, step, ending, one, two }) {
    const table = A.rect(0, 0, 720, 436, "#d7b484");
    if (round === 3 && (step === "letters" || step === "moved"))
      return table + at(62, 14, 1.24, letter(false, step === "moved")) + at(386, 14, 1.24, letter(true, step === "moved"));
    if (round !== 6) return "";
    if (step === "list" || step === "right") return table + at(96, 10, 1.32, twoNames(step === "right"));
    if (step === "results") return table + at(215, 12, 1.26, paperForm(1));
    if (step === "photo") return table + at(60, 12, 1.26, paperForm(1, one)) + at(370, 12, 1.26, paperForm(2));
    return ending ? table + at(60, 12, 1.26, paperForm(1, one)) + at(370, 12, 1.26, paperForm(2, two)) : "";
  }
  /** Leave a clear space beside the chairs for either kind of wheelchair. */
  function scene(v) {
    if (state.round > 2) return [moved, rideHome, newDoor, nameAndForms][state.round - 3](state);
    const { step, ending } = state,
      byPlant = v.place === "plant",
      waiting = ["rosa", "long", "called"].includes(step);
    const quiet = step === "called" && v.place === "quiet";
    const isForm = step === "form" || step === "decide" || ["sign", "no", "trust"].includes(ending);
    const player =
      waiting && !byPlant
        ? v.wheels
          ? person("Player", 363, 337, 237)
          : person("Player", 145, 286, 220, true)
        : person("Player", byPlant && waiting ? 356 : 378, 346, 228);
    let art = room + (quiet ? "" : desk);
    if (quiet) art += calmRoom + person("Dana", 640, 340, 232) + hobbyPlay.bubble("Your turn", 392, 72, 196, 612, 136);
    if (step === "rosa") art += person("Rosa", 67, 286, 215, true) + says("Rosa?", 140);
    if (step === "called" && !quiet) art += says("Your turn", 196);
    if (step === "name" || step === "birth") art += talk + card(step === "birth");
    if (step === "long") art += ask("How long?", 204);
    if (step === "time") art += says("20 minutes", 226);
    if (isForm) art += form(ending === "sign");
    if (step === "form") art += ask("What is it?", 204);
    if (ending === "trust") art += person("Lena", 248, 331, 216);
    if (ending === "day") art += calendar;
    return art + player;
  }
  /** Keep short communication prompts visible without suggesting that anyone should type their details. */
  function show() {
    const v = C.view(state);
    title.textContent = state.round + 1 + " of " + C.rounds.length + " · " + C.rounds[state.round];
    note.textContent =
      {
        name: "Use a pretend name.",
        birth: "No real date is needed.",
        long: "You can show “How long?”",
        form: "You can show “What does it say?”",
        letters: "Look at the date it was sent.",
        list: "Use this pretend name, not your own.",
        photo: "Each form has its own answer."
      }[state.step] || "";
    note.hidden = !note.textContent;
    const message =
      v.message ||
      {
        arrive: "I’m here for my appointment.",
        name: "I’d like to show you my card.",
        birth: "Can I write that down?",
        long: "How much longer will it be?",
        time: "Is there somewhere quieter I can wait?",
        form: "Can you explain this form, please?",
        decide: "I’d like more time to think before I sign."
      }[state.step];
    draw([title.textContent, v.words, note.textContent].join(" "), scene(v), targets(v), message, closeUp(state));
    tell(v.words, note.textContent);
  }
  /** The same choices work by picture, button or switch. */
  function act(id) {
    const next = C.choose(state, id);
    if (next.note) return tell(next.note);
    if (!began) hobbyPlay.played("check-in");
    began = true;
    state = next.state;
    show();
  }
  /** Choosing a round in the list restarts the practice at that round. */
  hobbyPlay.pickRound(keys, C.rounds, round => {
    state = C.start(round, hobbyPlay.playerWheels());
    show();
  });
  show();
}
