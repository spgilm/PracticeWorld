/** ui-pool-day.js — A community pool: lockers and private stalls, the deck with the rules sign and the lifeguard's chair, people in the water up to their chests, a pool lift with and without its cover, and the front desk. */
/** @param {number} [round] Which situation to open with, from 0. */
function openPoolDay(round) {
  "use strict";
  const { person, playerWheels } = hobbyPlay,
    onWheels = playerWheels(),
    { ink, paper, gold, teal, red, rect, circle, line, words, says, sheet, sign } = tripArt;
  const shape = (d, c, edge = 5) => `<path d="${d}" fill="${c}" stroke="${ink}" stroke-width="${edge}" stroke-linejoin="round"/>`;
  const me = (x, doing) => person("Player", x, 339, 243, false, doing),
    friend = (name, x, doing) => person(name, x, 339, 243, false, doing);
  /**
   * Someone in the water, from the chest up. A player who uses a chair has left it on the deck, so they're drawn without it.
   * Someone who talks with a board or a device stands where the water is lower, so it stays above the water (883).
   */
  function swimmer(name, x, doing) {
    const talks = ["board", "device"].includes(
        name === "Player" ? avatarKit.sanitize(globalThis.practiceAvatarProfile)?.accessory : avatarPalettes[name]?.[5]?.accessory
      ),
      floor = talks ? 406 : 430;
    if (name !== "Player" || !onWheels) return person(name, x, floor, 243, false, doing);
    const draft = { ...avatarKit.sanitize(globalThis.practiceAvatarProfile), mobility: "walking" },
      s = 243 / 650;
    return `<g data-player="true" transform="translate(${x - 120 * s} ${floor - 650 * s}) scale(${s})">${characterIllustration("Player", undefined, undefined, draft, doing).innerHTML}</g>`;
  }
  const water = "#0cb7e4";

  /** The hall around the pool: a pale wall with tall windows. */
  const hall = () =>
    rect(0, 0, 720, 436, "#ccf5ff") +
    rect(40, 26, 640, 120, "#ace7fe", 6) +
    [200, 360, 520].map(x => line(`M${x} 26V146`, "#7bbdda", 8)).join("") +
    rect(0, 150, 720, 10, "#57d3f1");
  /** Standing on the deck: the pool is a strip behind you. */
  const deck = () =>
    hall() +
    rect(0, 196, 720, 50, water) +
    [210, 228].map(y => line(`M0 ${y}H720`, "#f2f7f9", 3)).join("") +
    rect(0, 244, 720, 192, "#c2eaf1") +
    [0, 1, 2, 3, 4, 5, 6, 7].map(i => line(`M${i * 96} 244V436`, "#a9d7e1", 3)).join("");
  /** In the water: the deck is a strip behind, and the water fills the front. */
  const pool = () => hall() + rect(0, 160, 720, 50, "#c2eaf1") + rect(0, 208, 720, 228, water) + line("M0 210H720", "#0d718d", 5);
  /** The water in front of swimmers, so only their heads and shoulders show. */
  const surface = (y = 286) =>
    `<rect x="0" y="${y}" width="720" height="${436 - y}" fill="${water}"/>` +
    [0, 1, 2, 3, 4, 5].map(i => line(`M${20 + i * 120} ${y + 12}q20 -10 40 0t40 0`, "#e2f7ff", 4)).join("");
  /** The lifeguard's tall chair, with Sam on top and a red float. */
  const chair = (x, floor = 246, whistle = false) =>
    line(`M${x - 30} ${floor}L${x - 18} ${floor - 60}M${x + 30} ${floor}L${x + 18} ${floor - 60}`, "#f0f0f0", 10) +
    rect(x - 32, floor - 70, 64, 12, "#f0f0f0", 4) +
    person("Sam", x, floor - 66, 120, false, whistle ? "point" : undefined) +
    rect(x + 30, floor - 46, 14, 42, red, 7) +
    (whistle ? line(`M${x - 40} ${floor - 176}q-14 9 0 18M${x - 54} ${floor - 186}q-22 18 0 38`, ink, 4) : "");
  /** The rules sign on the wall. */
  const rules = (x, y) =>
    sign(
      "Pool rules. Walk. Swim where Sam can see you.",
      rect(x, y, 190, 120, paper, 10) +
        words(x + 95, y + 30, "Pool rules", 22) +
        words(x + 95, y + 62, "Walk", 18) +
        words(x + 95, y + 88, "Swim where", 16) +
        words(x + 95, y + 108, "Sam can see you", 16)
    );
  /** A pool lift at the edge: a post, an arm and a seat, or a grey cover over all of it. */
  const lift = (x, covered, down = false) =>
    covered
      ? shape(`M${x - 34} 246V170Q${x - 34} 140 ${x} 136Q${x + 50} 140 ${x + 56} 170V246Z`, "#7599af", 4)
      : line(`M${x} 246V150H${x + 46}`, "#476885", 10) +
        rect(x + 26, down ? 230 : 176, 46, 34, teal, 6) +
        line(`M${x + 46} 150V${down ? 230 : 176}`, "#476885", 4);
  /** Lockers and stall doors, with a sign on the family room. */
  const lockers = () =>
    rect(0, 0, 720, 436, "#f2e3c9") +
    rect(0, 330, 720, 106, "#d1be9d") +
    [0, 1, 2].map(i => rect(20 + i * 120, 70, 100, 262, i === 1 ? "#70c6ae" : "#83caf1", 6) + circle(100 + i * 120, 200, 6, ink)).join("") +
    words(200, 58, "Family", 20) +
    [0, 1, 2, 3].map(i => rect(420 + i * 72, 90, 64, 240, "#aad0e6", 6) + rect(440 + i * 72, 110, 24, 8, ink, 3)).join("");
  /** Splashes near a face. */
  const splash = (x, y) => [0, 1, 2].map(i => line(`M${x + i * 22} ${y}q10 -26 20 -6`, "#e2f7ff", 6)).join("");
  /** The front desk, with Lena behind it. */
  const desk = () =>
    rect(0, 0, 720, 436, "#f2e3c9") +
    rect(0, 330, 720, 106, "#d1be9d") +
    person("Lena", 540, 339, 230) +
    rect(400, 230, 300, 110, "#a3704a", 8) +
    words(550, 280, "Front desk", 24);

  /** Round 1: change, read the rules and get into the water. */
  function gettingIn({ step, ending }) {
    if (step === "change") return lockers() + me(330, "think");
    if (step === "rules") return deck() + rules(30, 30) + chair(620) + me(260, "think") + friend("Nia", 400);
    if (step === "enter")
      return (
        deck() +
        words(54, 238, "3 ft", 20) +
        words(620, 238, "9 ft", 20) +
        line("M120 246V198Q120 186 132 186H150V246", "#7599af", 7) +
        [206, 220, 234].map(y => line(`M100 ${y}H180`, "#f2f7f9", 5)).join("") +
        lift(330, false) +
        chair(640) +
        me(220) +
        friend("Nia", 500)
      );
    return (
      pool() +
      (ending === "lift" ? lift(560, false, true) : "") +
      swimmer("Player", 260, "wave") +
      swimmer("Nia", ending === "lift" ? 420 : 470, "wave") +
      surface()
    );
  }

  /** Round 2: a group that splashes, tired arms, and resting. */
  function inTheWater({ step, how, ending }) {
    if (step === "calm") return pool() + swimmer("Player", 200) + swimmer("Nia", 330, "wave") + surface();
    if (step === "splash")
      return pool() + swimmer("Player", 200) + swimmer("Kofi", 420) + swimmer("Lena", 560, "wave") + splash(270, 230) + surface();
    if (step === "tired" || step === "rest")
      return (
        pool() +
        words(640, 196, "9 ft", 20) +
        chair(560, 206) +
        swimmer("Player", 150, step === "rest" && how === "wave" ? "wave" : "think") +
        (step === "rest" && how === "wave" ? rect(190, 268, 90, 24, red, 12) : "") +
        surface() +
        rect(0, 208, 50, 228, "#c2eaf1")
      );
    // A break on the deck: Nia small in the water behind, the player by the pool in front.
    if (step === "deck" || ending === "stay")
      return (
        hall() +
        rect(0, 196, 720, 50, water) +
        person("Nia", ending === "stay" ? 330 : 540, 300, 120, false, "wave") +
        rect(0, 222, 720, 24, water) +
        line("M0 228H720", "#f2f7f9", 3) +
        rect(0, 244, 720, 192, "#c2eaf1") +
        [0, 1, 2, 3, 4, 5, 6, 7].map(i => line(`M${i * 96} 244V436`, "#a9d7e1", 3)).join("") +
        rect(160, 290, 240, 20, "#a3704a", 6) +
        person("Player", 220, 339, 243, true)
      );
    if (ending === "break")
      return (
        deck() +
        rect(160, 290, 240, 20, "#a3704a", 6) +
        rect(300, 278, 80, 14, gold, 6) +
        person("Player", 220, 339, 243, true) +
        friend("Nia", 460, "cup")
      );
    if (ending === "shallow") return pool() + words(90, 196, "3 ft", 20) + swimmer("Player", 220) + surface(330);
    return pool() + swimmer("Player", 240) + swimmer("Nia", 380, "wave") + surface();
  }

  /** Round 3: everybody out, a covered lift, and asking for it at the desk. */
  function timeToGo({ step, how, ending }) {
    if (step === "whistle") return pool() + chair(560, 206, true) + swimmer("Player", 200) + swimmer("Nia", 340) + surface();
    if (step === "exit")
      return (
        pool() +
        line("M120 246V198Q120 186 132 186H150V246", "#7599af", 7) +
        [206, 220, 234].map(y => line(`M100 ${y}H180`, "#f2f7f9", 5)).join("") +
        lift(470, false, true) +
        chair(640, 206) +
        swimmer("Player", 300) +
        surface()
      );
    if (step === "lift")
      return (
        deck() +
        lift(380, true) +
        words(390, 124, "Pool lift", 20) +
        rect(80, 290, 200, 20, "#a3704a", 6) +
        person("Player", 150, 339, 243, true) +
        friend("Sofia", 560)
      );
    if (step === "desk" && how === "sofia")
      return deck() + lift(380, true) + me(150) + friend("Sofia", 560) + says("I’ll ask at the desk.", 560, 100);
    if (step === "kept") return deck() + lift(380, true) + me(150) + friend("Sofia", 560) + says("I’ll say it myself.", 560, 100);
    if (step === "desk") return desk() + me(110) + friend("Sofia", 270);
    if (step === "later")
      return desk() + me(110) + friend("Sofia", 270) + sign("Manager back at 4", sheet(330, 40, 170, 70, words(415, 84, "Back at 4", 26)));
    if (ending === "other") return desk() + me(110) + friend("Sofia", 270, "wave") + paperNote(NOTES.other, 296, 24, 204, 104, 16);
    if (ending === "lead") return desk() + me(110) + friend("Sofia", 270) + says("It should be ready.", 270, 100);
    if (ending === "note") return desk() + me(110) + friend("Sofia", 270) + paperNote(NOTES.note, 296, 24, 204, 104, 16);
    return (
      deck() +
      lift(380, false, true) +
      friend("Sofia", 560, "wave") +
      (ending === "boss" ? me(110) + friend("Rosa", 260) + says("It should be ready all day.", 260, 100) : me(220, "wave"))
    );
  }

  /** What Sofia wrote: her note for the desk, and the desk's form. The lines are the same up close. */
  const NOTES = {
    note: ["The pool lift should be", "ready while the pool", "is open. – Sofia"],
    other: ["The pool lift was", "covered while the", "pool was open. – Sofia"]
  };
  /** A sheet of paper with Sofia's lines on it, at any size. */
  const paperNote = (lines, x, y, w, h, size) =>
    rect(x, y, w, h, paper, size * 0.6) + lines.map((line, i) => words(x + w / 2, y + h * (0.34 + 0.23 * i), line, size)).join("");
  /**
   * A close view of what Sofia chose to hand over, so the writing can be read on a small screen. It is only offered when she
   * has shown it herself: her note, or the desk's form she filled in.
   */
  const closeNote = ({ step, ending }) =>
    step === "done" && NOTES[ending]
      ? rect(0, 0, 720, 436, "#b0eafd") + rect(52, 26, 616, 308, ink, 18) + paperNote(NOTES[ending], 60, 34, 600, 292, 44)
      : "";

  hobbyPlay.conversation({
    id: "pool-day",
    near: closeNote,
    title: "A day at the pool",
    round,
    trip: poolDayTrip,
    scene: state => [gettingIn, inTheWater, timeToGo][state.round](state),
    source: ["Accessible pools, from ADA.gov", "https://www.ada.gov/resources/accessible-pools-requirements/"],
    /** The safety note beside the scene, which changes with the round and step. */
    reminder: ({ round }) =>
      [
        "Walk, don’t run. Go in feet first, and swim where the lifeguard can see you.",
        "You can move, ask or tell the lifeguard. Rest when you’re tired.",
        "A public pool needs a lift or a slope for people who can’t use the steps, ready while it’s open."
      ][round]
  });
}
