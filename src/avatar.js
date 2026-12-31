/**
 * avatar.js — Allowlisted fictional appearance model and explicit device-local persistence. Sanitize stored input and never store names or participant records.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
(() => {
  "use strict";
  // Fictional appearance only. No photographs, personal identifiers, or inferred traits.
  const options = {
    age: [
      ["younger", "Younger adult"],
      ["adult", "Adult"],
      ["older", "Older adult"]
    ],
    mobility: [
      ["walking", "Walking"],
      ["wheelchair", "Wheelchair"],
      ["power-chair", "Power chair"],
      ["prosthetic", "Prosthetic leg"],
      ["walker", "Walker"],
      ["crutches", "Crutches"]
    ],
    arms: [
      ["both", "Two arms"],
      ["short-arm", "One shorter arm"],
      ["prosthetic-arm", "Prosthetic arm"]
    ],
    build: [
      ["average", "Average build"],
      ["small", "Small build"],
      ["broad", "Broad build"],
      ["large", "Large build"],
      ["short", "Shorter"]
    ],
    face: [
      ["oval", "Oval"],
      ["angled", "Angular"],
      ["round", "Round"],
      ["soft", "Down syndrome"]
    ],
    shoes: [
      ["chalk", "Chalk", "#e1ded5"],
      ["graphite", "Graphite", "#29364d"],
      ["clay", "Clay", "#a24830"],
      ["sage", "Sage", "#517768"]
    ],
    skin: [
      ["light", "Light", "#f5cfae"],
      ["peach", "Peach", "#edb68b"],
      ["tan", "Tan", "#dca878"],
      ["warm", "Warm brown", "#b77e59"],
      ["brown", "Brown", "#986244"],
      ["deep", "Deep brown", "#63402f"]
    ],
    hair: [
      ["black", "Black", "#292728"],
      ["dark", "Dark brown", "#47352b"],
      ["brown", "Brown", "#815c43"],
      ["blond", "Blond", "#d7ad59"],
      ["red", "Red", "#aa5336"],
      ["gray", "Gray", "#a7a5af"],
      ["white", "White", "#e6e2dc"],
      ["purple", "Purple", "#7755aa"],
      ["teal", "Ocean", "#166774"]
    ],
    style: [
      ["short", "Short"],
      ["curls", "Curly"],
      ["waves", "Wavy"],
      ["bob", "Bob"],
      ["sweep", "Side swept"],
      ["long", "Long"],
      ["braids", "Braids"],
      ["bald", "No hair"],
      ["fade", "Fade"],
      ["bun", "High bun"],
      ["coils", "Coils"],
      ["fringe", "Textured fringe"],
      ["afro", "Afro"],
      ["ponytail", "Ponytail"],
      ["pixie", "Pixie"],
      ["locs", "Locs"],
      ["buzz", "Buzz cut"],
      ["mohawk", "Mohawk"],
      ["pigtails", "Pigtails"],
      ["longwaves", "Long waves"],
      ["hijab", "Hijab"],
      ["turban", "Turban"]
    ],
    eyes: [
      ["brown", "Brown", "#302b28"],
      ["blue", "Blue", "#477cad"],
      ["green", "Green", "#477a55"],
      ["gray", "Gray", "#737b89"]
    ],
    glasses: [
      ["none", "No glasses"],
      ["round", "Round glasses"],
      ["square", "Square glasses"],
      ["cat", "Cat-eye glasses"],
      ["wire", "Wire glasses"],
      ["sun", "Sunglasses"]
    ],
    facial: [
      ["none", "No facial hair"],
      ["beard", "Beard"],
      ["mustache", "Mustache"]
    ],
    top: [
      ["tee", "T-shirt"],
      ["hoodie", "Hoodie"],
      ["bomber", "Bomber jacket"],
      ["denim", "Overshirt"],
      ["kurta", "Kurta"],
      ["sari", "Sari"],
      ["stripes", "Striped shirt"],
      ["polo", "Polo shirt"],
      ["shirt", "Button-up shirt"],
      ["sweater", "Sweater"],
      ["cardigan", "Cardigan"],
      ["vest", "Puffy vest"]
    ],
    legs: [
      ["pants", "Pants"],
      ["shorts", "Shorts"],
      ["skirt", "Skirt"],
      ["long-skirt", "Long skirt"]
    ],
    pants: [
      ["slate", "Slate", "#3a4278"],
      ["ink", "Black", "#212238"],
      ["jeans", "Denim", "#3b65a1"],
      ["sand", "Khaki", "#bf8f56"]
    ],
    outfit: [
      ["teal", "Teal", "#066f63"],
      ["blue", "Blue", "#2857a8"],
      ["plum", "Plum", "#913a72"],
      ["gold", "Gold", "#985e02"],
      ["work", "Work uniform", "#3f477d"],
      ["sports", "Sports red", "#c31828"],
      ["dressy", "Dressy black", "#262631"],
      ["winter", "Winter green", "#0c6f43"],
      ["summer", "Summer coral", "#f66741"],
      ["weekend", "Weekend denim", "#3b6da3"]
    ],
    accessory: [
      ["none", "None"],
      ["hat", "Hat"],
      ["scarf", "Scarf"],
      ["bag", "Bag"],
      ["headphones", "Headphones"],
      ["cane", "Walking cane"],
      ["device", "Communication device"],
      ["board", "Communication board"],
      ["hearing-aid", "Hearing aid"],
      ["guide-dog", "Guide dog"],
      ["cap", "Cap"],
      ["beanie", "Beanie"],
      ["earrings", "Earrings"],
      ["necklace", "Necklace"],
      ["badge", "Work badge"],
      ["hearing-aid-blue", "Blue hearing aid"],
      ["cochlear", "Cochlear implant"],
      ["kippah", "Kippah"],
      ["service-dog", "Service dog"]
    ]
  };
  const defaults = Object.freeze({
    age: "adult",
    mobility: "walking",
    arms: "both",
    build: "average",
    face: "oval",
    shoes: "graphite",
    skin: "tan",
    hair: "dark",
    style: "short",
    eyes: "brown",
    glasses: "none",
    facial: "none",
    top: "tee",
    legs: "pants",
    pants: "slate",
    outfit: "teal",
    accessory: "none"
  });
  /**
   * Create an independent default appearance.
   * @returns {object} Fresh allowlisted appearance.
   */
  function start() {
    return { ...defaults };
  }
  /**
   * Validate and apply one appearance option.
   * @param {object} s Current appearance.
   * @param {string} key Authored category.
   * @param {string} value Authored option ID.
   * @returns {object} New appearance; input is unchanged.
   * @throws {Error} Unknown category or option.
   */
  function update(s, key, value) {
    if (!Object.hasOwn(options, key) || !options[key].some(o => o[0] === value)) throw Error("Unknown appearance choice");
    return { ...s, [key]: value };
  }
  /**
   * Copy only supported appearance fields.
   * @param {*} value Untrusted saved or draft value.
   * @returns {object} Complete safe appearance with defaults for invalid fields.
   */
  function sanitize(value) {
    const s = start();
    if (!value || typeof value !== "object" || Array.isArray(value)) return s;
    // Keep each part of the look that has one of its known values.
    for (const key of Object.keys(options))
      if (Object.hasOwn(value, key) && options[key].some(o => o[0] === value[key])) s[key] = value[key];
    return s;
  }
  /**
   * Resolve an authored color swatch.
   * @param {object} s Current appearance.
   * @param {string} key Color-bearing category.
   * @returns {string|undefined} Authored CSS color.
   */
  function color(s, key) {
    return options[key]?.find(o => o[0] === s[key])?.[2];
  }
  /**
   * The colors for the hands and the raised-hand person in the picture font: skin, a darker line on it, and hair.
   * @param {object} s Current appearance.
   * @returns {string[]} Three CSS colors, in the order of the font's first three.
   */
  function pictureColors(s) {
    const skin = color(s, "skin"),
      line =
        "#" +
        [1, 3, 5]
          .map(i =>
            Math.round(parseInt(skin.slice(i, i + 2), 16) * 0.7)
              .toString(16)
              .padStart(2, "0")
          )
          .join("");
    return [skin, line, color(s, "hair")];
  }
  /**
   * Read optional saved appearance.
   * @param {Storage} storage Browser-local storage interface.
   * @returns {object} Sanitized appearance or defaults.
   */
  function load(storage) {
    try {
      return sanitize(JSON.parse(storage.getItem("practiceworld.avatar.v1")));
    } catch {
      return start();
    }
  }
  /**
   * Save allowlisted appearance on explicit request.
   * @param {Storage} storage Browser-local storage interface.
   * @param {object} s Appearance to sanitize and write.
   * @returns {void} Writes only the avatar key.
   */
  function save(storage, s) {
    storage.setItem("practiceworld.avatar.v1", JSON.stringify(sanitize(s)));
  }
  /**
   * Forget saved appearance.
   * @param {Storage} storage Browser-local storage interface.
   * @returns {void} Removes only the avatar key.
   */
  function forget(storage) {
    storage.removeItem("practiceworld.avatar.v1");
  }
  const api = { options, start, update, sanitize, color, pictureColors, load, save, forget };
  if (typeof module !== "undefined") module.exports = api;
  else globalThis.avatarKit = api;
})();
