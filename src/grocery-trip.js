/** grocery-trip.js — Groceries start to finish: one or two picture lists, a budget check with bus money set aside, shopping
 * with a sale, a smaller bag and something sold out, paying, and putting things away. All amounts are in cents and pretend. */
const groceryTrip = (() => {
  const items = Object.freeze(
    [
      ["milk", "Milk", "🥛", 349, "fridge"],
      ["eggs", "Eggs", "🥚", 299, "fridge"],
      ["cheese", "Cheese", "🧀", 399, "fridge"],
      ["yogurt", "Yogurt", "🥛‍🥄", 125, "fridge"],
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
  const handOver = (due, given) => (given >= due ? { ok: true, change: given - due } : { ok: false, short: due - given });
  const pay = (list, given) => handOver(total(list), given);
  /** Putting away: right place, or a hint. */
  const putAway = (id, place) => {
    const it = find(id);
    return it && it.place === place
      ? { ok: true }
      : { ok: false, hint: it ? it.label + " goes in the " + places.find(p => p[0] === it.place)[1].toLowerCase() + "." : "Pick an item." };
  };
  const fmt = c => "$" + (c / 100).toFixed(2);

  // ---- Two lists, one cart (561–565). A list is { mine: [ids], home: [ids] }. A cart is [{ id, pack, n }].

  /** Money for the ride home, if the player sets it aside. */
  const FARE = 200;
  /** What is different at the store today. Only things on a list ever matter. */
  const sale = Object.freeze({ id: "yogurt", two: 200 }),
    soldOut = "bananas",
    small = Object.freeze({ id: "rice", price: 149, pounds: 1, full: 2 });
  const whose = Object.freeze(["mine", "home"]);
  /** Adds a thing to one list, or takes it off that list only. The other list is never touched. */
  const toggle = (lists, who, id) => ({
    ...lists,
    [who]: lists[who].includes(id) ? lists[who].filter(x => x !== id) : [...lists[who], id]
  });
  /** How many of a thing the two lists ask for together: none, one or two. */
  const wanted = (lists, id) => whose.filter(who => lists[who].includes(id)).length;
  /** The price of one kind of thing. The sale only counts for each pair, so putting one back takes off only that. */
  function price({ id, pack, n }) {
    const each = pack === "small" ? small.price : find(id).price,
      off = id === sale.id ? Math.floor(n / 2) * (2 * each - sale.two) : 0;
    return { each, full: each * n, off, cost: each * n - off };
  }
  /** The lists as if everything were on the shelf, to check a budget before shopping. */
  const planned = lists => items.map(it => ({ id: it.id, pack: "full", n: wanted(lists, it.id) })).filter(row => row.n);
  /** What the rows of a cart or a plan cost together, with the sale. */
  const cost = rows => rows.reduce((sum, row) => sum + price(row).cost, 0);
  /** Money to spend: the bus fare is kept out of it for as long as it is set aside. */
  const spend = (cents, keepsFare) => cents - (keepsFare ? FARE : 0);
  /** Recheck the actual cart when the fare changes. Two small bags can cost more than the big one on the list. */
  function cartBudget(cart, cents, keepsFare) {
    const total = cost(cart),
      available = spend(cents, keepsFare);
    return { total, available, left: available - total };
  }
  /** Puts one more in the cart, or takes one out. A row with nothing left goes away. */
  function change(cart, id, by, pack = "full") {
    const at = cart.findIndex(row => row.id === id && row.pack === pack);
    if (at < 0) return by > 0 ? [...cart, { id, pack, n: by }] : cart;
    return cart.map((row, i) => (i === at ? { ...row, n: row.n + by } : row)).filter(row => row.n > 0);
  }
  /** What one full package counts as. Rice is counted in pounds, because a small bag is half. */
  const units = id => (id === small.id ? small.full : 1);
  /** How much of a thing is in the cart, in the same units. */
  const inCart = (cart, id) =>
    cart.filter(row => row.id === id).reduce((sum, row) => sum + row.n * (row.pack === "small" ? small.pounds : units(id)), 0);
  /** What the lists ask for that isn't in the cart yet, and how much of it. */
  const missing = (lists, cart) =>
    items.map(it => ({ id: it.id, left: wanted(lists, it.id) * units(it.id) - inCart(cart, it.id) })).filter(row => row.left > 0);
  /** After a list changes, the cart keeps only what a list still asks for. A thing on both lists keeps the other one. */
  function fit(lists, cart) {
    return cart
      .map(row => ({
        ...row,
        n: Math.min(row.n, (wanted(lists, row.id) * units(row.id)) / (row.pack === "small" ? small.pounds : units(row.id)))
      }))
      .filter(row => row.n > 0);
  }
  /** The two ways to buy small bags instead: what each costs, and what would still be missing. */
  const smaller = (lists, cart) =>
    [1, 2]
      .map(n => ({ n, cost: n * small.price, left: wanted(lists, small.id) * small.full - inCart(cart, small.id) - n * small.pounds }))
      .filter(way => way.left >= 0);
  return {
    items,
    places,
    find,
    total,
    budget,
    handOver,
    pay,
    putAway,
    fmt,
    FARE,
    sale,
    soldOut,
    small,
    toggle,
    wanted,
    price,
    planned,
    cost,
    spend,
    cartBudget,
    change,
    missing,
    fit,
    smaller
  };
})();
if (typeof module === "object" && module.exports) module.exports = groceryTrip;
else globalThis.groceryTrip = groceryTrip;
