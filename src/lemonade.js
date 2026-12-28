/** lemonade.js — Lemonade stand: customers order 1 to 3 cups and pay; you hand back change by
 * picking bills and coins. Everything is in cents. Amounts stay at or under $10. */
const lemonadeStand = (() => {
  const PRICE = 125;
  const money = Object.freeze([
    [500, "$5 bill"],
    [100, "$1 bill"],
    [25, "Quarter"],
    [10, "Dime"],
    [5, "Nickel"],
    [1, "Penny"]
  ]);
  const names = ["Maya", "Luis", "Dana", "Theo", "Grace", "Sam", "Ines", "Omar", "June", "Ravi"];
  const fmt = c => "$" + (c / 100).toFixed(2);
  /** Customers in a seeded order. Each pays with the next dollar up, a $5 or a $10. */
  function customers(seed, count = 3) {
    const random = memoryGame.rng(seed);
    /** One customer: one to three cups, and they pay with the next dollar up, a $5 or a $10. */
    return Array.from({ length: count }, (_, i) => {
      const cups = 1 + Math.floor(random() * 3),
        total = cups * PRICE;
      const options = [Math.ceil(total / 100) * 100, 500, 1000].filter(p => p >= total);
      const paid = options[Math.floor(random() * options.length)];
      return { name: names[Math.floor(random() * names.length)], cups, total, paid, change: paid - total, id: i };
    });
  }
  /** Checks the change being handed back. Too little or too much gets a friendly note, never a fail. */
  function check(customer, picked) {
    const given = picked.reduce((sum, c) => sum + c, 0);
    if (given === customer.change)
      return { ok: true, given, message: "That's right: " + fmt(given) + " in change. " + customer.name + " says thank you!" };
    if (given < customer.change) return { ok: false, given, message: "Add " + fmt(customer.change - given) + " more." };
    return { ok: false, given, message: "That's " + fmt(given - customer.change) + " too much. Take some back." };
  }
  /** Count-up helper: from the total up to what they paid, smallest pieces first. */
  function countUp(customer) {
    const steps = [];
    let at = customer.total;
    // Each piece brings the total up to a round number: pennies to 5¢, nickels to 10¢, dimes and
    // quarters to the next dollar, $1 bills to the next $5, then $5 bills.
    const plan = [
      [1, 5],
      [5, 10],
      [10, 25],
      [25, 100],
      [100, 500],
      [500, 1000]
    ];
    // Count up from the total with small coins first, until the amount is round enough for the next coin.
    for (const [value, round] of plan) {
      const label = money.find(m => m[0] === value)[1];
      // Add this coin while it brings the amount to a rounder number and doesn't go past what was paid.
      while (at % round !== 0 && (value >= 25 || at % 25 !== 0) && at + value <= customer.paid) {
        at += value;
        steps.push([value, label, at]);
      }
    }
    // Then the biggest money that still fits, until the change reaches what was paid.
    for (const [value, label] of money)
      // Add this one as many times as it fits.
      while (at + value <= customer.paid) {
        at += value;
        steps.push([value, label, at]);
      }
    return steps;
  }
  const recipe = Object.freeze([
    ["Wash 4 lemons", "🍋"],
    ["Cut and squeeze them", "🔪"],
    ["Add 1 cup of sugar", "🥄"],
    ["Add 6 cups of cold water", "💧"],
    ["Stir until the sugar is gone", "🥤"],
    ["Add ice and serve", "🧊"]
  ]);
  return { PRICE, money, customers, check, countUp, recipe, fmt };
})();
if (typeof module === "object" && module.exports) {
  globalThis.memoryGame ||= require("./game-memory.js");
  module.exports = lemonadeStand;
} else globalThis.lemonadeStand = lemonadeStand;
