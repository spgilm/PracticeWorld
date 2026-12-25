/** ui-loud-work.js — A workplace with three things that can be too much, the ideas someone tries, and a quiet room. */
/** @param {number} [round] Which situation to open with, from 0. */
function openLoudWork(round) {
  "use strict";
  const { person, bubble, playerWheels } = hobbyPlay,
    onWheels = playerWheels();
  const ink = "#16344c",
    paper = "#fffaf0",
    gold = "#ffc955",
    teal = "#176968",
    red = "#b8352f";
  const rect = (x, y, w, h, c, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" rx="${r}"/>`;
  const circle = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const line = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const room = (kind, floor) =>
    sceneWithPeople(kind, "loud-" + kind, [], { phase: "day", season: "none" }).innerHTML + rect(0, 358, 720, 78, floor);
  /** A bubble wide enough for its words, kept inside the picture. */
  function says(text, toX, toY = 92, y = 6) {
    const w = Math.max(130, 64 + 19.5 * text.length);
    return bubble(text, Math.max(8, Math.min(712 - w, toX - w / 2)), y, w, toX, toY);
  }
  const chair = x =>
    rect(x - 46, 206, 92, 92, "#7b5237", 12) + rect(x - 38, 214, 76, 50, "#a3704a", 8) + rect(x - 48, 292, 96, 15, "#5f3d28", 5);

  /** What someone picked has a yellow ring. The others stay, because they are still there in real life. */
  const ring = (x, y, w, h) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="22" fill="none" stroke="${ink}" stroke-width="13"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="22" fill="none" stroke="${gold}" stroke-width="7"/>`;
  const radio = on =>
    rect(26, 232, 12, 98, "#5f3d28", 3) +
    rect(152, 232, 12, 98, "#5f3d28", 3) +
    rect(12, 222, 166, 18, "#b07c50", 6) +
    line("M140 140l26 -44", ink, 6) +
    rect(34, 138, 122, 86, ink, 14) +
    rect(41, 145, 108, 72, red, 9) +
    circle(74, 181, 25, ink) +
    circle(74, 181, 17, "#e9d9bd") +
    circle(74, 181, 6, ink) +
    rect(108, 156, 34, 16, paper, 4) +
    circle(116, 197, 8, gold) +
    circle(136, 197, 8, paper) +
    (on ? line("M22 158q-16 24 0 48M172 158q16 24 0 48M190 146q24 36 0 72", ink, 7) : "");
  /** Long lamps hang over the work tables. This one goes on and off. */
  const lamp = on =>
    line("M306 0V28M414 0V28", ink, 5) +
    rect(270, 24, 180, 74, ink, 10) +
    rect(277, 31, 166, 60, "#8fa0ab", 6) +
    rect(288, 44, 144, 12, on ? "#fff7c9" : "#dfe8ec", 6) +
    rect(288, 66, 60, 12, on ? "#fff7c9" : "#dfe8ec", 6) +
    rect(360, 66, 72, 12, "#66757f", 6) +
    (on ? line("M252 50l-20 -8M252 74l-20 8M468 50l20 -8M468 74l20 8", gold, 8) : "");
  const machine = on =>
    rect(512, 246, 196, 84, ink, 10) +
    rect(519, 253, 182, 70, "#7d8f9c", 6) +
    rect(500, 230, 214, 22, "#26303c", 10) +
    [522, 562, 602, 642, 682].map(x => circle(x, 241, 7, "#c9d3da")).join("") +
    rect(556, 150, 104, 82, ink, 10) +
    rect(564, 158, 88, 48, "#aee6dd", 6) +
    line("M580 172v20M590 172v20M600 172v20M612 172v20M622 172v20M636 172v20", ink, 5) +
    circle(608, 219, 6, on ? red : "#dfe8ec") +
    rect(676, 196, 32, 36, "#c98f5c", 3) +
    (on ? line("M540 164q-16 24 0 48M676 142q14 18 6 42", ink, 7) : "");
  /** The headphones follow the head: standing, on a chair, or in a wheelchair, where it is lower. */
  function phones(x, floor, tall, sits) {
    const s = tall / 650,
      top = floor - (sits && !onWheels ? 458 : 650) * s,
      y = top + (onWheels ? 252 : 72) * s,
      w = 59 * s;
    return (
      line(`M${x - w} ${y}v-6a${w} ${w + 2} 0 0 1 ${2 * w} 0v6`, ink, 7) +
      rect(x - w - 7, y - 9, 13, 25, teal, 6) +
      rect(x + w - 6, y - 9, 13, 25, teal, 6)
    );
  }
  /** Pat wears a safety vest, so that nobody takes her for the player. */
  const pat = (x, tall) =>
    person("Pat", x, 339, tall) +
    `<g transform="translate(${x - (120 * tall) / 650} ${339 - tall}) scale(${tall / 650})">` +
    `<path d="M84 152L104 144L110 334H76ZM156 152L136 144L130 334H164Z" fill="${gold}" stroke="${ink}" stroke-width="5" stroke-linejoin="round"/>` +
    line("M80 268H108M132 268H160", paper, 12) +
    "</g>";
  const floorColor = "#a3a9ab";
  const work = (on = true) => room("warehouse", floorColor) + radio(on) + lamp(on) + machine(on);
  const me = doing => person("Player", 380, 339, 226, false, doing);

  /** Round 1: three things, one ring, and Pat, who hears about it for the first time. */
  function tooMuch({ step, what, how, ending }) {
    if (step === "find") return work() + me();
    const marked = { radio: ring(6, 88, 194, 160), light: ring(222, 10, 276, 100), beeps: ring(494, 132, 220, 204) }[what];
    if (step === "found") return work() + me("think") + marked;
    return (
      work() +
      marked +
      me(how === "point" && step === "heard" ? { radio: "point|rest", light: "rest|up", beeps: "rest|point" }[what] : undefined) +
      pat(256, 232) +
      says(ending ? { little: "All day long.", lot: "I’ll help.", some: "Tell me." }[ending] : "I didn’t know.", 256, 100)
    );
  }
  /** A panel on each side takes the noise away, and the people with it. */
  const corner =
    room("warehouse", floorColor) +
    rect(180, 62, 24, 270, ink, 8) +
    rect(186, 68, 12, 258, "#8ec3c0", 5) +
    rect(204, 30, 300, 222, ink, 10) +
    rect(212, 38, 284, 206, "#bfe0dc", 6) +
    rect(504, 62, 24, 270, ink, 8) +
    rect(510, 68, 12, 258, "#8ec3c0", 5) +
    rect(410, 200, 84, 60, "#c98f5c", 4) +
    rect(442, 200, 16, 20, "#f4dfb8") +
    rect(394, 256, 110, 14, "#5f3d28", 5);
  const breakRoom = room("breakroom", "#cfc9bb");
  const resting = doing => (onWheels ? "" : chair(420)) + person("Player", 420, onWheels ? 339 : 322, 240, true, doing);
  /** Round 2: each idea as it really is after a week, with what it doesn't solve. */
  function trying({ step, idea, kept, ending }) {
    if (step === "tried") {
      if (idea === "corner") return corner + person("Player", 320, 339, 232);
      if (idea === "breaks") return breakRoom + resting("cup") + says("10 minutes", 420, 110);
      return (
        room("warehouse", floorColor) +
        machine(true) +
        person("Omar", 110, 339, 240, false, "wave") +
        me() +
        phones(380, 339, 226) +
        says("Hello? Hello?", 110)
      );
    }
    const wears = (kept || []).includes("phones");
    const line2 = ending === "ask" ? "Let’s call." : ending ? "Good!" : kept.length ? "What else?" : "What helps?";
    return (
      room("warehouse", floorColor) + machine(!ending) + me() + (wears ? phones(380, 339, 226) : "") + pat(170, 240) + says(line2, 170)
    );
  }
  /** Round 3: everything at once, and then a room where nothing is asked. */
  function pause({ step, how, amount, ending }) {
    if (step === "now") return work() + me("ears");
    if (ending === "back") return work(false) + me("box");
    if (ending === "home")
      return room("home", "#baa692") + person("Player", 520, onWheels ? 337 : 316, 243, true) + says("See you tomorrow.", 300, 120, 20);
    return (
      breakRoom +
      resting(amount === "water" ? "cup" : undefined) +
      (step === "room"
        ? person("Omar", 130, 339, 246, false, how === "card" ? "wave" : undefined) +
          says(how === "card" ? "I’ve got it." : "Take your time.", 130)
        : "") +
      (ending === "talk" ? pat(130, 240) + says("Next time, easier.", 130) : "")
    );
  }
  hobbyPlay.conversation({
    id: "loud-work",
    title: "Too loud at work",
    round,
    trip: loudWorkTrip,
    scene: state => [tooMuch, trying, pause][state.round](state),
    /** In the first step, the things themselves are the answers. */
    inScene: ({ step }, v) =>
      step === "find" &&
      v.choices.map(([id, tag, name = tag], i) => ({
        id,
        tag,
        name,
        ...[
          { x: 6, y: 84, w: 210, h: 346, ty: 388 },
          { x: 222, y: 4, w: 272, h: 426, ty: 388 },
          { x: 500, y: 126, w: 214, h: 304, ty: 388 }
        ][i]
      })),
    story: ["The first idea didn’t help", "skill-wk-noise"],
    source: ["Ideas for noise at work, from the Job Accommodation Network", "https://askjan.org/limitations/Noise-Sensitivity.cfm"],
    reminder: ({ round }) =>
      [
        "Only you know what is too much for you.",
        "You can change your mind about an idea.",
        "You can ask for a break before it’s too much."
      ][round]
  });
}
