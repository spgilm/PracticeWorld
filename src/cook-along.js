/** cook-along.js — Turns a recipe into things to do in a kitchen on screen: get out, wash, cut, stir, wait, serve
 * (roadmap item 176). Safety steps can’t be skipped, and the stove is always off at the end. */
const cookAlong = (() => {
  "use strict";
  // What to do for a step, from its words. The first line that fits wins. [action, words, taps]
  const rules = [
    ["off", /stove off/i, 1],
    ["handle", /handle in/i, 1],
    ["wash", /wash my hands/i, 4],
    ["mitts", /mitts|spatula/i, 1],
    ["cool", /let it cool/i, 3],
    ["rinse", /rinse|wash the/i, 3],
    ["cut", /\bcut|^slice|chop/i, 4],
    ["stir", /^(stir|mash)/i, 4],
    ["wait", /microwave \d|\d+ (minutes?|seconds)|until the|wait for|until (cooked|they)|set a timer/i, 1],
    ["heat", /heat |boil|melt|warm the|cook on/i, 1],
    ["stir", /stir|mash|toss|squeeze|mix/i, 4],
    ["serve", /^add (syrup|salsa and avocado)|serve|enjoy/i, 1],
    ["put", /./, 1]
  ];
  const verbs = Object.freeze({
    get: "Get it out",
    wash: "Scrub",
    rinse: "Rinse",
    cut: "Cut",
    stir: "Stir",
    wait: "Start the timer",
    heat: "Turn on the stove",
    handle: "Turn the handle in",
    mitts: "Do it safely",
    cool: "Wait a little",
    off: "Turn off the stove",
    put: "Do it",
    serve: "Do it"
  });
  /** The steps for the screen: getting things out comes first, then the recipe’s own steps. */
  function plan(recipe) {
    const steps = [
      { action: "get", text: "Get everything out", pic: "🧺", taps: recipe.ingredients.length, safety: false },
      ...recipe.steps.map(s => {
        const [action, , taps] = rules.find(r => r[1].test(s.text));
        return { action: recipe.level !== "stove" && action === "heat" ? "put" : action, text: s.text, pic: s.pic, taps, safety: s.safety };
      })
    ];
    return Object.freeze({
      id: recipe.id,
      title: recipe.title,
      pic: recipe.pic,
      level: recipe.level,
      ingredients: recipe.ingredients,
      steps: Object.freeze(steps)
    });
  }
  const start = recipe => ({ plan: plan(recipe), at: 0, taps: 0, stove: false, handle: false, bowl: [], out: [] });
  const now = s => s.plan.steps[s.at] || null,
    done = s => s.at >= s.plan.steps.length;
  /** One tap. The step moves on by itself after enough taps. */
  function tap(s) {
    const step = now(s);
    if (!step) return s;
    const next = { ...s, taps: s.taps + 1 };
    if (step.action === "get") next.out = s.plan.ingredients.slice(0, next.taps).map(i => i[1]);
    if (next.taps < step.taps) return next;
    if (step.action === "off") next.stove = false;
    if (step.action === "handle") next.handle = true;
    if (
      s.plan.level === "stove" &&
      !["off", "wash", "rinse", "cut", "handle", "get"].includes(step.action) &&
      /heat|boil|melt|warm|cook|until|stir for|pour a/i.test(step.text)
    )
      next.stove = true;
    if (
      ["put", "stir", "serve", "heat", "rinse"].includes(step.action) &&
      !s.bowl.includes(step.pic) &&
      !/🥄|💧|🔁|🍴|🍳|🍲|🥣/u.test(step.pic)
    )
      next.bowl = [...s.bowl, step.pic];
    return { ...next, at: s.at + 1, taps: 0 };
  }
  /** Skips a step, but never a safety step or turning off the stove. */
  const canSkip = s => Boolean(now(s)) && !now(s).safety && !["off", "get"].includes(now(s).action);
  const skip = s => (canSkip(s) ? { ...s, at: s.at + 1, taps: 0 } : s);
  const back = s => (s.at ? { ...s, at: s.at - 1, taps: 0, stove: now({ ...s, at: s.at - 1 }).action === "off" ? true : s.stove } : s);
  // ── The kitchen: 720 by 360, in the colors of the home kitchen in places-art.js. The counter top is at 226. ──
  const r = (x, y, w, h, c, q = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="${c}"/>`,
    l = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`,
    f = (d, c) => `<path d="${d}" fill="${c}"/>`,
    dot = (x, y, size, c) => `<circle cx="${x}" cy="${y}" r="${size}" fill="${c}"/>`,
    oval = (x, y, wide, high, c) => `<ellipse cx="${x}" cy="${y}" rx="${wide}" ry="${high}" fill="${c}"/>`,
    t = (x, y, s, size) => `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle">${s}</text>`,
    /** The same drawing several times, in one string. */
    each = (list, draw) => list.map(draw).join("");
  const TEAL = "#04827a",
    PANEL = "#10948c",
    GOLD = "#fdab41",
    WOOD = "#b77954",
    METAL = "#74a5c0",
    IRON = "#3b4378";
  /** What never moves: the wall with tiles, the window, the cupboards and the counter. */
  function room(level) {
    const cupboard = x => r(x, -8, 78, 104, TEAL, 5) + r(x + 7, 4, 64, 84, PANEL, 3) + dot(x + 64, 78, 4, GOLD),
      drawer = x => r(x, 256, 92, 84, PANEL, 4) + r(x + 32, 266, 28, 5, GOLD, 2);
    const tiles =
      r(0, 118, 720, 108, "#d5ede1") +
      r(0, 153, 720, 2, "#bdddce") +
      r(0, 189, 720, 2, "#bdddce") +
      // Three rows of tiles. The middle row is moved over by half a tile.
      each([0, 1, 2], row => each([...Array(15).keys()], n => r(n * 50 + (row % 2) * 25, 118 + row * 36, 2, 36, "#bdddce")));
    const view =
      `<g transform="translate(-12)">` +
      r(280, 10, 142, 102, "#1b2150", 5) +
      r(288, 18, 126, 86, "#ace7fe") +
      f("M288 84Q320 62 352 78T414 72V104H288Z", "#77c269") +
      f("M288 94Q340 78 414 92V104H288Z", "#56aa29") +
      r(348, 18, 6, 86, "#1b2150") +
      r(272, 110, 158, 9, WOOD, 3) +
      // A small plant on the window sill.
      f("M398 92Q382 82 386 68Q400 74 401 90Q402 66 414 62Q420 80 405 92Z", "#036d6a") +
      f("M390 90H414L410 110H394Z", "#e75e06") +
      "</g>";
    // Over the stove there is a hood. In the other kitchens there is a shelf with jars and bowls.
    const right =
      level === "stove"
        ? f("M480 -4H548L598 58H430Z", METAL) + r(426, 56, 176, 13, "#5b8aa3", 4) + cupboard(628)
        : r(446, 92, 252, 9, WOOD, 3) +
          each(
            [0, 1, 2],
            n => r(462 + n * 40, 50, 30, 42, ["#ffd78c", "#da3927", "#d5ede1"][n], 5) + r(460 + n * 40, 43, 34, 10, WOOD, 3)
          ) +
          each([0, 1, 2], n =>
            f(`M${598 + n * 4} ${80 - n * 11}H${684 - n * 4}L${674 - n * 4} ${92 - n * 11}H${608 + n * 4}Z`, n % 2 ? "#03bde0" : "#fffdf8")
          );
    return (
      r(0, 0, 720, 226, "#f9e6c0") +
      tiles +
      each([14, 96, 178], cupboard) +
      r(12, 96, 246, 5, "#04615b", 2) +
      view +
      right +
      r(0, 244, 720, 116, TEAL) +
      each(level === "stove" ? [10, 110, 210, 310, 620] : [10, 112, 214, 316, 418, 520, 622], drawer) +
      r(0, 348, 720, 12, "#04514e") +
      r(0, 226, 720, 20, "#8a5a3c") +
      r(0, 226, 720, 14, WOOD) +
      r(0, 226, 720, 4, "#cf9468")
    );
  }
  /** The stove. The second knob is red and there is a flame while it is on. */
  const stove = on =>
    r(414, 222, 200, 138, "#e9eef0", 5) +
    r(422, 215, 184, 9, IRON, 3) +
    // The rack that the pan stands on.
    r(448, 204, 124, 4, IRON, 2) +
    each([454, 508, 562], x => r(x, 206, 4, 10, IRON)) +
    each([0, 1, 2, 3], n => dot(454 + n * 40, 241, 9, IRON) + r(452.5 + n * 40, 234, 3, 8, on && n === 1 ? "#ff8a7a" : "#afd4e8", 1)) +
    (on ? dot(494, 241, 9, "#cd2827") + r(488, 239.5, 9, 3, "#fff", 1) : "") +
    r(436, 257, 156, 7, METAL, 3) +
    r(434, 272, 160, 68, "#2d3367", 6) +
    r(442, 280, 144, 52, "#315c7c", 4) +
    f("M456 280H492L462 332H442V304Z", "#ffffff22") +
    (on
      ? `<g class="cook-flame">${each([480, 510, 540], x => f(`M${x - 11} 215Q${x - 9} 204 ${x} 196Q${x + 9} 204 ${x + 11} 215Z`, "#f56810") + f(`M${x - 5} 215Q${x - 4} 208 ${x} 204Q${x + 4} 208 ${x + 5} 215Z`, "#ffd27b"))}</g>`
      : "");
  /** The pan, with what is in it. Its handle sticks out over the edge until it is turned in. */
  const pan = (turnedIn, hot, food) =>
    (turnedIn ? l("M546 152L560 128", IRON, 13) : l("M574 158H654", IRON, 13) + l("M618 158H654", "#436e8e", 5)) +
    food +
    f("M450 154H570L561 192Q558 204 546 204H474Q462 204 459 192Z", "#436e8e") +
    f("M534 154H570L561 192Q558 204 546 204H522Q532 184 534 154Z", "#315c7c") +
    r(444, 149, 132, 10, IRON, 5) +
    (hot ? `<g opacity=".8">${l("M478 126Q470 110 480 96M510 120Q502 104 512 90M542 126Q534 110 544 96", "#ffffff", 6)}</g>` : "");
  /** The microwave. While it runs there is light inside, and the food. */
  const microwave = (runs, food) =>
    r(436, 126, 204, 96, "#e9eef0", 9) +
    r(452, 221, 16, 6, IRON, 2) +
    r(608, 221, 16, 6, IRON, 2) +
    r(448, 138, 130, 72, IRON, 7) +
    r(454, 144, 118, 60, runs ? "#fee6a3" : "#2d3367", 4) +
    (runs ? oval(513, 196, 40, 6, "#ffffff") + t(513, 194, food, 40) : f("M470 144H506L480 204H454V178Z", "#ffffff1f")) +
    r(588, 138, 40, 72, "#afd4e8", 5) +
    r(593, 144, 30, 15, "#1b2150", 2) +
    each([0, 1, 2, 3, 4, 5], n => r(594 + (n % 2) * 16, 166 + Math.floor(n / 2) * 14, 12, 9, METAL, 2));
  /** The bowl, with what is in it showing over the edge. */
  const bowl = food =>
    food +
    f("M232 176H376Q371 222 336 227H272Q237 222 232 176Z", "#fffdf8") +
    f("M338 176H376Q371 222 336 227H312Q336 210 338 176Z", "#e6ebe9") +
    f("M235 192H373L369 203H239Z", "#03bde0") +
    r(227, 170, 154, 10, "#dfe5ea", 5);
  /** The sink with running water, and what is held under it. */
  const sink = under =>
    r(236, 222, 168, 12, "#a1cce3", 5) +
    r(246, 224, 148, 6, "#5b8aa3", 3) +
    l("M276 222V166Q276 140 302 140T328 166V170", METAL, 13) +
    r(262, 214, 28, 10, "#5b8aa3", 4) +
    r(322, 172, 12, 52, "#8bddfd", 5) +
    r(326, 172, 3, 52, "#ffffff", 1) +
    t(328, 226, under, 62);
  /** The cutting board, with the food and a knife. */
  const board = food =>
    r(224, 214, 160, 13, "#e6c79c", 5) + r(224, 222, 160, 5, "#e1a242", 2) + t(284, 214, food, 58) + t(350, 212, "🔪", 54);
  /** The kitchen picture for the current step: what is out, what is cooking and the action. */
  function art(s) {
    const step = now(s),
      a = step?.action,
      level = s.plan.level,
      onStove = level === "stove",
      inPan = onStove && s.handle,
      middle = inPan ? 510 : 304,
      edge = inPan ? 156 : 180;
    // Up to four things in the bowl or the pan, side by side.
    const size = inPan ? 34 : 44,
      food = each(s.bowl.slice(-4), (p, n, all) => t(middle + (n - (all.length - 1) / 2) * (inPan ? 27 : 32), edge, p, size));
    /** What to rinse: the ingredient that the step names, or the first one. */
    const rinsed = () => {
      const named = s.plan.ingredients.find(i => step.text.toLowerCase().includes(i[0].toLowerCase()));
      return (named || s.plan.ingredients[0])[1];
    };
    // In front of the wall there is one thing at a time: what is out, the sink, the board, the bowl or the finished plate.
    const middlePart = done(s)
      ? oval(304, 222, 104, 9, "#aed2eb") + oval(304, 218, 104, 10, "#fffdf8") + t(304, 216, s.plan.pic, 84)
      : a === "get"
        ? each(s.out, (p, n) => t(62 + n * 92, 228, p, 68))
        : a === "wash"
          ? sink("👐") + t(214, 222, "🧼", 46)
          : a === "rinse"
            ? sink(rinsed())
            : a === "cut"
              ? board(step.pic === "🔪" ? "🥬" : step.pic)
              : bowl(inPan ? "" : food);
    const tool =
      {
        stir: () => t(middle + 34, edge - 8, "🥄", 62),
        wait: () => t(676, 226, "⏲️", 58),
        mitts: () => (level === "microwave" ? t(516, 206, "🧤", 66) : t(646, 178, "🧤", 58)),
        off: () => t(494, 296, "👆", 48),
        handle: () => t(640, 216, "👆", 48),
        cool: () => t(414, 224, "⏳", 50)
      }[a]?.() || "";
    return (
      room(level) +
      (onStove ? stove(s.stove) + pan(s.handle, s.stove, inPan && !done(s) ? food : "") : "") +
      (level === "microwave" ? microwave(a === "wait", s.plan.pic) : "") +
      middlePart +
      tool
    );
  }
  return { rules, verbs, plan, start, now, done, tap, canSkip, skip, back, art };
})();
if (typeof module === "object" && module.exports) module.exports = cookAlong;
