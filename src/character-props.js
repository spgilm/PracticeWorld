/**
 * character-props.js — What people in scenes do with their hands: wave, or hold something that fits the place.
 * Pure SVG strings in the standing figure's coordinates (240 by 680). ui-character.js draws them.
 */
const characterProps = (() => {
  "use strict";
  const r = (x, y, w, h, c, q = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="${c}"/>`;
  const p = (d, c) => `<path d="${d}" fill="${c}"/>`;
  const l = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const o = (x, y, q, c) => `<circle cx="${x}" cy="${y}" r="${q}" fill="${c}"/>`;
  const ink = "#213951",
    paper = "#fff6df";
  /** Each thing is drawn around the hand, which is at 0,0. */
  const things = {
    cup:
      p("M-17 -34H17L13 6Q12 14 4 14H-4Q-12 14 -13 6Z", "#ffffff") + r(-20, -40, 40, 9, "#8a5a3c", 4) + r(-15, -22, 30, 16, "#c86a4c", 2),
    book:
      p("M-34 -34L0 -26V26L-34 18Z", "#bf674c") +
      p("M34 -34L0 -26V26L34 18Z", "#a5543c") +
      p("M-29 -29L0 -22V19L-29 12Z", paper) +
      p("M29 -29L0 -22V19L29 12Z", paper) +
      l("M-22 -17L-7 -13M-22 -7L-7 -3M7 -13L22 -17M7 -3L22 -7", "#b9ad95", 3),
    phone:
      r(-15, -46, 30, 56, "#1f2d44", 7) +
      r(-11, -40, 22, 42, "#8fd0e0", 3) +
      r(-7, -34, 14, 6, "#ffffff", 3) +
      r(-7, -24, 9, 6, "#ffd65a", 3),
    clipboard:
      r(-30, -50, 60, 76, "#9b6244", 5) +
      r(-24, -40, 48, 60, paper, 3) +
      r(-12, -56, 24, 12, "#8fa0aa", 3) +
      l("M-14 -26H16M-14 -12H16M-14 2H8", "#9fb0bd", 4) +
      l("M-19 -26l2 2 3 -5M-19 -12l2 2 3 -5", "#196c69", 3),
    bag:
      p("M-28 -30H28L23 40H-23Z", "#c99a63") +
      p("M-28 -30H28L26 -16H-26Z", "#b48450") +
      l("M-13 -30Q-13 -52 0 -52T13 -30", "#8a6236", 5) +
      p("M-16 -32Q-22 -54 -8 -50Q-4 -40 -8 -30Z", "#5c9a5a") +
      o(12, -36, 9, "#c9503f"),
    box: r(-48, -46, 96, 70, "#cb9061", 4) + r(-9, -46, 18, 70, "#e3b98c") + r(-48, -46, 96, 9, "#b67c4e", 3) + r(18, -4, 24, 18, paper, 2),
    bowl:
      p("M-32 -14H32Q30 18 0 18T-32 -14Z", "#6aa7c4") + p("M-28 -14Q-10 -30 6 -20T28 -14Z", "#e9b949") + l("M12 -20L30 -54", "#b77954", 6),
    can: p("M-26 -26H18V20H-26Z", "#e0a434") + l("M18 0L44 -24M38 -30L52 -18", "#b98325", 8) + l("M-20 -26Q-4 -56 14 -26", "#b98325", 6),
    ball: o(0, -10, 25, "#3d6cb3") + o(-6, -20, 3.2, "#15233f") + o(4, -22, 3.2, "#15233f") + o(0, -13, 3.2, "#15233f"),
    controller:
      p("M-34 -10Q-32 -24 -16 -24H16Q32 -24 34 -10L38 10Q34 22 24 14L14 4H-14L-24 14Q-34 22 -38 10Z", "#f2f4f7") +
      l("M-20 -16V-4M-26 -10H-14", ink, 4) +
      o(16, -14, 3.6, "#c9503f") +
      o(23, -7, 3.6, "#4f8a49"),
    basket:
      p("M-36 -14H36L28 26H-28Z", "#d9b27c") +
      l("M-30 0H30M-28 12H28M-14 -14L-11 26M14 -14L11 26", "#b98d54", 3) +
      p("M-28 -14Q-20 -34 -6 -22Q6 -40 28 -14Z", "#6aa7c4") +
      p("M-4 -14Q8 -30 24 -14Z", "#ffffff"),
    bottle: r(-9, -40, 18, 48, "#8fd0e0", 6) + r(-5, -50, 10, 12, ink, 3) + r(-9, -22, 18, 12, "#ffffff"),
    money: r(-32, -24, 58, 30, "#6fae78", 3) + r(-26, -30, 58, 30, "#8cc394", 3) + o(3, -15, 8, "#5f9b69"),
    tray:
      r(-46, -8, 92, 8, "#5d7196", 4) +
      p("M-34 -26H-10L-13 -8H-31Z", "#ffffff") +
      p("M4 -8Q6 -28 22 -28T40 -8Z", "#e8b05c") +
      r(2, -13, 40, 5, "#5c9a5a", 2),
    rod: l("M-26 22L14 -16", "#4a2d20", 11) + l("M14 -16L230 -190", "#8a4f22", 6.5) + o(6, -2, 10, "#5d6f80") + o(6, -2, 4, "#c9d6dc"),
    putter: l("M-4 -22L0 20", ink, 9) + l("M0 20L88 398", "#c9d6dc", 6) + p("M72 388H122V410H78Z", "#5d6f80"),
    camera:
      r(-40, -34, 80, 54, "#2b3446", 9) +
      r(-14, -44, 28, 14, "#2b3446", 4) +
      o(0, -7, 20, "#8d9aa8") +
      o(0, -7, 13, "#1c2433") +
      o(-4, -11, 4, "#8fd0e0") +
      r(22, -28, 11, 8, "#ffd65a", 2),
    brush:
      l("M-10 24L12 -30", "#b77954", 8) + l("M12 -30L16 -40", "#8d9aa8", 9) + p("M9 -40L24 -36Q30 -56 24 -66Q10 -58 9 -40Z", "#305f91"),
    petbrush:
      l("M-22 6L-4 0", "#5d6f80", 9) + r(-8, -12, 36, 15, "#6a62a6", 6) + l("M-3 4V12M4 4V12M11 4V12M18 4V12M24 4V12", "#dfe6ee", 3),
    // Upright around its middle line, then leaned over.
    guitar:
      '<g transform="translate(-9 -7) rotate(62) scale(.55)">' +
      p(
        "M0 -106C42 -112 76 -98 76 -60C76 -32 60 -24 60 -2C60 22 98 24 100 66C102 110 60 134 0 134C-60 134 -102 110 -100 66C-98 24 -60 22 -60 -2C-60 -24 -76 -32 -76 -60C-76 -98 -42 -112 0 -106Z",
        "#d9793c"
      ) +
      o(0, -8, 27, "#4a2d20") +
      r(-13, -302, 26, 264, "#6d4232") +
      p("M-12 -298L-21 -318L-18 -374Q0 -384 18 -374L21 -318L12 -298Z", "#4a2d20") +
      r(-40, 68, 80, 14, "#4a2d20", 4) +
      l("M-6 -300V76M0 -300V76M6 -300V76", "#f4e6c8", 2.6) +
      "</g>",
    umbrella:
      l("M0 24V-150", ink, 7) +
      p(
        "M-104 -140Q-92 -232 0 -240Q92 -232 104 -140Q86 -156 68 -142Q52 -158 34 -142Q18 -158 0 -142Q-18 -158 -34 -142Q-52 -158 -68 -142Q-86 -156 -104 -140Z",
        "#c9503f"
      ) +
      p("M-34 -142Q-30 -214 0 -240Q30 -214 34 -142Q18 -158 0 -142Q-18 -158 -34 -142Z", "#e27c68"),
    mic: l("M-6 26L4 -26", "#33465c", 9) + o(6, -38, 14, "#8d9aa8") + o(2, -42, 4, "#dfe6ee")
  };
  /** Which place suggests which thing. Places that are not listed leave hands free. */
  const suits = Object.freeze({
    cafe: "cup",
    breakroom: "cup",
    library: "book",
    classroom: "book",
    office: "clipboard",
    warehouse: "box",
    store: "bag",
    checkout: "bag",
    kitchen: "bowl",
    garden: "can",
    bowling: "ball",
    gameroom: "controller",
    laundromat: "basket",
    gym: "bottle",
    bank: "money",
    restaurant: "tray",
    mailroom: "box",
    lake: "rod",
    golf: "putter",
    studio: "brush",
    alley: "ball"
  });
  const twoHands = new Set(["shrug", "ears", "box", "basket", "controller", "book", "tray", "putter", "camera", "guitar"]);
  /**
   * One arm, bent across the front or raised to wave. Drawn for the left side; the caller mirrors it.
   * @param {string} doing A gesture, or a thing in `things`.
   */
  function arm(doing, skin, shirt, long) {
    const shade = "#0b1631";
    if (doing === "wave")
      return (
        p("M66 136Q38 134 26 158L-10 202Q-18 222 0 228Q14 230 24 220L74 178Z", shirt) +
        p("M-14 212Q-10 230 6 226Q20 220 18 204L8 112L-14 112Z", long ? shirt : skin) +
        p(
          "M-17 118Q-22 92 -17 74Q-13 68 -10 76L-9 92L-8 66Q-4 58 0 66L1 91L5 68Q10 61 13 70L11 95L18 84Q25 80 25 88L15 116Q8 128 -8 126Z",
          skin
        ) +
        `<path d="M26 158L-10 202Q-18 222 0 228L30 196Z" fill="${shade}" opacity=".16"/>`
      );
    // Stop (884): the forearm straight up beside the chest and the palm flat toward the listener, fingers together and the
    // thumb in. It stays at shoulder height, so it is above a counter and inside the picture when someone sits.
    if (doing === "stop")
      return (
        p("M62 135Q33 140 27 169L14 214Q10 236 28 240Q44 242 50 224L74 166Z", shirt) +
        p("M14 222Q14 244 32 244Q48 242 48 224L46 150L14 150Z", long ? shirt : skin) +
        p(
          "M12 156L9 104Q8 94 15 92L16 80Q19 71 26 76L27 72Q31 64 38 70L39 74Q46 70 48 79L48 106L58 116Q65 125 58 131L48 141L46 156Z",
          skin
        ) +
        `<path d="M22 80V104M31 74V104M40 76V104" stroke="${shade}" stroke-width="2.5" stroke-linecap="round" opacity=".3" fill="none"/>` +
        `<path d="M14 214Q10 236 28 240L30 222Z" fill="${shade}" opacity=".16"/>`
      );
    // A hand over each ear. It goes in front of the head (see "front" in ui-character.js).
    if (doing === "ears")
      return (
        p("M66 134Q38 136 28 158L4 196Q-4 214 12 220Q28 224 38 210L76 174Z", shirt) +
        p("M-1 203Q0 223 16 222Q30 220 34 206L68 118L42 108Z", long ? shirt : skin) +
        p("M42 116Q34 96 43 79Q49 62 62 61Q79 61 83 78Q87 99 78 113Q67 127 52 122Z", skin) +
        `<path d="M56 66V92M66 64V92M76 70V94" stroke="${shade}" stroke-width="3" stroke-linecap="round" opacity=".28" fill="none"/>`
      );
    if (doing === "point")
      return (
        p("M66 134Q36 136 28 158L4 190Q-6 206 8 214Q22 218 32 206L76 174Z", shirt) +
        p("M-4 214Q-18 208 -18 196L-62 164L-52 146L20 186Z", long ? shirt : skin) +
        p("M-60 167Q-76 164 -78 153L-106 144Q-113 136 -102 133L-74 137Q-66 134 -52 143L-46 152Z", skin) +
        `<path d="M4 190Q-6 206 8 214Q22 218 32 206L26 186Z" fill="${shade}" opacity=".16"/>`
      );
    if (doing === "shrug")
      return (
        p("M64 135Q35 138 28 164L4 216Q-4 234 12 242Q26 246 38 232L76 172Z", shirt) +
        p("M2 242Q-14 238 -16 226L-40 186L-22 172L26 218Z", long ? shirt : skin) +
        p("M-40 190Q-62 190 -70 178Q-72 169 -60 170L-46 172L-58 158Q-58 149 -48 152L-22 170Q-16 182 -26 190Z", skin) +
        `<path d="M4 216Q-4 234 12 242Q26 246 38 232L30 206Z" fill="${shade}" opacity=".16"/>`
      );
    if (doing === "think")
      return (
        p("M62 135Q33 140 27 169L10 232Q6 256 28 260Q42 262 50 248L74 170Z", shirt) +
        p("M12 252Q20 266 40 258L106 172L90 156L30 222Z", long ? shirt : skin) +
        p("M88 174Q82 150 98 138Q116 130 122 140Q124 148 112 152Q118 162 106 176Z", skin) +
        `<path d="M10 232Q6 256 28 260Q42 262 50 248L36 226Z" fill="${shade}" opacity=".16"/><path d="M30 222L90 156" stroke="${shade}" stroke-width="3" opacity=".22"/>`
      );
    if (doing === "up")
      return (
        p("M72 138Q46 134 32 110L2 54Q-6 36 10 28Q26 22 36 36L88 116Z", shirt) +
        p("M4 46L6 -30Q8 -42 20 -42Q32 -40 32 -28L36 38Q20 54 4 46Z", long ? shirt : skin) +
        p("M4 -34Q-6 -52 0 -66Q5 -70 8 -62L9 -84Q14 -92 18 -84L19 -88Q24 -95 27 -86L28 -80Q33 -84 35 -76L35 -48Q36 -34 26 -30Z", skin) +
        `<path d="M2 54Q-6 36 10 28L58 118L32 110Z" fill="${shade}" opacity=".16"/>`
      );
    if (doing === "out")
      return (
        p("M70 126Q44 122 22 126L-20 130Q-36 134 -36 148Q-34 164 -18 166L72 178Z", shirt) +
        p("M-22 131L-86 136Q-98 138 -98 148Q-98 158 -86 160L-20 165Z", long ? shirt : skin) +
        p(
          "M-88 136Q-104 126 -112 130Q-116 134 -108 138L-128 138Q-136 142 -128 147L-132 148Q-138 153 -129 156L-122 158Q-124 163 -114 163L-92 162Q-82 158 -82 146Z",
          skin
        ) +
        `<path d="M-36 148Q-34 164 -18 166L72 178L66 164Z" fill="${shade}" opacity=".16"/>`
      );
    if (doing === "hip")
      return (
        p("M62 135Q34 140 26 168L-12 220Q-22 240 -4 250Q12 254 24 240L76 174Z", shirt) +
        p("M-14 232Q-10 252 6 252L56 292L74 272L22 222Q0 214 -14 232Z", long ? shirt : skin) +
        p("M52 270Q70 258 84 268Q92 280 82 290Q68 300 54 292Z", skin) +
        `<path d="M-12 220Q-22 240 -4 250Q12 254 24 240L14 226Z" fill="${shade}" opacity=".16"/>`
      );
    return (
      p("M62 135Q33 140 27 169L6 242Q0 268 22 274L62 240L74 166Z", shirt) +
      p("M6 248Q4 278 30 276L96 256Q112 250 108 236Q102 224 88 228L42 240Z", long ? shirt : skin) +
      p("M84 230Q100 220 111 229Q120 240 111 251Q99 262 87 255Z", skin) +
      `<path d="M6 250Q4 278 30 276L92 257L88 249L34 264Q14 266 14 246Z" fill="${shade}" opacity=".17"/>`
    );
  }
  /** The thing itself, where the hands meet it. `right` is the side of the holding arm. A seated golfer gets a shorter club. */
  function held(doing, right, seated = false) {
    if (!Object.hasOwn(things, doing)) return "";
    const both = twoHands.has(doing),
      x = both ? 120 : right ? 140 : 100;
    return `<g class="scene-prop" data-prop="${doing}" transform="translate(${x} ${both ? 226 : 228})">${seated && doing === "putter" ? things.putter.replaceAll("398", "216").replace("M72 388H122V410H78Z", "M72 206H122V228H78Z") : things[doing]}</g>`;
  }
  /** What people do with empty hands. */
  const gestures = Object.freeze(["wave", "point", "shrug", "think", "ears", "stop"]);
  /** Arm poses for movement. Each arm can have its own (see "pair" in ui-character.js). */
  const poses = Object.freeze(["up", "out", "hip", "wave", "shrug", "point", "stop"]);
  const known = doing => gestures.includes(doing) || Object.hasOwn(things, doing);
  return { things, suits, twoHands, gestures, poses, arm, held, known };
})();
if (typeof module === "object" && module.exports) module.exports = characterProps;
