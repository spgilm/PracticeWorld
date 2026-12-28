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
  // ── The kitchen: 720 by 360 ──
  const r = (x, y, w, h, c, q = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="${c}"/>`,
    l = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`,
    t = (x, y, s, size) => `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle">${s}</text>`;
  /** The kitchen picture for the current step: the pan or microwave, the food and the action. */
  function art(s) {
    const step = now(s),
      a = step?.action,
      pan = s.plan.level === "stove",
      micro = s.plan.level === "microwave";
    const wall =
      r(0, 0, 720, 250, "#f7ecd9") +
      Array.from(
        { length: 12 },
        /** One row of wall tiles, in two colors, every other row moved over. */
        (_, i) =>
          r(i * 60 + 2, 150, 56, 28, i % 2 ? "#cfe3e0" : "#e4f0ee", 3) + r(i * 60 - 28, 182, 56, 28, i % 2 ? "#e4f0ee" : "#cfe3e0", 3)
      ).join("") +
      r(40, 24, 190, 96, "#2f7a72", 6) +
      l("M135 30V114", "#235e58", 4) +
      r(500, 24, 180, 96, "#2f7a72", 6) +
      l("M590 30V114", "#235e58", 4) +
      r(290, 30, 150, 92, "#a9d8ec", 5) +
      l("M365 30V122M290 76H440", "#fff", 6);
    const counter = r(0, 228, 720, 26, "#b77954") + r(0, 254, 720, 106, "#8a5a3c") + r(0, 254, 720, 8, "#7a4a33");
    const stove = pan
      ? r(420, 206, 210, 154, "#dfe5ea", 6) +
        r(440, 270, 170, 74, "#33465c", 6) +
        r(436, 200, 178, 12, "#33465c", 4) +
        [0, 1, 2, 3]
          .map(i => `<circle cx="${456 + i * 46}" cy="240" r="8" fill="${s.stove && i === 1 ? "#c9302c" : "#33465c"}"/>`)
          .join("") +
        (s.stove
          ? `<path class="cook-flame" d="M480 202Q486 184 492 202Q500 180 508 202Q516 182 524 202Q530 184 536 202Z" fill="#e8743b"/>`
          : "")
      : "";
    const pot = pan
      ? r(460, 150, 100, 46, "#8d9aa8", 8) +
        r(454, 144, 112, 10, "#6d7a88", 5) +
        (s.handle ? l("M510 150L500 128", "#33465c", 11) : l("M566 162H624", "#33465c", 11)) +
        (s.stove ? l("M486 132Q480 118 488 106M512 128Q506 114 514 100M536 132Q530 118 538 106", "#9fb1bd", 4) : "")
      : "";
    const oven = micro
      ? r(440, 128, 190, 102, "#dfe5ea", 8) +
        r(454, 142, 120, 74, a === "wait" ? "#ffe6a0" : "#33465c", 6) +
        r(586, 142, 32, 74, "#b8c4cd", 4) +
        [0, 1, 2].map(i => r(592, 166 + i * 16, 20, 9, "#7d8b97", 2)).join("")
      : "";
    const inPan = pan && s.handle,
      food = [inPan ? 510 : 304, inPan ? 150 : 180];
    const bowl =
      `<path d="M236 176H372Q366 226 330 228H278Q242 226 236 176Z" fill="#fff"/><path d="M236 176H372" stroke="#c3ced6" stroke-width="6"/>` +
      s.bowl
        .slice(-4)
        .map((p, i, all) => t(food[0] + (i - (all.length - 1) / 2) * (inPan ? 24 : 32), food[1], p, inPan ? 28 : 34))
        .join("");
    const things = (a === "get" ? s.out : s.plan.ingredients.map(i => i[1]))
      .map((p, i) => t(58 + i * 46, a === "get" ? 224 : 120 + 0, p, a === "get" ? 38 : 0.1))
      .join("");
    const tool =
      {
        wash: r(640, 196, 20, 30, "#7fb5e0", 4) + t(330, 150, "🧼", 40) + t(300, 166, "💧", 26),
        rinse: t(304, 150, "💧", 40),
        cut: r(250, 208, 110, 16, "#e6c79c", 4) + t(304, 196, step?.pic === "🔪" ? "🥬" : step?.pic || "", 36) + t(352, 190, "🔪", 40),
        stir: t(food[0] + 26, food[1] - 12, "🥄", 48),
        wait: t(664, 214, "⏲️", 44),
        mitts: t(micro ? 535 : 600, micro ? 190 : 150, "🧤", 44),
        off: t(484, 262, "👆", 34),
        handle: t(604, 140, "👆", 34),
        cool: t(304, 150, "⏳", 36)
      }[a] || "";
    return (
      wall +
      counter +
      stove +
      pot +
      oven +
      bowl +
      things +
      tool +
      (done(s) ? r(230, 150, 150, 80, "#fff", 40) + t(304, 212, s.plan.pic, 62) : "")
    );
  }
  return { rules, verbs, plan, start, now, done, tap, canSkip, skip, back, art };
})();
if (typeof module === "object" && module.exports) module.exports = cookAlong;
