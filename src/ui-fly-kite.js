/** ui-fly-kite.js — A red kite with a bow tail, open sky over a field or a hill, power lines to stay away from, a green kite that gets tangled, and a storm. */
/** @param {number} [round] Which situation to open with, from 0. */
function openFlyKite(round) {
  "use strict";
  const { person, playerWheels } = hobbyPlay,
    { ink, paper, gold, teal, red, rect, circle, line, words, room, says } = tripArt,
    onWheels = playerWheels(),
    green = "#3f9a5a";
  const shape = (d, c, edge = 5) => `<path d="${d}" fill="${c}" stroke="${ink}" stroke-width="${edge}" stroke-linejoin="round"/>`;
  const at = (x, y, art, s = 1, turn = 0) => `<g transform="translate(${x} ${y}) scale(${s}) rotate(${turn})">${art}</g>`;
  const me = (x, doing) => person("Player", x, 339, 243, false, doing),
    friend = (name, x, doing) => person(name, x, 339, 243, false, doing);
  /** Where the player's hand is with an arm out, so the string starts there. */
  const hand = x => [x + 36, onWheels ? 268 : 232];

  /** A bow on the tail. */
  const bow = (x, y) => shape(`M${x} ${y}l-15 -10v20Zm0 0l15 -10v20Z`, gold, 3);
  /** A kite with its middle at 0,0, and a tail with three bows unless it lies on the ground. */
  function kite(x, y, { s = 1, c = red, turn = 0, tail = true } = {}) {
    const bows = tail ? line("M0 72Q-30 112 4 150T-8 226", ink, 4) + bow(-10, 112) + bow(3, 152) + bow(-6, 192) : "";
    return at(x, y, bows + shape("M0 -62L44 -6L0 74L-44 -6Z", c, 6) + line("M0 -56V68M-38 -6H38", "#ffffff88", 4), s, turn);
  }
  /** A string from a hand to a kite. It sags a little. */
  const string = ([x1, y1], x2, y2) =>
    line(`M${x1} ${y1}Q${(x1 + x2) / 2 + 30} ${(y1 + y2) / 2 + 46} ${x2} ${y2}`, ink, 3) + circle(x1, y1, 9, gold);
  /** A cloud about 120 wide. */
  const cloud = (x, y, s = 1, c = "#fff") =>
    at(x, y, circle(-36, 6, 24, c) + circle(0, -10, 32, c) + circle(36, 4, 24, c) + rect(-60, 4, 122, 28, c, 14), s);
  /** Lines that show the wind. */
  const wind = (y, from = 40) => line(`M${from} ${y}q40 -18 80 0t80 0`, "#ffffffcc", 6);
  const sky = storm => rect(0, 0, 720, 436, storm ? "#8494a8" : "#bfe3f2");
  /** A row of trees far away, from x 0 to 720. */
  const treeLine = (y, c) =>
    [20, 90, 150, 230, 300, 380, 450, 520, 600, 660, 720].map((x, i) => circle(x, y - (i % 3) * 8, 34, c)).join("");

  /** The open field or the top of the hill, on a clear day or under storm clouds. */
  function park(spot, storm) {
    const back =
      sky(storm) +
      (storm
        ? cloud(130, 70, 1.4, "#5f6878") + cloud(420, 50, 1.6, "#56606f") + cloud(660, 80, 1.2, "#5f6878")
        : cloud(110, 64) + cloud(640, 44, 0.8));
    if (spot === "hill")
      return (
        back +
        rect(0, 236, 720, 200, storm ? "#7a9a6d" : "#9cc58a") +
        [60, 170, 520, 640].map(x => circle(x, 236, 15, "#4f7f5b") + rect(x - 3, 236, 6, 16, "#6b4a32")).join("") +
        `<ellipse cx="330" cy="262" rx="60" ry="12" fill="#8ec3d6"/>` +
        `<path d="M0 300Q360 256 720 300V436H0Z" fill="${storm ? "#5c8350" : "#6fa35c"}"/>`
      );
    return back + treeLine(258, storm ? "#3f6a4a" : "#4f7f5b") + rect(0, 262, 720, 174, storm ? "#6f9a5f" : "#86b86f");
  }
  /** Two power poles on the right, with three wires. */
  const wires =
    [560, 680].map(x => line(`M${x} 70V300`, "#7b5237", 12) + line(`M${x - 34} 84H${x + 34}`, "#7b5237", 9)).join("") +
    [-26, 0, 26].map(d => line(`M${560 + d} 84Q${620 + d} 112 ${680 + d} 84Q${704 + d} 96 730 ${94 + d / 3}`, ink, 3)).join("");

  /** Round 1: find a spot, wait for wind and get it up. */
  function launching({ step, spot, ending }) {
    if (step === "spot")
      return (
        park("field") +
        `<path d="M250 262Q360 150 480 262Z" fill="#6fa35c"/>` +
        wires +
        me(100) +
        friend("Nia", 200, "wave") +
        kite(248, 250, { s: 0.55, turn: 20, tail: false })
      );
    if (step === "wind")
      return (
        park(spot) +
        line("M600 120V334", "#8a8f94", 7) +
        shape("M604 126H636Q628 158 638 192H604Z", red, 4) +
        me(120, "think") +
        friend("Nia", 280) +
        kite(420, 300, { s: 0.6, turn: 70, tail: false })
      );
    if (step === "launch")
      return (
        park(spot) +
        wind(60) +
        wind(130, 400) +
        me(110, "out") +
        `<g transform="translate(538 0) scale(-1 1)">${friend("Nia", 0, "wave")}</g>` +
        string(hand(110), 494, 80) +
        kite(494, 76, { s: 0.7, tail: false })
      );
    const high = { more: [600, 52, 0.45], hold: [470, 110, 0.85], tug: [590, 104, 0.7] }[ending] || [500, 110, 0.85];
    return (
      park(spot) +
      wind(40, 160) +
      me(110, "out") +
      friend("Nia", 300, ending === "more" ? "up" : ending === "tug" ? "point" : "wave") +
      string(hand(110), high[0], high[1] + 4 * high[2]) +
      kite(high[0], high[1], { s: high[2], turn: ending === "hold" ? -8 : 6 }) +
      (ending === "tug" ? line("M636 62l18 -14M646 92l22 -4", ink, 4) + says("You’re good at this!", 300, 100) : "")
    );
  }

  /** Round 2: Walt’s green kite and a twist in the strings. */
  function sharing({ step, spot, ending }) {
    const twist = line("M372 150q8 -14 16 0t16 0t16 0", ink, 4);
    if (step === "cross")
      return (
        park(spot) +
        me(110, "out") +
        friend("Walt", 610) +
        string(hand(110), 470, 92) +
        line("M594 230Q470 210 300 88", ink, 3) +
        kite(470, 86, { s: 0.7 }) +
        kite(300, 80, { s: 0.7, c: green, turn: -10 }) +
        twist
      );
    if (step === "meet" || step === "after") {
      const apart = step === "after",
        ours = apart ? [250, 110] : [370, 128],
        walts = apart ? [560, 150] : [300, 134];
      return (
        park(spot) +
        me(110, "out") +
        friend("Walt", 470) +
        friend("Nia", 650) +
        string(hand(110), ours[0], ours[1] + 4) +
        line(`M506 232Q${(506 + walts[0]) / 2 - 20} ${(232 + walts[1]) / 2 + 40} ${walts[0]} ${walts[1] + 4}`, ink, 3) +
        kite(ours[0], ours[1], { s: 0.6, turn: 8 }) +
        kite(walts[0], walts[1], { s: 0.6, c: green, turn: -8 }) +
        (apart ? "" : twist.replace("M372 150", "M318 166")) +
        says(apart ? "Side by side?" : "Oh no, sorry!", 470, 102)
      );
    }
    if (ending === "no")
      return (
        park(spot) + me(110, "out") + string(hand(110), 330, 76) + kite(330, 72, { s: 0.7 }) + person("Walt", 660, 300, 170, false, "wave")
      );
    const far = ending === "higher";
    return (
      park(spot) +
      me(110, "out") +
      friend("Walt", 600, "out") +
      string(hand(110), far ? 330 : 300, far ? 50 : 92) +
      kite(far ? 330 : 300, far ? 46 : 88, { s: far ? 0.45 : 0.65 }) +
      kite(far ? 420 : 520, far ? 40 : 84, { s: far ? 0.45 : 0.65, c: green }) +
      line(`M636 232Q${far ? 520 : 560} ${far ? 170 : 190} ${far ? 420 : 520} ${far ? 46 : 92}`, ink, 3)
    );
  }

  /** Rain over the whole picture. */
  const rain = [...Array(26)].map((_, i) => line(`M${(i * 53) % 740} ${(i * 37) % 300}l-10 26`, "#e2ecf5", 4)).join("");
  /** The front of the café, about 210 wide from x. */
  const cafe = x =>
    rect(x, 122, 180, 218, "#c8a27a") +
    [0, 1, 2, 3, 4, 5].map(i => rect(x - 6 + i * 32, 112, 32, 30, i % 2 ? paper : red)).join("") +
    words(x + 90, 180, "Café", 30) +
    rect(x + 16, 200, 70, 70, "#d5ebf2", 6) +
    rect(x + 104, 200, 60, 140, teal, 6) +
    circle(x + 152, 272, 5, gold);
  /** A small car from the side, from x. */
  const car = x =>
    shape(
      `M${x} 300V262Q${x} 244 ${x + 30} 240L${x + 54} 200Q${x + 62} 190 ${x + 78} 190H${x + 150}Q${x + 166} 190 ${x + 176} 204L${x + 198} 240Q${x + 224} 244 ${x + 224} 266V300Z`,
      "#4d79b5"
    ) +
    rect(x + 64, 204, 46, 34, "#d5ebf2", 5) +
    rect(x + 118, 204, 46, 34, "#d5ebf2", 5) +
    circle(x + 52, 302, 22, ink) +
    circle(x + 172, 302, 22, ink) +
    circle(x + 52, 302, 9, "#aebcc6") +
    circle(x + 172, 302, 9, "#aebcc6");
  /** A picnic roof: a roof on posts, open on every side, with a table. */
  const picnic = x =>
    shape(`M${x} 160L${x + 100} 110L${x + 200} 160Z`, "#9b4a3c") +
    line(`M${x + 18} 160V330M${x + 182} 160V330`, "#7b5237", 10) +
    rect(x + 46, 268, 110, 14, "#a3704a", 4) +
    line(`M${x + 62} 282V318M${x + 140} 282V318`, "#7b5237", 8);

  /** The string is put away in fair weather. At the first thunder, head straight for shelter. */
  function storm({ step, spot, ending }) {
    const bolt = shape("M640 70L622 108H638L626 140L660 96H644L654 70Z", gold, 3);
    if (step === "pack")
      return (
        park(spot) +
        me(120, "out") +
        friend("Nia", 300) +
        line(`M${hand(120).join(" ")}Q240 330 330 310T430 330Q470 300 520 310`, ink, 3) +
        line("M380 318q20 -24 36 0t36 0", ink, 3) +
        kite(560, 303, { s: 0.6, turn: 80, tail: false })
      );
    if (step === "thunder")
      return park(spot, true) + bolt + me(110) + friend("Nia", 300, "out") + kite(358, 240, { s: 0.56, turn: 20, tail: false });
    if (step === "shelter")
      return (
        sky(true) +
        cloud(360, 40, 1.8, "#56606f") +
        rect(0, 330, 720, 106, "#6f9a5f") +
        cafe(8) +
        car(320) +
        at(550, 46, picnic(0), 0.84) +
        rain +
        person("Player", 210, 336, 170, false) +
        person("Nia", 278, 336, 170, false) +
        kite(310, 262, { s: 0.32, turn: 20, tail: false })
      );
    if (ending === "cafe")
      return (
        room("cafe", "#c39a72") +
        me(150, "cup") +
        friend("Nia", 300, "cup") +
        says("We’re inside.", 300, 100) +
        kite(560, 320, { s: 0.6, turn: 70, tail: false })
      );
    // Keep both faces level behind the glass. The seated avatar's head starts lower in the drawing.
    const body = `M0 436V250Q0 190 70 180L170 60Q190 40 220 40H520Q560 40 580 70L660 180Q720 190 720 250V436Z`,
      glass = "M200 76H352V200H140ZM372 76H520Q540 76 550 96L610 200H372Z";
    return (
      sky(true) +
      rain +
      `<path d="${glass}" fill="#d5ebf2"/>` +
      person("Player", 250, onWheels ? 321 : 404, 300, false) +
      person("Nia", 470, 404, 300, false) +
      kite(560, 150, { s: 0.4, turn: 60, tail: false }) +
      `<path d="${body}${glass}" fill="#4d79b5" fill-rule="evenodd" stroke="${ink}" stroke-width="6"/>` +
      line("M356 76V436", ink, 6) +
      line("M194 168l22 -32M206 178l14 -20M394 120l16 -22", "#fff", 5)
    );
  }

  hobbyPlay.conversation({
    id: "fly-kite",
    title: "Fly a kite",
    round,
    trip: flyKiteTrip,
    scene: state => [launching, sharing, storm][state.round](state),
    source: ["Lightning safety, from the National Weather Service", "https://www.weather.gov/safety/lightning-tips"],
    /** The safety note beside the scene, which changes with the round and step. */
    reminder: ({ round, step }) =>
      [
        "Fly where the sky is open and there are no wires.",
        "It’s fine to share the sky, and fine to ask for space.",
        step === "pack" ? "Find a place to go inside before a storm comes." : "If you hear thunder, go inside right away."
      ][round]
  });
}
