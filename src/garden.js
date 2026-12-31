/** garden.js — A garden that grows between visits (roadmap item 177). Growth comes from dates, and only ever goes up.
 * Nothing dies: when you are away, a neighbor waters. All of it stays on this device.
 * A bed can have a plan for what comes next (791), some of a harvest can be shared and the rest kept (792), and a bed can be looked at in
 * every season without changing it (793). */
const myGarden = (() => {
  "use strict";
  const KEY = "practiceworld.garden.v1",
    PLOTS = 6,
    DAY = 864e5,
    MOST_DAYS = 60;
  // need: growing days. like: the seasons it grows fastest in. gives: how many you pick.
  const k = (id, name, pic, need, like, gives, price) => Object.freeze({ id, name, pic, need, like, gives, price });
  const kinds = Object.freeze([
    k("lettuce", "Lettuce", "🥬", 4, ["spring", "fall"], 2, 100),
    k("radish", "Radishes", "🌱", 3, ["spring", "fall"], 4, 50),
    k("tomato", "Tomatoes", "🍅", 8, ["summer"], 5, 75),
    k("sunflower", "Sunflowers", "🌻", 9, ["summer"], 2, 200),
    k("carrot", "Carrots", "🥕", 7, ["spring", "fall"], 5, 50),
    k("strawberry", "Strawberries", "🍓", 6, ["spring", "summer"], 8, 50),
    k("pumpkin", "Pumpkins", "🎃", 12, ["fall", "summer"], 1, 500),
    k("kale", "Kale", "🥬", 5, ["fall", "winter"], 3, 100)
  ]);
  const find = id => kinds.find(x => x.id === id) || null;
  const pad = n => String(n).padStart(2, "0"),
    dayOf = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  /** How many days from date `a` to date `b`, both written as year-month-day. */
  const daysBetween = (a, b) => {
    const [y, m, d] = a.split("-").map(Number),
      [Y, M, D] = b.split("-").map(Number);
    return Math.round((Date.UTC(Y, M - 1, D) - Date.UTC(y, m - 1, d)) / DAY);
  };
  /** The season of a date, by its month. */
  const season = d =>
    ["winter", "winter", "spring", "spring", "spring", "summer", "summer", "summer", "fall", "fall", "fall", "winter"][d.getMonth()];
  /** How much a plant grows in one day: faster in a season it likes, slowly in winter, never backward. */
  const isDay = v => typeof v === "string" && /^\d{4}-\d\d-\d\d$/.test(v);
  const speed = (plant, when) => (plant.like.includes(when) ? 1.5 : when === "winter" ? 0.5 : 1);
  const fresh = () => ({ plots: Array(PLOTS).fill(null), plans: Array(PLOTS).fill(null), basket: {}, jar: 0, shared: 0, last: "" });
  /** A saved garden made safe: known plants and valid days only, or a fresh garden. */
  function clean(raw) {
    const s = fresh();
    if (!raw || typeof raw !== "object") return s;
    if (Array.isArray(raw.plots))
      /** Keep each saved bed only if it holds a known plant with a sensible growth number. */
      raw.plots.slice(0, PLOTS).forEach((p, i) => {
        if (p && find(p.k) && Number.isFinite(p.g)) s.plots[i] = { k: p.k, g: Math.min(99, Math.max(0, p.g)), w: isDay(p.w) ? p.w : "" };
      });
    // Keep each bed's plan if it names a plant we know. Gardens from before plans have none.
    if (Array.isArray(raw.plans)) s.plans = s.plans.map((none, i) => (find(raw.plans[i]) ? raw.plans[i] : none));
    // Keep a count for each kind of crop in the basket, as a whole number in range.
    for (const x of kinds)
      if (Number.isInteger(raw.basket?.[x.id]) && raw.basket[x.id] > 0) s.basket[x.id] = Math.min(999, raw.basket[x.id]);
    // Keep the money in the jar and the number shared, as whole numbers in range.
    for (const f of ["jar", "shared"]) if (Number.isInteger(raw[f]) && raw[f] >= 0) s[f] = Math.min(1e7, raw[f]);
    if (isDay(raw.last)) s.last = raw.last;
    return s;
  }
  /**
   * Brings the garden up to today. Each day since the last visit counts in its own season, up to 60 days.
   * If the device’s date went back, nothing changes.
   * @returns {{state:object, days:number}} `days` is how long you were away.
   */
  function visit(raw, date = new Date()) {
    const s = clean(raw),
      today = dayOf(date),
      days = s.last ? daysBetween(s.last, today) : 0;
    if (!s.last || days < 0) return { state: { ...s, last: s.last && days < 0 ? s.last : today }, days: 0 };
    if (!days) return { state: s, days: 0 };
    /** Grow each planted bed by the days that passed. */
    const plots = s.plots.map(p => {
      if (!p) return null;
      let g = p.g;
      // Add one day of growth for each day since the last visit (at most MOST_DAYS), at the speed of that day's season.
      for (let i = Math.min(days, MOST_DAYS) - 1; i >= 0; i--)
        g += speed(find(p.k), season(new Date(date.getFullYear(), date.getMonth(), date.getDate() - i)));
      return { ...p, g: Math.min(99, g) };
    });
    return { state: { ...s, plots, last: today }, days };
  }
  const set = (s, i, p) => ({ ...s, plots: s.plots.map((x, n) => (n === i ? p : x)) });
  /** What to plant next in bed `i` (791), or no plan with a null `id`. It is only a note: nothing is planted by itself. */
  const plan = (s, i, id) => ({ ...s, plans: s.plans.map((x, n) => (n === i ? (find(id) ? id : null) : x)) });
  /** Plants in an empty bed. The bed's plan is used up. */
  const plant = (s, i, id) => (s.plots[i] || !find(id) ? s : plan(set(s, i, { k: id, g: 0, w: "" }), i, null));
  /** Water once a day. It helps a little, and forgetting never hurts. */
  function water(s, i, date = new Date()) {
    const p = s.plots[i],
      today = dayOf(date);
    return !p || p.w === today || ready(p) ? s : set(s, i, { ...p, g: p.g + 0.5, w: today });
  }
  /** Take a plant out. The bed is empty again; the screen offers Undo. */
  const takeOut = (s, i) => (s.plots[i] ? set(s, i, null) : s);
  /** What the day is like in the garden, and one thing someone could do about it. Doing nothing never hurts a plant. */
  const days = Object.freeze({
    winter: [
      ["Frost on the leaves this morning.", "Put a blanket over the beds", "Warm and snug. They would have been fine, too."],
      ["Snow on the beds.", "Leave it", "Snow keeps the roots warm. Good call."]
    ],
    spring: [
      ["Soft rain. The soil is wet.", "Look for worms", "Three worms and a beetle."],
      ["A windy day.", "Tie up the tall ones", "They wave, but they stay up."]
    ],
    summer: [
      ["It’s hot and dry.", "Put straw around the plants", "The soil stays cool."],
      ["Bees everywhere.", "Sit and watch them", "They don’t mind you."]
    ],
    fall: [
      ["Leaves fall on the beds.", "Rake them", "A big pile. You can jump in it."],
      ["Fog. You can hardly see the fence.", "Have some tea on the step", "The fog goes away by ten."]
    ]
  });
  const weather = (date = new Date(), when = season(date)) => days[when][date.getDate() % days[when].length];
  /** How fast a plant grows in a season, and about how many days it takes there from seed. Only words: no saved garden is changed (793). */
  const pace = (plant, when) => {
    const fast = speed(plant, when);
    return { words: fast > 1 ? "Grows fast" : fast < 1 ? "Grows slowly" : "Grows steadily", days: Math.ceil(plant.need / fast) };
  };
  /** Plants that grow fastest in a season. */
  const likes = when => kinds.filter(x => x.like.includes(when)).map(x => x.name);
  const ready = p => Boolean(p) && p.g >= find(p.k).need;
  /** 0 seed, 1 sprout, 2 small, 3 tall, 4 ready to pick. */
  const stage = p => (!p ? 0 : ready(p) ? 4 : Math.min(3, Math.floor((p.g / find(p.k).need) * 4)));
  const words = Object.freeze(["Just planted", "A small sprout", "Growing", "Almost there", "Ready to pick!"]);
  /** Picks a ready plant: the bed is empty again and the basket gets what it gives. A plant that isn't ready stays. */
  function pick(s, i) {
    const p = s.plots[i];
    if (!ready(p)) return s;
    const x = find(p.k);
    return { ...set(s, i, null), basket: { ...s.basket, [p.k]: (s.basket[p.k] || 0) + x.gives } };
  }
  /** The basket with `n` fewer of one kind of crop. */
  const drop = (s, id, n = s.basket[id]) => {
    const basket = { ...s.basket, [id]: s.basket[id] - n };
    if (!basket[id]) delete basket[id];
    return basket;
  };
  /** Shares `n` of one kind of crop, or all of it. The rest stays in the basket (792). */
  const share = (s, id, n = s.basket[id]) =>
    Number.isInteger(n) && n > 0 && n <= s.basket[id] ? { ...s, basket: drop(s, id, n), shared: s.shared + n } : s;
  const sell = (s, id) => (s.basket[id] ? { ...s, basket: drop(s, id), jar: s.jar + s.basket[id] * find(id).price } : s);
  const neighbors = Object.freeze(["Walt", "Rosa", "Ray", "Amina", "Tomas"]);
  /** What happened while the person was away. It is always good news. */
  const away = days =>
    days >= 3
      ? neighbors[days % neighbors.length] + " watered your garden while you were away."
      : days === 2
        ? "It rained yesterday. Everything looks good."
        : "";
  // ── Art: one plant on its soil, 120 by 130 ──
  const e = (x, y, a, b, c, t = "") => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}"${t}/>`,
    d = (p, c) => `<path d="${p}" fill="${c}"/>`,
    l = (p, c, w) => `<path d="${p}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
  const G = "#4f9a4b",
    G2 = "#2f7a3f",
    /** One leaf at x, y, its size `s` and turned by `a` degrees. */
    leaf = (x, y, s, a) =>
      `<path d="M0 0Q-14 -14 0 -34Q14 -14 0 0Z" fill="${G}" transform="translate(${x} ${y}) rotate(${a}) scale(${s})"/>`;
  const grown = {
    /** Lettuce at stage `n`: leaves around a pale head that grows. */
    lettuce: n =>
      [-60, -35, 35, 60].map(a => leaf(60, 100, 0.7 + n * 0.2, a)).join("") +
      e(60, 92, 10 + n * 5, 8 + n * 4, "#8fc46a") +
      e(60, 88, 6 + n * 3, 5 + n * 2, "#b4dd8e"),
    /** Kale at stage `n`: six dark leaves. */
    kale: n =>
      [-70, -40, -12, 12, 40, 70]
        .map(a => leaf(60, 102, 0.8 + n * 0.24, a))
        .join("")
        .replaceAll(G, G2),
    /** Radish at stage `n`: leaves, and the red root when it is ready. */
    radish: n =>
      [-30, 0, 30].map(a => leaf(60, 98, 0.6 + n * 0.18, a)).join("") +
      (n > 3 ? e(60, 102, 13, 11, "#d6336c") + d("M57 111L60 122L63 111Z", "#f7d1de") : ""),
    /** Carrot at stage `n`: feathery stems, and the orange root when it is ready. */
    carrot: n =>
      [-34, -16, 0, 16, 34].map(a => l(`M60 98L${60 + a} ${88 - n * 11}`, G, 3 + n * 0.5)).join("") +
      (n > 3 ? d("M50 98H70L60 124Z", "#e8743b") : ""),
    /** Each plant is drawn for its stage `n`: small, taller, flowers, then fruit. */
    tomato: n =>
      l(`M60 102V${92 - n * 16}`, G2, 5) +
      [1, 2, 3]
        .slice(0, n)
        .map(i => leaf(60, 100 - i * 16, 0.9, -65) + leaf(60, 96 - i * 16, 0.9, 65))
        .join("") +
      (n > 3
        ? [
            [44, 66],
            [74, 58],
            [50, 40],
            [70, 84],
            [62, 48]
          ]
            .map(([x, y]) => e(x, y, 8.5, 8, "#c9302c") + e(x - 2, y - 3, 2.4, 1.8, "#f0938f"))
            .join("")
        : n > 2
          ? [
              [44, 66],
              [74, 58]
            ]
              .map(([x, y]) => e(x, y, 5, 5, "#a9c94f"))
              .join("")
          : ""),
    /** A sunflower at stage `n`. */
    sunflower: n =>
      l(`M60 102V${94 - n * 17}`, G2, 5) +
      leaf(60, 86, 0.9, -70) +
      (n > 1 ? leaf(60, 72, 0.9, 70) : "") +
      (n > 3
        ? Array.from(
            { length: 12 },
            (_, i) => `<ellipse cx="60" cy="10" rx="5" ry="13" fill="#f2b632" transform="rotate(${i * 30} 60 26)"/>`
          ).join("") + e(60, 26, 10, 10, "#6d4232")
        : n > 2
          ? e(60, 42, 9, 11, G)
          : ""),
    /** A strawberry plant at stage `n`. */
    strawberry: n =>
      [-70, -40, 40, 70].map(a => leaf(60, 100, 0.6 + n * 0.16, a)).join("") +
      (n > 3
        ? [
            [40, 96],
            [60, 104],
            [80, 95],
            [52, 86],
            [72, 84]
          ]
            .map(
              ([x, y]) =>
                d(
                  `M${x - 7} ${y - 6}Q${x} ${y - 11} ${x + 7} ${y - 6}Q${x + 6} ${y + 5} ${x} ${y + 9}Q${x - 6} ${y + 5} ${x - 7} ${y - 6}Z`,
                  "#c9302c"
                ) + l(`M${x - 4} ${y - 8}H${x + 4}`, G2, 3)
            )
            .join("")
        : n > 2
          ? [
              [44, 92],
              [76, 90]
            ]
              .map(([x, y]) => e(x, y, 5, 5, "#fff") + e(x, y, 2, 2, "#f2b632"))
              .join("")
          : ""),
    /** A pumpkin at stage `n`. */
    pumpkin: n =>
      l("M22 104Q50 88 98 102", G2, 4) +
      leaf(36, 98, 0.7 + n * 0.12, -20) +
      leaf(84, 98, 0.7 + n * 0.12, 25) +
      (n > 3
        ? e(60, 92, 28, 20, "#e8743b") + e(60, 92, 14, 20, "#f08c4a") + l("M60 73Q60 64 68 62", G2, 6)
        : n > 2
          ? e(60, 96, 11, 8, "#a9c94f")
          : "")
  };
  /** A plant's picture at its stage of growing, in its soil, with snow when it is winter. */
  function art(p, snow = false) {
    const n = stage(p),
      soil =
        d("M6 104Q60 88 114 104V124Q60 132 6 124Z", "#7a4f34") +
        d("M6 104Q60 90 114 104Q60 114 6 104Z", "#8f6243") +
        (snow ? e(28, 103, 16, 3.4, "#fff") + e(90, 105, 20, 3.6, "#fff") : "");
    return (
      soil +
      (!p
        ? ""
        : n === 0
          ? e(60, 101, 8, 4, "#5d3a24")
          : n === 1 && !["kale", "lettuce"].includes(p.k)
            ? l("M60 102V88", G2, 4) + leaf(60, 90, 0.45, -55) + leaf(60, 90, 0.45, 55)
            : grown[p.k](n))
    );
  }
  /** What is behind a bed in each season, 120 by 130: the sky, the sun, rain, leaves or snow. */
  const sky = when => {
    const back = { spring: "#d6f0ff", summer: "#bfe8ff", fall: "#ffe6c2", winter: "#dbe6f7" }[when],
      /** The same small thing in several places. */
      many = draw =>
        [
          [14, 20],
          [40, 44],
          [66, 16],
          [92, 40],
          [108, 66],
          [20, 72]
        ]
          .map(draw)
          .join("");
    return (
      `<rect width="120" height="130" rx="10" fill="${back}"/>` +
      {
        spring: many(([x, y]) => l(`M${x} ${y}l-4 9`, "#3f8fd0", 3)),
        summer: e(98, 22, 13, 13, "#ffcf4a"),
        fall: many(([x, y], i) => e(x, y, 5, 3, i % 2 ? "#d9541e" : "#b9780f", ` transform="rotate(${i * 40} ${x} ${y})"`)),
        winter: many(([x, y]) => e(x, y, 3, 3, "#ffffff"))
      }[when]
    );
  };
  /** The garden as it was left, or a new one. */
  const load = storage => {
    try {
      return clean(JSON.parse(storage.getItem(KEY) || "null"));
    } catch {
      return fresh();
    }
  };
  /** Keeps the garden on this device. Returns false when the browser won't. */
  const save = (storage, s) => {
    try {
      storage.setItem(KEY, JSON.stringify(clean(s)));
      return true;
    } catch {
      return false;
    }
  };
  return {
    plan,
    pace,
    sky,
    takeOut,
    weather,
    likes,
    KEY,
    PLOTS,
    kinds,
    find,
    season,
    speed,
    fresh,
    clean,
    visit,
    plant,
    water,
    ready,
    stage,
    words,
    pick,
    share,
    sell,
    away,
    art,
    dayOf,
    load,
    save
  };
})();
if (typeof module === "object" && module.exports) module.exports = myGarden;
