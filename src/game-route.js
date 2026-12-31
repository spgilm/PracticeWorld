/** game-route.js — Bus route puzzle: lay road on a small town grid to connect home (H) to a place
 * (D). Buildings (#) block the way; = is road already there. No moves counter; a hint shows one
 * square from a known route. Every level ships with a solution the tests check.
 * Someone can add a stop that the road has to go past (784), and close one square of a finished road to find another way (785). */
const routeGame = (() => {
  const levels = Object.freeze(
    [
      { id: "library", to: "the library", grid: ["H....D", "..##..", "......", "##..##", "......"], solution: [1, 2, 3, 4] },
      {
        id: "park",
        to: "the park",
        grid: ["H.#...", "..#.#.", ".##.#D", "....#.", "##...."],
        solution: [6, 12, 18, 19, 20, 26, 27, 28, 29, 23]
      },
      { id: "job", to: "work", grid: ["#....D", "#.##.#", "H.#...", "..#.##", "......"], solution: [13, 7, 1, 2, 3, 4] },
      {
        id: "store",
        to: "the grocery store",
        grid: ["H..#..", "##.#.#", "...#..", ".#...#", "D#.#.."],
        solution: [1, 2, 8, 14, 13, 12, 18]
      },
      {
        id: "clinic",
        to: "the clinic",
        grid: ["....#H", ".##.#.", ".#....", "D#.##.", "...#.."],
        solution: [11, 17, 16, 15, 14, 20, 26, 25, 24]
      },
      { id: "cafe", to: "the café", grid: ["H#....", "...##.", "##.#..", "D..#.#", "##...."], solution: [6, 7, 8, 14, 20, 19] },
      { id: "pool", to: "the pool", grid: ["..#..D", "#.#.#.", "H...#.", "##=#..", "....#."], solution: [13, 14, 15, 9, 3, 4] },
      {
        id: "friend",
        to: "a friend's house",
        grid: ["H.....", "####.#", "D..#..", ".#.#.#", "...=.."],
        solution: [1, 2, 3, 4, 10, 16, 22, 28, 26, 20, 14, 13]
      }
    ].map(Object.freeze)
  );
  const size = level => ({ rows: level.grid.length, cols: level.grid[0].length });
  /** The letter in square `i` of the level's grid, counting across the rows. */
  const cell = (level, i) => {
    const { cols } = size(level);
    return level.grid[Math.floor(i / cols)]?.[i % cols];
  };
  /** `stop` is a square the bus has to go past, and `closed` is one it can't use right now. Most of the time there is neither. */
  const start = index => ({ level: index, roads: [], hintsUsed: 0, stop: null, closed: null });
  /** Road can go on empty squares only. Placing on a road takes it away again. */
  function toggle(state, i) {
    const level = levels[state.level];
    if (cell(level, i) !== "." || i === state.closed) return state;
    const roads = state.roads.includes(i) ? state.roads.filter(x => x !== i) : [...state.roads, i];
    return { ...state, roads };
  }
  /** Can the bus be on this square: home, the place, or any road? */
  const drivable = (level, roads, i) => {
    const c = cell(level, i);
    return c === "H" || c === "D" || c === "=" || (c === "." && roads.includes(i));
  };
  const ways = Object.freeze([
    ["up", -1, 0],
    ["right", 0, 1],
    ["down", 1, 0],
    ["left", 0, -1]
  ]);
  /** The sides where a square joins its neighbors, as [side, square]. The picture and the answer both use this. */
  function joins(level, roads, i) {
    const { rows, cols } = size(level),
      r = Math.floor(i / cols),
      c = i % cols;
    if (!drivable(level, roads, i)) return [];
    return ways
      .filter(([, dr, dc]) => r + dr >= 0 && c + dc >= 0 && r + dr < rows && c + dc < cols)
      .map(([side, dr, dc]) => [side, (r + dr) * cols + c + dc])
      .filter(([, next]) => drivable(level, roads, next));
  }
  /** Breadth-first search over road squares from home to the place. */
  function isConnected(level, roads) {
    const { rows, cols } = size(level),
      n = rows * cols;
    const from = [...Array(n).keys()].find(i => cell(level, i) === "H"),
      to = [...Array(n).keys()].find(i => cell(level, i) === "D");
    const seen = new Set([from]),
      queue = [from];
    // A breadth-first search along the roads from Home: true as soon as it reaches the destination.
    while (queue.length) {
      const at = queue.shift();
      if (at === to) return true;
      // Every square the road joins this one to, once each.
      for (const [, next] of joins(level, roads, at)) {
        if (seen.has(next)) continue;
        seen.add(next);
        queue.push(next);
      }
    }
    return false;
  }
  /** The square with this letter: H for home, D for the place. */
  const find = (level, letter) => {
    const { rows, cols } = size(level);
    return [...Array(rows * cols).keys()].find(i => cell(level, i) === letter);
  };
  /**
   * The way from one square to another that needs the least new road, or null when there is none.
   * @param {(i:number) => number} cost What each square costs: 0 for road that is there, 1 for new road, Infinity where no bus can go.
   * @returns {number[]|null} Every square on the way, with both ends.
   */
  function path(level, from, to, cost) {
    const { rows, cols } = size(level),
      best = Array(rows * cols).fill(Infinity),
      came = {},
      line = [from];
    best[from] = 0;
    // Each square looks at its neighbors again whenever someone found a cheaper way to it. The board is small, so this ends quickly.
    while (line.length) {
      const at = line.shift(),
        c = at % cols;
      // Up, right, down and left, but never around the side of the board.
      for (const [, dr, dc] of ways) {
        const next = at + dr * cols + dc;
        if (c + dc < 0 || c + dc >= cols || next < 0 || next >= best.length) continue;
        // A tiny cost for every step, so the bus doesn't wander over road that is free.
        const sum = best[at] + cost(next) + 0.01;
        if (sum < best[next]) {
          best[next] = sum;
          came[next] = at;
          line.push(next);
        }
      }
    }
    if (best[to] === Infinity) return null;
    const squares = [to];
    // Go back from the end to the beginning.
    while (squares[0] !== from) squares.unshift(came[squares[0]]);
    return squares;
  }
  /**
   * The whole way for a puzzle as it is now: from home, past the stop if there is one, to the place.
   * With `built`, the bus can only use road that is there. Without it, it can go wherever road could be.
   */
  function trip(state, built) {
    const level = levels[state.level],
      ends = [find(level, "H"), ...(state.stop === null ? [] : [state.stop]), find(level, "D")],
      cost = i => {
        if (i === state.closed || cell(level, i) === "#") return Infinity;
        return drivable(level, state.roads, i) ? 0 : built ? Infinity : 1;
      },
      legs = ends.slice(1).map((to, n) => path(level, ends[n], to, cost));
    return legs.every(Boolean) ? [...new Set(legs.flat())] : null;
  }
  /** Whether the bus gets there on the road that is built, past the stop if there is one. */
  const arrives = state => trip(state, true) !== null;
  /** Whether a square can be a stop: an open square that the bus could get to. */
  const canStop = (state, i) => cell(levels[state.level], i) === "." && i !== state.closed && trip({ ...state, stop: i }, false) !== null;
  /**
   * A square of the finished road that can close, because there is another way around it. The one that needs the least new road comes
   * first, so most of the road stays. Null when this level has only one way.
   */
  function canClose(state) {
    if (state.closed !== null || !arrives(state)) return null;
    let best = null;
    // Try closing each piece of new road that the bus uses.
    for (const i of trip(state, true).filter(x => state.roads.includes(x) && x !== state.stop)) {
      const after = close(state, i),
        way = !arrives(after) && trip(after, false);
      if (!way) continue;
      const fresh = way.filter(x => !drivable(levels[state.level], after.roads, x)).length;
      if (!best || fresh < best.fresh) best = { i, fresh };
    }
    return best && best.i;
  }
  /** Closes one square. The rest of the road stays where it is. */
  const close = (state, i) => ({ ...state, closed: i, roads: state.roads.filter(x => x !== i) });
  /** Opens the closed square again, with its road back on it. */
  const reopen = state => (state.closed === null ? state : { ...state, closed: null, roads: [...state.roads, state.closed] });
  /** One square to try next that isn't road yet, or null. A stop or a closed square changes the known route, so then it is worked out. */
  const hint = state =>
    (state.stop === null && state.closed === null ? levels[state.level].solution : trip(state, false) || []).find(
      i => !drivable(levels[state.level], state.roads, i)
    ) ?? null;
  return { levels, size, cell, start, toggle, joins, isConnected, arrives, canStop, canClose, close, reopen, hint };
})();
if (typeof module === "object" && module.exports) module.exports = routeGame;
else globalThis.routeGame = routeGame;
