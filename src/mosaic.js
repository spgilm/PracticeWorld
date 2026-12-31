/**
 * mosaic.js — Make a mosaic: six designs with twelve tiles each, eight colors, and ideas to start from. Pure rules and drawing.
 * What someone makes stays on this device, with up to twelve mosaics in the gallery. The window is in ui-mosaic.js.
 * A mosaic can also have tiles that stay as they are (`locks`) and stripes or dots over a color (`patterns`), items 766–770.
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
  /** The middle of each tile, for its number or its lock. */
  const middles = Object.freeze({
    squares: Array.from({ length: TILES }, (_, i) => [(i % 4) * 100 + 50, Math.floor(i / 4) * 100 + 50]),
    sun: Array.from({ length: TILES }, (_, i) => {
      const a = ((i * 30 + 15) * Math.PI) / 180;
      return [round(W / 2 + 112 * Math.cos(a)), round(H / 2 + 112 * Math.sin(a))];
    }),
    // Four in the middle, four in the ring and four in the corners, in the same order as the shapes.
    circles: [28, 62, 0].flatMap((far, n) =>
      [
        [1, 1],
        [-1, 1],
        [-1, -1],
        [1, -1]
      ].map(([x, y]) => (n === 2 ? [200 + x * 160, 150 + y * 118] : [200 + x * far, 150 + y * far]))
    ),
    triangles: triangles().map(d => {
      const n = d.match(/-?[\d.]+/g).map(Number),
        // A box is M x y H x V y: three corners, two of them sharing a side.
        xs = d.includes("V" + n.at(-1) + "Z") ? [n[0], n[2], n[2]] : [n[0], n[0], n[3]],
        ys = d.includes("V" + n.at(-1) + "Z") ? [n[1], n[1], n[3]] : [n[1], n[2], n[2]];
      return [round((xs[0] + xs[1] + xs[2]) / 3), round((ys[0] + ys[1] + ys[2]) / 3)];
    }),
    boat: [
      [250, 26],
      [345, 128],
      [326, 66],
      [70, 58],
      [52, 172],
      [368, 178],
      [40, 217],
      [40, 250],
      [40, 283],
      [165, 140],
      [238, 150],
      [200, 226]
    ],
    flower: [
      [40, 60],
      [360, 60],
      [60, 280],
      ...[0, 60, 120, 180, 240, 300].map(turn => {
        const a = ((turn - 90) * Math.PI) / 180;
        return [round(200 + 70 * Math.cos(a)), round(112 + 70 * Math.sin(a))];
      }),
      [200, 112],
      [140, 228],
      [260, 228]
    ]
  });
  /** The tiles that touch the outside of the picture, in the order of a walk around it, so two colors can take turns. */
  const edges = Object.freeze({
    squares: [0, 1, 2, 3, 7, 11, 10, 9, 8, 4],
    sun: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
    circles: [8, 9, 10, 11],
    triangles: [0, 2, 4, 5, 10, 11, 9, 7],
    boat: [0, 1, 4, 6, 7, 8, 5],
    flower: [0, 2, 1]
  });
  /** What can go over a color. Each has the word that goes before the color's name. */
  const looks = Object.freeze({ stripes: ["Stripes", "striped"], dots: ["Dots", "dotted"] });
  /** Dark marks on a light color, light marks on a dark one, so a pattern can always be seen. */
  const inkOn = c => (["cream", "gold", "orange", "green"].includes(c) ? "#1d2433" : "#ffffff");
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
  /** Only real colors with stripes or dots, or nothing at all. */
  function cleanPatterns(raw) {
    const list = colors.flatMap(([c]) =>
      raw && typeof raw === "object" && Object.hasOwn(raw, c) && typeof raw[c] === "string" && Object.hasOwn(looks, raw[c])
        ? [[c, raw[c]]]
        : []
    );
    return list.length ? { patterns: Object.fromEntries(list) } : {};
  }
  /** One mosaic from outside, or null. */
  function cleanOne(raw) {
    if (!raw || typeof raw !== "object" || typeof raw.design !== "string" || !Object.hasOwn(designs, raw.design)) return null;
    if (!Array.isArray(raw.tiles) || raw.tiles.length !== TILES) return null;
    if (raw.tiles.some(c => typeof c !== "string" || !Object.hasOwn(hex, c))) return null;
    return { design: raw.design, tiles: [...raw.tiles], ...cleanPatterns(raw.patterns) };
  }
  const isTile = i => Number.isInteger(i) && i >= 0 && i < TILES;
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
    // The tiles that stay and the patterns belong to a design, too. They are only there when someone uses them.
    for (const id of names) {
      const own = part => (raw[part] && typeof raw[part] === "object" && Object.hasOwn(raw[part], id) ? raw[part][id] : null),
        held = own("locks"),
        locks = Array.isArray(held) ? [...new Set(held.filter(isTile))].sort((a, b) => a - b) : [],
        { patterns } = cleanPatterns(own("patterns"));
      if (locks.length) out.locks = { ...out.locks, [id]: locks };
      if (patterns) out.patterns = { ...out.patterns, [id]: patterns };
    }
    if (Array.isArray(raw.kept)) out.kept = raw.kept.slice(-MOST).map(cleanOne).filter(Boolean);
    return out;
  }
  /** The mosaic someone is working on. Each design remembers its own colors. */
  const now = s => ({ design: s.design, tiles: s.tiles[s.design] || blank(), ...cleanPatterns(s.patterns?.[s.design]) });
  const put = (s, tiles) => ({ ...s, tiles: { ...s.tiles, [s.design]: tiles } });
  /** The tiles that stay as they are, in the design on the table. */
  const locked = s => s.locks?.[s.design] || [];
  /** New colors for the design on the table. A tile that stays keeps its own. */
  const paintOver = (s, tiles) => {
    const { tiles: old } = now(s),
      held = locked(s);
    return put(
      s,
      tiles.map((c, i) => (held.includes(i) ? old[i] : c))
    );
  };
  /** Keeps a tile as it is, or lets it change again. */
  function lock(s, i) {
    if (!isTile(i)) return s;
    const held = locked(s),
      next = held.includes(i) ? held.filter(n => n !== i) : [...held, i].sort((a, b) => a - b),
      locks = { ...s.locks, [s.design]: next };
    if (!next.length) delete locks[s.design];
    const out = { ...s, locks };
    if (!Object.keys(locks).length) delete out.locks;
    return out;
  }
  /** Lets every tile of this design change again. */
  const unlock = s => locked(s).reduce(lock, s);
  /** Two tiles trade colors. Nothing happens when one of them stays as it is. */
  function swap(s, a, b) {
    const { tiles } = now(s),
      held = locked(s);
    if (!isTile(a) || !isTile(b) || a === b || held.includes(a) || held.includes(b)) return s;
    return put(
      s,
      tiles.map((c, i) => (i === a ? tiles[b] : i === b ? tiles[a] : c))
    );
  }
  /** Two colors take turns around the outside. The tiles inside stay the same. */
  function border(s, one, two) {
    if (!Object.hasOwn(hex, one) || !Object.hasOwn(hex, two)) return s;
    const around = edges[s.design];
    return paintOver(
      s,
      now(s).tiles.map((c, i) => (around.includes(i) ? (around.indexOf(i) % 2 ? two : one) : c))
    );
  }
  /** Stripes or dots over every tile of a color in this design. Anything else makes the color plain again. */
  function pattern(s, color, look) {
    if (!Object.hasOwn(hex, color)) return s;
    const mine = { ...s.patterns?.[s.design] },
      patterns = { ...s.patterns };
    if (typeof look === "string" && Object.hasOwn(looks, look)) mine[color] = look;
    else delete mine[color];
    if (Object.keys(mine).length) patterns[s.design] = mine;
    else delete patterns[s.design];
    const out = { ...s, patterns };
    if (!Object.keys(patterns).length) delete out.patterns;
    return out;
  }
  /** Colors one tile. The same color again takes it off. */
  function color(s, i, id) {
    if (!isTile(i) || !Object.hasOwn(hex, id) || locked(s).includes(i)) return s;
    const { tiles } = now(s);
    return put(
      s,
      tiles.map((c, n) => (n === i ? (c === id ? "cream" : id) : c))
    );
  }
  const choose = (s, design) => (Object.hasOwn(designs, design) ? { ...s, design } : s);
  /** Idea number `n` for the design on the table. After the last one comes the first again. Tiles that stay keep their color. */
  const idea = (s, n) => {
    const list = designs[s.design][2];
    return paintOver(
      s,
      [...list[n % list.length]].map(x => letter[x])
    );
  };
  /** Every tile of this design is cream, plain and free to change again. The other designs keep their colors. */
  function restart(s) {
    const out = put(unlock(s), blank());
    if (!out.patterns?.[s.design]) return out;
    const patterns = { ...out.patterns };
    delete patterns[s.design];
    return clean({ ...out, patterns });
  }
  const isBlank = s => now(s).tiles.every(c => c === "cream");
  const isFull = s => s.kept.length >= MOST;
  /** Hangs a copy in the gallery, last or right after number `after`. A full wall stays as it is, so nothing is lost. */
  const hang = (s, after = s.kept.length - 1) =>
    isFull(s) ? s : { ...s, kept: [...s.kept.slice(0, after + 1), now(s), ...s.kept.slice(after + 1)] };
  /** Puts this mosaic where number `i` hangs. */
  const hangInstead = (s, i) => ({ ...s, kept: s.kept.map((m, n) => (n === i ? now(s) : m)) });
  const same = (a, b) => JSON.stringify(cleanOne(a)) === JSON.stringify(cleanOne(b));
  /** The newest one on the wall with the same design as the one on the table, or -1. */
  const relative = s => s.kept.map(m => m.design).lastIndexOf(s.design);
  const takeDown = (s, i) => ({ ...s, kept: s.kept.filter((_, n) => n !== i) });
  /** A color with its pattern: "blue", or "striped blue". */
  const call = (c, patterns) => (patterns?.[c] ? looks[patterns[c]][1] + " " : "") + c;
  /** What a mosaic looks like, in words: "Boat, with blue, cream and gold." */
  function say({ design, tiles, patterns }) {
    const used = [...new Set(tiles)].map(c => call(c, patterns)),
      last = used.pop();
    return designs[design][0] + ", " + (used.length ? "with " + used.join(", ") + " and " + last : "all " + last) + ".";
  }
  // Each drawing gets its own number, because two mosaics on one screen can't share the name of a pattern.
  let drawn = 0;
  /** The stripes and dots one drawing needs. */
  const weave = (patterns, name) =>
    Object.entries(patterns)
      .map(
        ([c, look]) =>
          `<pattern id="${name}-${c}" width="24" height="24" patternUnits="userSpaceOnUse"${look === "stripes" ? ' patternTransform="rotate(45)"' : ""}>` +
          (look === "stripes" ? `<path d="M0 0H9V24H0Z"` : `<circle cx="12" cy="12" r="6"`) +
          ` fill="${inkOn(c)}" opacity=".72"/></pattern>`
      )
      .join("");
  /** The mosaic as SVG markup, 400 by 300. `data-part` is the number of each tile, counted from 0. A `small` one has no stones. */
  function draw({ design, tiles, patterns = {} }, small = false) {
    const shapes = designs[design][1],
      name = "mosaic-" + ++drawn,
      first = design === "flower" ? 3 : design === "boat" ? 9 : shapes.length,
      /** One tile of the design, colored with its chosen color. */
      tile = (d, i) =>
        `<path data-part="${i}" d="${d}" fill="${hex[tiles[i]]}" stroke="#4b4238" stroke-width="3.5" stroke-linejoin="round"/>` +
        (patterns[tiles[i]] ? `<path d="${d}" fill="url(#${name}-${tiles[i]})" pointer-events="none"/>` : "");
    return (
      (Object.keys(patterns).length ? `<defs>${weave(patterns, name)}</defs>` : "") +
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
    middles,
    edges,
    looks,
    fresh,
    blank,
    clean,
    now,
    color,
    choose,
    idea,
    isBlank,
    put,
    locked,
    lock,
    unlock,
    swap,
    border,
    pattern,
    restart,
    isFull,
    hang,
    hangInstead,
    same,
    relative,
    takeDown,
    call,
    say,
    draw,
    load,
    save
  };
})();
if (typeof module === "object" && module.exports) module.exports = mosaicKit;
