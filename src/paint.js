/** paint.js — The paint studio (roadmap item 172). A picture is a list of strokes, stamps, shapes and colored parts, so undo,
 * redo and sharp printing all work. The page is 600 by 400. Pictures stay on this device.
 * A mark can have a mirror twin (`m`) or stay inside a stencil (`in`). Moving a stamp is one more thing on the list, `{t: "move", i}`,
 * so the stamp keeps its place among the others and one Undo puts it back (items 761–765). */
const paintKit = (() => {
  "use strict";
  const KEY = "practiceworld.paint.v1",
    W = 600,
    H = 400,
    MOST_ITEMS = 400,
    MOST_POINTS = 500,
    MOST_PICTURES = 12,
    MOST_SIZE = 900000;
  const colors = Object.freeze([
    ["#1f2d44", "Navy"],
    ["#c9302c", "Red"],
    ["#e8743b", "Orange"],
    ["#f2b632", "Yellow"],
    ["#4f9a4b", "Green"],
    ["#1f8a8a", "Teal"],
    ["#3a7bd0", "Blue"],
    ["#7a4fb0", "Purple"],
    ["#e08ab0", "Pink"],
    ["#8a5a3c", "Brown"],
    ["#8c97a3", "Gray"],
    ["#ffffff", "White"]
  ]);
  const sizes = Object.freeze([
    [2, "Very thin"],
    [4, "Thin"],
    [12, "Medium"],
    [28, "Thick"],
    [52, "Very thick"]
  ]);
  const S = d => c => `<path d="${d}" fill="${c}"/>`,
    star = "M0 -40L11 -13L40 -12L17 6L25 34L0 18L-25 34L-17 6L-40 -12L-11 -13Z";
  /** Shapes take your color. Stamps have their own colors. All are drawn around 0,0 and about 80 wide. */
  const shapes = Object.freeze({
    circle: ["Circle", S("M0 -38A38 38 0 1 0 0.1 -38Z")],
    square: ["Square", S("M-34 -34H34V34H-34Z")],
    triangle: ["Triangle", S("M0 -38L38 32H-38Z")],
    heart: ["Heart", S("M0 34Q-48 2 -34 -22Q-18 -42 0 -18Q18 -42 34 -22Q48 2 0 34Z")],
    star: ["Star", S(star)],
    cloud: ["Cloud", S("M-40 18Q-46 -6 -22 -8Q-16 -32 8 -24Q28 -28 30 -6Q46 -2 40 18Z")]
  });
  const stamps = Object.freeze({
    flower: [
      "Flower",
      /** The flower stamp: five petals around a middle. */
      () =>
        [0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-22" rx="13" ry="18" fill="#e08ab0" transform="rotate(${a})"/>`).join("") +
        '<circle r="11" fill="#f2b632"/>'
    ],
    leaf: [
      "Leaf",
      /** The leaf stamp. */
      () =>
        '<path d="M0 38Q-34 6 0 -40Q34 6 0 38Z" fill="#4f9a4b"/><path d="M0 34V-26M0 8L14 -6M0 8L-14 -6" stroke="#2f6a33" stroke-width="3" fill="none"/>'
    ],
    fish: [
      "Fish",
      /** The fish stamp. */
      () =>
        '<path d="M-36 -20L-18 0L-36 20Z" fill="#e8743b"/><ellipse cx="6" cy="0" rx="30" ry="19" fill="#e8743b"/><circle cx="22" cy="-5" r="4" fill="#1f2d44"/><path d="M0 -16Q10 0 0 16" stroke="#fff" stroke-width="4" fill="none"/>'
    ],
    bird: [
      "Bird",
      /** The bird stamp. */
      () =>
        '<ellipse cx="0" cy="4" rx="26" ry="19" fill="#3a7bd0"/><circle cx="22" cy="-14" r="13" fill="#3a7bd0"/><path d="M33 -16L46 -11L33 -7Z" fill="#f2b632"/><circle cx="25" cy="-17" r="3" fill="#1f2d44"/><path d="M-22 2L-46 -10L-38 10Z" fill="#2a5da6"/><path d="M-8 0Q4 20 18 4Q6 -8 -8 0Z" fill="#2a5da6"/>'
    ],
    house: [
      "House",
      /** The house stamp. */
      () =>
        '<path d="M-28 -4H28V36H-28Z" fill="#f4d9b0"/><path d="M-38 -2L0 -38L38 -2Z" fill="#c9302c"/><path d="M-8 12H8V36H-8Z" fill="#8a5a3c"/><path d="M12 6H22V16H12Z" fill="#a9d8ec"/>'
    ],
    tree: [
      "Tree",
      /** The tree stamp. */
      () =>
        '<path d="M-6 8H6V38H-6Z" fill="#8a5a3c"/><circle cx="0" cy="-10" r="28" fill="#4f9a4b"/><circle cx="-12" cy="-14" r="8" fill="#6fb56a"/>'
    ],
    sun: [
      "Sun",
      /** The sun stamp: eight rays around a circle. */
      () =>
        [0, 45, 90, 135, 180, 225, 270, 315].map(a => `<path d="M-4 -26H4L0 -40Z" fill="#f2b632" transform="rotate(${a})"/>`).join("") +
        '<circle r="21" fill="#f2b632"/>'
    ],
    moon: ["Moon", () => '<path d="M10 -36A36 36 0 1 0 34 14A28 28 0 0 1 10 -36Z" fill="#f2d98a"/>'],
    note: [
      "Music note",
      () => '<ellipse cx="-14" cy="26" rx="13" ry="9" fill="#1f2d44"/><path d="M-3 26V-34L26 -26V-10L3 -16V26Z" fill="#1f2d44"/>'
    ],
    smile: [
      "Happy face",
      /** The happy face stamp. */
      () =>
        '<circle r="34" fill="#f2b632"/><circle cx="-12" cy="-8" r="4.5" fill="#1f2d44"/><circle cx="12" cy="-8" r="4.5" fill="#1f2d44"/><path d="M-16 8Q0 26 16 8" stroke="#1f2d44" stroke-width="5" fill="none" stroke-linecap="round"/>'
    ]
  });
  /** Outlines to paint inside of. They are shapes, drawn large in the middle of the page. */
  const stencils = Object.freeze(["heart", "star", "circle", "cloud"]),
    STENCIL_AT = "translate(300 200) scale(4.6)";
  /** Where a mirror twin goes: `side` is left and right, `up` is top and bottom. */
  const mirrors = Object.freeze({
    side: ["Left and right", "matrix(-1 0 0 1 600 0)"],
    up: ["Top and bottom", "matrix(1 0 0 -1 0 400)"]
  });
  /** `n` copies of a shape spaced evenly around a circle of radius `r`; `f` draws each one. */
  const ring = (n, r, f) =>
    /** One copy, turned to its place around the circle. */
    Array.from({ length: n }, (_, i) => {
      const a = (i * 2 * Math.PI) / n;
      return f(i, 300 + r * Math.sin(a), 200 - r * Math.cos(a), (a * 180) / Math.PI);
    });
  const petal = (l, w) => `M0 0Q${-w} ${-l * 0.55} 0 ${-l}Q${w} ${-l * 0.55} 0 0Z`,
    move = (d, a) => ({ d, t: `translate(300 200) rotate(${a})` });
  /** A circle as a path, so it can be a part to color. */
  const circle = (x, y, r) => `M${x} ${y - r}A${r} ${r} 0 1 0 ${x + 0.1} ${y - r}Z`;
  /** The guitar is drawn upright around its middle line, then leaned over. */
  const lean = "translate(204 236) rotate(60)";
  /** A part of the guitar. A higher layer is drawn later, so it covers the ones below. */
  const wood = (name, d, layer) => [name, { d, t: lean, layer }];
  /** How far down the neck each metal bar sits: each one is a twelfth of a doubling closer to the bridge, as on a real guitar. */
  const frets = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 16].map(n => Math.round(-300 + 376 * (1 - 2 ** (-n / 12))));
  /**
   * Line drawings to color: [name, parts, ink]. A part is [name, path or {d, t, layer}]. It has a name, so it can be picked from a list.
   * A saved picture remembers a part by its number, so add new parts at the end. Ink is lines on top that aren't colored.
   */
  const drawings = Object.freeze({
    sail: [
      "Sailboat",
      [
        ["Sky", "M0 0H600V270H0Z"],
        ["Sun", "M470 40A44 44 0 1 0 470.1 40Z"],
        ["Far hills", "M0 270L90 210L170 250L280 190L380 250L600 220V270Z"],
        ["Big sail", "M300 60L300 280L150 280Z"],
        ["Small sail", "M316 100L316 280L420 280Z"],
        ["Boat", "M130 292H440L396 340H170Z"],
        ["Flag", "M300 40H346L334 52L346 64H300Z"],
        ["Water", "M0 330Q40 316 80 330T160 330T240 330T320 330T400 330T480 330T560 330T640 330V400H0Z"]
      ]
    ],
    mandala: [
      "Flower circle",
      [
        ["Back", "M0 0H600V400H0Z"],
        ...ring(8, 0, (i, x, y, a) => ["Long petal " + (i + 1), move(petal(190, 46), a)]),
        ...ring(8, 0, (i, x, y, a) => ["Short petal " + (i + 1), move(petal(120, 40), a + 22.5)]),
        ...ring(8, 0, (i, x, y, a) => ["Inner petal " + (i + 1), move(petal(66, 24), a)]),
        ["Center", "M300 174A26 26 0 1 0 300.1 174Z"]
      ]
    ],
    city: [
      "City at night",
      [
        ["Sky", "M0 0H600V400H0Z"],
        ["Moon", "M500 40A36 36 0 1 0 500.1 40Z"],
        ["Tall tower", "M60 110H150V360H60Z"],
        ["Round roof", "M170 200Q225 120 280 200V360H170Z"],
        ["Glass building", "M300 80H390V360H300Z"],
        ["Theater", "M410 220H560V360H410Z"],
        ["Sign", "M430 240H540V280H430Z"],
        ...[0, 1, 2].map(i => ["Tower window " + (i + 1), `M80 ${135 + i * 60}H130V${165 + i * 60}H80Z`]),
        ...[0, 1, 2].map(i => ["Glass window " + (i + 1), `M318 ${105 + i * 70}H372V${150 + i * 70}H318Z`]),
        ["Street", "M0 360H600V400H0Z"]
      ]
    ],
    fish: [
      "Fish and plants",
      [
        ["Water", "M0 0H600V400H0Z"],
        ["Sand", "M0 340Q150 310 300 340T600 336V400H0Z"],
        ["Fish body", { d: "M190 200Q300 90 420 200Q300 310 190 200Z", layer: 1 }],
        ["Tail", "M396 200L500 124Q476 200 500 276Z"],
        ["Top fin", "M246 164Q292 74 388 118Q356 140 364 172Z"],
        ["Bottom fin", "M268 240Q300 318 358 304Q338 274 348 236Z"],
        ["Stripe one", { d: "M286 146Q262 200 286 254Q302 256 316 254Q292 200 316 146Q302 144 286 146Z", layer: 2 }],
        ["Stripe two", { d: "M346 153Q326 200 346 247Q360 242 372 235Q352 200 372 165Q360 158 346 153Z", layer: 2 }],
        ["Left plant", "M84 362C58 330 104 312 80 280C58 250 98 236 84 190C124 230 100 252 112 284C124 314 94 334 112 362Z"],
        ["Right plant", "M516 358C492 330 532 318 512 290C496 266 530 254 520 222C554 252 532 268 542 294C552 320 526 334 542 358Z"],
        ["Bubble one", "M170 90A18 18 0 1 0 170.1 90Z"],
        ["Bubble two", "M136 46A13 13 0 1 0 136.1 46Z"],
        ["Eye", { d: circle(236, 188, 11), layer: 2 }]
      ],
      `<path d="M206 210Q220 218 232 212"/><path d="${circle(234, 188, 3)}" fill="#1f2d44"/>`
    ],
    quilt: [
      "Quilt",
      /** The quilt: six squares, each with its own pattern of shapes to color. */
      Array.from({ length: 6 }, (_, i) => i).flatMap(i => {
        const x = (i % 3) * 200,
          y = i < 3 ? 0 : 200;
        return [
          ["Square " + (i + 1), `M${x} ${y}H${x + 200}V${y + 200}H${x}Z`],
          [
            "Star " + (i + 1),
            `M${x + 100} ${y + 16}L${x + 128} ${y + 72}L${x + 184} ${y + 100}L${x + 128} ${y + 128}L${x + 100} ${y + 184}L${x + 72} ${y + 128}L${x + 16} ${y + 100}L${x + 72} ${y + 72}Z`
          ],
          ["Middle " + (i + 1), `M${x + 100} ${y + 72}L${x + 128} ${y + 100}L${x + 100} ${y + 128}L${x + 72} ${y + 100}Z`]
        ];
      })
    ],
    guitar: [
      "Guitar",
      [
        ["Wall", "M0 0H600V400H0Z"],
        ["Floor", "M0 300H600V400H0Z"],
        wood("Neck", "M-12 -302H12L15 -40H-15Z", 3),
        wood("Head", "M-12 -300L-21 -318L-18 -374Q0 -384 18 -374L21 -318L12 -300Z", 3),
        wood(
          "Body",
          "M0 -106C42 -112 76 -98 76 -60C76 -32 60 -24 60 -2C60 22 98 24 100 66C102 110 60 134 0 134C-60 134 -102 110 -100 66C-98 24 -60 22 -60 -2C-60 -24 -76 -32 -76 -60C-76 -98 -42 -112 0 -106Z",
          1
        ),
        wood("Hole", circle(0, -8, 25), 2),
        wood("Bridge", "M-42 72Q-42 68 -38 68H38Q42 68 42 72V80Q42 84 38 84H-38Q-42 84 -42 80Z", 2),
        // Three on each side of the head.
        wood("Tuning pegs", [-1, 1].flatMap(side => [-326, -344, -362].map(y => circle(side * 28, y, 7))).join(""), 2),
        wood("Ring", circle(0, -8, 36) + "M0 -33A25 25 0 1 1 -0.1 -33Z", 2),
        wood("Pick guard", "M36 -8C58 -2 68 22 60 46C46 52 28 42 18 23.2A36 36 0 0 0 36 -8Z", 2),
        ["Rug", "M40 356A230 32 0 1 0 500 356A230 32 0 1 0 40 356Z"],
        ["Big note", "M92 118V48L150 34V104A17 13 0 1 1 142 93V60L100 70V130A17 13 0 1 1 92 119Z"],
        ["Small note", "M486 236V178Q512 186 510 210Q504 196 494 196V246A15 11 0 1 1 486 236Z"]
      ],
      // The strings, the metal bars and the dots on the neck.
      `<g transform="${lean}" stroke-width="1.6">` +
        [-2.5, -1.5, -0.5, 0.5, 1.5, 2.5].map(n => `<path d="M${n * 3.6} -300L${n * 5} 76"/>`).join("") +
        `<path stroke-width="2.4" d="M-12 -300H12${frets.map(y => `M${(-12 - (3 * (y + 302)) / 262).toFixed(1)} ${y}H${(12 + (3 * (y + 302)) / 262).toFixed(1)}`).join("")}"/></g>`
    ]
  });
  const part = (id, i) => drawings[id]?.[1][i];
  /** An empty painting, on a blank page or on one of the pictures to color. */
  const blank = (drawing = "") => ({
    v: 1,
    drawing: typeof drawing === "string" && Object.hasOwn(drawings, drawing) ? drawing : "",
    paper: "#ffffff",
    items: []
  });
  const num = (v, max) => (Number.isFinite(v) ? Math.round(Math.min(max, Math.max(0, v))) : 0),
    hue = c => (colors.some(x => x[0] === c) ? c : colors[0][0]);
  /** Shapes and stamps can be moved later. A line stays where it was drawn. */
  const canMove = it => it?.t === "shape" || it?.t === "stamp";
  /** Where a shape or a stamp is, and how big. */
  const place = raw => ({ x: num(raw.x, W), y: num(raw.y, H), s: [0.6, 1, 1.8].includes(raw.s) ? raw.s : 1 });
  /** What a mark can have besides its color and place: a mirror twin and a stencil. Only there when it is used. */
  const extras = raw => ({
    ...(typeof raw.m === "string" && Object.hasOwn(mirrors, raw.m) ? { m: raw.m } : {}),
    ...(stencils.includes(raw.in) ? { in: raw.in } : {})
  });
  /** One thing on the page, or null when it makes no sense. `items` is what is on the page already, for something that is moved. */
  function cleanItem(raw, drawing, items = []) {
    if (!raw || typeof raw !== "object") return null;
    if (raw.t === "line") {
      if (!Array.isArray(raw.p) || raw.p.length < 2) return null;
      const p = raw.p.slice(0, MOST_POINTS * 2);
      if (p.length % 2) p.pop();
      return {
        t: "line",
        c: hue(raw.c),
        w: sizes.some(s => s[0] === raw.w) ? raw.w : 4,
        p: p.map((v, i) => num(v, i % 2 ? H : W)),
        ...extras(raw)
      };
    }
    if (raw.t === "shape" && typeof raw.id === "string" && Object.hasOwn(shapes, raw.id))
      return { t: "shape", id: raw.id, c: hue(raw.c), ...place(raw), ...extras(raw) };
    if (raw.t === "stamp" && typeof raw.id === "string" && Object.hasOwn(stamps, raw.id))
      return { t: "stamp", id: raw.id, ...place(raw), ...extras(raw) };
    if (raw.t === "fill" && Number.isInteger(raw.r) && part(drawing, raw.r)) return { t: "fill", r: raw.r, c: hue(raw.c) };
    if (raw.t === "paper") return { t: "paper", c: hue(raw.c) };
    if (raw.t === "move" && Number.isInteger(raw.i) && canMove(items[raw.i]))
      return { t: "move", i: raw.i, x: num(raw.x, W), y: num(raw.y, H) };
    return null;
  }
  /** A saved painting made safe: a known drawing and only well-formed strokes and fills. */
  function clean(raw) {
    const d = blank(raw?.drawing);
    // Where each saved thing went. Something that makes no sense is left out, so the ones after it get a lower number.
    const went = [];
    // Clean the things in order, because a move points at something before it.
    for (const old of Array.isArray(raw?.items) ? raw.items.slice(0, MOST_ITEMS) : []) {
      const it = cleanItem(old?.t === "move" ? { ...old, i: went[old.i] } : old, d.drawing, d.items);
      went.push(it ? d.items.push(it) - 1 : -1);
    }
    return d;
  }
  /** Drops points that are close together, so a long line stays small. */
  function thin(points, gap = 4) {
    const out = points.slice(0, 2);
    // Keep a point only when it is far enough from the last one kept (and always keep the last point), so a line stays small.
    for (let i = 2; i < points.length; i += 2)
      if (Math.hypot(points[i] - out.at(-2), points[i + 1] - out.at(-1)) >= gap || i === points.length - 2)
        out.push(points[i], points[i + 1]);
    return out;
  }
  // History: what is on the page, and what was undone.
  const open = doc => ({ doc: clean(doc), undone: [] });
  /** Adds a stroke or fill to the painting after cleaning it. Starting a new mark clears what could be redone. */
  function add(h, item) {
    const it = cleanItem(item, h.doc.drawing, h.doc.items),
      last = h.doc.items.at(-1);
    if (!it) return h;
    // Moving the same stamp again, one press after the other, is one move. So one Undo puts it back where it was.
    const before = it.t === "move" && last?.t === "move" && last.i === it.i ? h.doc.items.slice(0, -1) : h.doc.items;
    if (before.length >= MOST_ITEMS) return h;
    if (it.t === "line") it.p = thin(it.p);
    return { doc: { ...h.doc, items: [...before, it] }, undone: [] };
  }
  /** Undo: takes the last mark off and keeps it so Redo can bring it back. */
  const undo = h =>
    h.doc.items.length ? { doc: { ...h.doc, items: h.doc.items.slice(0, -1) }, undone: [...h.undone, h.doc.items.at(-1)] } : h;
  const redo = h => (h.undone.length ? { doc: { ...h.doc, items: [...h.doc.items, h.undone.at(-1)] }, undone: h.undone.slice(0, -1) } : h);
  /** The things on the page with every move done. Each one keeps its place in the order, so what was drawn over it still is. */
  function settled(items) {
    const now = [...items];
    // A later move of the same stamp counts, not the one before.
    for (const it of items) if (it.t === "move" && now[it.i]) now[it.i] = { ...now[it.i], x: it.x, y: it.y };
    return now;
  }
  /** Whether a mark lies right on its mirror line, so its twin would land on the same spot. */
  function onMirror(it) {
    const at = it.m === "side" ? W / 2 : H / 2,
      side = it.m === "side" ? 0 : 1;
    return it.t === "line" ? it.p.every((v, i) => i % 2 !== side || v === at) : (side ? it.y : it.x) === at;
  }
  const hasTwin = it => Boolean(it.m) && !onMirror(it);
  /** A stencil's outline, large in the middle of the page. */
  const outline = (id, look = "") => shapes[id][1]("none").replace("<path ", `<path transform="${STENCIL_AT}" ${look}`);
  // Each drawing gets its own number, because two pictures on one screen can't share the name of a stencil.
  let drawn = 0;
  /** A mark with its mirror twin, cut to its stencil. `name` is what the stencil is called in this drawing. */
  function mark(it, name) {
    const one = item(it),
      both = hasTwin(it) ? one + `<g transform="${mirrors[it.m][1]}">${one}</g>` : one;
    return it.in && one ? `<g clip-path="url(#${name}-${it.in})">${both}</g>` : both;
  }
  /** The stencils these marks need, ready to cut with. */
  const cutters = (items, name) => {
    const used = [...new Set(items.map(it => it.in).filter(Boolean))];
    return used.length ? `<defs>${used.map(id => `<clipPath id="${name}-${id}">${outline(id)}</clipPath>`).join("")}</defs>` : "";
  };
  /** One mark by itself, such as a line that is still being drawn. */
  function alone(it) {
    const name = "paint-" + ++drawn;
    return cutters([it], name) + mark(it, name);
  }
  /** One stroke or fill as SVG. A line of one point is drawn as a dot. */
  function item(it) {
    if (it.t === "line") {
      const d = it.p.length === 2 ? `M${it.p[0]} ${it.p[1]}h.1` : "M" + it.p.reduce((s, v, i) => s + (i % 2 ? " " : i ? "L" : "") + v, "");
      return `<path d="${d}" fill="none" stroke="${it.c}" stroke-width="${it.w}" stroke-linecap="round" stroke-linejoin="round"/>`;
    }
    if (it.t === "shape" || it.t === "stamp")
      return `<g transform="translate(${it.x} ${it.y}) scale(${it.s})">${(it.t === "shape" ? shapes : stamps)[it.id][1](it.c)}</g>`;
    return "";
  }
  /** The picture as SVG markup for a 600 by 400 view box. A line drawing's own lines stay on top. `touch` marks each thing, to tap it. */
  function draw(raw, touch = false) {
    const d = clean(raw),
      name = "paint-" + ++drawn,
      paper = d.items.filter(i => i.t === "paper").at(-1)?.c || d.paper,
      fills = {};
    // Find the color of each part of the picture: the last fill on a part wins.
    for (const i of d.items) if (i.t === "fill") fills[i.r] = i.c;
    const [, parts = [], ink] = drawings[d.drawing] || [];
    const lines = parts
      .map(([, p], i) => ({ i, layer: 0, ...(typeof p === "string" ? { d: p } : p) }))
      .sort((a, b) => a.layer - b.layer)
      .map(
        /** One part of the picture, filled with its color or white. */
        o =>
          `<path data-part="${o.i}" d="${o.d}"${o.t ? ` transform="${o.t}"` : ""} fill="${fills[o.i] || "#ffffff"}" stroke="#1f2d44" stroke-width="3" stroke-linejoin="round"/>`
      )
      .join("");
    // A tap goes through the ink to the part under it.
    const top = ink ? `<g fill="none" stroke="#1f2d44" stroke-width="3" stroke-linecap="round" pointer-events="none">${ink}</g>` : "";
    const marks = settled(d.items).map((it, i) => {
      const art = mark(it, name);
      return touch && art ? `<g data-mark="${i}">${art}</g>` : art;
    });
    return cutters(d.items, name) + `<rect width="${W}" height="${H}" fill="${paper}"/>` + lines + top + marks.join("");
  }
  /** What is on the page, in words. */
  function say(raw) {
    const d = clean(raw),
      n = {};
    // Count each line, shape, stamp and colored part. A mirror twin counts, too, because it can be seen.
    for (const i of d.items) {
      const k =
        i.t === "line"
          ? "line"
          : i.t === "fill"
            ? "colored part"
            : i.t === "paper" || i.t === "move"
              ? ""
              : (i.t === "shape" ? shapes : stamps)[i.id][0].toLowerCase();
      if (k) n[k] = (n[k] || 0) + (hasTwin(i) ? 2 : 1);
    }
    const list = Object.entries(n).map(([k, v]) => v + " " + k + (v > 1 ? "s" : "")),
      paper = d.items.filter(i => i.t === "paper").at(-1)?.c,
      inside = [...new Set(d.items.map(i => i.in).filter(Boolean))].map(id => "a " + shapes[id][0].toLowerCase());
    return (
      (d.drawing ? drawings[d.drawing][0] + ". " : "") +
      (list.length ? list.join(", ") + "." : "Nothing on the page yet.") +
      (inside.length ? " Some of it is inside " + inside.join(" and ") + "." : "") +
      (paper && paper !== "#ffffff" ? " On " + colorName(paper) + " paper." : "")
    );
  }
  const colorName = c => colors.find(x => x[0] === c)[1].toLowerCase();
  /** The colors from the list that a mark shows. A stamp can have a few. */
  const colorsIn = it =>
    it.c
      ? [it.c]
      : it.t === "stamp"
        ? [...new Set(stamps[it.id][1]().match(/#[0-9a-f]{6}/g))].filter(c => colors.some(x => x[0] === c))
        : [];
  /** What a thing on the page is called: "heart", "line", or the name of a part of the drawing. */
  const callIt = (it, drawing) =>
    it.t === "line"
      ? "line"
      : it.t === "fill"
        ? part(drawing, it.r)[0].toLowerCase()
        : it.t === "paper"
          ? "paper"
          : (it.t === "shape" ? shapes : stamps)[it.id][0].toLowerCase();
  /** Each color in the picture once, as [color, where it is], newest first. A part that was colored over doesn't count. */
  function colorsOf(raw) {
    const d = clean(raw),
      found = new Map(),
      seen = new Set();
    // Go from the newest thing to the oldest, and keep the first place where each color shows.
    for (const it of [...d.items].reverse()) {
      if (it.t === "move") continue;
      const spot = it.t === "fill" ? "fill" + it.r : it.t === "paper" ? "paper" : "";
      if (spot && seen.has(spot)) continue;
      if (spot) seen.add(spot);
      for (const c of colorsIn(it)) if (!found.has(c)) found.set(c, callIt(it, d.drawing));
    }
    return [...found];
  }
  /** The shapes and stamps that can be moved, newest first: their number in the picture, a name of their own and where they are. */
  function movable(raw) {
    const d = clean(raw),
      count = {},
      out = [];
    // Two flowers are Flower 1 and Flower 2, in the order they were put down.
    settled(d.items).forEach((it, i) => {
      if (!canMove(it)) return;
      const name = (it.t === "shape" ? shapes : stamps)[it.id][0];
      count[name] = (count[name] || 0) + 1;
      out.push({ i, name: name + " " + count[name], x: it.x, y: it.y, s: it.s });
    });
    return out.reverse();
  }
  /** Saved paintings made safe: only well-formed ones, and no more than the most allowed. */
  const cleanAll = raw =>
    (Array.isArray(raw) ? raw : [])
      .filter(p => typeof p?.id === "string" && /^p\d{1,15}$/.test(p.id))
      .slice(0, MOST_PICTURES)
      .map(p => ({ id: p.id, doc: clean(p.doc) }));
  /** My saved paintings from this device, cleaned up, or none. */
  const load = storage => {
    try {
      return cleanAll(JSON.parse(storage.getItem(KEY) || "null"));
    } catch {
      return [];
    }
  };
  /** Keeps the list. Returns why not, or an empty string when it worked. */
  function save(storage, list) {
    const text = JSON.stringify(cleanAll(list));
    if (text.length > MOST_SIZE) return "Your pictures take up too much space. Remove one, then keep this one.";
    try {
      storage.setItem(KEY, text);
      return "";
    } catch {
      return "This browser is not saving right now.";
    }
  }
  return {
    KEY,
    W,
    H,
    MOST_ITEMS,
    MOST_PICTURES,
    colors,
    sizes,
    shapes,
    stamps,
    drawings,
    stencils,
    mirrors,
    outline,
    alone,
    colorName,
    colorsIn,
    colorsOf,
    movable,
    blank,
    clean,
    open,
    add,
    undo,
    redo,
    thin,
    draw,
    say,
    load,
    save
  };
})();
if (typeof module === "object" && module.exports) module.exports = paintKit;
