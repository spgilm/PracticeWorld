/**
 * movement.js — Sixteen friendly moves (roadmap item 146). A move is two pictures: what the arms do, how far the body
 * leans, dips or steps, and whether it turns. Every move has a seated version. Nothing is counted, timed or scored.
 */
const movement = (() => {
  "use strict";
  const pose = (arms, more = {}) => Object.freeze({ arms, lean: 0, dip: 0, step: 0, ...more });
  const m = (id, name, mood, say, seated, a, b) => Object.freeze({ id, name, mood, say, seated, frames: Object.freeze([a, b]) });
  const moves = Object.freeze([
    m(
      "reach",
      "Reach up",
      "slow",
      "Reach up high. Then let your arms float down.",
      "Reach up from your chair. Then let your arms float down.",
      pose("up|up"),
      pose("rest|rest")
    ),
    m(
      "wide",
      "Open wide",
      "slow",
      "Open your arms wide. Then bring them back.",
      "Open your arms wide. Then rest them on your lap.",
      pose("out|out"),
      pose("hip|hip")
    ),
    m(
      "lean",
      "Side lean",
      "slow",
      "One arm up. Lean to the side. Then the other side.",
      "One arm up. Lean over the side of your chair. Then the other side.",
      pose("hip|up", { lean: -9 }),
      pose("up|hip", { lean: 9 })
    ),
    m(
      "shrug",
      "Shoulder lift",
      "slow",
      "Lift your shoulders up. Then drop them. Ahh.",
      "Lift your shoulders up. Then drop them. Ahh.",
      pose("shrug|shrug", { dip: -6 }),
      pose("rest|rest", { dip: 4 })
    ),
    m(
      "breath",
      "Big breath",
      "slow",
      "Arms out and breathe in. Arms down and breathe out.",
      "Arms out and breathe in. Arms down and breathe out.",
      pose("out|out", { dip: -6 }),
      pose("rest|rest")
    ),
    m(
      "tree",
      "Like a tree",
      "slow",
      "Arms up like branches. Sway with the wind.",
      "Arms up like branches. Sway with the wind.",
      pose("up|up", { lean: -6 }),
      pose("up|up", { lean: 6 })
    ),
    m(
      "look",
      "Look around",
      "slow",
      "Hands on hips. Look one way, then the other.",
      "Hands on your hips. Look one way, then the other.",
      pose("hip|hip", { lean: -3, step: -6 }),
      pose("hip|hip", { lean: 3, step: 6 })
    ),
    m(
      "float",
      "Float",
      "slow",
      "One arm out, one arm up. Then trade.",
      "One arm out, one arm up. Then trade.",
      pose("out|up"),
      pose("up|out")
    ),
    m(
      "wave",
      "Big wave",
      "lively",
      "Wave with one hand. Then the other.",
      "Wave with one hand. Then the other.",
      pose("wave|hip"),
      pose("hip|wave")
    ),
    m(
      "disco",
      "Point to the sky",
      "lively",
      "Point up high, then down low. You’re dancing!",
      "Point up high, then out wide. You’re dancing!",
      pose("hip|up", { lean: 6 }),
      pose("hip|out", { lean: -4, dip: 10 })
    ),
    m(
      "side",
      "Step to the side",
      "lively",
      "Step to one side. Step back to the other.",
      "Tap one foot. Then tap the other.",
      pose("hip|hip", { step: -34 }),
      pose("hip|hip", { step: 34 })
    ),
    m(
      "bounce",
      "Bounce",
      "lively",
      "Bend your knees a little, and up again.",
      "Bounce your heels on the floor.",
      pose("shrug|shrug", { dip: 18 }),
      pose("rest|rest", { dip: -6 })
    ),
    m(
      "swim",
      "Swim",
      "lively",
      "Swim with your arms: out, then up.",
      "Swim with your arms: out, then up.",
      pose("out|up", { lean: -5 }),
      pose("up|out", { lean: 5 })
    ),
    m(
      "cheer",
      "Cheer",
      "lively",
      "Arms up! Hooray! And again!",
      "Arms up! Hooray! And again!",
      pose("up|up", { dip: -14 }),
      pose("shrug|shrug", { dip: 10 })
    ),
    m(
      "shake",
      "Shake it out",
      "lively",
      "Shake your arms. Shake it all out.",
      "Shake your arms. Shake it all out.",
      pose("shrug|out", { step: -12, lean: -4 }),
      pose("out|shrug", { step: 12, lean: 4 })
    ),
    m(
      "walk",
      "Walk around the block",
      "lively",
      "Walk in place. Or go for a real walk outside.",
      "Roll or march in place. Or go outside for some air.",
      pose("hip|shrug", { step: -14, dip: -6 }),
      pose("shrug|hip", { step: 14, dip: -6 })
    )
  ]);
  /** A few moves in a row for one mood, in an order that changes with the seed. */
  function plan(mood, seed = 0, size = 5) {
    const pool = moves.filter(x => x.mood === mood),
      start = ((seed % pool.length) + pool.length) % pool.length;
    return Array.from({ length: Math.min(size, pool.length) }, (_, i) => pool[(start + i * 3) % pool.length]).filter(
      (x, i, all) => all.indexOf(x) === i
    );
  }
  return { moves, plan };
})();
if (typeof module === "object" && module.exports) module.exports = movement;
