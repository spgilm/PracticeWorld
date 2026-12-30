/**
 * visual.js — Authored visual vocabulary and accessible action decoration. Decorative artwork must not alter native control names or simulation state.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
(() => {
  "use strict";
  // Decorative SVG scenes and action icons. Native control names remain authoritative.
  const scenes = {
    town: ["#b9dfe7", "#b4d39a", "#f4d5a3", "#a95c4e", "town"],
    residence: ["#d9e5d8", "#d5b99a", "#f5e7d3", "#628c79", "room"],
    work: ["#dce8e8", "#c0d0cd", "#f0dec0", "#527c8a", "shop"],
    community: ["#c5e0ee", "#bed6a7", "#f4e6be", "#546e8c", "town"],
    daily: ["#e3e8ce", "#d5b99a", "#f5e7d3", "#896b98", "room"],
    cafe: ["#eadfd0", "#d9bfa3", "#f5e4c7", "#92694d", "shop"],
    library: ["#e4e9d9", "#cbb79d", "#eee1bf", "#6f7693", "shop"]
  };
  const icons = {
    choice: "💬",
    text: "⌨",
    aac: "▦",
    listen: "🔊",
    pause: "⏸",
    resume: "▶",
    back: "←",
    // Not footprints: many players get there on wheels. It is the partner of the back arrow.
    move: "→",
    // The arrow points the way the words say: Move up in a list, Move north on the walking pad.
    up: "↑",
    down: "↓",
    left: "←",
    pick: "✋",
    place: "📥",
    return: "↩",
    person: "👤",
    talk: "💬",
    settings: "⚙"
  };
  /** The colors and kind of one place's picture, or null when it is unknown. */
  function scene(id) {
    if (!Object.hasOwn(scenes, id)) return null;
    const [sky, ground, wall, roof, kind] = scenes[id];
    return { sky, ground, wall, roof, kind };
  }
  /** The picture for an action or tool, or nothing. */
  function icon(id) {
    return Object.hasOwn(icons, id) ? icons[id] : "";
  }
  /** A picture for an action from its label: pick up, place and so on. */
  function actionIcon(label) {
    if (/^Pick up /i.test(label)) return icon("pick");
    if (/^Place /i.test(label)) return icon("place");
    // An arrow to the left means one screen back. The other places are Move west, in the middle of a walking pad, and Move earlier.
    if (/^(Back$|Back to |Return to |End practice$)/i.test(label)) return icon("back");
    if (/^(Return |Retrieve )/i.test(label)) return icon("return");
    if (/^(Talk to |Approach |Move closer to )/i.test(label)) return icon("person");
    // A direction gets its own arrow. "Move back" gets none: a forward arrow would say the opposite.
    const way = /^Move (up|down|north|south|east|west|back|earlier)\b/i.exec(label)?.[1].toLowerCase();
    if (way) return icon({ up: "up", north: "up", down: "down", south: "down", west: "left", east: "move", earlier: "left" }[way]);
    if (/^(Go to |Move (?!my )|Explore on foot)/i.test(label)) return icon("move");
    if (/^(Take a break|Pause practice)$/i.test(label)) return icon("pause");
    if (/^Resume /i.test(label)) return icon("resume");
    return "";
  }
  /** Puts a picture at the start of a button, hidden from screen readers. */
  function decorate(b, symbol) {
    if (symbol) {
      const i = document.createElement("span");
      i.className = "action-symbol";
      i.setAttribute("aria-hidden", "true");
      i.textContent = symbol;
      b.prepend(i);
    }
    return b;
  }
  // Each place card shows a few of the shared, mixed-age cast so scenes are never empty rooms.
  const cast = {
    town: ["Walt", "Taylor"],
    residence: ["Robin", "Dana"],
    work: ["Pat", "Lee"],
    community: ["Rosa", "Casey"],
    daily: ["Drew"],
    cafe: ["Morgan", "Jamie"],
    library: ["Jamie"]
  };
  /** The picture of a place, with its people when the drawing code is loaded. Unknown places throw. */
  function art(id) {
    if (!scene(id)) throw Error("Unknown scene");
    return typeof globalThis.sceneWithPeople === "function"
      ? globalThis.sceneWithPeople(id, "mode-art", cast[id] || [])
      : placeArt.draw(id, "mode-art");
  }
  const api = { scene, icon, actionIcon, art, decorate };
  if (typeof module !== "undefined") module.exports = api;
  else globalThis.visualKit = api;
})();
