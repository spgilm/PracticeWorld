/**
 * golf-ways.js — Mini golf from another place (788): a second spot to start from on every hole, and what is between it and the flag.
 * How the ball rolls is in hobby-rules.js. The course is drawn in ui-golf.js.
 */
const golfWays = (() => {
  "use strict";
  /** For each hole, in order: the name of the usual start, the name of the other one, and where the other one is. */
  const others = Object.freeze([
    ["At the end", "Closer to the flag", [160, 260]],
    ["Down at the end", "Near the turn", [90, 210]],
    ["Behind the rock", "Beside the rock", [116, 300]],
    ["In the middle", "On the left", [104, 392]],
    ["On the left", "In front of the bridge", [264, 392]],
    ["On the left", "In front of the door", [210, 392]]
  ]);
  /** The two places to start on hole `n`: [{name, at}]. `hole` is the hole itself (hobby-rules.js). */
  const starts = (hole, n) => {
    const [usual, other, at] = others[n];
    return [
      { name: usual, at: hole.start },
      { name: other, at }
    ];
  };
  const named = { wall: "A wall", rock: "A rock", water: "Water", sand: "Sand" };
  /**
   * What the ball would meet on a straight line to the flag, in words.
   * @param {Set<string>} met What `onTheWay` in hobby-rules.js found.
   */
  function between(met) {
    const [first, ...rest] = Object.keys(named)
      .filter(k => met.has(k))
      .map(k => named[k]);
    if (!first) return "Nothing is in the way.";
    return [first, ...rest.map(w => w.toLowerCase())].join(" and ") + (rest.length ? " are" : " is") + " in the way.";
  }
  return { starts, between };
})();
if (typeof module === "object" && module.exports) module.exports = golfWays;
