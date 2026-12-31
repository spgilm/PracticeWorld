/**
 * town-banner.js — The town at the top of Home, drawn like a poster: bold shapes, few colors and one light. It follows the hour and
 * the season. Pure: it returns SVG markup, 720 by 360, without ids or player text. The people are added by sceneWithPeople.
 * The pictures of the activities have the same look (src/posters/). How to draw in it: docs/STYLE_GUIDE.md#posters
 */
const townBanner = (() => {
  "use strict";
  /** For each time of day: two bands of sky, the sun or moon (x, y, size, color), two rows of hills, the windows and the ground. */
  const hours = {
    morning: {
      sky: ["#6fc0ea", "#bfe5f6"],
      sun: [560, 120, 60, "#fff0b8"],
      hills: ["#7fb8d8", "#4d93bd"],
      pane: "#dff4fb",
      ground: "#f3e2c8"
    },
    day: { sky: ["#2f8fd0", "#5cb4e6"], sun: [566, 84, 44, "#ffe38a"], hills: ["#5bb08c", "#2f8f6b"], pane: "#cdeef8", ground: "#f3e2c8" },
    evening: {
      sky: ["#f0683f", "#ff9b5e"],
      sun: [560, 124, 80, "#ffd361"],
      hills: ["#c9507a", "#8f3b78"],
      pane: "#ffe7a3",
      ground: "#f3d0b0"
    },
    night: { sky: ["#141f52", "#1f3277"], sun: [570, 74, 34, "#fff0b8"], hills: ["#36488f", "#2a3a7c"], pane: "#ffe08a", ground: "#5b6aa8" }
  };
  const hour = phase => hours[phase] || hours.day;
  /** The five shops: where each starts, how high it is, its wall in light and shade, the two colors of its awning, and its sign. */
  const shops = [
    [6, 150, "#f7c548", "#cf9317", "#e5432f", "cup"],
    [150, 186, "#2f86c9", "#1d5f99", "#ffcf4a", "book"],
    [294, 142, "#ef6a4c", "#bd4128", "#1fa39a", "apple"],
    [438, 172, "#37a88f", "#1f7a67", "#f0523d", "paw"],
    [582, 152, "#8a63c4", "#5f3d97", "#ffcf4a", "scissors"]
  ];
  const WIDE = 134,
    /** A picture for each sign, so nobody has to read which shop it is. */
    signs = {
      cup: '<path d="M-9-7h15v8q0 8-7.5 8t-7.5-8zM6-4h4q3 5-4 7" fill="none" stroke="#7d3b1a" stroke-width="3.5"/>',
      book: '<path d="M0-6q-6-4-11-2v14q6-2 11 2 5-4 11-2V-8q-5-2-11 2zM0-6V8" fill="none" stroke="#1c5fa8" stroke-width="3.5" stroke-linejoin="round"/>',
      apple:
        '<path d="M0-4q-9-6-9 3t9 9q9 0 9-9t-9-3z" fill="#e5432f"/><path d="M0-5q0-5 5-6" fill="none" stroke="#2f8f5b" stroke-width="3"/>',
      paw: '<g fill="#5b3a8e"><ellipse cy="4" rx="7" ry="5.5"/><circle cx="-8" cy="-2" r="3"/><circle cx="-3" cy="-7" r="3"/><circle cx="3" cy="-7" r="3"/><circle cx="8" cy="-2" r="3"/></g>',
      scissors:
        '<path d="M-8-9L6 6M8-9L-6 6" stroke="#1b2150" stroke-width="3" stroke-linecap="round"/><g fill="none" stroke="#1b2150" stroke-width="3"><circle cx="-7" cy="8" r="3.5"/><circle cx="7" cy="8" r="3.5"/></g>'
    };
  const path = (d, color) => `<path d="${d}" fill="${color}"/>`,
    rect = (x, y, w, h, color, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}"${r ? ` rx="${r}"` : ""} fill="${color}"/>`;
  /** Walls and trees are darker at night, so the lit windows stand out. */
  const dim = (color, phase) => {
    if (phase !== "night") return color;
    const night = [27, 33, 90],
      parts = [1, 3, 5].map((at, i) => Math.round(parseInt(color.slice(at, at + 2), 16) * 0.55 + night[i] * 0.45));
    return "#" + parts.map(v => v.toString(16).padStart(2, "0")).join("");
  };
  /** One shop: the wall with a shaded side, four windows, a door, the awning, and the sign over it. In winter there is snow on the roof. */
  function shop([x, high, wall, shade, awning, sign], phase, season) {
    const top = 250 - high,
      { pane } = hour(phase),
      part = WIDE / 6,
      c = color => dim(color, phase);
    let stripes = "";
    // Six stripes with a round end, in turn the shop's color and white.
    for (let i = 0; i < 6; i++)
      stripes += `<path d="M${x + i * part} 190h${part}v18a${part / 2} ${part / 2} 0 0 1 ${-part} 0z" fill="${c(i % 2 ? "#ffffff" : awning)}"/>`;
    return (
      rect(x, top, WIDE, high, c(wall)) +
      rect(x + 96, top, WIDE - 96, high, c(shade)) +
      rect(x - 5, top - 10, WIDE + 10, 14, c(shade)) +
      (season === "winter"
        ? `<path d="M${x - 7} ${top - 8}q6-12 ${WIDE / 2 + 7}-12t${WIDE / 2 + 7} 12v5h${-WIDE - 14}z" fill="${c("#ffffff")}"/>`
        : "") +
      rect(x + 21, top + 20, 32, Math.max(22, high - 128), pane, 4) +
      rect(x + 76, top + 20, 32, Math.max(22, high - 128), pane, 4) +
      rect(x + 8, 212, 70, 32, pane) +
      rect(x + 90, 210, 32, 40, c("#1b2150")) +
      stripes +
      `<g transform="translate(${x + WIDE / 2} 172)"><circle r="19" fill="#fff"/>${signs[sign]}</g>`
    );
  }
  /** A round street tree. It has blossom in spring, orange leaves in fall and only snow on its branches in winter. */
  function tree(x, phase, season) {
    const [light, dark] = { spring: ["#f7a8c4", "#e0789f"], fall: ["#f28b2f", "#cf6414"], winter: ["#eaf3fb", "#c5d8ea"] }[season] || [
      "#4db36a",
      "#2b8450"
    ];
    return (
      rect(x - 5, 176, 10, 86, dim("#6f3818", phase)) +
      `<circle cx="${x}" cy="158" r="33" fill="${dim(light, phase)}"/>` +
      path(`M${x + 4} 125.300A33 33 0 0 1 ${x + 10} 189.500Q${x + 24} 156 ${x + 4} 125.300Z`, dim(dark, phase))
    );
  }
  /** Stars, always in the same places. */
  const stars = [40, 118, 196, 268, 344, 422, 500, 640, 696]
    .map((x, i) => `<circle cx="${x}" cy="${18 + ((i * 37) % 62)}" r="${i % 3 ? 2 : 3}" fill="#fff0b8"/>`)
    .join("");
  /** Snow that drifts, or rain. Snow stays still for someone who asked for less motion (07-pictures-lead.css). */
  function falling(season) {
    if (season === "winter")
      return `<g class="anim-snow" fill="#fff">${Array.from({ length: 26 }, (_, i) => `<circle cx="${(i * 113 + 20) % 720}" cy="${(i * 61) % 300}" r="${i % 3 ? 3 : 4.5}"/>`).join("")}</g>`;
    if (season === "rain")
      return `<path d="${Array.from({ length: 24 }, (_, i) => `M${(i * 97 + 30) % 720} ${(i * 53) % 280}l-7 22`).join("")}" stroke="#d6ecf8" stroke-width="3" stroke-linecap="round" fill="none"/>`;
    return "";
  }
  /**
   * The whole banner.
   * @param {string} phase morning, day, evening or night.
   * @param {string} season winter, spring, summer, fall, rain or none.
   */
  function draw(phase = "day", season = "none") {
    const h = hour(phase),
      [x, y, size, glow] = h.sun,
      snow = season === "winter",
      ground = snow ? dim("#f4f9fd", phase) : h.ground;
    return (
      rect(0, 0, 720, 360, h.sky[1]) +
      path("M0 0H720V88Q540 132 360 98T0 114Z", h.sky[0]) +
      (phase === "night" ? stars : "") +
      `<circle cx="${x}" cy="${y}" r="${size}" fill="${glow}"/>` +
      // The moon is a crescent: the sky's color lies over a part of it.
      (phase === "night" ? `<circle cx="${x - 13}" cy="${y - 8}" r="${size - 4}" fill="${h.sky[0]}"/>` : "") +
      path("M0 176Q162 120 324 168T720 140V262H0Z", h.hills[0]) +
      path("M0 206Q200 166 396 202T720 186V262H0Z", h.hills[1]) +
      shops.map(s => shop(s, phase, season)).join("") +
      rect(0, 250, 720, 40, ground) +
      rect(0, 286, 720, 8, dim("#c9a77f", phase)) +
      [145, 577].map(at => tree(at, phase, season)).join("") +
      rect(0, 294, 720, 66, "#33375e") +
      `<path d="M10 330h70M130 330h70M250 330h70M370 330h70M490 330h70M610 330h70" stroke="#ffd361" stroke-width="8"/>` +
      falling(season)
    );
  }
  /** Where three people stand, as [x, y, size]: close enough to see their faces. */
  const spots = Object.freeze([
    [176, 112, 0.58],
    [290, 118, 0.57],
    [406, 118, 0.57]
  ]);
  return { draw, spots, sky: phase => hour(phase).sky[0], hours: Object.keys(hours) };
})();
if (typeof module === "object" && module.exports) module.exports = townBanner;
