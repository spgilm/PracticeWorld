/** jigsaw.js — Cuts a picture into pieces that fit back together (roadmap item 173). The picture is 600 by 400. */
const jigsaw = (() => {
  "use strict";
  const W = 600,
    H = 400;
  /** Pieces -> [across, down]. */
  const sizes = Object.freeze({ 6: [3, 2], 12: [4, 3], 24: [6, 4], 48: [8, 6] });
  /** Which way each inside edge bumps, from a seed: 1 or -1. The two pieces that share an edge use the same number. */
  function cut(count, seed = 1) {
    const [cols, rows] = sizes[count],
      /** How far one edge of a piece bulges in or out: a steady number from the row, column and seed, so a puzzle cuts the same each time. */
      bump = (a, b, c) => {
        let x = Math.imul(a + 1, 374761393) + Math.imul(b + 1, 668265263) + Math.imul(c + seed * 7, 1103515245);
        x = Math.imul(x ^ (x >>> 13), 1274126177);
        return (x >>> 16) % 2 ? 1 : -1;
      };
    /** The bulge of every left edge; the outer edges are straight (0). */
    const across = Array.from({ length: rows }, (_, r) =>
      Array.from({ length: cols + 1 }, (_, c) => (c === 0 || c === cols ? 0 : bump(r, c, 1)))
    ); // left edges
    const down = Array.from({ length: rows + 1 }, (_, r) =>
      Array.from({ length: cols }, (_, c) => (r === 0 || r === rows ? 0 : bump(r, c, 2)))
    ); // top edges
    const w = W / cols,
      h = H / rows,
      pieces = [];
    // Every row of pieces...
    for (let r = 0; r < rows; r++)
      // ...and every piece in the row, with its four edges.
      for (let c = 0; c < cols; c++)
        pieces.push(
          Object.freeze({
            i: r * cols + c,
            r,
            c,
            x: c * w,
            y: r * h,
            edges: Object.freeze({ left: across[r][c], right: across[r][c + 1], top: down[r][c], bottom: down[r + 1][c] })
          })
        );
    return Object.freeze({ count, cols, rows, w, h, pieces: Object.freeze(pieces) });
  }
  const n = v => Math.round(v * 100) / 100;
  /** One side from (x,y) to (X,Y). `out` is how far the bump goes to the left of the direction of travel, in picture units. */
  function side(x, y, X, Y, out) {
    if (!out) return `L${n(X)} ${n(Y)}`;
    /** A point a share `t` along the edge, pushed out by `d` from it. */
    const at = (t, d) =>
      `${n(x + (X - x) * t + (Y - y === 0 ? 0 : -Math.sign(Y - y)) * -d)} ${n(y + (Y - y) * t + (X - x === 0 ? 0 : Math.sign(X - x)) * -d)}`;
    return `L${at(0.36, 0)}C${at(0.4, out * 0.2)} ${at(0.28, out)} ${at(0.5, out)}C${at(0.72, out)} ${at(0.6, out * 0.2)} ${at(0.64, 0)}L${n(X)} ${n(Y)}`;
  }
  /** The outline of a piece in picture coordinates. A bump on one piece is the same curve as the hole in the next. */
  function outline(p, z) {
    const k = Math.min(z.w, z.h) * 0.2,
      { x, y } = p,
      X = x + z.w,
      Y = y + z.h;
    // Across: a bump of 1 goes up on a top edge and down on a bottom edge of the piece above, so both share one curve.
    return (
      `M${n(x)} ${n(y)}` +
      side(x, y, X, y, p.edges.top * k) +
      side(X, y, X, Y, p.edges.right * k) +
      side(X, Y, x, Y, -p.edges.bottom * k) +
      side(x, Y, x, y, -p.edges.left * k) +
      "Z"
    );
  }
  /** "corner piece", "edge piece" or "middle piece". */
  const kind = (p, z) => {
    const flat = Object.values(p.edges).filter(e => !e).length;
    return flat >= 2 ? "corner piece" : flat ? "edge piece" : "middle piece";
  };
  /** Pieces in a mixed order that is never the finished order. */
  function mix(z, seed = 1) {
    const a = z.pieces.map(p => p.i);
    let s = seed * 9301 + 49297;
    // Shuffle with a seeded number maker, the Fisher–Yates way.
    for (let i = a.length - 1; i > 0; i--) {
      s = (s * 9301 + 49297) % 233280;
      const j = Math.floor((s / 233280) * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    if (a.every((v, i) => v === i)) a.push(a.shift());
    return a;
  }
  /** A new puzzle: the pieces cut for `count`, all shuffled in the tray, none placed. */
  const start = (count, seed = 1) => {
    const z = cut(count, seed);
    return { z, tray: mix(z, seed), placed: [] };
  };
  /** Put a piece in a space. It only stays when it belongs there. */
  function put(state, piece, space) {
    if (piece !== space || !state.tray.includes(piece)) return { state, fits: false };
    return { state: { ...state, tray: state.tray.filter(i => i !== piece), placed: [...state.placed, piece] }, fits: true };
  }
  const done = state => !state.tray.length;
  /** A small tip after a piece that didn’t fit: which way to go. */
  function tip(z, piece, space) {
    const a = z.pieces[piece],
      b = z.pieces[space],
      list = [];
    if (a.r < b.r) list.push("higher");
    if (a.r > b.r) list.push("lower");
    if (a.c < b.c) list.push("more to the left");
    if (a.c > b.c) list.push("more to the right");
    return "It goes " + list.join(" and ") + ".";
  }
  /** Whether a piece has a straight side, so it goes on the outside of the picture. */
  const isEdge = p => Object.values(p.edges).some(side => !side);
  /** Whether a puzzle has pieces for the middle, too. The smallest one is all outside. */
  const hasMiddle = z => z.pieces.some(p => !isEdge(p));
  /**
   * The pieces someone sees in the tray (781). With `edges`, only the ones with a straight side, for as long as there are any.
   * This never changes the puzzle: the other pieces wait, and placed pieces stay where they are.
   */
  function inTray(state, edges) {
    const outer = state.tray.filter(i => isEdge(state.z.pieces[i]));
    return edges && outer.length ? outer : state.tray;
  }
  /** The next easy piece: corners first, then edges. */
  const hint = state =>
    [...state.tray].sort((a, b) => {
      const f = i => Object.values(state.z.pieces[i].edges).filter(e => !e).length;
      return f(b) - f(a) || a - b;
    })[0];
  const pictures = Object.freeze([
    ["street", "Main Street", "street", ["Nia/wave", "Ray"]],
    ["park", "The park", "park", ["Player/wave", "Bea"]],
    ["cafe", "The café", "cafe", ["Morgan/cup", "Ines/cup"]],
    ["garden", "The garden", "garden", ["Walt/can"]],
    ["store", "The store", "store", ["Player/basket", "Harjit"]],
    ["library", "The library", "library", ["Jordan/book"]],
    ["bus", "On the bus", "busride", ["Amina", "Kofi"]],
    ["kitchen", "In the kitchen", "kitchen", ["Sam/bowl"]]
  ]);
  return { W, H, sizes, cut, outline, kind, mix, start, put, done, tip, hint, isEdge, hasMiddle, inTray, pictures };
})();
if (typeof module === "object" && module.exports) module.exports = jigsaw;
