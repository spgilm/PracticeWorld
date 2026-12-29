/** game-sort.js — Sort it: put things where they go. Most items have one right bin. A wrong bin is
 * never a fail: it says to try another place, with a hint. Shared by laundry and grocery practice. */
const sortGame = (() => {
  const sets = Object.freeze({
    laundry: {
      title: "Laundry: lights and darks",
      bins: [
        ["lights", "Lights", "🤍"],
        ["darks", "Darks", "🖤"],
        ["colors", "Colors", "🌈"]
      ],
      items: [
        ["white-tee", "White shirt", "👕‍⬜", "lights", "White and pale things go together."],
        ["jeans", "Blue jeans", "👖", "darks", "Jeans are dark."],
        ["black-socks", "Black socks", "🧦‍⬛", "darks", "Black is dark."],
        ["white-towel", "White towel", "🧺‍⬜", "lights", "White goes with lights."],
        ["red-shirt", "Red shirt", "👕‍🟥", "colors", "Bright colors can run, so they go with colors."],
        ["green-hoodie", "Green hoodie", "🧥‍🟩", "colors", "Bright colors go together."],
        ["navy-pants", "Navy pants", "👖‍⬛", "darks", "Navy is a dark color."],
        ["cream-sweater", "Cream sweater", "🧶‍👕", "lights", "Cream is a light color."]
      ]
    },
    recycling: {
      title: "Recycling, trash or compost",
      bins: [
        ["recycle", "Recycling", "♻️"],
        ["trash", "Trash", "🗑️"],
        ["compost", "Compost", "🌱"]
      ],
      items: [
        ["can", "Soda can", "🥫‍🥤", "recycle", "Clean cans are recycled."],
        ["peel", "Banana peel", "🍌", "compost", "Food scraps go in compost."],
        ["bottle", "Plastic bottle", "💧‍🧴", "recycle", "Empty bottles are recycled."],
        ["chip-bag", "Chip bag", "🥔‍🛍️", "trash", "Shiny snack bags go in the trash."],
        ["coffee", "Coffee grounds", "☕", "compost", "Coffee grounds can be composted."],
        ["newspaper", "Newspaper", "📰", "recycle", "Paper is recycled."],
        ["wrapper", "Candy wrapper", "🍬", "trash", "Wrappers go in the trash."],
        ["apple-core", "Apple core", "🍎", "compost", "Fruit scraps go in compost."]
      ]
    },
    washer: {
      title: "Washer settings",
      bins: [
        ["cold", "Cold", "🧊"],
        ["warm", "Warm", "♨️"],
        ["delicate", "Delicate", "🪶"]
      ],
      items: [
        ["dark-jeans", "Dark jeans", "👖‍⬛", "cold", "Cold water keeps dark colors from fading."],
        ["towels", "White towels", "🧺‍⬜", "warm", "Warm water gets towels clean."],
        ["wool", "Wool sweater", "🧶‍👕", "delicate", "Wool can shrink. Use delicate."],
        ["red-shirt", "New red shirt", "👕‍🟥", "cold", "Cold water stops bright colors from running."],
        ["sheets", "Bed sheets", "🛏️", "warm", "Warm water is good for sheets."],
        ["lace", "Lacy top", "👚‍🤍", "delicate", "Delicate keeps thin fabric safe."]
      ]
    },
    grocery: {
      title: "Grocery aisles",
      bins: [
        ["produce", "Fruit and vegetables", "🥦"],
        ["dairy", "Dairy", "🥛"],
        ["bakery", "Bakery", "🥖"]
      ],
      items: [
        ["milk", "Milk", "🥛", "dairy", "Milk is in the dairy case."],
        ["bread", "Bread", "🍞", "bakery", "Bread is in the bakery."],
        ["carrots", "Carrots", "🥕", "produce", "Carrots are vegetables."],
        ["yogurt", "Yogurt", "🥛‍🥄", "dairy", "Yogurt is made from milk."],
        ["bagels", "Bagels", "🥯", "bakery", "Bagels are baked."],
        ["apples", "Apples", "🍎", "produce", "Apples are fruit."],
        ["cheese", "Cheese", "🧀", "dairy", "Cheese is made from milk."],
        ["muffins", "Muffins", "🧁", "bakery", "Muffins are baked."]
      ]
    }
  });
  /** @param {string|object} from A set's name, or a set of the same shape from another feature. An item's place can be a list when more than one is right. */
  const start = from => {
    if (typeof from !== "object" && !sets[from]) throw new Error("Unknown set");
    return { set: from, placed: {}, held: null };
  };
  const setOf = state => (typeof state.set === "object" ? state.set : sets[state.set]);
  /** Picks up a thing that is in this set and not placed yet. Anything else changes nothing. */
  const hold = (state, itemId) =>
    setOf(state).items.some(x => x[0] === itemId) && !state.placed[itemId] ? { ...state, held: itemId } : state;
  /** Put the held item in a bin. Right bin: it stays there. Other bin: a hint, and it stays held. */
  function drop(state, binId) {
    const item = setOf(state).items.find(x => x[0] === state.held);
    if (!item) return { ...state, event: "none" };
    if (![item[3]].flat().includes(binId)) return { ...state, event: "try", hint: item[4] };
    const placed = { ...state.placed, [item[0]]: binId };
    return { ...state, placed, held: null, event: Object.keys(placed).length === setOf(state).items.length ? "done" : "placed" };
  }
  return { sets, start, setOf, hold, drop };
})();
if (typeof module === "object" && module.exports) module.exports = sortGame;
else globalThis.sortGame = sortGame;
