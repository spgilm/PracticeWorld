/** game-route.js — Bus route puzzle: lay road on a small town grid to connect home (H) to a place
 * (D). Buildings (#) block the way; = is road already there. No moves counter; a hint shows one
 * square from a known route. Every level ships with a solution the tests check. */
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
  const cell = (level, i) => {
    const { cols } = size(level);
    return level.grid[Math.floor(i / cols)]?.[i % cols];
  };
  const start = index => ({ level: index, roads: [], hintsUsed: 0 });
  /** Road can go on empty squares only. Placing on a road takes it away again. */
  function toggle(state, i) {
    const level = levels[state.level];
    if (cell(level, i) !== ".") return state;
    const roads = state.roads.includes(i) ? state.roads.filter(x => x !== i) : [...state.roads, i];
    return { ...state, roads };
  }
  /** Breadth-first search over road squares from home to the place. */
  function isConnected(level, roads) {
    const { rows, cols } = size(level),
      n = rows * cols;
    const ok = i => {
      const c = cell(level, i);
      return c === "H" || c === "D" || c === "=" || (c === "." && roads.includes(i));
    };
    const from = [...Array(n).keys()].find(i => cell(level, i) === "H"),
      to = [...Array(n).keys()].find(i => cell(level, i) === "D");
    const seen = new Set([from]),
      queue = [from];
    while (queue.length) {
      const at = queue.shift();
      if (at === to) return true;
      const r = Math.floor(at / cols),
        c = at % cols;
      for (const [dr, dc] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1]
      ]) {
        const nr = r + dr,
          nc = c + dc,
          next = nr * cols + nc;
        if (nr < 0 || nc < 0 || nr >= rows || nc >= cols || seen.has(next) || !ok(next)) continue;
        seen.add(next);
        queue.push(next);
      }
    }
    return false;
  }
  /** One square of the known route that isn't road yet, or null. */
  const hint = state => levels[state.level].solution.find(i => !state.roads.includes(i)) ?? null;
  return { levels, size, cell, start, toggle, isConnected, hint };
})();
if (typeof module === "object" && module.exports) module.exports = routeGame;
else globalThis.routeGame = routeGame;
