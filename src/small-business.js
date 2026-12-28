/** small-business.js — A market stall of your own (roadmap item 169). Pick something to make, buy supplies, set a price,
 * sell on market day and count. Nothing fails: a slow day tells you what to change. All money is in cents. */
const smallBusiness = (() => {
  "use strict";
  const KEY = "practiceworld.small-business.v1",
    START = 2000,
    TABLE = 300,
    DAYS = 4;
  // cost: supplies for one pack. pack: how many you make from it. fair: the price most people are happy with.
  const g = (id, name, one, pic, cost, pack, fair, steps) =>
    Object.freeze({
      id,
      name,
      one,
      pic,
      cost,
      pack,
      fair,
      prices: Object.freeze([fair - 100, fair, fair + 100, fair + 200]),
      steps: Object.freeze(steps)
    });
  const goods = Object.freeze([
    g("treats", "Dog treats", "bag of dog treats", "🦴", 400, 5, 300, ["Mix", "Roll", "Cut", "Bake", "Bag"]),
    g("bracelets", "Bracelets", "bracelet", "📿", 500, 6, 400, ["Pick beads", "String them", "Tie", "Try it on"]),
    g("cards", "Greeting cards", "card", "💌", 300, 6, 300, ["Fold", "Draw", "Write inside", "Add an envelope"]),
    g("plants", "Small plants", "plant", "🪴", 600, 5, 500, ["Fill the pot", "Plant", "Water", "Add a name tag"]),
    g("cookies", "Cookies", "bag of cookies", "🍪", 500, 8, 300, ["Measure", "Mix", "Bake", "Cool", "Bag"])
  ]);
  const weather = Object.freeze([
    ["sun", "A sunny day. Lots of people come.", 11],
    ["cloud", "A cloudy day. Some people come.", 8],
    ["rain", "It rains. Only a few people come.", 5],
    ["fair", "The town fair is next door. It’s busy!", 14]
  ]);
  /** Someone asks something at the table. Each answer is fine; it changes the day a little: [words, what happens, extra sales, cents]. */
  const asks = Object.freeze([
    [
      "A woman says, “Can I have it for less?”",
      ["“Sorry, the price stays the same.”", "“Okay,” she says, and buys one.", 1, 0],
      ["“You can have two for a bit less.”", "She buys two and tells a friend.", 2, -100],
      ["“Not today. Maybe next time.”", "She smiles and walks on.", 0, 0]
    ],
    [
      "A man asks, “Did you make these?”",
      ["“Yes, I made all of them.”", "“Wow!” He buys one.", 1, 0],
      ["Show him the steps", "He looks at every picture and buys two.", 2, 0],
      ["Nod and smile", "He smiles, too.", 0, 0]
    ],
    [
      "A child drops one, and it breaks.",
      ["“That’s okay. It happens.”", "The family says thank you and buys one.", 1, 0],
      ["Ask them to pay for it", "They pay. It’s fair to ask.", 1, 0],
      ["Clean it up together", "The child helps you. The mom buys one.", 1, 0]
    ],
    [
      "Someone wants to pay with a card. You only take cash.",
      ["“There’s a cash machine by the library.”", "They come back ten minutes later.", 1, 0],
      ["“I can hold it for you.”", "They come back after lunch.", 1, 0],
      ["“Sorry, only cash today.”", "They look in every pocket, but no luck.", 0, 0]
    ]
  ]);
  const start = good => ({ good, cash: START, stock: 0, day: 0, log: [], loan: 0 });
  const find = id => goods.find(x => x.id === id) || null;
  const fmt = c => (c < 0 ? "-$" : "$") + (Math.abs(c) / 100).toFixed(2);
  /** How many packs you can pay for. With no money and nothing to sell, Robin at the center lends you one pack. */
  const most = s => Math.min(4, Math.floor(s.cash / find(s.good).cost));
  const needsLoan = s => most(s) === 0 && s.stock === 0;
  /** Buys packs of supplies with the money there is. With no money and no stock, one pack is lent. */
  function buy(s, packs) {
    const x = find(s.good),
      n = needsLoan(s) ? 1 : Math.max(0, Math.min(packs, most(s))),
      lent = needsLoan(s) ? x.cost : 0;
    return { ...s, cash: s.cash + lent - n * x.cost, loan: s.loan + lent, stock: s.stock + n * x.pack, spent: n * x.cost, lent };
  }
  /** How many people would buy at this price: everyone who comes at a fair price or less, fewer when it costs more. */
  function wanted(s, price, people) {
    const x = find(s.good),
      over = (price - x.fair) / 100;
    return Math.max(1, Math.round(people * (over < 0 ? 0.75 : over === 0 ? 0.6 : over === 1 ? 0.4 : 0.22)));
  }
  /** One market day. Money kept is what came in minus what went out, always. */
  function market(s, price, people, extra = [0, 0]) {
    const sold = Math.min(s.stock, wanted(s, price, people) + extra[0]),
      sales = Math.max(0, sold * price + (sold ? extra[1] : 0));
    const cash = s.cash + sales,
      table = Math.min(TABLE, cash),
      back = Math.min(s.loan, cash - table);
    const entry = {
      day: s.day + 1,
      made: s.stock,
      sold,
      price,
      sales,
      supplies: s.spent || 0,
      table,
      lent: s.lent || 0,
      back,
      kept: sales - (s.spent || 0) - table
    };
    return {
      ...s,
      cash: cash - table - back,
      loan: s.loan - back,
      stock: s.stock - sold,
      day: s.day + 1,
      spent: 0,
      lent: 0,
      log: [...s.log, entry]
    };
  }
  /** One thing the day can teach. */
  function lesson(s) {
    const e = s.log.at(-1),
      x = find(s.good);
    if (!e) return "";
    if (e.sold === e.made && e.price <= x.fair) return "You sold out! Next time, you could make more.";
    if (e.sold === e.made) return "You sold out at a higher price. People like what you make.";
    if (e.price > x.fair) return "Some people said it cost too much. A lower price may sell more.";
    if (e.kept < 0) return "You spent more than you made today. You can still sell what’s left, so buy less next time.";
    return "You have " + s.stock + " left. They will be there next time, so you can buy less.";
  }
  /** What people at the market ask about on a day. Having it brings two more buyers. */
  const wish = (day, seed = 0) => goods[(day * 2 + seed + 1) % goods.length];
  /** Sell something else from now on. Money, days and the loan stay. What is left on the table is given away. */
  const change = (s, good) => (find(good) && good !== s.good ? { ...s, good, stock: 0 } : s);
  const weatherOn = (day, seed = 0) => weather[(day * 3 + seed) % weather.length];
  /** A saved market game made safe: whole numbers in range and known goods, or null. */
  function clean(raw) {
    const num = (v, max) => Number.isInteger(v) && v >= 0 && v <= max;
    if (
      !raw ||
      !find(raw.good) ||
      !num(raw.cash, 1e6) ||
      !num(raw.stock, 500) ||
      !num(raw.day, DAYS) ||
      !num(raw.loan, 5000) ||
      !Array.isArray(raw.log) ||
      raw.log.length !== raw.day
    )
      return null;
    const keys = ["day", "made", "sold", "price", "sales", "supplies", "table", "lent", "back", "kept"];
    if (raw.log.some(e => !e || keys.some(k => !Number.isInteger(e[k])))) return null;
    return {
      good: raw.good,
      cash: raw.cash,
      stock: raw.stock,
      day: raw.day,
      loan: raw.loan,
      log: raw.log.map(e => Object.fromEntries(keys.map(k => [k, e[k]])))
    };
  }
  /** The market game from this device, cleaned, or none. */
  const load = storage => {
    try {
      return clean(JSON.parse(storage.getItem(KEY) || "null"));
    } catch {
      return null;
    }
  };
  /** Saves the market game, or clears it when `s` is empty. */
  const save = (storage, s) => {
    try {
      s ? storage.setItem(KEY, JSON.stringify(s)) : storage.removeItem(KEY);
      return true;
    } catch {
      return false;
    }
  };
  return {
    wish,
    change,
    KEY,
    START,
    TABLE,
    DAYS,
    goods,
    weather,
    asks,
    start,
    find,
    fmt,
    most,
    needsLoan,
    buy,
    wanted,
    market,
    lesson,
    weatherOn,
    clean,
    load,
    save
  };
})();
if (typeof module === "object" && module.exports) module.exports = smallBusiness;
