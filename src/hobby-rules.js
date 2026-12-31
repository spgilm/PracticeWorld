/**
 * hobby-rules.js — The rules behind fishing, mini golf and bowling. Nothing is timed, nothing is random, and nobody loses.
 * The same tap always does the same thing, so someone can learn from it. The ui-fishing.js, ui-golf.js and ui-bowling.js files draw it.
 */
const hobbyRules = (() => {
  "use strict";
  const KEY = "practiceworld.hobbies.v1";
  const clamp = (n, low, high) => Math.min(high, Math.max(low, n));

  /* ---- Mini golf. Everything is seen from above, on a page 420 wide and 460 high. ---- */
  const BALL = 8,
    CUP = 15,
    /** What is left of the speed after each step, on grass and in sand. */
    GRASS = 0.975,
    SAND = 0.88,
    /** A ball that is faster than this rolls over the cup. */
    CATCH = 7,
    FAR = 420;
  /** A rectangle as its four corners, going around, for walls and blocks. */
  const box = (x, y, w, h) => [
    [x, y],
    [x + w, y],
    [x + w, y + h],
    [x, y + h]
  ];
  /**
   * The holes. `edge` is the wall around the grass and `blocks` are walls inside it, both as corners. `rocks` are [x, y, size],
   * `sand` is [x, y, wide, high], and `water` is [x, y, w, h] with a bridge [x, w] over it. A ball that rolls in at a `tunnel`
   * comes out on the other side.
   */
  const holes = Object.freeze([
    { name: "Straight ahead", tip: "Tap the flag.", edge: box(120, 30, 180, 400), start: [210, 390], cup: [210, 92] },
    {
      name: "Around the corner",
      tip: "Go up first. Then turn.",
      edge: [
        [50, 30],
        [370, 30],
        [370, 175],
        [195, 175],
        [195, 430],
        [50, 430]
      ],
      start: [122, 390],
      cup: [318, 102]
    },
    {
      name: "The big rock",
      tip: "Go past the rock, or bounce off the wall.",
      edge: box(80, 30, 260, 400),
      rocks: [[210, 235, 46]],
      start: [210, 392],
      cup: [210, 88]
    },
    {
      name: "The beach",
      tip: "Sand is slow. Tap a little farther, or go around it.",
      edge: box(60, 30, 300, 400),
      sand: [
        [150, 250, 74, 44],
        [282, 168, 62, 34]
      ],
      start: [210, 392],
      cup: [286, 84]
    },
    {
      name: "Over the stream",
      tip: "The bridge is the dry way. If the ball gets wet, you get it back.",
      edge: box(50, 30, 320, 400),
      water: [50, 200, 320, 58],
      bridge: [232, 64],
      start: [112, 392],
      cup: [116, 88]
    },
    {
      name: "The windmill",
      tip: "Roll the ball in at the door. It comes out on the other side.",
      edge: box(50, 30, 320, 400),
      blocks: [box(50, 200, 320, 52)],
      tunnel: { in: [210, 252], out: [210, 188], size: 24 },
      start: [116, 392],
      cup: [304, 86]
    }
  ]);
  /** The closest point to [x, y] on the line from a to b. */
  function nearest([ax, ay], [bx, by], x, y) {
    const dx = bx - ax,
      dy = by - ay,
      t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy), 0, 1);
    return [ax + t * dx, ay + t * dy];
  }
  const sides = shape => shape.map((p, i) => [p, shape[(i + 1) % shape.length]]);
  const wallsOf = hole => [hole.edge, ...(hole.blocks || [])].flatMap(sides);
  const inSand = (hole, x, y) => (hole.sand || []).some(([sx, sy, w, h]) => ((x - sx) / w) ** 2 + ((y - sy) / h) ** 2 < 1);
  /** Whether a point is in the pond: inside one of the hole's water ovals. */
  function inWater(hole, x, y) {
    if (!hole.water) return false;
    const [wx, wy, w, h] = hole.water,
      [bx, bw] = hole.bridge;
    return y > wy && y < wy + h && x > wx && x < wx + w && !(x > bx && x < bx + bw);
  }
  /**
   * Hits the ball toward a point, with just enough strength to stop there on open grass.
   * @param {object} hole One of `holes`.
   * @param {number[]} from Where the ball is.
   * @param {number[]} to Where someone tapped.
   * @returns {{path:number[][], end:number[], in:boolean, splash:boolean}} Every step of the ball, and how it ended.
   */
  function hit(hole, from, to) {
    let [x, y] = from;
    const gap = Math.hypot(to[0] - x, to[1] - y),
      path = [[x, y]];
    if (gap < 1) return { path, end: from, in: false, splash: false };
    const speed = Math.min(gap, FAR) * (1 - GRASS) + 0.12;
    let vx = ((to[0] - x) / gap) * speed,
      vy = ((to[1] - y) / gap) * speed;
    const walls = wallsOf(hole);
    // Roll the ball in up to 600 steps; it stops when it is slow enough, drops in the cup or falls in the water.
    for (let step = 0; step < 600; step++) {
      const fast = Math.hypot(vx, vy);
      if (fast < 0.12) break;
      // Small moves, so a fast ball never jumps through a wall.
      const parts = Math.ceil(fast / 3);
      // Split each step into small moves, so a fast ball never jumps through a wall.
      for (let i = 0; i < parts; i++) {
        x += vx / parts;
        y += vy / parts;
        const { tunnel } = hole;
        if (tunnel && vy < 0 && Math.hypot(x - tunnel.in[0], y - tunnel.in[1]) < tunnel.size) {
          path.push([x, y], [...tunnel.in], [...tunnel.out]);
          [x, y] = tunnel.out;
          // It rolls out straight, never too slow to get clear of the door.
          vy = -Math.max(2.4, Math.hypot(vx, vy) * 0.8);
          vx = 0;
          break;
        }
        // Bounce off any wall the ball is touching.
        for (const [a, b] of walls) bounce(...nearest(a, b, x, y), BALL);
        // Bounce off any rock the ball is touching.
        for (const [rx, ry, size] of hole.rocks || []) bounce(rx, ry, size + BALL);
        if (Math.hypot(x - hole.cup[0], y - hole.cup[1]) < CUP && Math.hypot(vx, vy) < CATCH) {
          path.push([...hole.cup]);
          return { path, end: [...hole.cup], in: true, splash: false };
        }
      }
      path.push([x, y]);
      if (inWater(hole, x, y)) return { path, end: from, in: false, splash: true };
      const drag = inSand(hole, x, y) ? SAND : GRASS;
      vx *= drag;
      vy *= drag;
    }
    return { path, end: [Math.round(x), Math.round(y)], in: false, splash: false };
    /** Turns the ball around when it is closer to a point than it can be. */
    function bounce(px, py, room) {
      const d = Math.hypot(x - px, y - py);
      if (d >= room || d === 0) return;
      const nx = (x - px) / d,
        ny = (y - py) / d,
        toward = vx * nx + vy * ny;
      x = px + nx * room;
      y = py + ny * room;
      if (toward >= 0) return;
      vx -= 1.75 * toward * nx;
      vy -= 1.75 * toward * ny;
    }
  }
  /** What is on the straight line between two points: a set of "water", "rock", "wall" and "sand". */
  function onTheWay(hole, from, to) {
    const n = 24,
      met = new Set();
    // Check 24 points along the straight line between the two places.
    for (let i = 1; i <= n; i++) {
      const x = from[0] + ((to[0] - from[0]) * i) / n,
        y = from[1] + ((to[1] - from[1]) * i) / n;
      if (inWater(hole, x, y)) met.add("water");
      if (inSand(hole, x, y)) met.add("sand");
      if ((hole.rocks || []).some(([rx, ry, size]) => Math.hypot(x - rx, y - ry) < size + BALL)) met.add("rock");
      if (wallsOf(hole).some(([a, b]) => Math.hypot(...nearest(a, b, x, y).map((v, k) => v - [x, y][k])) < BALL - 1)) met.add("wall");
    }
    return met;
  }
  /** Whether nothing solid or wet is between two points. Sand is only slow. */
  const clear = (hole, from, to) => {
    const met = onTheWay(hole, from, to);
    return !["water", "rock", "wall"].some(thing => met.has(thing));
  };
  /** A good place to tap next, for "Show me one way". It tries many and keeps the one that ends in the cup or closest to it. */
  function idea(hole, from) {
    let best = null;
    /** Scores one place to aim at: how close the putt ends to the cup, with a small cost for long, bouncy paths. */
    const rate = to => {
      // Only places that someone can tap.
      if (to[0] < 14 || to[0] > 406 || to[1] < 14 || to[1] > 446) return;
      const r = hit(hole, from, to);
      if (r.splash) return;
      // Behind a wall is farther than it looks. Fewer bounces are easier to follow.
      const left = r.in ? 0 : Math.hypot(r.end[0] - hole.cup[0], r.end[1] - hole.cup[1]) + (clear(hole, r.end, hole.cup) ? 0 : 200);
      const cost = left + r.path.length * 0.05;
      if (!best || cost < best.cost) best = { cost, to: to.map(Math.round) };
    };
    rate(hole.cup);
    if (hole.tunnel) rate([hole.tunnel.in[0], hole.tunnel.in[1] - 60]);
    // Try aims all the way around, every 6 degrees, at five distances.
    for (let a = 0; a < 360; a += 6)
      for (const d of [90, 150, 210, 280, 350])
        rate([from[0] + d * Math.cos((a * Math.PI) / 180), from[1] + d * Math.sin((a * Math.PI) / 180)]);
    return best.to;
  }

  /* ---- Bowling. In inches, like a real lane: the front pin is at 0,0 and the ball starts 100 inches before it. ---- */
  const LANE = 20.75,
    BOWL = 4.25,
    START = -100;
  /** The ten pins: one, two, three and four, a foot apart. */
  const pins = Object.freeze([0, 1, 2, 3].flatMap(row => Array.from({ length: row + 1 }, (_, i) => [(i * 2 - row) * 6, row * 10.4])));
  const all = pins.map((_, i) => i);
  /**
   * Rolls the ball. A pin that is hit slides into others and can take them along.
   * @param {number[]} standing Which pins are up.
   * @param {number} aim Where the ball crosses the line of the front pin, in inches from the middle.
   * @returns {{ball:number[][], down:{pin:number, at:number, side:number}[], left:number[]}} The way of the ball, and which pins fell when.
   */
  function roll(standing, aim) {
    const to = clamp(aim, -LANE + BOWL, LANE - BOWL),
      far = Math.hypot(to, -START),
      ball = { x: 0, y: START, vx: (to / far) * 3, vy: (-START / far) * 3, r: BOWL, m: 4 },
      up = standing.map(pin => ({ pin, x: pins[pin][0], y: pins[pin][1], vx: 0, vy: 0, r: 2.4, m: 1, at: null, side: 0 })),
      path = [[ball.x, ball.y]];
    /** Two round things meet and push each other away. */
    const meet = (a, b, step) => {
      const dx = b.x - a.x,
        dy = b.y - a.y,
        d = Math.hypot(dx, dy) || 0.01;
      if (d >= a.r + b.r) return;
      const nx = dx / d,
        ny = dy / d,
        push = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
      if (push <= 0) return;
      const j = (1.7 * push) / (1 / a.m + 1 / b.m);
      a.vx -= (j / a.m) * nx;
      a.vy -= (j / a.m) * ny;
      b.vx += (j / b.m) * nx;
      b.vy += (j / b.m) * ny;
      // A pin or ball that is hit for the first time starts to fall: remember when, and which way it leans.
      for (const p of [a, b])
        if (p.at === null) {
          p.at = step;
          p.side = Math.sign(p.vx) || 1;
          // A falling pin is long, so it reaches farther than one that stands.
          p.r = 3.6;
        }
    };
    // Move everything in up to 400 small steps, until the ball has passed and every pin is still.
    for (let step = 1; step < 400; step++) {
      // Move the ball and every pin by its speed.
      for (const p of [ball, ...up]) {
        p.x += p.vx;
        p.y += p.vy;
      }
      // The bumpers are up, so the ball stays on the lane.
      if (Math.abs(ball.x) > LANE - BOWL) {
        ball.x = Math.sign(ball.x) * (LANE - BOWL);
        ball.vx *= -0.8;
      }
      // The ball knocks any pin it touches.
      for (const p of up) meet(ball, p, step);
      // Pins knock each other: check every pair once.
      for (let i = 0; i < up.length; i++) for (let k = i + 1; k < up.length; k++) meet(up[i], up[k], step);
      // Pins slow down as they slide.
      for (const p of up) {
        p.vx *= 0.96;
        p.vy *= 0.96;
      }
      if (ball.y < 60) path.push([ball.x, ball.y]);
      else if (up.every(p => Math.hypot(p.vx, p.vy) < 0.05)) break;
    }
    const down = up.filter(p => p.at !== null).map(({ pin, at, side }) => ({ pin, at, side }));
    return { ball: path, down, left: up.filter(p => p.at === null).map(p => p.pin) };
  }
  /** The best place to roll for the pins that are up, for "Aim for me". */
  function aimFor(standing) {
    let best = [0, -1];
    // Try aims from far left to far right in half steps; keep the one that knocks down most, the straighter one when two tie.
    for (let aim = -16; aim <= 16; aim += 0.5) {
      const n = roll(standing, aim).down.length;
      if (n > best[1] || (n === best[1] && Math.abs(aim) < Math.abs(best[0]))) best = [aim, n];
    }
    return best[0];
  }
  /** Where Morgan rolls, turn by turn. Some are good and some aren't, like anyone's. */
  const friendAims = [3, -9, -2.5, 6, 1, -4, 12, 2.5, -6, 0];

  /* ---- Fishing. Where the line goes in decides who comes to look. ---- */
  /** id, name, how big, something true, then how it is drawn (ui-fishing.js). */
  const fish = Object.freeze({
    bluegill: [
      "Bluegill",
      "It would fit on your hand.",
      "A small, round sunfish. It likes to stay near docks.",
      { shape: "round", back: "#027386", belly: "#fc9c0c" }
    ],
    perch: [
      "Yellow perch",
      "It is about as long as your foot.",
      "Look for the dark stripes down its sides.",
      { shape: "usual", back: "#7d8b0c", belly: "#facd24", bars: "#3a4c00" }
    ],
    shiner: [
      "Golden shiner",
      "It is as long as your finger, or a bit longer.",
      "It shines like gold. Bigger fish like to eat it.",
      { shape: "round", back: "#ab890d", belly: "#fedc50" }
    ],
    bass: [
      "Largemouth bass",
      "It is as long as your arm from the elbow down.",
      "Its mouth is so big that it reaches past its eye.",
      { shape: "usual", back: "#277037", belly: "#dcebb5", line: "#1a4326" }
    ],
    pickerel: [
      "Chain pickerel",
      "It is long and thin.",
      "The marks on its side look like a chain. It hides in plants.",
      { shape: "long", back: "#387f20", belly: "#ede799", chain: "#205018" }
    ],
    brook: [
      "Brook trout",
      "It is about as long as your foot.",
      "It needs cold, clean water.",
      { shape: "usual", back: "#38634b", belly: "#fe7502", dots: "#fed759" }
    ],
    rainbow: [
      "Rainbow trout",
      "It is as long as your arm from the elbow down.",
      "A pink stripe runs along its side.",
      { shape: "usual", back: "#00829d", belly: "#e8eef0", line: "#fd5c91", dots: "#245261" }
    ],
    bullhead: [
      "Brown bullhead",
      "It is about as long as your foot.",
      "A small catfish. It finds food with its whiskers, mostly at night.",
      { shape: "usual", back: "#5b4634", belly: "#e5c079", whiskers: "#402a18" }
    ]
  });
  /** Where to cast: [id, words for the button, x, y in the lake picture, who lives there]. */
  const spots = Object.freeze([
    ["dock", "Near the dock", 372, 326, ["bluegill", "shiner", "boot", "perch"]],
    ["middle", "In the middle", 470, 268, ["perch", "brook", "rainbow"]],
    ["boat", "By the boat", 590, 282, ["bass", "perch", "bluegill"]],
    ["corner", "In the quiet corner", 652, 336, ["pickerel", "bass", "shiner"]]
  ]);
  const spotAt = (x, y) => spots.reduce((a, b) => (Math.hypot(a[2] - x, a[3] - y) <= Math.hypot(b[2] - x, b[3] - y) ? a : b));
  /**
   * Who takes the line. Someone new comes first, so it never takes luck to meet them all.
   * @param {string} spot A spot's id.
   * @param {object} met {fish: how many times}.
   * @param {boolean} dark Whether it is evening or night. Then the bullhead is out in the middle.
   */
  function bite(spot, met, dark = false) {
    const [, , , , home] = spots.find(s => s[0] === spot) || spots[0],
      here = dark && spot === "middle" ? ["bullhead", ...home] : home;
    const fresh = here.find(id => !met[id]);
    if (fresh) return fresh;
    // The one that was here the fewest times.
    return here.reduce((a, b) => (met[b] < met[a] ? b : a));
  }

  /* ---- What is kept: who someone met, which holes they finished and how many strikes. ---- */
  const known = [...Object.keys(fish), "boot"];
  const count = n => (Number.isInteger(n) && n > 0 ? Math.min(n, 9999) : 0);
  /** Saved hobby data made safe: the fish met, the holes finished and the strikes, kept only as whole numbers in range. */
  function clean(raw) {
    const d = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {},
      met = {};
    // Keep the count for each kind of fish that was met.
    for (const id of known) if (count(d.fish?.[id])) met[id] = count(d.fish[id]);
    return {
      fish: met,
      holes: Array.isArray(d.holes) ? holes.map((_, i) => i).filter(i => d.holes.includes(i)) : [],
      strikes: count(d.strikes)
    };
  }
  /** The saved hobby data from storage, made safe. Anything broken gives a fresh start. */
  function load(storage) {
    try {
      return clean(JSON.parse(storage.getItem(KEY) || "null"));
    } catch {
      return clean(null);
    }
  }
  /** Saves the hobby data after cleaning it. Returns false when the browser won't store it. */
  function save(storage, data) {
    try {
      storage.setItem(KEY, JSON.stringify(clean(data)));
    } catch {}
  }
  return {
    KEY,
    BALL,
    CUP,
    holes,
    hit,
    onTheWay,
    idea,
    LANE,
    BOWL,
    START,
    pins,
    all,
    roll,
    aimFor,
    friendAims,
    fish,
    spots,
    spotAt,
    bite,
    clean,
    load,
    save
  };
})();
if (typeof module === "object" && module.exports) module.exports = hobbyRules;
