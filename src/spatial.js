/**
 * spatial.js — Discrete spatial room map, collision checks and movement/path helpers. Grid positions are authoritative; animation is cosmetic.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
(() => {
  "use strict";
  // Room geometry, grid movement, adjacency and accessible interaction constraints.
  const X = typeof module !== "undefined" ? require("./explore.js") : globalThis.exploreKit;
  const labels = {
    home: ["Kitchen counter", "Sofa"],
    street: ["Tree", "Bench"],
    store: ["Produce shelf", "Display"],
    stock: ["Stock cart", "Boxes"],
    checkout: ["Checkout counter", "Bag rack"],
    bus: ["Shelter", "Bench"],
    cafe: ["Table", "Counter"],
    entry: ["Coat rack", "Console"],
    living: ["Sofa", "Bookshelf"],
    kitchen: ["Counter", "Table"],
    quiet: ["Armchair", "Lamp"]
  };
  const layouts = {
    home: [
      [2, 1],
      [4, 3]
    ],
    street: [
      [1, 1],
      [4, 2]
    ],
    store: [
      [2, 0],
      [3, 3]
    ],
    stock: [
      [1, 2],
      [4, 0]
    ],
    checkout: [
      [3, 1],
      [4, 2]
    ],
    bus: [
      [2, 0],
      [4, 1]
    ],
    cafe: [
      [1, 1],
      [3, 2]
    ],
    entry: [
      [1, 0],
      [3, 3]
    ],
    living: [
      [2, 2],
      [4, 0]
    ],
    kitchen: [
      [3, 0],
      [2, 3]
    ],
    quiet: [
      [1, 2],
      [4, 3]
    ]
  };
  const themes = {
    home: "home",
    street: "outdoor",
    store: "shop",
    stock: "stock",
    checkout: "shop",
    bus: "outdoor",
    cafe: "cafe",
    entry: "home",
    living: "home",
    kitchen: "cafe",
    quiet: "quiet"
  };
  const routines = {
    home: "Preparing for the day",
    street: "Enjoying the town square",
    store: "Browsing the display",
    stock: "Organizing a delivery",
    checkout: "Working at the checkout",
    bus: "Waiting near the shelter",
    cafe: "Taking a moment between tasks",
    living: "Choosing a leisure activity",
    kitchen: "Getting ready for a meal"
  };
  const dirs = { north: [0, -1], south: [0, 1], west: [-1, 0], east: [1, 0] },
    width = 7,
    height = 5;
  /** A room for this role: its size and theme, the things in it and where they are, and the person there with their routine. Unknown rooms throw. */
  function room(role, id) {
    const n = X.map(role).find(n => n.id === id);
    if (!n || !Object.hasOwn(labels, id)) throw Error("Unknown room");
    return {
      role,
      id,
      width,
      height,
      label: n.label,
      theme: themes[id],
      props: labels[id].map((label, i) => ({ id: "object-" + i, label, x: layouts[id][i][0], y: layouts[id][i][1] })),
      npc: n.person ? { name: n.person, x: 5, y: 1, routine: routines[id] } : null
    };
  }
  /** Whether two places are the same square. */
  function same(a, b) {
    return !!a && !!b && a.x === b.x && a.y === b.y;
  }
  /** Whether a place is a square inside the room. */
  function inside(p) {
    return !!p && Number.isInteger(p.x) && Number.isInteger(p.y) && p.x >= 0 && p.y >= 0 && p.x < width && p.y < height;
  }
  /** Whether a square can't be walked on: outside the room, or with a thing or the person on it. */
  function blocked(r, p) {
    return !inside(p) || r.props.some(o => same(o, p)) || same(r.npc, p);
  }
  /** A player in a room, at the start square. Unknown rooms throw. */
  function start(role, id) {
    room(role, id);
    return { role, id, x: 0, y: 4, paused: false, notice: "Explore at your own pace.", inspected: [], npcPosition: null, sceneTurn: 0 };
  }
  /** The room as it is now, with the person where they have moved to. */
  function current(s) {
    const r = room(s.role, s.id);
    return r.npc && s.npcPosition ? { ...r, npc: { ...r.npc, ...s.npcPosition } } : r;
  }
  /** Moves one square in a direction, unless something is in the way or the game is paused. */
  function step(s, dir) {
    if (!Object.hasOwn(dirs, dir)) throw Error("Unknown direction");
    if (s.paused) return s;
    const [dx, dy] = dirs[dir],
      p = { x: s.x + dx, y: s.y + dy };
    return blocked(current(s), p) ? s : { ...s, ...p, notice: "Moved " + dir + "." };
  }
  /** The shortest path of squares between two places, or null when either is blocked. */
  function route(r, from, to) {
    if (blocked(r, from) || blocked(r, to)) return null;
    const queue = [{ p: from, path: [] }],
      seen = new Set([from.x + "," + from.y]);
    // Look at each square in the order they were found (a breadth-first search), so the first path to reach the goal is a shortest one.
    for (let i = 0; i < queue.length; i++) {
      const { p, path } = queue[i];
      if (same(p, to)) return path;
      // Try the four squares next to this one.
      for (const [dx, dy] of Object.values(dirs)) {
        const n = { x: p.x + dx, y: p.y + dy },
          k = n.x + "," + n.y;
        if (!blocked(r, n) && !seen.has(k)) {
          seen.add(k);
          queue.push({ p: n, path: [...path, n] });
        }
      }
    }
    return null;
  }
  /** Walks to a square along the shortest path. Nothing happens when there is no path. */
  function walk(s, to) {
    if (s.paused) return s;
    const path = route(current(s), s, to);
    if (!path) return s;
    return {
      ...s,
      x: to.x,
      y: to.y,
      notice: path.length ? "Moved to column " + (to.x + 1) + ", row " + (to.y + 1) + "." : "Already here."
    };
  }
  /** Whether a thing or person is on a square right next to the player (not diagonal). */
  function near(s, p) {
    return !!p && Math.abs(s.x - p.x) + Math.abs(s.y - p.y) === 1;
  }
  /** Walks next to a thing or the person in the room, ready to use it or talk. */
  function approach(s, id) {
    if (s.paused) return s;
    const r = current(s),
      target = id === "person" ? r.npc : r.props.find(x => x.id === id);
    if (!target) throw Error("Unknown target");
    if (near(s, target)) return s;
    const paths = Object.values(dirs)
      .map(([dx, dy]) => ({ x: target.x + dx, y: target.y + dy }))
      .map(p => ({ p, path: route(r, s, p) }))
      .filter(x => x.path !== null)
      .sort((a, b) => a.path.length - b.path.length);
    return paths.length ? walk(s, paths[0].p) : s;
  }
  /** Looks at a thing in the room, if the player is next to it; otherwise says to move closer. */
  function inspect(s, id) {
    if (s.paused) return s;
    const o = current(s).props.find(x => x.id === id);
    if (!o) throw Error("Unknown object");
    if (!near(s, o)) return { ...s, notice: "Move closer to " + o.label + " to inspect it." };
    return { ...s, inspected: [...new Set([...s.inspected, id])], notice: o.label + ". You can look around or choose another activity." };
  }
  /** Whether the player can talk to the person: next to them and not paused. */
  function canTalk(s) {
    return !s.paused && near(s, current(s).npc);
  }
  /** Moves the room on by one turn: the person may come nearer, stay or move, and the line says so. */
  function advance(s) {
    if (s.paused) return s;
    const r = current(s),
      turn = (s.sceneTurn || 0) + 1;
    if (!r.npc) return { ...s, sceneTurn: turn % 120, notice: "The space remains quiet. You can stay or explore." };
    if (near(s, r.npc)) return { ...s, sceneTurn: turn % 120, notice: r.npc.name + " is nearby. You can choose whether to talk." };
    const offsets = Object.values(dirs);
    const options = offsets
      .map((_, i) => offsets[(i + turn) % offsets.length])
      .map(([dx, dy]) => ({ x: r.npc.x + dx, y: r.npc.y + dy }))
      .filter(p => inside(p) && !r.props.some(o => same(o, p)) && !same(s, p));
    if (!options.length) return { ...s, sceneTurn: turn % 120, notice: r.npc.name + " is staying here for now." };
    return { ...s, sceneTurn: turn % 120, npcPosition: options[0], notice: r.npc.name + " moved nearby. " + r.npc.routine + "." };
  }
  /** Pauses the room: nothing moves until it resumes. */
  function pause(s) {
    return { ...s, paused: true };
  }
  /** Resumes the room. */
  function resume(s) {
    return { ...s, paused: false };
  }
  const api = { room, start, current, step, route, walk, approach, inspect, canTalk, advance, pause, resume, blocked, near, dirs };
  if (typeof module !== "undefined") module.exports = api;
  else globalThis.spatialKit = api;
})();
