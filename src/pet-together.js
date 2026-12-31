/**
 * pet-together.js — Time with a pet beyond the everyday care: two toys to pick from (796), a place of its own to rest (797), hand signs for
 * tricks and a short routine (798, 799), and a visitor who asks for nothing (800). Only words, choices and drawings are here; the windows
 * are in ui-pet-together.js. A pet's no is always fine. Nothing here takes away care, growth or a trick.
 */
const petTogether = (() => {
  "use strict";
  const ink = "#1b2150",
    line = (d, c, w, more = "") =>
      `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${more}/>`,
    dot = (x, y, rx, ry, c, more = "") => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}"${more}/>`;

  // ── Two toys (796) ──
  /** [id, words]. Each is drawn around 0,0 and stands on the floor at 0. */
  const toys = Object.freeze([
    ["ball", "Ball"],
    ["feather", "Feather"],
    ["rope", "Rope"],
    ["box", "Box"]
  ]);
  /** What each kind of pet likes, most first. */
  const likes = Object.freeze({
    cat: ["feather", "box", "ball", "rope"],
    dog: ["rope", "ball", "box", "feather"],
    rabbit: ["box", "rope", "ball", "feather"],
    bird: ["feather", "rope", "box", "ball"],
    "guinea pig": ["box", "ball", "rope", "feather"],
    turtle: ["ball", "box", "rope", "feather"]
  });
  /**
   * Which of two toys the pet goes to, or null when it wants neither. Every third time it wants neither, so a no is an ordinary answer.
   * @param {string} kind
   * @param {string[]} pair Two toy ids.
   * @param {number} time How many times toys were put down before.
   */
  const goesTo = (kind, pair, time) => (time % 3 === 2 ? null : likes[kind].find(toy => pair.includes(toy)));
  const toyArt = {
    ball:
      dot(0, -20, 21, 21, "#e03e31", ` stroke="${ink}" stroke-width="3"`) + line("M-15 -34Q8 -20 -15 -6M15 -34Q-8 -20 15 -6", "#fff", 4),
    feather:
      line("M-34 -2L18 -34", "#8a5a3c", 6) +
      `<path d="M14 -34Q22 -66 46 -70Q50 -44 24 -28Z" fill="#35abdb" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>` +
      line("M20 -34L42 -64", "#dff4ff", 3),
    rope:
      line("M-32 -8Q-10 -26 8 -8T36 -14", ink, 17) +
      line("M-32 -8Q-10 -26 8 -8T36 -14", "#f3c98b", 11) +
      line("M-22 -18L-16 -8M-4 -20L-2 -8M16 -8L22 -18", "#b97a34", 3) +
      dot(-34, -8, 9, 9, "#e8743b", ` stroke="${ink}" stroke-width="3"`) +
      dot(38, -14, 9, 9, "#e8743b", ` stroke="${ink}" stroke-width="3"`),
    box:
      `<path d="M-36 -48H36V0H-36Z" fill="#d9a05f" stroke="${ink}" stroke-width="3"/><path d="M-36 -48L-48 -62H-10L0 -48L10 -62H48L36 -48Z" fill="#e9bd85" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>` +
      `<path d="M-17 0V-20A17 17 0 0 1 17 -20V0Z" fill="#5b3a22"/>`
  };

  // ── A place to rest (797) ──
  /** Where the bed can stand: [id, words]. Where that is in the room is in pet-care.js, which knows the saved pet. */
  const nests = Object.freeze([
    ["window", "Under the window"],
    ["shelf", "By the shelf"],
    ["tree", "By the scratching tree"]
  ]);
  /** Whether the pet lies down there now, or looks at it and stays where it is. Shy ones look first. */
  const settles = (kind, time) => (["cat", "rabbit", "turtle"].includes(kind) ? time % 2 === 1 : time % 2 === 0);

  // ── Hand signs (798) ──
  /** What the pet lifts, for the words of a wave. */
  const limb = kind => ({ bird: "wing", turtle: "leg" })[kind] || "paw";
  /** For each trick of pet-care.js: the sign in words, and what the pet does. */
  const signs = Object.freeze({
    sit: ["Lift a flat hand", () => "sits down"],
    wave: ["Wave your hand", kind => "waves a " + limb(kind)],
    spin: ["Draw a circle in the air", () => "turns all the way around"],
    fetch: ["Point at the ball", () => "brings the ball back"],
    "high-five": ["Hold up an open hand", kind => "touches your hand with its " + limb(kind)]
  });
  /** An open hand, 100 by 100, in someone's own skin color. The dark lines behind it are its edge. */
  function openHand(skin) {
    const fingers = "M37 52V27M48 50V20M59 50V23M70 54V32M34 66L19 53";
    return (
      line(fingers, ink, 15) +
      `<path d="M31 48H76V70Q74 88 54 88Q36 88 31 70Z" fill="${skin}" stroke="${ink}" stroke-width="4" stroke-linejoin="round"/>` +
      line(fingers, skin, 9.5) +
      `<path d="M33 50H74V68H33Z" fill="${skin}"/>`
    );
  }
  /** A hand with one finger out, pointing right. */
  const pointing = skin =>
    line("M44 46H84", ink, 16) +
    `<path d="M14 36H46Q56 36 56 48V62Q56 72 46 72H14Z" fill="${skin}" stroke="${ink}" stroke-width="4" stroke-linejoin="round"/>` +
    line("M46 46H84", skin, 10.5) +
    line("M36 58H54M36 66H50", ink, 2.4);
  const arrow = "#1557b0";
  /** The picture on a cue card, 100 by 100: the hand and which way it moves. The arrows have the color of the words, also on a dark card. */
  function sign(id, skin) {
    if (id === "sit")
      return (
        `<path d="M6 84V66L30 62Q38 60 46 61L88 58Q97 58 96 65Q95 71 88 72L62 76Q48 86 32 85Z" fill="${skin}" stroke="${ink}" stroke-width="4" stroke-linejoin="round"/>` +
        `<path d="M34 64Q40 50 52 47Q60 46 59 53Q57 58 50 62" fill="${skin}" stroke="${ink}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>` +
        line("M78 44V14M67 24L78 12L89 24", "currentColor", 6)
      );
    if (id === "wave") return openHand(skin) + line("M10 34Q2 22 10 10M90 34Q98 22 90 10", "currentColor", 6);
    if (id === "spin")
      return (
        `<g transform="translate(-6 24) scale(.82)">${pointing(skin)}</g>` +
        line("M52 34A20 14 0 1 1 84 44", "currentColor", 6) +
        line("M92 34L84 46L71 41", "currentColor", 6)
      );
    if (id === "fetch")
      return (
        `<g transform="translate(-10 0) scale(.9)">${pointing(skin)}</g>` + `<g transform="translate(82 82) scale(.62)">${toyArt.ball}</g>`
      );
    return openHand(skin) + line("M10 20L18 28M50 4V8M92 20L84 28", "currentColor", 6);
  }
  /** The front limb each kind lifts: [where it starts, how it bends, where it ends, color]. The last two look left, so theirs is there. */
  const reach = {
    cat: ["13 6", "32 2", [34, -22], "#d08a4c"],
    dog: ["13 6", "32 2", [34, -22], "#8a5a3c"],
    rabbit: ["13 6", "32 2", [34, -22], "#d9d2c7"],
    bird: ["13 -6", "32 -6", [38, -30], "#2b8a57"],
    "guinea pig": ["-12 29", "-34 38", [-50, 20], "#e8b3a4"],
    turtle: ["-16 29", "-38 40", [-56, 24], "#6fa35a"]
  };
  /** Pets at each size, as in pet-care.js, so a lifted paw fits the body. */
  const sizes = { young: 0.7, grown: 0.9, older: 1 };
  /**
   * The pet doing a trick, around 0,0.
   * @param {string} kind
   * @param {string} art The pet's own drawing (petCare.art).
   * @param {string} id A trick's id.
   * @param {number} t How far it is, from 0 to 1. At 1 it holds still, so the picture shows the trick without any motion.
   * @param {string} stage "young", "grown" or "older".
   * @param {string} skin The person's skin color, for a high five.
   */
  function pose(kind, art, id, t = 1, stage = "older", skin = "#c98a5e") {
    const [from, bend, [x, y], color] = reach[kind],
      size = sizes[stage] || 1,
      way = `M${from}Q${bend} ${x} ${y}`,
      swing = id === "wave" && t < 1 ? (Math.sin(t * 18) * 9).toFixed(1) : 0,
      lift = `<g transform="scale(${size}) rotate(${swing})">${line(way, ink, 15)}${line(way, color, 11)}</g>`;
    if (id === "sit") return `<g transform="translate(0 ${(-16 * (1 - t)).toFixed(1)})">${art}</g>`;
    if (id === "wave") return art + lift;
    if (id === "spin") {
      const across = t < 1 ? Math.cos(t * Math.PI * 4) : 1;
      return (
        `<g transform="scale(${(Math.abs(across) < 0.14 ? 0.14 : across).toFixed(2)} 1)">${art}</g>` +
        line("M-54 26A56 18 0 0 0 46 36", arrow, 5, ' stroke-dasharray="10 9"') +
        `<path d="M38 24L60 28L46 46Z" fill="${arrow}"/>`
      );
    }
    if (id === "fetch") {
      const away = t < 1 ? Math.sin(t * Math.PI) * 60 : 0;
      return `<g transform="translate(${away.toFixed(1)} 0)">${art}<g transform="translate(${kind === "turtle" || kind === "guinea pig" ? -52 : 0} ${kind === "turtle" || kind === "guinea pig" ? 36 : 40}) scale(.5)">${toyArt.ball}</g></g>`;
    }
    // The hand waits right next to the lifted paw, on the side where the paw is.
    return (
      art +
      lift +
      `<g transform="translate(${(x * size + Math.sign(x) * 21 - 33).toFixed(1)} ${(y * size - 48).toFixed(1)}) scale(.62)">${openHand(skin)}</g>`
    );
  }

  // ── A short routine (799) ──
  /** The parts of a routine, in order: a trick, perhaps a break, and another trick. */
  const routine = (first, second, rest) => [first, ...(rest ? ["break"] : []), second];

  // ── A visitor (800) ──
  /** People from town who like to sit with a pet: what they say when they come, when the pet says no to playing, and when they go. */
  const visitors = Object.freeze({
    Bea: ["“I just want to sit here.”", "“That’s fine. I like it quiet, too.”", "“Thanks for having me. Bye, you two.”"],
    Walt: ["“No need to do anything for me.”", "“I don’t feel like running, either.”", "“That was a nice rest. See you.”"],
    Rosa: ["“What a calm place.”", "“Of course. It knows what it wants.”", "“I feel good now. See you soon.”"]
  });
  /** Whether the pet comes closer to a hand that waits. It isn't the same every time. */
  const comesCloser = (kind, time) => (["dog", "guinea pig", "bird"].includes(kind) ? time % 2 === 0 : time % 2 === 1);
  /** An armchair for the visitor, with the middle of its seat at `x` and its feet at `floor`. */
  const chair = (x, floor) =>
    `<g transform="translate(${x} ${floor})"><rect x="-68" y="-178" width="136" height="150" rx="26" fill="#6a5abf" stroke="${ink}" stroke-width="4"/><rect x="-54" y="-8" width="12" height="14" fill="#5b3a22"/><rect x="42" y="-8" width="12" height="14" fill="#5b3a22"/><rect x="-82" y="-96" width="30" height="92" rx="14" fill="#8776db" stroke="${ink}" stroke-width="4"/><rect x="52" y="-96" width="30" height="92" rx="14" fill="#8776db" stroke="${ink}" stroke-width="4"/><rect x="-54" y="-66" width="108" height="60" rx="10" fill="#8776db" stroke="${ink}" stroke-width="4"/></g>`;
  return { toys, goesTo, toyArt, nests, settles, limb, signs, sign, pose, routine, visitors, comesCloser, chair };
})();
if (typeof module === "object" && module.exports) module.exports = petTogether;
