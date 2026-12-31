/**
 * quiet-space.js — Calm things to look at in Quiet space (roadmap item 150). frame(kind, seconds) returns simple shapes on
 * a 100 by 60 picture, so the same moment always looks the same and can be held still. Everything moves slowly and nothing flashes.
 */
const quietSpace = (() => {
  "use strict";
  const KEY = "practiceworld.quiet-choice.v1",
    KEEP = "practiceworld.quiet-keep.v1";
  const kinds = Object.freeze([
    ["breathe", "Breathing shape"],
    ["lights", "Floating lights"],
    ["rain", "Rain"],
    ["fish", "Fish tank"],
    ["stars", "Night sky"],
    ["leaves", "Falling leaves"],
    ["waves", "Slow waves"],
    ["tray", "Sorting tray"],
    ["none", "Nothing at all"]
  ]);
  const IN = 4,
    OUT = 6;
  /** 0 is empty lungs and 1 is full. */
  const breath = t => {
    const s = t % (IN + OUT);
    return s < IN ? (1 - Math.cos((Math.PI * s) / IN)) / 2 : (1 + Math.cos((Math.PI * (s - IN)) / OUT)) / 2;
  };
  const breathWord = t => (t % (IN + OUT) < IN ? "Breathe in" : "Breathe out");
  /** A steady number from 0 to 1 for each item, so nothing jumps between frames. */
  const steady = (i, salt) => {
    let h = Math.imul(i + 1, 2654435769) ^ Math.imul(salt + 7, 1597334677);
    h = Math.imul(h ^ (h >>> 15), 2246822519);
    h ^= h >>> 13;
    return (h >>> 0) / 4294967296;
  };
  const wrap = (v, max) => ((v % max) + max) % max;
  const back = Object.freeze({
    breathe: "#12343b",
    lights: "#1b2745",
    rain: "#24394a",
    fish: "#0f4c5c",
    stars: "#0e1530",
    leaves: "#e9e2cf",
    waves: "#cfe4e8",
    none: "#20323a"
  });
  /** Shapes: circle {x,y,r}, line {x,y,x2,y2}, fish {x,y,r,turn}, leaf {x,y,r,angle} and wave {points}. */
  function frame(kind, t) {
    if (kind === "breathe") {
      const b = breath(t);
      /** Breathe: three soft circles that grow with the breath. */
      return [0, 1, 2].map(i => ({
        type: "circle",
        x: 50,
        y: 30,
        r: (7 + b * 15) * (1 - i * 0.26),
        color: ["#4f9d94", "#7cc2b6", "#b9e4d9"][i],
        alpha: 0.75
      }));
    }
    if (kind === "lights")
      /** Lights: soft circles that drift and breathe. */
      return Array.from({ length: 14 }, (_, i) => ({
        type: "circle",
        x: 6 + steady(i, 1) * 88 + Math.sin(t * 0.16 + i) * 5,
        y: 6 + steady(i, 2) * 48 + Math.cos(t * 0.13 + i * 2) * 4,
        r: 2 + steady(i, 3) * 4,
        color: ["#ffd98a", "#9fd0ff", "#c9b3ff", "#9be0c0"][i % 4],
        alpha: 0.34
      }));
    if (kind === "rain")
      /** Rain: 46 short lines falling at slightly different speeds. */
      return Array.from({ length: 46 }, (_, i) => {
        const x = steady(i, 1) * 104 - 2,
          y = wrap(steady(i, 2) * 70 + t * (13 + steady(i, 3) * 8), 70) - 5;
        return { type: "line", x, y, x2: x - 0.5, y2: y + 3.2, color: "#a9c9da", alpha: 0.5 };
      });
    if (kind === "fish")
      return [
        /** Fish: six fish swimming one way or the other. */
        ...Array.from({ length: 6 }, (_, i) => {
          const way = i % 2 ? 1 : -1,
            x = wrap(steady(i, 1) * 120 + way * t * (1.6 + steady(i, 2) * 1.6), 124) - 12;
          return {
            type: "fish",
            x,
            y: 9 + i * 7.6 + Math.sin(t * 0.5 + i) * 1.2,
            r: 2.6 + steady(i, 3) * 2,
            turn: way,
            color: ["#f2a65a", "#e8738a", "#f4d35e", "#7ec4cf", "#c8b6e2", "#ffffff"][i],
            alpha: 1
          };
        }),
        /** Fish: bubbles rising. */
        ...Array.from({ length: 9 }, (_, i) => ({
          type: "circle",
          x: 10 + steady(i, 4) * 80 + Math.sin(t * 0.6 + i) * 0.8,
          y: 62 - wrap(steady(i, 5) * 66 + t * 2.2, 66),
          r: 0.5 + steady(i, 6) * 0.9,
          color: "#d8f3f5",
          alpha: 0.5
        }))
      ];
    if (kind === "stars")
      /** Stars: sixty dots that drift slowly. */
      return Array.from({ length: 60 }, (_, i) => ({
        type: "circle",
        x: wrap(steady(i, 1) * 104 + t * 0.18, 104) - 2,
        y: steady(i, 2) * 60,
        r: 0.18 + steady(i, 3) * 0.42,
        color: i % 7 ? "#ffffff" : "#ffe2a8",
        alpha: 0.85
      }));
    if (kind === "leaves")
      /** Leaves: twelve leaves falling and swaying. */
      return Array.from({ length: 12 }, (_, i) => ({
        type: "leaf",
        x: 8 + steady(i, 1) * 84 + Math.sin(t * 0.45 + i * 1.7) * 6,
        y: wrap(steady(i, 2) * 72 + t * (1.7 + steady(i, 3) * 1.3), 72) - 6,
        r: 1.8 + steady(i, 4) * 1.4,
        angle: Math.sin(t * 0.4 + i) * 0.9 + i,
        color: ["#c4622d", "#d99a2b", "#8f9a3a", "#a8452f"][i % 4],
        alpha: 0.95
      }));
    if (kind === "waves")
      /** Waves: three lines that rise and fall. */
      return [0, 1, 2].map(i => ({
        type: "wave",
        /** Each wave is a line of 26 points that rise and fall with time. */
        points: Array.from({ length: 26 }, (_, k) => [
          k * 4,
          26 + i * 10 + Math.sin(k * 0.42 + t * (0.32 - i * 0.06) + i * 2) * (3.4 - i * 0.6)
        ]),
        color: ["#8fbfc9", "#5f9fae", "#3b7d8f"][i],
        alpha: 0.9
      }));
    return [];
  }
  const clean = value => (kinds.some(k => k[0] === value) ? value : "breathe");
  /** Two colors for around the picture, about as dark as each other, so neither one glares. "" is the usual one. */
  const shades = Object.freeze([
    ["", "The usual color"],
    ["cool", "Cool and dark"],
    ["warm", "Warm and dark"]
  ]);
  /** Things that move, so they can be held still. The tray and the plain color have nothing to hold. */
  const moves = kind => kinds.some(k => k[0] === kind) && !["tray", "none"].includes(kind);
  /** What someone wants to find here every time, made safe: the thing that comes first, the pictures held still, and the color. */
  function cleanKeep(raw) {
    const still = {};
    // Each picture that is held still, with the second it is held at.
    for (const [kind, second] of Object.entries(raw?.still && typeof raw.still === "object" ? raw.still : {}))
      if (moves(kind) && Number.isFinite(second) && second >= 0 && second < 1e5) still[kind] = Math.round(second * 10) / 10;
    return {
      first: kinds.some(k => k[0] === raw?.first) ? raw.first : "",
      shade: shades.some(s => s[0] === raw?.shade) ? raw.shade : "",
      still
    };
  }
  return {
    KEEP,
    shades,
    moves,
    cleanKeep,
    KEY,
    IN,
    OUT,
    kinds,
    back,
    breath,
    breathWord,
    frame,
    clean
  };
})();
if (typeof module === "object" && module.exports) module.exports = quietSpace;
