/**
 * apartment.js — My apartment (roadmap items 124 and 751–755): four rooms, what can be changed in each, the pictures by day
 * and in the evening, and each room in words. Spots in a room open tools the app already has.
 */
const apartment = (() => {
  "use strict";
  const KEY = "practiceworld.apartment.v1";
  const colors = Object.freeze({
    sage: ["Sage green", "#a9c3ac"],
    sky: ["Sky blue", "#a9cde3"],
    sand: ["Sand", "#ead9bb"],
    rose: ["Soft rose", "#eec4c4"],
    lilac: ["Lilac", "#cfc3e8"],
    cream: ["Cream", "#f4ecd8"],
    navy: ["Navy", "#33507c"],
    rust: ["Rust", "#b4593a"],
    teal: ["Teal", "#1f7a73"],
    gold: ["Gold", "#d99a2b"],
    plum: ["Plum", "#74456f"],
    gray: ["Gray", "#8b97a3"]
  });
  const wall = ["Wall", "sage", "sky", "sand", "rose", "lilac", "cream"],
    strong = ["navy", "rust", "teal", "gold", "plum", "gray"];
  const change = (id, name, options) => Object.freeze({ id, name, options: Object.freeze(options) });
  /** x and y are percent across and down the picture. */
  const spot = (id, name, x, y, open) => Object.freeze({ id, name, x, y, open });
  const rooms = Object.freeze({
    living: {
      name: "Living room",
      changes: [
        change("wall", wall[0], wall.slice(1)),
        change("layout", "Where things are", ["middle", "right"]),
        change("sofa", "Sofa", strong),
        change("art", "Wall art", ["hills", "fish", "shapes", "mine", "none"]),
        change("rug", "Rug", [...strong, "none"]),
        change("extra", "In the corner", ["plant", "lamp", "guitar", "none"])
      ],
      spots: [
        spot("phone", "Practice phone", 21, 70, "openPracticePhone"),
        spot("album", "Photo album", 49, 27, "openPhotoAlbum"),
        spot("books", "Stories to play", 85, 27, "openChapters"),
        spot("door", "Go outside", 8, 48, "openStreet")
      ]
    },
    kitchen: {
      name: "Kitchen",
      changes: [
        change("wall", wall[0], wall.slice(1)),
        change("cabinets", "Cabinets", strong),
        change("counter", "On the counter", ["fruit", "coffee", "flowers", "none"]),
        change("towel", "Towel", strong)
      ],
      spots: [
        spot("stove", "Recipes", 39, 56, "openRecipes"),
        spot("fridge", "Food labels", 88, 45, "openFoodLabels"),
        spot("sink", "Chore chart", 62, 55, "openChores"),
        spot("list", "Grocery trip", 13, 34, "openGroceryTrip")
      ]
    },
    bedroom: {
      name: "Bedroom",
      changes: [
        change("wall", wall[0], wall.slice(1)),
        change("bed", "Blanket", strong),
        change("light", "Light", ["lamp", "string", "moon"]),
        change("friend", "On the bed", ["cat", "bear", "book", "none"])
      ],
      spots: [
        spot("bed", "My day", 38, 62, "openMyDay"),
        spot("closet", "Clothes", 88, 48, "openWardrobe"),
        spot("clock", "Time skills", 61, 24, "openTimeSkills"),
        spot("window", "Winding down", 14, 30, "openWindDown")
      ]
    },
    bathroom: {
      name: "Bathroom",
      changes: [
        change("wall", wall[0], wall.slice(1)),
        change("curtain", "Shower curtain", strong),
        change("mat", "Mat", strong),
        change("shelf", "On the shelf", ["duck", "candle", "plant", "none"])
      ],
      spots: [
        spot("mirror", "Brush my teeth", 46, 34, "brush-teeth"),
        spot("pills", "Pill organizer", 67, 20, "openMedRoutine"),
        spot("shower", "Take a shower", 17, 50, "shower"),
        spot("basket", "Laundry", 88, 72, "openSortGame")
      ]
    }
  });
  const names = Object.freeze({
    middle: "Sofa in the middle",
    right: "Sofa on the right",
    hills: "Hills",
    fish: "A fish",
    shapes: "Shapes",
    mine: "My own painting",
    none: "Nothing",
    plant: "A plant",
    lamp: "A lamp",
    guitar: "A guitar",
    fruit: "Fruit bowl",
    coffee: "Coffee maker",
    flowers: "Flowers",
    string: "String lights",
    moon: "A moon light",
    cat: "A cat",
    bear: "A teddy bear",
    book: "A book",
    duck: "A rubber duck",
    candle: "A candle"
  });
  const nameOf = id => colors[id]?.[0] || names[id] || id;
  /**
   * The saved choices, with anything unknown set back to the first option. `painting` in the living room is the id of the
   * painting on the wall (753), or empty for the newest one.
   */
  const clean = raw => {
    const home = Object.fromEntries(
        Object.entries(rooms).map(([id, room]) => [
          id,
          Object.fromEntries(room.changes.map(c => [c.id, c.options.includes(raw?.[id]?.[c.id]) ? raw[id][c.id] : c.options[0]]))
        ])
      ),
      painting = raw?.living?.painting;
    home.living.painting = typeof painting === "string" ? painting.slice(0, 80) : "";
    return home;
  };
  /**
   * Which of someone's own paintings hangs on the wall. Null means there is none to hang: they have none, or the one they
   * picked is gone. Another painting never takes its place by itself.
   */
  const paintingOf = (home, paintings) =>
    (home.living.painting ? paintings.find(p => p.id === home.living.painting) : paintings[0]) || null;
  /** Where the living room's things stand in each layout (751): the left edge of each, in the picture's units. */
  const places = Object.freeze({
    middle: { sofa: 206, art: 283, shelf: 546, table: 112, extra: 600, me: 508 },
    right: { sofa: 410, art: 487, shelf: 132, table: 150, extra: 312, me: 232 }
  });
  /** The spots of a room, on the things as they stand now. In the living room they move along with the furniture. */
  function spotsOf(id, choices) {
    if (id !== "living") return rooms[id].spots;
    const p = places[choices.layout] || places.middle,
      /** A place across the picture, in percent. */
      across = { phone: p.table + 39, album: p.art + 68, books: p.shelf + 64 };
    return rooms.living.spots.map(s => (across[s.id] ? { ...s, x: Math.round((across[s.id] / 720) * 100) } : s));
  }
  /** The apartment as it was left, or a new one. */
  const load = storage => {
    try {
      return clean(JSON.parse(storage.getItem(KEY) || "null"));
    } catch {
      return clean(null);
    }
  };
  /** Keeps the apartment on this device. Returns false when the browser won't. */
  const save = (storage, home) => {
    try {
      storage.setItem(KEY, JSON.stringify(clean(home)));
      return true;
    } catch {
      return false;
    }
  };

  // ── Pictures: 720 by 400 ──
  const r = (x, y, w, h, c, q = 0, more = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="${c}"${more}/>`;
  const p = (d, c, more = "") => `<path d="${d}" fill="${c}"${more}/>`;
  const l = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const o = (x, y, a, b, c, more = "") => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}"${more}/>`;
  const at = (x, y, s, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">${s}</g>`;
  const n = (k, f) => Array.from({ length: k }, (_, i) => f(i)).join("");
  const hex = id => colors[id][1],
    ink = "#213951",
    wood = "#b77954",
    dark = "#7a4a33";
  /** Color `c` made darker or lighter by `t`. */
  const shade = (c, t) => {
    const v = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
    return (
      "#" +
      v
        .map(x =>
          Math.round(t < 0 ? x * (1 + t) : x + (255 - x) * t)
            .toString(16)
            .padStart(2, "0")
        )
        .join("")
    );
  };
  /** The empty room: a wall with a light skirting board, and a floor of boards that run toward the back. */
  const shell = (wall, floor) =>
    r(0, 0, 720, 280, wall) +
    r(0, 0, 720, 12, shade(wall, 0.35)) +
    r(0, 278, 720, 122, floor) +
    n(11, i => p(`M${i * 72 - 1} 280H${i * 72 + 1}L${i * 98 - 128} 400H${i * 98 - 131}Z`, shade(floor, -0.13))) +
    r(0, 262, 720, 18, "#f8f2e7") +
    r(0, 262, 720, 2, "#ffffff") +
    r(0, 278, 720, 4, ink, 0, ' opacity=".2"');
  /** A window with its frame and cross bars; `view` is what is outside, or plain sky. */
  const windowPane = (x, y, w, h, view) =>
    r(x - 8, y - 8, w + 16, h + 16, "#ffffff", 4) +
    (view || r(x, y, w, h, "#a9d8ec")) +
    l(`M${x + w / 2} ${y}V${y + h}M${x} ${y + h / 2}H${x + w}`, "#ffffff", 5) +
    r(x - 14, y + h + 8, w + 28, 9, "#ffffff", 3);
  /** A potted plant at `x`, `y`, `k` times its normal size. */
  const plant = (x, y, k = 1) =>
    at(
      x,
      y,
      p("M30 60Q-10 40 4 8Q36 22 32 56Q18 6 42 0Q56 24 36 58Q46 20 72 26Q70 54 34 64", "#2f7a5c") + p("M10 60H60L52 112H18Z", "#cd734b"),
      k
    );
  /** What stands in the corner, between x 0 and 100. */
  const extras = {
    plant: plant(6, 176, 1.25),
    lamp: l("M46 326V150", "#5a4a3a", 7) + p("M6 152H86L70 96H22Z", "#f6e3a6") + o(46, 330, 30, 7, "#5a4a3a"),
    guitar: at(
      20,
      150,
      '<g transform="translate(30 106) scale(.42)">' +
        p(
          "M0 -106C42 -112 76 -98 76 -60C76 -32 60 -24 60 -2C60 22 98 24 100 66C102 110 60 134 0 134C-60 134 -102 110 -100 66C-98 24 -60 22 -60 -2C-60 -24 -76 -32 -76 -60C-76 -98 -42 -112 0 -106Z",
          "#d9793c"
        ) +
        o(0, -8, 27, 27, "#4a2d20") +
        r(-13, -302, 26, 264, "#6d4232") +
        p("M-12 -298L-21 -318L-18 -374Q0 -384 18 -374L21 -318L12 -298Z", "#4a2d20") +
        r(-40, 68, 80, 14, "#4a2d20", 4) +
        l("M-6 -300V76M0 -300V76M6 -300V76", "#f4e6c8", 2.6) +
        "</g>"
    ),
    none: ""
  };
  const arts = {
    // The frame of a painting that is gone. It waits for another one.
    gone: r(0, 0, 120, 84, "#f4f1ea") + l("M60 28V56M46 42H74", "#8b97a3", 6),
    mine: r(0, 0, 120, 84, "#ffffff") + p("M44 30L60 46L76 30L82 36L66 52L82 68L76 74L60 58L44 74L38 68L54 52L38 36Z", "#dfe6ee"),
    hills: r(0, 0, 120, 84, "#cfe6ee") + o(92, 22, 10, 10, "#ffd98a") + p("M0 62L34 26L62 54L86 36L120 66V84H0Z", "#5d8f86"),
    fish:
      r(0, 0, 120, 84, "#1f5f7a") +
      o(58, 42, 28, 17, "#f2a65a") +
      p("M34 42L14 26V58Z", "#f2a65a") +
      o(72, 37, 3, 3, "#17303a") +
      o(96, 20, 4, 4, "#bfe6f0") +
      o(102, 34, 3, 3, "#bfe6f0"),
    shapes:
      r(0, 0, 120, 84, "#f7e3c4") +
      o(44, 42, 24, 24, "#c9503f") +
      r(58, 24, 42, 42, "#305f91", 0, ' opacity=".86"') +
      p("M20 74L58 14L74 74Z", "#edc461", ' opacity=".86"')
  };
  const draw = {
    /**
     * The living room with the chosen colors, layout and things. `sky` is what shows through the glass in the door, and
     * `painting` the picture the person painted, or null when the one they picked is gone.
     */
    living: (h, sky, painting) => {
      const at0 = places[h.layout] || places.middle,
        sofa = hex(h.sofa),
        art = h.art === "mine" ? (painting ? "" : painting === null ? arts.gone : arts.mine) : arts[h.art];
      return (
        shell(hex(h.wall), "#c9a27c") +
        // The door, with a window in it.
        r(20, 88, 92, 192, "#f8f2e7", 5) +
        r(27, 95, 78, 185, "#6d4232", 3) +
        `<svg x="38" y="108" width="56" height="66" viewBox="270 60 100 118" preserveAspectRatio="xMidYMid slice">${sky || r(270, 60, 100, 118, "#a9d8ec")}</svg>` +
        l("M66 108V174M38 141H94", "#8a5a3c", 4) +
        r(38, 188, 56, 80, "#8a5a3c", 3) +
        o(97, 196, 5, 5, "#e6bd55") +
        (h.art === "none"
          ? ""
          : at(
              at0.art,
              44,
              r(4, 5, 136, 100, ink, 3, ' opacity=".16"') +
                r(0, 0, 136, 100, dark, 3) +
                (art
                  ? at(8, 8, art)
                  : `<svg class="room-hung" x="8" y="8" width="120" height="84" viewBox="0 0 600 400" preserveAspectRatio="xMidYMid slice">${painting}</svg>`)
            )) +
        // Two shelves of books on the wall.
        at(
          at0.shelf,
          44,
          n(
            2,
            k =>
              r(0, 52 + k * 56, 128, 9, wood, 3) +
              n(8, i =>
                r(
                  7 + i * 14,
                  (i % 3) * 4 + k * 56 + 10,
                  11,
                  42 - (i % 3) * 4,
                  ["#c9503f", "#e9b949", "#3d6cb3", "#4f8a49", "#8a5f9e"][(i + k * 2) % 5],
                  1
                )
              )
          )
        ) +
        (h.rug === "none"
          ? ""
          : at(
              at0.sofa - 206,
              0,
              o(352, 350, 226, 36, hex(h.rug)) + o(352, 349, 200, 28, shade(hex(h.rug), 0.4)) + o(352, 348, 172, 21, hex(h.rug))
            )) +
        // The phone on its small table.
        at(
          at0.table,
          0,
          r(0, 288, 78, 9, wood, 4) +
            r(8, 297, 7, 52, dark) +
            r(63, 297, 7, 52, dark) +
            r(26, 254, 28, 35, "#1f2d44", 5) +
            r(30, 258, 20, 25, "#8fd0e0", 2)
        ) +
        // The sofa: back, seat, arms and two cushions.
        at(
          at0.sofa,
          0,
          r(18, 176, 254, 106, sofa, 24) +
            r(30, 188, 112, 74, shade(sofa, 0.1), 16) +
            r(148, 188, 112, 74, shade(sofa, 0.1), 16) +
            r(24, 238, 242, 44, shade(sofa, 0.24), 13) +
            r(143, 240, 4, 40, shade(sofa, 0.06)) +
            r(16, 274, 258, 32, shade(sofa, -0.2), 10) +
            r(0, 212, 42, 96, sofa, 18) +
            r(4, 216, 34, 30, shade(sofa, 0.12), 14) +
            r(248, 212, 42, 96, sofa, 18) +
            r(252, 216, 34, 30, shade(sofa, 0.12), 14) +
            r(16, 306, 13, 17, dark, 3) +
            r(261, 306, 13, 17, dark, 3) +
            p("M52 198L100 191L108 238L60 246Z", "#f0c86a") +
            l("M60 206L100 230M96 200L66 236", "#d08f4b", 3) +
            p("M196 192L240 200L232 246L188 238Z", "#e2785f")
        ) +
        at(at0.extra, 0, extras[h.extra])
      );
    },
    /** The kitchen. */
    kitchen: (h, sky) =>
      shell(hex(h.wall), "#d9cfc0") +
      windowPane(
        392,
        58,
        150,
        92,
        sky && at(392, 58, `<svg width="150" height="92" viewBox="230 60 240 147" preserveAspectRatio="xMidYMid slice">${sky}</svg>`)
      ) +
      r(40, 70, 110, 86, "#fffdf4", 3) +
      n(4, i => r(56, 88 + i * 15, 60 - i * 8, 5, "#9fb0bd") + r(126, 86 + i * 15, 9, 9, i < 2 ? "#4f8a49" : "#dfe6ee", 2)) +
      r(180, 34, 190, 96, hex(h.cabinets), 4) +
      l("M275 40V124", shade(hex(h.cabinets), -0.2), 4) +
      o(264, 84, 4, 4, "#e6d5a8") +
      o(286, 84, 4, 4, "#e6d5a8") +
      r(150, 214, 430, 14, "#f0ebe0", 3) +
      r(156, 228, 418, 108, hex(h.cabinets), 3) +
      n(5, i => r(372 + i * 41 - 8, 238, 34, 88, shade(hex(h.cabinets), 0.12), 3)) +
      r(226, 222, 120, 114, "#dfe5ea", 4) +
      r(236, 252, 100, 56, "#33465c", 5) +
      r(236, 206, 100, 10, "#33465c", 3) +
      o(262, 205, 17, 5, "#1f2d3d") +
      o(312, 205, 17, 5, "#1f2d3d") +
      n(4, i => o(246 + i * 27, 238, 5, 5, "#33465c")) +
      at(286, 170, r(0, 14, 52, 22, "#c9503f", 5) + r(-20, 18, 22, 6, ink, 3) + r(8, 6, 36, 8, "#a63f31", 3)) +
      r(410, 206, 82, 10, "#c9d3d9", 3) +
      l("M450 206V178Q450 164 466 164Q480 164 480 178", "#8fa0aa", 6) +
      r(520, 214, 34, 54, hex(h.towel), 2) +
      {
        fruit: o(180, 206, 26, 10, "#ffffff") + o(170, 196, 9, 9, "#c9503f") + o(186, 194, 9, 9, "#e9b949") + o(196, 200, 8, 8, "#6fa35a"),
        coffee: r(164, 162, 42, 52, "#33465c", 5) + r(170, 182, 30, 22, "#8fd0e0", 3) + r(174, 196, 20, 10, "#5a3a24"),
        flowers:
          r(176, 184, 20, 30, "#8fbcd0", 4) +
          n(
            5,
            /** One flower on its stem, in one of three colors. */
            i =>
              l(`M186 186L${166 + i * 10} ${156 + (i % 2) * 8}`, "#4f8a49", 3) +
              o(166 + i * 10, 154 + (i % 2) * 8, 8, 8, ["#e0564a", "#f2c443", "#b48be8"][i % 3])
          ),
        none: ""
      }[h.counter] +
      r(592, 54, 104, 282, "#e6ecf0", 8) +
      l("M592 160H696", "#c3ced6", 4) +
      r(602, 96, 7, 42, "#9fb1bd", 3) +
      r(602, 182, 7, 60, "#9fb1bd", 3) +
      r(640, 76, 28, 22, "#ffd98a", 2) +
      r(632, 112, 22, 20, "#f2b3c9", 2),
    /** The bedroom. */
    bedroom: (h, sky) =>
      shell(hex(h.wall), "#c4a587") +
      windowPane(
        46,
        58,
        120,
        110,
        sky && `<svg x="46" y="58" width="120" height="110" viewBox="250 40 200 183" preserveAspectRatio="xMidYMid slice">${sky}</svg>`
      ) +
      p("M30 44Q66 110 40 190H28V44ZM182 44Q146 110 172 190H186V44Z", shade(hex(h.bed), 0.45)) +
      l("M22 44H192", dark, 6) +
      o(440, 96, 30, 30, "#ffffff") +
      o(440, 96, 25, 25, "#f4f8fb") +
      l("M440 96V80M440 96L452 102", ink, 4) +
      r(152, 170, 20, 150, dark, 5) +
      r(152, 186, 300, 40, wood, 8) +
      r(166, 232, 292, 64, "#ffffff", 12) +
      p("M236 226H452Q462 226 462 240V304H236Z", hex(h.bed)) +
      n(4, i => l(`M${270 + i * 48} 228V304`, shade(hex(h.bed), 0.22), 6)) +
      r(176, 206, 70, 36, "#ffffff", 14) +
      r(166, 300, 14, 30, dark) +
      r(446, 300, 14, 30, dark) +
      {
        cat: at(
          330,
          196,
          o(30, 26, 32, 15, "#8a5a3c") +
            o(62, 16, 14, 12, "#8a5a3c") +
            p("M52 8L54 -4L62 5ZM64 5L72 -4L74 9Z", "#8a5a3c") +
            l("M0 28Q-18 20 -12 4", "#8a5a3c", 7)
        ),
        bear: at(
          334,
          176,
          o(24, 34, 20, 18, "#c98a4b") +
            o(24, 10, 15, 14, "#c98a4b") +
            o(12, -1, 5, 5, "#c98a4b") +
            o(36, -1, 5, 5, "#c98a4b") +
            o(24, 14, 6, 5, "#f0d3a3") +
            o(19, 8, 2, 2, ink) +
            o(29, 8, 2, 2, ink)
        ),
        book: at(330, 206, p("M0 10L30 4V22L0 26ZM60 10L30 4V22L60 26Z", "#fff6df") + l("M30 4V22", wood, 3)),
        none: ""
      }[h.friend] +
      {
        lamp:
          r(488, 250, 70, 76, wood, 4) +
          r(498, 262, 50, 22, "#9b6244", 2) +
          l("M522 250V220", "#5a4a3a", 6) +
          p("M500 222H544L536 190H508Z", "#ffe6a0"),
        string:
          l("M200 40Q300 76 400 40T580 40", "#5a4a3a", 3) +
          n(12, i => o(212 + i * 33, 46 + Math.abs(Math.sin(i * 0.9)) * 16, 6, 7, ["#ffd65a", "#ffb0c0", "#9fe0ff"][i % 3])),
        moon: p("M540 150A34 34 0 1 0 540 210A27 27 0 1 1 540 150Z", "#ffe08a")
      }[h.light] +
      r(580, 70, 120, 262, wood, 4) +
      r(588, 80, 50, 244, "#8f5f43", 3) +
      r(642, 80, 50, 244, "#8f5f43", 3) +
      o(630, 206, 4, 4, "#e6d5a8") +
      o(650, 206, 4, 4, "#e6d5a8"),
    /** The bathroom. */
    bathroom: h =>
      shell(hex(h.wall), "#dfe7ea") +
      n(6, i => l(`M0 ${40 + i * 40}H720`, shade(hex(h.wall), 0.3), 2)) +
      r(20, 300, 210, 44, "#ffffff", 16) +
      r(28, 270, 194, 46, "#f6fafc", 12) +
      l("M16 52H236", "#8fa0aa", 7) +
      p("M22 54H150Q132 180 146 288H22Z", hex(h.curtain)) +
      n(4, i => l(`M${44 + i * 28} 58Q${36 + i * 28} 180 ${46 + i * 26} 284`, shade(hex(h.curtain), -0.14), 4)) +
      l("M206 84V52M194 90H218", "#8fa0aa", 6) +
      n(4, i => l(`M${198 + i * 5} 98V${118 + i * 4}`, "#9fd0e4", 2.4)) +
      r(268, 68, 126, 120, "#ffffff", 10) +
      r(278, 78, 106, 100, "#d3ebf3", 6) +
      l("M296 150L346 92M322 160L362 114", "#ffffff", 6) +
      r(262, 220, 140, 18, "#ffffff", 8) +
      p("M282 238H382L368 268H296Z", "#f2f7f9") +
      r(318, 268, 28, 60, "#e6eef1", 3) +
      l("M332 220V204Q332 194 344 194", "#8fa0aa", 6) +
      r(284, 196, 12, 24, "#4f8fbf", 3) +
      l("M290 196V180", "#c9503f", 4) +
      r(434, 96, 120, 9, wood, 3) +
      r(452, 68, 54, 28, "#ffffff", 4) +
      n(4, i => r(456 + i * 12.4, 72, 10, 9, ["#e0564a", "#e9b949", "#4f8a49", "#3d6cb3"][i], 2)) +
      {
        duck: o(528, 86, 14, 10, "#f4d04a") + o(538, 74, 8, 8, "#f4d04a") + p("M545 74L554 77L545 80Z", "#e8833a"),
        candle: r(520, 70, 16, 26, "#f4ecd8", 3) + o(528, 64, 4, 7, "#ffb03a"),
        plant: plant(512, 54, 0.38),
        none: ""
      }[h.shelf] +
      r(440, 232, 84, 34, "#ffffff", 10) +
      p("M446 262H518L504 318H460Z", "#f2f7f9") +
      r(452, 166, 60, 68, "#ffffff", 8) +
      r(464, 316, 40, 14, "#e6eef1", 3) +
      o(330, 362, 92, 17, hex(h.mat)) +
      o(330, 362, 74, 12, shade(hex(h.mat), 0.3)) +
      p("M590 236H680L668 336H602Z", wood) +
      n(4, i => l(`M${594 + i * 3} ${256 + i * 20}H${676 - i * 3}`, "#8f5f43", 4)) +
      p("M596 238Q606 208 630 224Q646 202 668 222L676 238Z", "#8fbcd0") +
      p("M620 226Q640 214 652 232Z", "#e0a434")
  };
  /** Where the light comes from in the evening: across, down and how far it reaches. */
  function lampsOf(id, h) {
    if (id === "living") return h.extra === "lamp" ? [[(places[h.layout] || places.middle).extra + 46, 130, 150]] : [[360, 0, 230]];
    if (id === "bedroom")
      return h.light === "lamp"
        ? [[522, 206, 130]]
        : h.light === "moon"
          ? [[545, 180, 110]]
          : [
              [260, 50, 90],
              [420, 60, 90],
              [560, 50, 80]
            ];
    return id === "kitchen" ? [[300, 0, 230]] : [[331, 62, 150]];
  }
  /**
   * The evening over a room (752): everything a little darker, and a warm light around the lamps. The room itself is drawn
   * the same way, so wall and furniture keep their colors.
   */
  const evening = (id, h) =>
    r(0, 0, 720, 400, "#16213f", 0, ' opacity=".28"') +
    lampsOf(id, h)
      .map(([x, y, far]) => o(x, y, far, far, "#ffd98a", ' opacity=".18"') + o(x, y, far * 0.62, far * 0.62, "#ffe6a8", ' opacity=".26"'))
      .join("");
  /**
   * A room in words (755): every choice in a short sentence, with the places someone left empty on purpose.
   * @param {string} id Which room.
   * @param {object} h The choices in it.
   * @param {boolean} hung Whether a painting of their own is on the wall.
   */
  function describe(id, h, hung) {
    /** "sage green", for a sentence. */
    const low = v => nameOf(v).toLowerCase(),
      lines = ["The walls are " + low(h.wall) + "."];
    if (id === "living")
      lines.push(
        "The sofa is " + low(h.sofa) + (h.layout === "right" ? ". It’s on the right." : ". It’s in the middle."),
        h.art === "none"
          ? "You left the wall empty."
          : h.art === "mine"
            ? hung
              ? "Your own painting hangs on the wall."
              : "A frame on the wall waits for a painting."
            : "On the wall there’s a picture: " + low(h.art) + ".",
        h.rug === "none" ? "There’s no rug." : "The rug is " + low(h.rug) + ".",
        h.extra === "none" ? "You left the corner empty." : "In the corner there’s " + low(h.extra) + "."
      );
    if (id === "kitchen")
      lines.push(
        "The cabinets are " + low(h.cabinets) + ".",
        h.counter === "none" ? "You left the counter empty." : "On the counter: " + low(h.counter) + ".",
        "The towel is " + low(h.towel) + "."
      );
    if (id === "bedroom")
      lines.push(
        "The blanket is " + low(h.bed) + ".",
        { lamp: "The light is a lamp.", string: "The lights are string lights.", moon: "The light looks like a moon." }[h.light],
        h.friend === "none" ? "You left the bed empty." : "On the bed there’s " + low(h.friend) + "."
      );
    if (id === "bathroom")
      lines.push(
        "The shower curtain is " + low(h.curtain) + ".",
        "The mat is " + low(h.mat) + ".",
        h.shelf === "none" ? "You left the shelf empty." : "On the shelf there’s " + low(h.shelf) + "."
      );
    return lines;
  }
  return { KEY, colors, rooms, places, nameOf, clean, load, save, paintingOf, spotsOf, draw, evening, describe };
})();
if (typeof module === "object" && module.exports) module.exports = apartment;
