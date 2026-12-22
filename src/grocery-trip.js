/** grocery-trip.js — Groceries start to finish: a picture list, a budget check, shopping, paying
 * and putting things away. All amounts are in cents and pretend. */
const groceryTrip = (() => {
  const items = Object.freeze(
    [
      ["milk", "Milk", "🥛", 349, "fridge"],
      ["eggs", "Eggs", "🥚", 299, "fridge"],
      ["cheese", "Cheese", "🧀", 399, "fridge"],
      ["yogurt", "Yogurt", "🍨", 125, "fridge"],
      ["bread", "Bread", "🍞", 279, "cupboard"],
      ["cereal", "Cereal", "🥣", 429, "cupboard"],
      ["pasta", "Pasta", "🍝", 159, "cupboard"],
      ["rice", "Rice", "🍚", 249, "cupboard"],
      ["beans", "Canned beans", "🥫", 119, "cupboard"],
      ["peas", "Frozen peas", "🫛", 199, "freezer"],
      ["pizza", "Frozen pizza", "🍕", 549, "freezer"],
      ["icecream", "Ice cream", "🍦", 459, "freezer"],
      ["apples", "Apples", "🍎", 399, "fridge"],
      ["bananas", "Bananas", "🍌", 149, "cupboard"]
    ].map(([id, label, pic, price, place]) => Object.freeze({ id, label, pic, price, place }))
  );
  const places = Object.freeze([
    ["fridge", "Fridge", "🧊"],
    ["freezer", "Freezer", "❄️"],
    ["cupboard", "Cupboard", "🚪"]
  ]);
  const find = id => items.find(i => i.id === id) || null;
  const total = list => list.reduce((sum, id) => sum + (find(id)?.price || 0), 0);
  /** Compares the list with the budget: under, exactly at, or how much over. */
  function budget(list, cents) {
    const t = total(list);
    return { total: t, left: cents - t, over: t > cents };
  }
  /** Paying: the cashier needs at least the total. Returns change. */
  const pay = (list, given) => {
    const t = total(list);
    return given >= t ? { ok: true, change: given - t } : { ok: false, short: t - given };
  };
  /** Putting away: right place, or a hint. */
  const putAway = (id, place) => {
    const it = find(id);
    return it && it.place === place
      ? { ok: true }
      : { ok: false, hint: it ? it.label + " goes in the " + places.find(p => p[0] === it.place)[1].toLowerCase() + "." : "Pick an item." };
  };
  const fmt = c => "$" + (c / 100).toFixed(2);
  return { items, places, find, total, budget, pay, putAway, fmt };
})();
if (typeof module === "object" && module.exports) module.exports = groceryTrip;
else globalThis.groceryTrip = groceryTrip;
