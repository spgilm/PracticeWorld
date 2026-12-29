/** game-find.js — Find it: a busy scene and a short picture list. Every item in a list is in its
 * scene. Picking something else just says what it is. */
const findGame = (() => {
  const scenes = Object.freeze({
    kitchen: {
      title: "The kitchen",
      items: [
        ["milk", "Milk", "🥛"],
        ["bread", "Bread", "🍞"],
        ["apple", "Apple", "🍎"],
        ["cheese", "Cheese", "🧀"],
        ["egg", "Egg", "🥚"],
        ["banana", "Banana", "🍌"],
        ["spoon", "Spoon", "🥄"],
        ["cup", "Cup", "☕"],
        ["carrot", "Carrot", "🥕"],
        ["juice", "Juice", "🧃"],
        ["salt", "Salt", "🧂"],
        ["pan", "Frying pan", "🍳"],
        ["plate", "Plate", "🍽️"],
        ["lemon", "Lemon", "🍋"],
        ["grapes", "Grapes", "🍇"],
        ["pear", "Pear", "🍐"]
      ]
    },
    park: {
      title: "The park",
      items: [
        ["ball", "Ball", "⚽"],
        ["dog", "Dog", "🐕"],
        ["tree", "Tree", "🌳"],
        ["kite", "Kite", "🪁"],
        ["bike", "Bike", "🚲"],
        ["bird", "Bird", "🐦"],
        ["hat", "Hat", "🧢"],
        ["flower", "Flower", "🌷"],
        ["bench", "Bench", "🪑"],
        ["sun", "Sun", "☀️"],
        ["duck", "Duck", "🦆"],
        ["sandwich", "Sandwich", "🥪"],
        ["leaf", "Leaf", "🍂"],
        ["butterfly", "Butterfly", "🦋"],
        ["water", "Water bottle", "💧‍🧴"],
        ["frisbee", "Flying disc", "🥏"]
      ]
    },
    desk: {
      title: "The office desk",
      items: [
        ["pen", "Pen", "🖊️"],
        ["phone", "Phone", "📱"],
        ["keys", "Keys", "🔑"],
        ["book", "Book", "📘"],
        ["glasses", "Glasses", "👓"],
        ["mug", "Mug", "☕"],
        ["paper", "Paper", "📄"],
        ["clock", "Clock", "⏰"],
        ["scissors", "Scissors", "✂️"],
        ["laptop", "Laptop", "💻"],
        ["clip", "Paper clip", "📎"],
        ["folder", "Folder", "📁"],
        ["plant", "Plant", "🪴"],
        ["calendar", "Calendar", "📅"],
        ["ruler", "Ruler", "📏"],
        ["tape", "Tape", "🧻"]
      ]
    }
  });
  /** A round: the scene's items in a seeded order and `count` of them to find.
   * The list to find comes from a second, separate shuffle, so the wanted things can be anywhere in the picture. */
  function round(sceneId, seed, count = 3) {
    const scene = scenes[sceneId];
    if (!scene) throw new Error("Unknown scene");
    const random = memoryGame.rng(seed),
      items = memoryGame.shuffle(scene.items, random);
    const want = memoryGame
      .shuffle(scene.items, random)
      .slice(0, Math.min(count, items.length))
      .map(([id]) => id)
      .sort();
    return { scene: sceneId, items: items.map(([id, label, pic]) => ({ id, label, pic })), want, found: [] };
  }
  /** Picking an item: found if wanted, otherwise a gentle note. Never a penalty. */
  function pick(state, id) {
    const item = state.items.find(x => x.id === id);
    if (!item) return { ...state, event: "none" };
    if (state.found.includes(id)) return { ...state, event: "again", item };
    if (!state.want.includes(id)) return { ...state, event: "other", item };
    const found = [...state.found, id];
    return { ...state, found, event: found.length === state.want.length ? "done" : "found", item };
  }
  return { scenes, round, pick };
})();
if (typeof module === "object" && module.exports) {
  globalThis.memoryGame ||= require("./game-memory.js");
  module.exports = findGame;
} else globalThis.findGame = findGame;
