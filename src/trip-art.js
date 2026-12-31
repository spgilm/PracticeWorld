/**
 * trip-art.js — What the newer picture trips draw with: plain shapes in the same colors, a room with its floor, a chair, headphones,
 * speech bubbles that fit their words and one big phone. Every function returns a piece of SVG text, in a picture of 720 by 436.
 */
const tripArt = (() => {
  "use strict";
  const ink = "#1b2150",
    paper = "#fffaf0",
    gold = "#fdca5c",
    teal = "#016a69",
    red = "#c41c1e";
  const rect = (x, y, w, h, c, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" rx="${r}"/>`;
  const circle = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  /** A line with round ends, from a path such as "M10 10h40". */
  const line = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  /** Bold centered words at x, y, for signs and labels. */
  const words = (x, y, t, size = 34, c = ink) =>
    `<text x="${x}" y="${y}" font-size="${size}" font-weight="700" text-anchor="middle" fill="${c}">${t}</text>`;
  /** One of the app's rooms. It is 360 high, so its floor goes on to the bottom of the picture. `floor` is for places outdoors. */
  const room = (kind, floor) =>
    sceneWithPeople(kind, "trip-" + kind, [], { phase: "day", season: "none" }).innerHTML +
    rect(0, 358, 720, 78, placeArt.front(kind) || floor);
  /** A chair for someone drawn with `sits` and their feet at 322. */
  const chair = x =>
    rect(x - 46, 206, 92, 92, "#7b5237", 12) + rect(x - 38, 214, 76, 50, "#a3704a", 8) + rect(x - 48, 292, 96, 15, "#5f3d28", 5);
  /** A sheet of paper or a screen with a dark edge, and what is on it. */
  const sheet = (x, y, w, h, art = "") => rect(x, y, w, h, ink, 12) + rect(x + 7, y + 7, w - 14, h - 14, paper, 7) + art;
  /** A yellow card with a few words, for someone who shows instead of says. */
  const card = (x, y, w, t) => rect(x, y, w, 84, ink, 14) + rect(x + 7, y + 7, w - 14, 70, gold, 9) + words(x + w / 2, y + 51, t, 25);
  /** What someone says, wide enough for the words in any font and kept inside the picture. The tail goes to whoever says it. */
  function says(text, toX, toY = 92, y = 6) {
    const w = Math.max(130, 64 + 19.5 * text.length);
    return hobbyPlay.bubble(text, Math.max(8, Math.min(712 - w, toX - w / 2)), y, w, toX, toY);
  }
  /** Headphones on the player, who was drawn at the same place. The head is lower in a wheelchair, and legs are shorter on a seat. */
  function headphones(x, floor, tall, sits) {
    const s = tall / 650,
      wheels = hobbyPlay.playerWheels(),
      y = floor - (sits && !wheels ? 458 : 650) * s + (wheels ? 252 : 72) * s,
      w = 59 * s;
    return (
      line(`M${x - w} ${y}v-6a${w} ${w + 2} 0 0 1 ${2 * w} 0v6`, ink, 7) +
      rect(x - w - 7, y - 9, 13, 25, teal, 6) +
      rect(x + w - 6, y - 9, 13, 25, teal, 6)
    );
  }
  /** Text that starts at x, for messages. */
  const text = (x, y, t, size = 29, c = ink) => `<text x="${x}" y="${y}" font-size="${size}" font-weight="700" fill="${c}">${t}</text>`;
  /** One big phone on its side, to the right of someone at x 104, so that a message fits in large letters. */
  const bigPhone = (who, color, art) =>
    rect(206, 8, 504, 288, ink, 30) +
    rect(218, 20, 480, 264, "#eef4f5", 20) +
    `<path d="M218 40Q218 20 238 20H678Q698 20 698 40V72H218Z" fill="${color}"/>` +
    text(240, 57, who, 30, "#fff") +
    art;
  /** A message that came in on the big phone, with one or two lines. */
  const message = (y, lines, c = "#fff") =>
    rect(236, y, 404, 26 + 36 * lines.length, "#82b7d4", 18) +
    rect(239, y + 3, 398, 20 + 36 * lines.length, c, 16) +
    lines.map((t, i) => text(256, y + 41 + 36 * i, t, 28)).join("");
  /** What the player wrote, on the other side. */
  const reply = (y, t) => {
    const w = 48 + 18 * t.length;
    return rect(682 - w, y, w, 56, teal, 18) + words(682 - w / 2, y + 38, t, 28, "#fff");
  };
  /**
   * A sign in the picture, with the words it says. The trip screen offers "Read the sign" to show them large (894).
   * @param {string} says What the sign says, in plain words.
   * @param {string} art The sign as drawn.
   */
  const quote = t => t.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  const sign = (says, art) => `<g data-sign="${quote(says)}">${art}</g>`;
  /**
   * A symbol in the picture and what it means, in a few words that make sense alone. "What the symbols mean" writes them
   * next to it (891).
   * @param {string} means Such as "The ring: what bothers you".
   * @param {string} art The symbol as drawn.
   */
  const symbol = (means, art) => `<g data-symbol="${quote(means)}">${art}</g>`;
  /** Something a focused picture keeps bright, such as the key that changes hands (893). */
  const keep = (what, art) => `<g data-keep="${quote(what)}">${art}</g>`;
  return {
    sign,
    symbol,
    keep,
    ink,
    paper,
    gold,
    teal,
    red,
    rect,
    circle,
    line,
    words,
    room,
    chair,
    sheet,
    card,
    says,
    headphones,
    text,
    bigPhone,
    message,
    reply
  };
})();
if (typeof module === "object" && module.exports) module.exports = tripArt;
