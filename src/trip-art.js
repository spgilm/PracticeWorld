/**
 * trip-art.js — What the newer picture trips draw with: plain shapes in the same colors, a room with its floor, a chair, headphones
 * and speech bubbles that fit their words. Every function returns a piece of SVG text, in a picture of 720 by 436.
 */
const tripArt = (() => {
  "use strict";
  const ink = "#16344c",
    paper = "#fffaf0",
    gold = "#ffc955",
    teal = "#176968",
    red = "#b8352f";
  const rect = (x, y, w, h, c, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" rx="${r}"/>`;
  const circle = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  /** A line with round ends, from a path such as "M10 10h40". */
  const line = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const words = (x, y, t, size = 34, c = ink) =>
    `<text x="${x}" y="${y}" font-size="${size}" font-weight="700" text-anchor="middle" fill="${c}">${t}</text>`;
  /** One of the app's rooms. It is 360 high, so its floor goes on to the bottom of the picture. */
  const room = (kind, floor) =>
    sceneWithPeople(kind, "trip-" + kind, [], { phase: "day", season: "none" }).innerHTML + rect(0, 358, 720, 78, floor);
  /** A chair for someone drawn with `sits` and their feet at 322. */
  const chair = x =>
    rect(x - 46, 206, 92, 92, "#7b5237", 12) + rect(x - 38, 214, 76, 50, "#a3704a", 8) + rect(x - 48, 292, 96, 15, "#5f3d28", 5);
  /** A sheet of paper or a screen with a dark edge, and what is on it. */
  const sheet = (x, y, w, h, art = "") => rect(x, y, w, h, ink, 12) + rect(x + 7, y + 7, w - 14, h - 14, paper, 7) + art;
  /** A yellow card with a few words, for someone who shows instead of says. */
  const card = (x, y, w, t) => rect(x, y, w, 84, ink, 14) + rect(x + 7, y + 7, w - 14, 70, gold, 9) + words(x + w / 2, y + 52, t, 27);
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
  return { ink, paper, gold, teal, red, rect, circle, line, words, room, chair, sheet, card, says, headphones };
})();
if (typeof module === "object" && module.exports) module.exports = tripArt;
