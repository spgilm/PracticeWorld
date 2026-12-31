/**
 * places-outdoors.js — Outdoor scenes (street, crossing, bus stop, park, garden, yard) for every time of day and season.
 * Pure: it returns SVG markup with no ids, remote images or player text. places-art.js wraps it in an <svg>.
 * Everything in front of the sky is drawn in daylight colors, then tinted for the hour. Lit windows, lamps and
 * headlights are added after the tint, so light always sits where a window or a lamp really is.
 */
const outdoorArt = (() => {
  "use strict";
  const repeat = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join("");
  /** An SVG rectangle; `r` rounds its corners and `more` adds attributes. */
  const rect = (x, y, w, h, color, r = 0, more = "") =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${color}"${more}/>`;
  const path = (d, color, more = "") => `<path d="${d}" fill="${color}"${more}/>`;
  /** An SVG line along path `d`, with round ends. */
  const line = (d, color, width, more = "") =>
    `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"${more}/>`;
  const circle = (cx, cy, r, color, more = "") => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${color}"${more}/>`;
  const oval = (cx, cy, rx, ry, color, more = "") => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${color}"${more}/>`;
  const at = (x, y, art, scale = 1) => `<g transform="translate(${x} ${y}) scale(${scale})">${art}</g>`;
  const see = v => ` opacity="${v}"`;
  const ink = "#1b2150",
    wood = "#ce6b25",
    teal = "#036d6a",
    paper = "#fff6df",
    gold = "#fdab41",
    snow = "#f3f8fb",
    lit = "#ffd98a";

  // ---- Color ----
  const bytes = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
  /** A color between `a` and `b`; `t` from 0 (all a) to 1 (all b). */
  const mix = (a, b, t) => {
    const x = bytes(a),
      y = bytes(b);
    return (
      "#" +
      x
        .map((v, i) =>
          Math.round(v + (y[i] - v) * t)
            .toString(16)
            .padStart(2, "0")
        )
        .join("")
    );
  };
  /** For each time of day: sky colors from top to bottom, hills, far buildings, and the tint for what is in front. */
  const hours = {
    morning: {
      sky: ["#73bbf5", "#b1d8ff", "#ffdbba"],
      hill: "#92bbeb",
      far: ["#6ea2d7", "#5391cc"],
      pane: "#cbedfe",
      tint: ["#fed2a1", 0.1]
    },
    day: { sky: ["#57cafc", "#96e1ff", "#d3f7f8"], hill: "#58c3e0", far: ["#28a0ca", "#098ab5"], pane: "#abeffd", tint: null },
    evening: { sky: ["#3d318f", "#bc4283", "#ffb27b"], hill: "#834792", far: ["#5c3f87", "#4b317b"], pane: lit, tint: ["#771b64", 0.26] },
    night: { sky: ["#0f0f42", "#1f2166", "#383f96"], hill: "#282d70", far: ["#212561", "#191d4e"], pane: lit, tint: ["#141255", 0.56] }
  };
  const hour = phase => hours[phase] || hours.day,
    dark = phase => phase === "evening" || phase === "night";
  /** Mixes every solid color in a piece of art toward the tint for this time of day. */
  function shade(art, phase) {
    const tint = hour(phase).tint;
    return tint ? art.replace(/(fill|stroke)="(#[0-9a-f]{6})"/g, (_, kind, color) => `${kind}="${mix(color, tint[0], tint[1])}"`) : art;
  }

  // ---- Far away ----
  function sky(phase) {
    const {
        sky: [top, middle, low]
      } = hour(phase),
      bands = 16,
      high = 17;
    let art =
      /** One band of the sky, a little lighter or darker than the one above. */
      repeat(bands, i => {
        const t = i / (bands - 1);
        return rect(0, i * high, 720, high + 1, t < 0.5 ? mix(top, middle, t * 2) : mix(middle, low, t * 2 - 1));
      }) + rect(0, bands * high, 720, 360 - bands * high, low);
    if (phase === "night")
      art +=
        repeat(44, i => circle((i * 149 + 31) % 720, ((i * 47) % 150) + 6, i % 5 ? 1.1 : 1.9, "#fff8d9", see(i % 3 ? 0.75 : 1))) +
        circle(548, 66, 62, "#dfe6fe", see(0.08)) +
        circle(548, 66, 46, "#dfe6fe", see(0.1)) +
        circle(548, 66, 32, "#f9efc6") +
        circle(538, 58, 6, "#e3d6a5") +
        circle(557, 76, 4.5, "#e3d6a5") +
        circle(560, 56, 3, "#e3d6a5");
    else {
      const [x, y, r, color] = { morning: [548, 120, 40, "#fff1c5"], evening: [548, 132, 46, "#fee0a2"] }[phase] || [
        548,
        74,
        40,
        "#fff3ca"
      ];
      art += circle(x, y, r * 2.3, color, see(0.14)) + circle(x, y, r * 1.55, color, see(0.22)) + circle(x, y, r, color);
    }
    return art;
  }
  /** The far city: hills and fourteen buildings with windows. Winter puts snow on the hills. */
  function skyline(phase, season, rows = 3) {
    const h = hour(phase),
      white = season === "winter" ? mix(h.hill, "#ffffff", dark(phase) ? 0.35 : 0.75) : null;
    return (
      path("M0 166L121 80L215 138L320 68L470 154L598 111L720 160V300H0Z", h.hill) +
      (white
        ? path(
            "M121 80L90 102L108 98L121 108L138 98L160 104ZM320 68L286 90L304 90L320 104L338 92L366 95ZM598 111L566 122L586 122L600 130L628 121Z",
            white
          )
        : "") +
      /** One far building, with rows of windows. */
      repeat(14, i => {
        const y = 95 + ((i * 41) % 87),
          x = i * 54 - 15;
        return (
          rect(x, y, 53, 300 - y, h.far[i % 2]) +
          (white ? rect(x, y - 3, 53, 5, white, 2) : "") +
          /** One column of windows. After dark only some are lit. */
          repeat(3, j =>
            repeat(rows, k => {
              const on = !dark(phase) || (i * 5 + j * 3 + k * 7) % 5 < (phase === "night" ? 2 : 3);
              return rect(
                x + 9 + j * 13,
                y + 12 + k * 24,
                7,
                14,
                on ? h.pane : mix(h.far[i % 2], "#000000", 0.22),
                1,
                dark(phase) ? "" : see(0.75)
              );
            })
          )
        );
      })
    );
  }

  // ---- Things ----
  const leaves = {
    spring: ["#11a268", "#4dc678", "#8dde8d"],
    summer: ["#097d61", "#0fa170", "#57c27c"],
    fall: ["#ca5008", "#e78014", "#feb301"],
    none: ["#0c7c74", "#1c9c7c", "#5fbb8e"]
  };
  /** A tree 218 high at size 1. y moves it down, so a small street tree still stands on the sidewalk. */
  function tree(x, season, size = 1, seed = 0, y = 0) {
    const trunk = path("M31 218L35 96H45L49 218Z", "#724c3b") + path("M41 96H45L49 218H42Z", "#5e3d2e");
    if (season === "winter")
      return at(
        x,
        y,
        trunk +
          line("M40 130L12 84M40 122L66 74M40 112L38 48M22 101L4 92M55 95L74 96M38 70L24 48M39 80L54 54", "#724c3b", 6) +
          line("M12 80L18 90M66 70L58 84M38 44L38 56M3 89L16 95M75 92L62 94", "#f3f8fb", 7) +
          oval(40, 217, 34, 7, snow),
        size
      );
    const [deep, mid, light] = leaves[season] || leaves.none;
    return at(
      x,
      y,
      trunk +
        oval(40, 72, 48, 62, deep) +
        oval(12, 92, 28, 32, deep) +
        oval(68, 94, 28, 32, deep) +
        oval(28, 58, 34, 44, mid) +
        oval(60, 78, 22, 28, mid, see(0.75)) +
        oval(22, 42, 18, 22, light, see(0.85)) +
        (season === "spring"
          ? repeat(13, i => circle(2 + ((i * 37 + seed * 11) % 78), 32 + ((i * 29) % 80), 4.5, i % 3 ? "#ffc0d6" : "#ffffff"))
          : "") +
        (season === "fall" ? repeat(7, i => circle(6 + ((i * 41 + seed * 7) % 70), 48 + ((i * 31) % 66), 4, "#993202", see(0.6))) : ""),
      size
    );
  }
  /** A street lamp at `x`. */
  const lamp = x =>
    at(
      x,
      150,
      rect(-2, 14, 5, 100, "#373f74", 2) +
        rect(-8, 112, 17, 6, "#373f74", 2) +
        line("M0 16Q0 4 14 4", "#373f74", 4) +
        rect(7, 3, 16, 9, "#373f74", 4)
    );
  /** The glow around a street lamp after dark. */
  const lampLight = x =>
    circle(x + 15, 163, 34, "#fee7aa", see(0.13)) +
    circle(x + 15, 163, 18, "#fee7aa", see(0.22)) +
    oval(x + 15, 163, 8, 5, "#fff3cf") +
    oval(x + 15, 270, 50, 9, "#fee7aa", see(0.16));
  const signs = [
    // Café cup, open book, apple, scissors, paw. Pictures instead of words, so every shop reads without reading.
    line("M66 21H76Q80 21 80 26Q80 31 74 31", ink, 3) +
      path("M50 17H69V28Q69 35 59 35Q50 35 50 28Z", ink) +
      line("M55 13Q53 10 55 7M62 13Q60 10 62 7", ink, 2),
    path("M46 12Q56 9 65 14V35Q56 30 46 33Z", "#da4e1c") + path("M84 12Q74 9 66 14V35Q74 30 84 33Z", "#a13412"),
    circle(60, 24, 10, "#da3927") + circle(69, 24, 10, "#da3927") + line("M65 15Q65 9 70 7", ink, 2.5) + oval(73, 11, 5, 3, "#319029"),
    line("M56 12L76 32M76 12L56 32", "#4d6593", 3.5) +
      `<circle cx="53" cy="34" r="4.5" fill="none" stroke="#4d6593" stroke-width="3"/><circle cx="79" cy="34" r="4.5" fill="none" stroke="#4d6593" stroke-width="3"/>`,
    oval(65, 28, 10, 8, "#845626") +
      circle(52, 20, 4, "#845626") +
      circle(60, 13, 4.4, "#845626") +
      circle(70, 13, 4.4, "#845626") +
      circle(78, 20, 4, "#845626"),
    // A house, a bus and a basketball, for the buildings of Walkable downtown.
    path("M45 24L66 9L87 24Z", "#b93c1b") +
      rect(51, 22, 30, 15, "#e07d1b") +
      rect(62, 26, 8, 11, "#793a22") +
      rect(54, 26, 6, 6, lit) +
      rect(73, 26, 6, 6, lit),
    rect(44, 11, 44, 21, "#036d6a", 5) +
      repeat(3, i => rect(48 + i * 11, 15, 8, 8, "#ffffff", 1)) +
      rect(81, 15, 5, 12, "#ffffff", 1) +
      circle(54, 33, 4, ink) +
      circle(77, 33, 4, ink),
    circle(66, 23, 13.5, "#e57015") + line("M66 9.5V36.5M52.5 23H79.5M57 13Q64 23 57 33M75 13Q68 23 75 33", "#833203", 1.8)
  ];
  const goods = [
    repeat(3, i => at(17 + i * 17, 103, rect(0, 0, 11, 12, i % 2 ? "#ffffff" : gold, 2) + line("M11 3Q16 6 11 9", ink, 1.5))),
    repeat(7, i => rect(16 + i * 7.5, 96 - (i % 3) * 3, 6, 20 + (i % 3) * 3, ["#da3927", "#f0b712", "#1c67d1", "#319029"][i % 4], 1)),
    repeat(8, i => circle(20 + (i % 4) * 14, 110 - Math.floor(i / 4) * 9, 6, ["#da3927", "#f09211", "#56aa29"][i % 3])) +
      rect(13, 114, 56, 5, wood),
    repeat(3, i => at(18 + i * 17, 92, rect(2, 8, 9, 16, ["#62dfff", "#feacc9", "#cfb0fd"][i], 3) + rect(4, 2, 5, 6, ink, 1))),
    at(
      20,
      92,
      path("M4 24Q0 8 14 8Q22 0 30 8Q40 10 38 24Z", "#db820c") +
        circle(10, 14, 1.8, ink) +
        circle(20, 14, 1.8, ink) +
        oval(15, 18, 3, 2, ink)
    ),
    path("M10 69H38Q36 92 18 104L10 106ZM74 69H46Q48 92 66 104L74 106Z", "#fd8564") +
      at(31, 96, rect(4, 12, 14, 12, "#e75e06", 2) + oval(11, 7, 9, 9, "#319029")),
    rect(16, 78, 52, 24, paper, 2) +
      line("M20 96H32V86H48V92H64", "#da3927", 2.5) +
      circle(32, 86, 2.4, ink) +
      circle(48, 92, 2.4, ink) +
      rect(14, 108, 56, 5, wood),
    circle(24, 110, 9, "#e57015") +
      circle(43, 110, 9, "#1c67d1") +
      circle(62, 110, 9, "#319029") +
      path("M34 78H52L49 92H37Z", gold) +
      rect(40, 92, 6, 6, gold)
  ];
  const walls = ["#087b74", "#e54e11", "#f6a219", "#5470a6", "#69a888"];
  /** One shop front with its awning and what it sells. Winter adds snow along the top and the sill. */
  function shop(i, winter, sells) {
    const wall = walls[i % 5],
      stripe = mix(wall, "#ffffff", 0.82),
      low = 134 - (i % 2) * 8;
    return (
      rect(0, 0, 132, low, wall) +
      rect(0, 0, 132, low, "#000000", 0, see(0.03)) +
      rect(-4, -6, 140, 11, mix(wall, "#000000", 0.28), 2) +
      rect(18, 7, 96, 33, paper, 4) +
      (sells.sign || signs[sells]) +
      // Awning, window with things for sale, door and step.
      repeat(8, j =>
        path(
          `M${j * 17.5 - 4} 46H${j * 17.5 + 13.5}L${j * 17.5 + 14.5} 61Q${j * 17.5 + 5.5} 69 ${j * 17.5 - 5} 61Z`,
          j % 2 ? stripe : mix(wall, "#000000", 0.12)
        )
      ) +
      rect(9, 68, 66, 52, "#c1f2fb", 2) +
      (sells.goods || goods[sells]) +
      rect(9, 68, 66, 52, "#ffffff", 2, see(0.1)) +
      line("M9 68H75V120H9ZM42 68V120", mix(wall, "#000000", 0.35), 3) +
      rect(84, 68, 38, low - 68, mix(wall, "#000000", 0.4), 2) +
      rect(90, 75, 26, 34, "#c1f2fb", 2) +
      circle(116, 118, 2.4, gold) +
      rect(80, low - 5, 46, 6, "#c1af92") +
      (winter
        ? path("M-5 -5Q0 -15 20 -13Q44 -19 66 -13Q96 -19 116 -13Q138 -14 137 -4Z", snow) +
          path("M-5 46Q30 39 66 43Q104 39 138 46L138 50H-5Z", snow)
        : "")
    );
  }
  const shopAt = i => [6 + i * 144, 101 + (i % 2) * 16];
  /** The sidewalk with the five shops on the far side of the road. */
  const shopRow = (winter, shops) =>
    rect(0, 224, 720, 70, winter ? "#e6edf2" : "#e1ceb0") +
    repeat(12, i => line(`M${i * 66 - 20} 230L${i * 66 - 44} 290`, winter ? "#bfe1f8" : "#ceb793", 2)) +
    repeat(5, i => at(...shopAt(i), shop(i, winter, shops[i])));
  /** A planter and two lamps on the shops' sidewalk. */
  const furniture = (season, y) =>
    at(
      196,
      y,
      rect(0, 0, 30, 22, "#985221", 4) +
        (season === "winter"
          ? oval(15, -1, 16, 6, snow)
          : repeat(6, i =>
              circle(
                3 + i * 5,
                -3 - (i % 2) * 4,
                5,
                season === "fall" ? ["#ea8413", "#da3927"][i % 2] : ["#ff9dc3", "#fed65d", "#c39bff"][i % 3]
              )
            ))
    ) +
    lamp(286) +
    lamp(430);
  /** Main Street for walking along the shops (ui-street.js): people are on the shops' sidewalk, and the road is in front of them. */
  function street(season, shops) {
    const winter = season === "winter";
    return (
      shopRow(winter, shops) +
      rect(0, 288, 720, 9, winter ? "#bbddf4" : "#bfab8f") +
      rect(0, 297, 720, 63, "#356190") +
      repeat(8, i => rect(i * 96 + 10, 326, 56, 6, "#ffe596", 3)) +
      (winter
        ? path("M0 297Q60 306 130 299T270 300T420 299T560 301T720 298V290H0Z", snow) +
          path("M0 360V350Q70 340 150 351T330 349T520 351T720 346V360Z", snow)
        : "") +
      furniture(season, 258)
    );
  }
  /**
   * The road, and in front of it the sidewalk nearest to us. People in a picture stand there, so nobody stands in the road.
   * @param {boolean} winter
   * @param {number} from Where the road starts. It ends at 310.
   * @param {boolean} dashes The line down the middle.
   */
  function roadside(winter, from, dashes = true) {
    const edge = winter ? "#bbddf4" : "#bfab8f";
    return (
      rect(0, from - 6, 720, 6, edge) +
      rect(0, from, 720, 310 - from, "#356190") +
      (dashes ? repeat(8, i => rect(i * 96 + 10, Math.round((from + 310) / 2) - 2, 56, 4, "#ffe596", 2)) : "") +
      (winter
        ? path(
            `M0 ${from}Q60 ${from + 7} 130 ${from + 2}T270 ${from + 3}T420 ${from + 2}T560 ${from + 4}T720 ${from + 1}V${from - 6}H0Z`,
            snow
          )
        : "") +
      rect(0, 310, 720, 8, edge) +
      rect(0, 318, 720, 42, winter ? "#e6edf2" : "#e1ceb0") +
      repeat(9, i => line(`M${i * 90 - 4} 318L${i * 90 - 42} 360`, winter ? "#bfe1f8" : "#ceb793", 2))
    );
  }
  /** A car from the side, 118 long and 42 high. */
  const car = color =>
    path("M5 31Q2 20 15 18L29 16Q40 2 56 2H76Q90 2 100 15L111 19Q118 21 116 32H5Z", color) +
    path("M35 16Q44 6 56 6H63V16ZM67 6H76Q86 7 93 16H67Z", "#b8f2ff") +
    rect(5, 27, 111, 3, "#000000", 0, see(0.16)) +
    line("M65 6V30", mix(color, "#000000", 0.25), 1.4) +
    circle(29, 33, 9, ink) +
    circle(29, 33, 3.6, "#b1dbee") +
    circle(93, 33, 9, ink) +
    circle(93, 33, 3.6, "#b1dbee") +
    rect(111, 21, 6, 5, "#ffe9b1", 2) +
    rect(3, 21, 5, 5, "#da3927", 2);
  const mainStreet = (season, shops) => shopRow(season === "winter", shops) + roadside(season === "winter", 266) + furniture(season, 238);
  /** Long tables on the closed road, leaving an aisle between them. */
  function blockParty(season, shops) {
    /** An outdoor café table with a cloth of color `cloth`, and five plates with cups on it. */
    const table = cloth =>
      rect(14, 0, 10, 38, wood, 2) +
      rect(260, 0, 10, 38, wood, 2) +
      rect(0, -6, 284, 26, cloth, 4) +
      rect(0, -10, 284, 10, paper, 4) +
      repeat(5, i => at(18 + i * 54, -10, oval(0, 0, 15, 4, "#c4e7ff") + rect(18, -16, 11, 17, gold, 3)));
    return mainStreet(season, shops) + at(16, 270, table(teal)) + at(420, 270, table("#c82a1d"));
  }
  /** Lights hang in a shallow curve above the guests, lit even after dark. */
  const partyLights =
    line("M0 16Q360 108 720 16", ink, 4) +
    repeat(15, i => {
      const t = (i + 0.5) / 15,
        x = 720 * t,
        y = 16 + 184 * t * (1 - t);
      return at(x, y, rect(-4, -2, 8, 12, ink, 2) + circle(0, 14, 9, [lit, "#fff6df", "#ffac93"][i % 3]));
    });
  /** A corner with a painted crossing. */
  const crossing = (season, shops) =>
    shopRow(season === "winter", shops) +
    roadside(season === "winter", 252, false) +
    repeat(5, i => path(`M${222 - i * 7} ${256 + i * 11}H${446 + i * 7}L${449 + i * 7} ${262 + i * 11}H${219 - i * 7}Z`, "#f4f4ee")) +
    furniture(season, 226);
  /** The lit hand on the signal. It keeps its color at night. */
  const wait = at(
    -50,
    0,
    rect(598, 86, 17, 15, "#ff8f3f", 5) +
      repeat(4, i => rect(598 + i * 4.4, 73 + (i % 3 ? 0 : 2), 3.6, 17, "#ff8f3f", 1.8)) +
      line("M597 95L592 89", "#ff8f3f", 3.8)
  );
  /** Keep the signal above the night tint. In practice it is large enough to read on a phone. */
  function signal(state) {
    const person = state?.walk ? "#fffef2" : "#2b5e8d";
    const face =
      rect(526, 62, 60, 92, ink, 9) +
      rect(532, 68, 48, 38, "#141647", 5) +
      rect(532, 110, 48, 38, "#141647", 5) +
      circle(557, 116, 3.6, person) +
      line("M557 121L555 131L549 142M555 131L563 141M557 122L549 128M557 122L564 129", person, 3.4) +
      (state?.walk ? "" : wait);
    if (!state) return face;
    return (
      '<g transform="translate(556 10) scale(1.8) translate(-556 -62)">' +
      face +
      "</g>" +
      rect(531, 193, 50, 60, ink, 9) +
      circle(556, 223, 19, gold) +
      circle(556, 223, 13, paper)
    );
  }
  /** A stopped car in ordinary stories. In practice the car appears only in its own round. */
  function trafficAtCorner(state) {
    if (!state) return `<g transform="translate(704 262) scale(-1.12 1.12)">${car("#e54e11")}</g>`;
    if (state.car === "none") return "";
    const turning = state.car === "turning";
    return (
      at(turning ? 10 : 34, 248, car("#e54e11"), 1.38) +
      (turning
        ? line("M46 225Q46 193 80 193H142M121 173L142 193L121 213", ink, 16) +
          line("M46 225Q46 193 80 193H142M121 173L142 193L121 213", gold, 8)
        : line("M207 250L192 306", paper, 8))
    );
  }
  /** What stands in front of the street's trees. */
  const nearby = {
    pickup: () => at(424, 212, car("#0a80b8"), 2.35),
    crossing: state => trafficAtCorner(state) + rect(551, 128, 9, 196, "#373f74", 3)
  };
  const theBus =
    rect(383, 112, 312, 136, teal, 22) +
    rect(383, 186, 312, 16, gold) +
    rect(395, 120, 180, 12, "#045250", 5) +
    repeat(5, i => rect(401 + i * 50, 137, 42, 42, "#b8f2ff", 5)) +
    rect(652, 134, 36, 96, "#b8f2ff", 6) +
    rect(668, 134, 4, 96, "#045250") +
    circle(444, 248, 25, "#24295c") +
    circle(444, 248, 10, "#83b5d5") +
    circle(612, 248, 25, "#24295c") +
    circle(612, 248, 10, "#83b5d5") +
    rect(380, 214, 12, 14, "#ffe9b1", 4);
  /** How far down the bus stands on the road. */
  const BUS = 32;
  /** The bus stop on our side of the road. `here` is whether the bus has come: a story about a late bus shows an empty road. */
  function busStop(season, here = true) {
    const winter = season === "winter";
    return (
      rect(0, 224, 720, 24, winter ? "#e6edf2" : "#e1ceb0") +
      (here ? "" : tree(470, season, 0.62, 1, 104) + tree(628, season, 0.5, 2, 130)) +
      roadside(winter, 246) +
      (here ? at(0, BUS, theBus + (winter ? path("M392 113Q470 100 540 106T690 114Z", snow) : "")) : "") +
      // Shelter with a bench and a route map.
      rect(54, 88, 214, 208, "#84e4fb", 0, see(0.72)) +
      rect(212, 122, 40, 58, paper, 3) +
      line("M219 136H232V152H245M219 166H245", "#e54e11", 3) +
      circle(232, 144, 3.5, teal) +
      rect(76, 264, 120, 10, wood, 3) +
      rect(86, 274, 6, 46, ink) +
      rect(180, 274, 6, 46, ink) +
      rect(42, 72, 238, 16, ink, 4) +
      repeat(3, i => rect(50 + 104 * i, 86, 9, 238, ink)) +
      (winter ? path("M40 74Q80 58 160 64T284 74Z", snow) : "") +
      rect(300, 94, 8, 230, "#5d94ad") +
      rect(284, 82, 40, 34, "#036ec2", 6) +
      rect(292, 90, 24, 14, "#ffffff", 3) +
      circle(298, 108, 2.6, "#ffffff") +
      circle(310, 108, 2.6, "#ffffff")
    );
  }
  /** A snowman at x, y. */
  const snowman = (x, y) =>
    at(
      x,
      y,
      oval(30, 92, 34, 7, "#b1daf7") +
        circle(30, 72, 24, "#ffffff") +
        circle(30, 36, 17, "#ffffff") +
        circle(24, 32, 2.4, ink) +
        circle(36, 32, 2.4, ink) +
        path("M30 36L46 40L30 41Z", "#f37b0c") +
        line("M23 44Q30 49 37 44", ink, 2) +
        circle(30, 64, 2.6, ink) +
        circle(30, 76, 2.6, ink) +
        line("M8 66L-10 52M52 66L70 50", "#724c3b", 3.5) +
        rect(17, 50, 27, 7, "#da3927", 3) +
        rect(36, 54, 8, 18, "#da3927", 3) +
        rect(16, 14, 28, 8, ink, 2) +
        rect(20, -2, 20, 18, ink, 2)
    );
  /** The park, drawn for the season. */
  function park(season) {
    const winter = season === "winter",
      grass = winter
        ? ["#ceedff", "#eef4f8"]
        : season === "fall"
          ? ["#b09909", "#899d2c"]
          : season === "spring"
            ? ["#4ebb69", "#31ae5e"]
            : ["#43a083", "#329771"];
    return (
      path("M0 205Q147 150 336 216Q553 160 720 208V300H0Z", grass[0]) +
      path("M0 262Q190 232 380 262T720 252V360H0Z", grass[1]) +
      path("M234 360Q469 281 311 219Q541 285 444 360Z", winter ? "#cfd3d4" : "#f1c282") +
      // Pond with a duck, a bench and a drinking fountain.
      oval(596, 262, 86, 20, winter ? "#a9e3fe" : "#48bce4") +
      oval(590, 259, 60, 11, winter ? "#cceefe" : "#41d4fe") +
      (winter
        ? ""
        : at(
            570,
            240,
            oval(16, 14, 15, 8, "#fff6df") + circle(30, 5, 7, "#fff6df") + path("M35 4L45 7L35 9Z", "#f37b0c") + circle(32, 3, 1.4, ink)
          )) +
      rect(30, 216, 165, 32, wood, 5) +
      rect(30, 230, 165, 4, "#ab5827") +
      rect(24, 256, 178, 10, wood, 3) +
      rect(43, 264, 8, 30, ink) +
      rect(172, 264, 8, 30, ink) +
      (winter ? path("M22 257Q80 244 204 257Z", snow) + path("M28 217Q100 206 197 217Z", snow) : "") +
      (season === "spring"
        ? repeat(16, i =>
            at(
              20 + ((i * 83) % 680),
              300 + ((i * 17) % 46),
              line("M0 0V9", "#0e8535", 2) + circle(0, -2, 4.5, ["#fe6b9a", "#fed65d", "#bb80ff"][i % 3])
            )
          )
        : "")
    );
  }
  /** The community garden: raised beds and a shed, with pumpkins in fall and sunflowers in spring and summer. */
  function garden(season) {
    const winter = season === "winter",
      grass = winter ? "#eef4f8" : season === "fall" ? "#90a343" : "#6da654",
      leaf = ["#319029", "#4cab2a"];
    return (
      rect(0, 212, 720, 148, grass) +
      repeat(16, i => rect(i * 46 + 6, 166, 16, 70, "#f7e3b7", 4) + (winter ? oval(i * 46 + 14, 166, 10, 4, snow) : "")) +
      rect(0, 182, 720, 8, "#e3c78a") +
      rect(0, 214, 720, 8, "#e3c78a") +
      path("M250 360Q300 300 330 236H390Q420 300 470 360Z", winter ? "#d5d9da" : "#d9a256") +
      at(
        560,
        70,
        rect(0, 60, 140, 112, "#ac512a", 4) +
          repeat(4, i => rect(0, 76 + i * 24, 140, 2, "#964623")) +
          path("M-12 66L70 10L152 66Z", "#653625") +
          rect(52, 104, 38, 68, "#793a22", 3) +
          circle(84, 140, 2.6, gold) +
          rect(16, 86, 26, 24, "#c1f2fb", 3) +
          rect(100, 86, 26, 24, "#c1f2fb", 3) +
          (winter ? path("M-16 68L70 4L156 68L146 66L70 18L-4 66Z", snow) : "")
      ) +
      (winter
        ? ""
        : season === "fall"
          ? repeat(3, i =>
              at(40 + i * 58, 206, oval(20, 18, 22, 17, "#e16d0e") + oval(20, 18, 10, 17, "#f48717") + rect(18, -4, 5, 8, "#3e7f1f", 2))
            )
          : /** Spring and summer: three sunflowers along the back. */
            repeat(3, i =>
              at(
                34 + i * 62,
                96,
                rect(9, 30, 6, 120, "#3e7f1f") +
                  oval(24, 90, 14, 6, "#499127") +
                  repeat(10, j => {
                    const x = (12 + Math.cos(j * 0.63) * 20).toFixed(1),
                      y = (22 + Math.sin(j * 0.63) * 20).toFixed(1);
                    return oval(x, y, 9, 5, "#f7c20d", ` transform="rotate(${j * 36} ${x} ${y})"`);
                  }) +
                  circle(12, 22, 12, "#844404")
              )
            )) +
      [
        [12, 262],
        [478, 262]
      ]
        /** A raised bed. Outside winter it has plants in it. */
        .map(([x, y]) =>
          at(
            x,
            y,
            rect(0, 0, 230, 58, wood, 6) +
              rect(0, 28, 230, 3, "#ab5827") +
              rect(8, -10, 214, 18, winter ? snow : "#654127", 8) +
              (winter
                ? ""
                : repeat(
                    7,
                    /** A row of leafy plants in a bed. */
                    i =>
                      circle(22 + i * 31, -16, 13, leaf[i % 2]) +
                      circle(
                        28 + i * 31,
                        -8,
                        5,
                        season === "spring" ? ["#fe6b9a", "#ffffff", "#bb80ff"][i % 3] : i % 3 === 0 ? "#e1412f" : "#f0b712"
                      )
                  ))
          )
        )
        .join("") +
      (winter ? snowman(96, 170) : "")
    );
  }
  /** A yard with lawn and hedge in the season’s colors. */
  function yard(season) {
    const winter = season === "winter",
      hedge = winter ? ["#7dae9e", "#96bfb0"] : season === "fall" ? ["#b85b05", "#d07603"] : ["#198030", "#299038"],
      lawn = winter ? ["#eaf1f6", "#f5f9fb"] : season === "fall" ? ["#a4ae18", "#b2bb2c"] : ["#69b73e", "#77c34a"];
    return (
      rect(0, 40, 720, 190, "#e5c083") +
      repeat(9, i => rect(0, 52 + i * 20, 720, 3, "#d4aa68")) +
      rect(0, 30, 720, 16, "#8a4727") +
      (winter ? path("M0 34Q120 16 260 28T520 26T720 32V44H0Z", snow) : "") +
      rect(80, 80, 120, 90, "#c1f2fb", 4) +
      line("M140 80V170M80 125H200", "#95673c", 4) +
      rect(74, 74, 132, 9, "#95673c", 2) +
      rect(72, 168, 136, 9, "#95673c", 2) +
      rect(520, 70, 110, 150, "#8a4727", 4) +
      rect(540, 90, 70, 44, "#a2562f", 3) +
      circle(616, 150, 4, gold) +
      repeat(18, i => circle(20 + i * 41, 214, 30, hedge[i % 2])) +
      (winter ? repeat(18, i => oval(20 + i * 41, 190, 24, 8, snow)) : "") +
      rect(0, 226, 720, 134, lawn[0]) +
      repeat(8, i => rect(i * 90, 226, 45, 134, lawn[1])) +
      at(
        40,
        250,
        rect(0, 40, 110, 40, "#ca2619", 8) +
          rect(6, 30, 98, 14, "#b90802", 6) +
          circle(16, 86, 13, "#24295c") +
          circle(16, 86, 5, "#b1dbee") +
          circle(94, 86, 13, "#24295c") +
          circle(94, 86, 5, "#b1dbee") +
          path("M100 40L150 -40L158 -36L110 44Z", "#555555")
      ) +
      at(
        600,
        236,
        path("M0 30H100L84 74H16Z", "#2484ab") +
          circle(50, 86, 12, "#24295c") +
          repeat(6, i => circle(14 + i * 15, 24 - (i % 2) * 6, 10, winter ? snow : ["#d66d04", "#df9717", "#c14a0d"][i % 3])) +
          rect(96, 40, 46, 6, "#555555")
      ) +
      at(470, 180, rect(0, 0, 6, 130, "#985221") + repeat(6, i => rect(-14 + i * 6, 128, 4, 22, "#777777")))
    );
  }

  // ---- Light and weather ----
  function lights(kind, phase, shops) {
    if (!dark(phase)) return "";
    const glow = phase === "night" ? 0.95 : 0.8;
    if (alongShops(kind))
      return (
        /** Light from five shop windows after dark. */
        repeat(5, i => {
          const [x, y] = shopAt(i);
          return (
            at(
              x,
              y,
              rect(10.5, 69.5, 30, 49, lit, 1, see(glow * 0.72)) +
                rect(43.5, 69.5, 30, 49, lit, 1, see(glow * 0.72)) +
                rect(90, 75, 26, 34, lit, 2, see(glow)) +
                goodsShadow(shops[i])
            ) + path(`M${x + 6} 240H${x + 78}L${x + 92} 276H${x - 8}Z`, lit, see(0.2))
          );
        }) +
        lampLight(286) +
        lampLight(430)
      );
    if (kind === "bus" || kind === "stop")
      return (
        (kind === "bus"
          ? at(
              0,
              BUS,
              repeat(5, i => rect(401 + i * 50, 137, 42, 42, lit, 5, see(glow))) +
                rect(652, 134, 16, 96, lit, 5, see(glow * 0.8)) +
                rect(672, 134, 16, 96, lit, 5, see(glow * 0.8)) +
                path("M382 214L250 250V286L382 228Z", "#ffe9b1", see(0.2)) +
                rect(380, 214, 12, 14, "#fff6d8", 4)
            )
          : "") +
        rect(62, 90, 196, 190, "#fff0c0", 0, see(0.13)) +
        rect(212, 122, 40, 58, paper, 3, see(0.75))
      );
    if (kind === "garden")
      return (
        at(560, 70, rect(16, 86, 26, 24, lit, 3, see(glow)) + rect(100, 86, 26, 24, lit, 3, see(glow))) +
        repeat(
          9,
          i =>
            circle(260 + i * 26, 150 + Math.sin(i * 0.8) * 8, 4, "#fee7aa") +
            circle(260 + i * 26, 150 + Math.sin(i * 0.8) * 8, 9, "#fee7aa", see(0.2))
        )
      );
    if (kind === "yard") return rect(82, 83, 56, 85, lit, 2, see(glow)) + rect(142, 83, 56, 85, lit, 2, see(glow));
    return lampLight(226).replace(/270/g, "286");
  }
  /** Things in a lit window show as soft shapes. */
  const goodsShadow = i => `<g opacity=".55">${i.goods || goods[i]}</g>`;
  /** Snow in winter and falling leaves in fall. Other seasons have none. */
  function weather(season, phase) {
    if (season === "winter")
      return `<g class="anim-snow">${repeat(46, i => circle((i * 71 + 13) % 720, (i * 53) % 352, i % 4 ? 1.9 : 3, "#ffffff", see(phase === "night" ? 0.8 : 0.95)))}</g>`;
    if (season === "fall")
      /** Leaves on the ground in fall. */
      return repeat(20, i =>
        oval(
          (i * 83) % 720,
          300 + ((i * 17) % 54),
          6,
          3.4,
          ["#e16d0e", "#d0300e", "#e89f10"][i % 3],
          ` transform="rotate(${(i * 47) % 180} ${(i * 83) % 720} ${300 + ((i * 17) % 54)})"`
        )
      );
    return "";
  }
  /** Clouds drifting across the sky: white by day, peach in the evening, blue-gray at night. */
  function clouds(phase) {
    const cloud = "M0 60Q14 40 34 50Q48 32 68 46Q88 44 86 62Z",
      color = phase === "night" ? "#4e70bc" : phase === "evening" ? "#fec3a7" : "#ffffff";
    return `<g class="anim-drift">${at(20, -6, path(cloud, color, see(0.75)), 1.15)}${at(260, 22, path(cloud, color, see(0.55)), 0.9)}</g>`;
  }
  /** A car that passes on the road, behind the people. */
  const traffic = (kind, phase) =>
    kind !== "street"
      ? ""
      : `<g class="anim-pass">${at(0, 264, shade(car("#3491c7"), phase) + (dark(phase) ? path("M116 22L176 14V40L116 28Z", "#ffe9b1", see(0.25)) + rect(111, 21, 6, 5, "#fff3c0", 2) : ""))}</g>`;
  /** Gray clouds over what is far away. */
  const grayed = rect(0, 0, 720, 300, "#3e719c", 0, see(0.62));
  const rain =
    rect(0, 0, 720, 360, "#454e85", 0, see(0.2)) +
    repeat(5, i => oval(70 + i * 150, 338 + (i % 2) * 10, 46, 5, "#6aaddd", see(0.55))) +
    line(Array.from({ length: 70 }, (_, i) => `M${(i * 83 + 17) % 720} ${(i * 61) % 340}l-5 17`).join(""), "#d2edfe", 1.8, see(0.62));
  const fronts = {
    street: mainStreet,
    blockparty: blockParty,
    crossing,
    pickup: mainStreet,
    bus: busStop,
    stop: season => busStop(season, false),
    park,
    garden,
    yard
  };
  /** Scenes with the five shops behind the road. */
  const alongShops = kind => ["street", "blockparty", "crossing", "pickup"].includes(kind);
  /**
   * A whole outdoor scene, 720 by 360.
   * @param {string} kind street, blockparty, crossing, pickup, bus (it has come), stop (it hasn't), park, garden or yard.
   * @param {string} phase morning, day, evening or night.
   * @param {string} season winter, spring, summer, fall, rain (a summer day with a storm) or none.
   * @param {string} extra Art for things the town has gained, drawn in front of the shops.
   * @param {number[]} shops What each of the five buildings on the street is; see `shopKinds`.
   * @param {object} [corner] Optional crossing practice signal, people and traffic.
   */
  function draw(kind, phase = "day", season = "none", extra = "", shops = [0, 1, 2, 3, 4], corner) {
    const wet = season === "rain";
    if (wet) season = "summer";
    const trees = alongShops(kind)
      ? tree(120, season, 0.62, 1, kind === "crossing" ? 110 : 124) + tree(552, season, 0.62, 2, kind === "crossing" ? 110 : 124)
      : kind === "park"
        ? tree(24, season, 1.02, 1) + tree(224, season, 0.8, 3) + tree(632, season, 1.02, 2) + lamp(226)
        : "";
    // Shops hide the lower windows of the city behind them, so those are not drawn.
    return (
      '<g class="scene-sky">' +
      sky(phase) +
      clouds(phase) +
      skyline(phase, season, alongShops(kind) || kind === "yard" ? 1 : 3) +
      (wet ? grayed : "") +
      "</g>" +
      shade(fronts[kind](season, shops) + extra + trees, phase) +
      lights(kind, phase, shops) +
      shade(nearby[kind]?.(corner) || "", phase) +
      (kind === "crossing" ? signal(corner) : "") +
      (kind === "blockparty" ? partyLights : "") +
      traffic(kind, phase) +
      (wet ? rain : weather(season, phase))
    );
  }
  /** The street in layers, for walking along it (ui-street.js): what is far away, and one block of shops. */
  const layers = (phase = "day", season = "none", shops = [0, 1, 2, 3, 4]) => ({
    far: sky(phase) + clouds(phase),
    hills: skyline(phase, season, 1),
    near:
      shade(street(season, shops) + tree(120, season, 0.62, 1, 136) + tree(552, season, 0.62, 2, 136), phase) +
      lights("street", phase, shops)
  });
  /** The view through a window indoors. */
  const view = (phase = "day", season = "none") => sky(phase) + skyline(phase, season) + (season === "rain" ? grayed + rain : "");
  const shopKinds = Object.freeze({ cafe: 0, library: 1, store: 2, salon: 3, pets: 4, home: 5, bus: 6, center: 7 });
  return { draw, layers, view, mix, shade, shopKinds, signs, kinds: Object.keys(fronts), hours: Object.keys(hours) };
})();
if (typeof module === "object" && module.exports) module.exports = outdoorArt;
