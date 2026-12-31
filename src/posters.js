/**
 * posters.js — Which activities have a poster of their own, and the color of the bar with its name. The picture is
 * src/posters/<name>.svg: one clear thing in a few bold colors, so someone who doesn't read can tell what it is. A page of the menu
 * is "page-" and its id. How to draw one: docs/STYLE_GUIDE.md#posters. To see them all on one sheet: node scripts/posters.js
 */
const posters = (() => {
  "use strict";
  const bars = Object.freeze({
    academy: "#14305c",
    "fly-kite": "#0e4470",
    "lend-money": "#ffd361",
    "page-at-home": "#8f2c17",
    "page-at-work": "#5c3a05",
    "page-find-job": "#4d2a06",
    "page-games": "#0a4742",
    "page-getting-help": "#7a2a07",
    "page-health": "#8c1c2b",
    "page-hobbies": "#5a1c3c",
    "page-make": "#3b2166",
    "page-money": "#123f2c",
    "page-out": "#0c4a63",
    "page-people": "#0b5049",
    "page-pets": "#1d5a34",
    "page-phone": "#1f2a75",
    "page-play": "#4a1f7a",
    "page-practice": "#123f73",
    "page-rights": "#6b1a12",
    "page-tales": "#0e2f52",
    "page-town": "#6b1f4a",
    "pick-for-me": "#7a1f3d",
    "pool-day": "#075763",
    sort: "#38205f",
    "staff-lessons": "#3b2166",
    "staff-practice": "#5e1f10",
    "supporter-corner": "#6b1f3a"
  });
  /** How bright a color is, from 0 to 1, the way WCAG counts it. */
  const light = hex => {
    const [r, g, b] = [1, 3, 5].map(at => {
      const v = parseInt(hex.slice(at, at + 2), 16) / 255;
      return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const has = name => Object.hasOwn(bars, name);
  /** The bar's color, and white or dark words, whichever is easier to read on it. */
  const bar = name => ({ color: bars[name], words: light(bars[name]) > 0.18 ? "#1b2150" : "#ffffff" });
  return { bars, has, bar, file: name => "src/posters/" + name + ".svg" };
})();
if (typeof module === "object" && module.exports) module.exports = posters;
