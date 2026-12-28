/**
 * mosaic.js — Make a mosaic: six designs with twelve tiles each, eight colors, and ideas to start from. Pure rules and drawing.
 * What someone makes stays on this device, with up to twelve mosaics in the gallery. The window is in ui-mosaic.js.
 */
const mosaicKit = (() => {
  "use strict";
  const KEY = "practiceworld.mosaic.v1",
    TILES = 12,
    MOST = 12,
    W = 400,
    H = 300;
  const colors = Object.freeze([
    ["cream", "#f7ecd2"],
    ["gold", "#ecbf57"],
    ["orange", "#df7d42"],
    ["red", "#c0453b"],
    ["plum", "#7d5190"],
    ["blue", "#326aa8"],
    ["teal", "#23796d"],
    ["green", "#7da657"]
  ]);
  const hex = Object.freeze(Object.fromEntries(colors));
  const box = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}Z`,
    round = n => +n.toFixed(1),
    /** An oval, turned around its own middle. */
    oval = (cx, cy, rx, ry, turn = 0) => {
      const a = (turn * Math.PI) / 180,
        dx = round(rx * Math.cos(a)),
        dy = round(rx * Math.sin(a));
      return `M${round(cx - dx)} ${round(cy - dy)}a${rx} ${ry} ${turn} 1 0 ${2 * dx} ${2 * dy}a${rx} ${ry} ${turn} 1 0 ${-2 * dx} ${-2 * dy}Z`;
    };
  /** Twelve rays from the middle to the edge. A ray that passes a corner goes around it. */
  function rays() {
    const cx = W / 2,
      cy = H / 2,
      corner = (Math.atan2(cy, cx) * 180) / Math.PI,
      corners = [corner, 180 - corner, 180 + corner, 360 - corner],
      /** Where a ray at angle `deg` from the middle meets the edge of the picture. */
      edge = deg => {
        const a = (deg * Math.PI) / 180,
          far = Math.min(cx / Math.abs(Math.cos(a) || 1e-9), cy / Math.abs(Math.sin(a) || 1e-9));
        return round(cx + far * Math.cos(a)) + " " + round(cy + far * Math.sin(a));
      };
    /** Each of the twelve rays covers 30 degrees, and bends around any corner it passes. */
    return Array.from({ length: TILES }, (_, i) => {
      const from = i * 30,
        passed = corners.filter(c => c > from && c < from + 30);
      return `M${cx} ${cy}L${[from, ...passed, from + 30].map(edge).join("L")}Z`;
    });
  }
  /** A small circle, a ring and what is around them, each in four quarters. */
  function circles() {
    const cx = W / 2,
      cy = H / 2,
      [small, big] = [58, 116],
      quarters = [
        [1, 1],
        [-1, 1],
        [-1, -1],
        [1, -1]
      ],
      out = [];
    // The four small quarter circles in the middle.
    for (const [sx, sy] of quarters)
      out.push(`M${cx} ${cy}h${sx * small}A${small} ${small} 0 0 ${sx * sy > 0 ? 1 : 0} ${cx} ${cy + sy * small}Z`);
    // The four rings around them, one in each quarter.
    for (const [sx, sy] of quarters) {
      const turn = sx * sy > 0 ? 1 : 0;
      out.push(
        `M${cx + sx * small} ${cy}H${cx + sx * big}A${big} ${big} 0 0 ${turn} ${cx} ${cy + sy * big}V${cy + sy * small}A${small} ${small} 0 0 ${1 - turn} ${cx + sx * small} ${cy}Z`
      );
    }
    // The four outer corners, from the ring out to the edge.
    for (const [sx, sy] of quarters)
      out.push(
        `M${cx + sx * big} ${cy}H${cx + sx * cx}V${cy + sy * cy}H${cx}V${cy + sy * big}A${big} ${big} 0 0 ${sx * sy > 0 ? 0 : 1} ${cx + sx * big} ${cy}Z`
      );
    return out;
  }
  /** Three by two boxes, each cut from corner to corner. The cuts change direction, so they make diamonds. */
  function triangles() {
    const out = [],
      w = W / 3,
      h = H / 2;
    // Two rows of three boxes.
    for (let r = 0; r < 2; r++)
      // Each box is cut corner to corner; the cut changes direction from box to box, so the cuts make diamonds.
      for (let c = 0; c < 3; c++) {
        const [l, t, right, b] = [c * w, r * h, (c + 1) * w, (r + 1) * h].map(round);
        if ((r + c) % 2) out.push(`M${l} ${t}H${right}V${b}Z`, `M${l} ${t}V${b}H${right}Z`);
        else out.push(`M${right} ${t}H${l}V${b}Z`, `M${right} ${t}V${b}H${l}Z`);
      }
    return out;
  }
  /**
   * Each design is a name, twelve shapes and three ideas. A later shape lies on top of an earlier one, which is how the boat gets
   * onto the water. Ideas are the first letters of the colors: c, g, o, r, p, b, t and n for green.
   */
  const designs = Object.freeze({
    squares: [
      "Squares",
      Array.from({ length: TILES }, (_, i) => box((i % 4) * 100, Math.floor(i / 4) * 100, 100, 100)),
      ["gtgttgtggtgt", "bbbbccccrrrr", "gorporpbrpbt"]
    ],
    sun: ["Sunrays", rays(), ["gogogogogogo", "bcbcbcbcbcbc", "gorpbtngorpb"]],
    circles: ["Circles", circles(), ["ggggrrrrbbbb", "tctcctctpgpg", "ccccttttnnnn"]],
    triangles: ["Triangles", triangles(), ["tgtgtggtgtgt", "brcrcrrbrcrc", "tgboprotgbrp"]],
    boat: [
      "Boat",
      [
        box(0, 0, W, 96),
        box(0, 96, W, 104),
        oval(326, 66, 36, 36),
        oval(78, 58, 48, 24),
        "M0 200V160Q56 118 118 200Z",
        "M262 200Q330 126 400 170V200Z",
        box(0, 200, W, 34),
        box(0, 234, W, 33),
        box(0, 267, W, 33),
        "M196 34V186H98Z",
        "M212 66V186H292Z",
        "M84 198H314L282 250H122Z"
      ],
      ["bcgcnntbbcrr", "ogrcppbbbccp", "tcocnnbttgor"]
    ],
    flower: [
      "Flower",
      [
        box(0, 0, 200, 300),
        box(200, 0, 200, 300),
        /** The six petals around the middle, each an oval turned to point outward. */
        box(0, 258, W, 42),
        ...[0, 60, 120, 180, 240, 300].map(turn => {
          const a = ((turn - 90) * Math.PI) / 180;
          return oval(round(200 + 62 * Math.cos(a)), round(112 + 62 * Math.sin(a)), 33, 47, turn);
        }),
        oval(200, 112, 31, 31),
        "M196 254Q128 262 104 208Q172 200 196 254Z",
        "M204 254Q272 262 296 208Q228 200 204 254Z"
      ],
      ["ccnrrrrrrgnn", "bbtgogogornn", "tttcccccconn"]
    ]
  });
  const names = Object.keys(designs),
    letter = { c: "cream", g: "gold", o: "orange", r: "red", p: "plum", b: "blue", t: "teal", n: "green" };
  /** The parts of a design that are never a tile: the flower's stem and the boat's mast. */
  const fixed = {
    boat: '<path d="M204 26V200" stroke="#6d4b34" stroke-width="8" stroke-linecap="round"/>',
    flower: '<path d="M200 150V262" stroke="#3f7d3f" stroke-width="10"/>'
  };
  /** Little stones: a grid with every corner moved a bit, always the same way. Lighter and darker stones make it look like stone. */
  const stones = (() => {
    const size = 25,
      /** Where a grid corner goes: moved a little, always the same way, except on the outer edge. */
      at = (c, r) => {
        const wave = (c * 7 + r * 13) % 11,
          edge = c === 0 || r === 0 || c === W / size || r === H / size;
        return round(c * size + (edge ? 0 : wave - 5) * 0.75) + " " + round(r * size + (edge ? 0 : ((c * 5 + r * 3) % 9) - 4) * 0.8);
      },
      shade = ["", "", ""],
      lines = [];
    // Every row of stones.
    for (let r = 0; r < H / size; r++)
      // Every stone in the row: its outline, and its shade, picked from where it is.
      for (let c = 0; c < W / size; c++) {
        const stone = `M${at(c, r)}L${at(c + 1, r)}L${at(c + 1, r + 1)}L${at(c, r + 1)}Z`,
          kind = (c * 3 + r * 5 + ((c * r) % 4)) % 5;
        lines.push(stone);
        if (kind < 3) shade[kind] += stone;
      }
    return (
      `<path d="${shade[0]}" fill="#fff" opacity=".2"/><path d="${shade[1]}" fill="#1d2433" opacity=".1"/><path d="${shade[2]}" fill="#fff" opacity=".09"/>` +
      `<path d="${lines.join("")}" fill="none" stroke="#fffaf0" stroke-width="2.4" opacity=".55"/>`
    );
  })();
  const blank = () => Array(TILES).fill("cream");
  const fresh = () => ({ design: "squares", tiles: {}, kept: [] });
  /** One mosaic from outside, or null. */
  function cleanOne(raw) {
    if (!raw || typeof raw !== "object" || typeof raw.design !== "string" || !Object.hasOwn(designs, raw.design)) return null;
    if (!Array.isArray(raw.tiles) || raw.tiles.length !== TILES) return null;
    if (raw.tiles.some(c => typeof c !== "string" || !Object.hasOwn(hex, c))) return null;
    return { design: raw.design, tiles: [...raw.tiles] };
  }
  /** Only what this file knows gets through. */
  function clean(raw) {
    const out = fresh();
    if (!raw || typeof raw !== "object") return out;
    if (typeof raw.design === "string" && Object.hasOwn(designs, raw.design)) out.design = raw.design;
    // Keep the tiles of each design only when they are valid colors.
    for (const id of names) {
      const one =
        raw.tiles && typeof raw.tiles === "object" && Object.hasOwn(raw.tiles, id) ? cleanOne({ design: id, tiles: raw.tiles[id] }) : null;
      if (one) out.tiles[id] = one.tiles;
    }
    if (Array.isArray(raw.kept)) out.kept = raw.kept.slice(-MOST).map(cleanOne).filter(Boolean);
    return out;
  }
  /** The mosaic someone is working on. Each design remembers its own colors. */
  const now = s => ({ design: s.design, tiles: s.tiles[s.design] || blank() });
  const put = (s, tiles) => ({ ...s, tiles: { ...s.tiles, [s.design]: tiles } });
  /** Colors one tile. The same color again takes it off. */
  function color(s, i, id) {
    if (!Number.isInteger(i) || i < 0 || i >= TILES || !Object.hasOwn(hex, id)) return s;
    const { tiles } = now(s);
    return put(
      s,
      tiles.map((c, n) => (n === i ? (c === id ? "cream" : id) : c))
    );
  }
  const choose = (s, design) => (Object.hasOwn(designs, design) ? { ...s, design } : s);
  /** Idea number `n` for the design on the table. After the last one comes the first again. */
  const idea = (s, n) => {
    const list = designs[s.design][2];
    return put(
      s,
      [...list[n % list.length]].map(x => letter[x])
    );
  };
  const isBlank = s => now(s).tiles.every(c => c === "cream");
  /** Hangs a copy in the gallery. The oldest one makes room when the wall is full. */
  const hang = s => ({ ...s, kept: [...s.kept, now(s)].slice(-MOST) });
  const takeDown = (s, i) => ({ ...s, kept: s.kept.filter((_, n) => n !== i) });
  /** What a mosaic looks like, in words: "Boat, with blue, cream and gold." */
  function say({ design, tiles }) {
    const used = [...new Set(tiles)],
      last = used.pop();
    return designs[design][0] + ", " + (used.length ? "with " + used.join(", ") + " and " + last : "all " + last) + ".";
  }
  /** The mosaic as SVG markup, 400 by 300. `data-part` is the number of each tile, counted from 0. A `small` one has no stones. */
  function draw({ design, tiles }, small = false) {
    const shapes = designs[design][1],
      first = design === "flower" ? 3 : design === "boat" ? 9 : shapes.length,
      /** One tile of the design, colored with its chosen color. */
      tile = (d, i) =>
        `<path data-part="${i}" d="${d}" fill="${hex[tiles[i]]}" stroke="#4b4238" stroke-width="3.5" stroke-linejoin="round"/>`;
    return (
      shapes.map((d, i) => (i === first ? fixed[design] : "") + tile(d, i)).join("") +
      (small ? "" : `<g class="mosaic-stones" pointer-events="none">${stones}</g>`)
    );
  }
  /** The saved mosaics from storage, made safe, or a fresh start. */
  function load(storage) {
    try {
      return clean(JSON.parse(storage.getItem(KEY) || "null"));
    } catch {
      return fresh();
    }
  }
  /** Keeps it on this device. Returns false when the browser won't. */
  function save(storage, s) {
    try {
      storage.setItem(KEY, JSON.stringify(clean(s)));
      return true;
    } catch {
      return false;
    }
  }
  return {
    KEY,
    TILES,
    MOST,
    W,
    H,
    colors,
    hex,
    designs,
    names,
    fresh,
    blank,
    clean,
    now,
    color,
    choose,
    idea,
    isBlank,
    put,
    hang,
    takeDown,
    say,
    draw,
    load,
    save
  };
})();
if (typeof module === "object" && module.exports) module.exports = mosaicKit;
