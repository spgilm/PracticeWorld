/** ui-interview-day.js — The front desk, Pat's office and a storeroom, with the player's own character in each. */
/** @param {number} [round] Which situation to open with, from 0. */
function openInterviewDay(round) {
  "use strict";
  const { person, bubble, playerWheels } = hobbyPlay;
  const { ink, paper, gold, teal, rect, line, words, room } = tripArt;
  const box = "#c98f5c";

  /** Someone who works behind the desk in the office. The desk's top is at 220, and nobody floats above it. */
  const behindDesk = (name, doing) =>
    `<svg width="720" height="221" viewBox="0 0 720 221">${person(name, 646, 342, 246, false, doing)}</svg>`;
  /** The time in numbers, easier to read than two hands that both point at the ten. */
  const clock = (x, y, time) => rect(x, y, 146, 70, ink, 15) + rect(x + 7, y + 7, 132, 56, "#b6f9ff", 10) + words(x + 73, y + 50, time, 40);
  /** A chair to wait or to sit in. Someone who uses a wheelchair keeps their own. */
  const seated = (x, doing) =>
    hobbyPlay.playerHas("guide-dog") || ["walker", "crutches"].includes(avatarKit.sanitize(globalThis.practiceAvatarProfile)?.mobility)
      ? person("Player", x, 327, 232, false, doing === "point" ? undefined : doing, "right")
      : (playerWheels()
          ? ""
          : rect(x - 46, 206, 92, 92, "#7b5237", 12) + rect(x - 38, 214, 76, 50, "#a3704a", 8) + rect(x - 48, 292, 96, 15, "#5f3d28", 5)) +
        person("Player", x, playerWheels() ? 339 : 322, 246, true, doing);
  /** Three photos of finished work: a full shelf, folded towels and a clean table. */
  const photos =
    rect(268, 176, 186, 128, ink, 14) +
    rect(276, 184, 170, 112, paper, 9) +
    rect(286, 196, 46, 88, "#beebde", 5) +
    [208, 232, 256]
      .map(
        y =>
          rect(290, y + 10, 38, 5, "#8a5a3c") +
          rect(293, y - 2, 9, 12, "#cd263c") +
          rect(305, y - 2, 9, 12, gold) +
          rect(317, y - 2, 8, 12, teal)
      )
      .join("") +
    rect(338, 196, 46, 88, "#ffdd9d", 5) +
    [262, 248, 234, 220].map((y, i) => rect(344, y, 34, 11, ["#2457ab", "#fffaf0", "#933773", "#fffaf0"][i], 4)).join("") +
    rect(390, 196, 46, 88, "#cfe7ff", 5) +
    rect(394, 238, 38, 8, "#8a5a3c", 2) +
    rect(399, 246, 5, 28, "#8a5a3c") +
    rect(422, 246, 5, 28, "#8a5a3c") +
    line("M404 222l5 8 11-16", teal, 5);
  /** Notes in large, plain lines. */
  const notes = at =>
    `<g transform="translate(${at} 172)">` +
    rect(0, 0, 118, 134, ink, 12) +
    rect(7, 7, 104, 120, paper, 7) +
    line("M22 34h12M22 62h12M22 90h12", "#c9330d", 9) +
    line("M48 34h46M48 62h38M48 90h46", ink, 7) +
    "</g>";
  const carton = (x, y) => rect(x, y, 74, 56, ink, 7) + rect(x + 5, y + 5, 64, 46, box, 4) + rect(x + 30, y + 5, 14, 20, "#ffdd9d");
  /** A flat cart with a high handle, so that nobody has to lift and carry. */
  const cart = (x, full) =>
    `<g transform="translate(${x} 0)">` +
    line("M4 316V164h-24", ink, 10) +
    rect(0, 306, 186, 16, ink, 6) +
    '<circle cx="34" cy="333" r="13" fill="#1b2150"/><circle cx="152" cy="333" r="13" fill="#1b2150"/>' +
    (full ? carton(22, 250) + carton(100, 250) + carton(60, 194) : "") +
    "</g>";

  /** Round 1: the street, then the front desk. */
  function arriving({ step, ending, late }) {
    if (step === "outside" || step === "home" || ending === "left")
      return (
        room("street", "#c2b590") + person("Player", 150, 339, 243) + (ending === "left" ? "" : clock(552, 26, late ? "9:58" : "9:50"))
      );
    const waiting = step === "seat" || (step === "done" && ending !== "day");
    const front =
      room("office", "#c49c75") +
      rect(333, 46, 334, 134, ink, 8) +
      rect(341, 54, 318, 118, paper, 4) +
      (step === "early" || step === "seat" ? words(468, 126, "Welcome", 46, teal) : "") +
      clock(183, 14, late ? "9:59" : step === "early" ? "9:50" : "9:52");
    // Whoever waited gets fetched by Pat, who walks over.
    const met = ending === "breathe" || ending === "notes";
    return (
      front +
      behindDesk("Amina", step === "seat" ? "wave" : undefined) +
      (met ? person("Pat", 372, 339, 243) + bubble("Hi there!", 388, 6, 196, 386, 92) : "") +
      (waiting ? seated(120, ending === "notes" ? "book" : undefined) : person("Player", 120, 339, 243)) +
      (step === "seat" ? notes(262) : "") +
      (ending === "time" ? bubble("Five minutes.", 330, 8, 256, 618, 103) : "") +
      (ending === "day" ? bubble("Thursday?", 380, 8, 206, 618, 103) : "")
    );
  }
  /** Round 2: Pat's office. What Pat asks is long in the picture, too. */
  function talking({ step, ending, waited, how }) {
    const office = room("office", "#c49c75") + behindDesk("Pat", ending ? undefined : "think") + seated(120);
    const says = t => bubble(t, 392, 8, 48 + 17 * t.length, 618, 103);
    if (step === "long" && !waited) return office + bubble("…? …? …?", 392, 8, 238, 618, 103) + photos;
    if (step === "long") return office + says("Take your time.") + photos;
    if (step === "one") return office + says("Work you like?") + photos;
    if (step === "return") return office + says("Work you like?") + photos;
    if (ending === "leave" || ending === "answer" || ending === "showWork")
      return office + says("Thank you.") + (ending === "showWork" ? photos : "");
    if (step === "turn") return office + says("Your turn!") + (how === "pictures" ? photos : notes(292));
    return (
      office + says({ hours: "4 mornings", help: "I’ll show you.", none: "That’s fine." }[ending]) + (ending === "hours" ? notes(292) : "")
    );
  }
  /** Round 3: a storeroom, with the boxes the job is about. */
  function storeroom({ step, how, ending }) {
    const place = room("warehouse", "#a3a9ab");
    if (step === "done")
      return (
        place +
        cart(ending === "show" ? 262 : 300, ending === "show") +
        person("Player", ending === "show" ? 166 : 130, 339, 243, false, ending === "show" ? "point" : undefined) +
        person("Gus", 590, 339, 250) +
        bubble("Thanks!", 440, 6, 172, 578, 88)
      );
    return (
      place +
      person("Player", 130, 339, 243) +
      person("Gus", 590, 339, 250, false, step === "boxes" ? "point" : undefined) +
      (step === "boxes" ? cart(296, true) : "") +
      (step === "asked"
        ? bubble("Disability?", 420, 6, 226, 578, 88)
        : bubble({ can: "I can do it.", why: "Why?", tell: "I’ll tell you." }[how], 12, 6, how === "why" ? 130 : 236, 130, 92))
    );
  }
  /** One work sample fills the card. The shelf and the towels match the two pictures on the desk. */
  function sample(which) {
    return sheetCard(
      which === "shelf"
        ? [157, 210, 263]
            .map(
              y =>
                rect(238, y, 208, 8, "#8a5a3c", 3) +
                [0, 1, 2, 3, 4]
                  .map(
                    i => rect(250 + i * 39, y - 39, 28, 38, [teal, gold, "#cd263c"][i % 3], 5) + rect(250 + i * 39, y - 36, 28, 5, paper)
                  )
                  .join("")
            )
            .join("")
        : [0, 1, 2, 3]
            .map(
              i =>
                rect(254, 120 + i * 37, 176, 36, ink, 12) +
                rect(257, 123 + i * 37, 170, 30, [teal, paper, "#933773", gold][i], 10) +
                line("M391 " + (125 + i * 37) + "v25", ink, 4)
            )
            .join("")
    );
  }
  const sheetCard = art => rect(220, 90, 244, 206, ink, 14) + rect(227, 97, 230, 192, paper, 10) + art;
  /** Pat stays behind the desk. Amina comes in beside it and the bubble follows the agreed speaker. */
  function panel({ step, speaker, ending }) {
    const pat = speaker === "Pat",
      showing = ["shelf", "towels"].includes(ending);
    return (
      room("office", "#c49c75") +
      behindDesk("Pat", pat ? "wave" : undefined) +
      person("Amina", 524, 331, 220, false, step === "panel" ? "wave" : undefined) +
      seated(108, showing ? "point" : undefined) +
      (step === "sample" ? photos : showing ? sample(ending) : "") +
      bubble(
        step === "panel" ? "Hi, I’m Amina." : step === "sample" ? "Your work?" : showing ? "I see!" : "Of course.",
        pat ? 435 : 280,
        9,
        258,
        pat ? 646 : 524,
        101
      )
    );
  }
  hobbyPlay.conversation({
    id: "interview-day",
    title: "The day of my interview",
    round,
    trip: interviewTrip,
    scene: state => [arriving, talking, storeroom, panel][state.round](state),
    storyRound: 2,
    story: ["Answer interview questions", "skill-interview"],
    source: ["What an employer can’t ask, from the EEOC", "https://www.eeoc.gov/employers/small-business/4-what-cant-i-ask-when-hiring"],
    /** The note beside the scene: what the law says, or a tip, for the step. */
    reminder: ({ step }) =>
      ({
        asked: "In the U.S., an employer generally can’t ask this before a job offer. You decide what you say.",
        boxes: "Gus can ask how you would move the boxes. You can describe it or show him."
      })[step] || ""
  });
}
