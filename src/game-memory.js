/** game-memory.js — Memory match: find pairs of town pictures. No timer, no score; every flip is
 * read aloud. Seeded deals keep tests repeatable. */
const memoryGame = (() => {
  const pictures = Object.freeze([
    ["bus", "Bus"],
    ["cafe", "Coffee cup"],
    ["home", "House"],
    ["shop", "Shopping cart"],
    ["pet", "Paw print"],
    ["book", "Book"],
    ["heart", "Heart"],
    ["calendar", "Calendar"],
    ["bowling", "Bowling ball"],
    ["water", "Glass of water"],
    ["bag", "Work bag"],
    ["sound", "Music"]
  ]);
  const sizes = Object.freeze([6, 8, 12]);
  /** A random number maker that gives the same numbers for the same seed. */
  function rng(seed) {
    let a = seed >>> 0;
    /** The next number between 0 and 1 (the mulberry32 method), always the same series for the same seed. */
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  /** The list in a random order, using `random`. */
  function shuffle(list, random) {
    const out = [...list];
    // Shuffle a copy the Fisher–Yates way, using `random`.
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }
  /** A fresh game of `size` cards: size/2 pictures, each twice, in a seeded order. */
  function deal(seed, size = 8) {
    if (!sizes.includes(size)) throw new Error("Pick 6, 8 or 12 cards.");
    const random = rng(seed),
      picks = shuffle(pictures, random).slice(0, size / 2);
    return { cards: shuffle([...picks, ...picks], random).map(([key, label]) => ({ key, label })), up: [], matched: [], turns: 0 };
  }
  /** Turns card i face up. Two face-up cards that don't match turn back down on the next flip. */
  function flip(state, i) {
    // A card already face up can be picked again only after a miss, when both cards turn back down.
    if (
      !Number.isInteger(i) ||
      i < 0 ||
      i >= state.cards.length ||
      state.matched.includes(i) ||
      (state.up.includes(i) && state.up.length < 2)
    )
      return { ...state, event: "none" };
    let up = state.up.length === 2 ? [] : [...state.up];
    up.push(i);
    if (up.length < 2) return { ...state, up, event: "first" };
    const [a, b] = up,
      same = state.cards[a].key === state.cards[b].key;
    const matched = same ? [...state.matched, a, b] : state.matched;
    return {
      ...state,
      up: same ? [] : up,
      matched,
      turns: state.turns + 1,
      event: same ? (matched.length === state.cards.length ? "done" : "match") : "miss"
    };
  }
  /**
   * Two people share one board (783). After two cards the other person goes on, whether it was a pair or not, so waiting is never long.
   * Nobody has their own pile: every pair belongs to both.
   * @param {number} who 0 or 1, the person who turned the last card.
   */
  const next = (state, who) => (["match", "miss"].includes(state.event) ? 1 - who : who);
  const done = state => state.matched.length === state.cards.length;
  return { pictures, sizes, deal, flip, next, done, rng, shuffle };
})();
if (typeof module === "object" && module.exports) module.exports = memoryGame;
else globalThis.memoryGame = memoryGame;
