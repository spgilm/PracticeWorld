/**
 * bowling-ways.js — More ways to bowl: one set of pins to try again and again (786), and a turn that two friends share (787).
 * How the ball and the pins move is in hobby-rules.js. The lane is in ui-bowling.js.
 */
const bowlingWays = (() => {
  "use strict";
  /** Pins that are left after a first ball, to try a spare: [id, words, which pins are up]. Each can be cleared with one ball. */
  const spares = Object.freeze([
    ["corner", "One in the corner", [6]],
    ["front", "The front three", [0, 1, 2]],
    ["right", "Three on the right", [5, 8, 9]],
    ["back", "Two in the back", [7, 8]]
  ]);
  const find = id => spares.find(s => s[0] === id) || spares[0];
  /** How far from the best line Morgan's second ball goes, turn by turn. Friends don't always hit everything. */
  const off = Object.freeze([0, 3, -2, 0, 5]);
  /** Morgan's aim at the pins the player left. `best` finds the best line for them (hobby-rules.js). */
  const helperAim = (standing, turn, best) => best(standing) + off[turn % off.length];
  /** Now and then Morgan offers the second ball back. */
  const passesBack = turn => turn === 2;
  /** What a practice ball did, in words. `up` and `left` are how many pins stood before and after. */
  const said = (up, left) =>
    left === up
      ? "No pins this time. They are still there."
      : left
        ? "You knocked down " + (up - left) + ". " + (left === 1 ? "1 pin is" : left + " pins are") + " left."
        : up === 1
          ? "You got it!"
          : "You got all " + up + "!";
  return { spares, find, helperAim, passesBack, said };
})();
if (typeof module === "object" && module.exports) module.exports = bowlingWays;
