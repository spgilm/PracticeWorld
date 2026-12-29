/** online-shop.js — A pretend online shop (roadmap item 135): compare, read reviews, check the total, and send something back. Money is in cents. */
const onlineShop = (() => {
  "use strict";
  const SHIPPING = 499,
    FREE_FROM = 3500;
  const item = (id, name, pic, price, stars, about, good, bad) => Object.freeze({ id, name, pic, price, stars, about, good, bad });
  const items = Object.freeze([
    item(
      "phones-soft",
      "Soft headphones",
      "🎧",
      2499,
      4.6,
      "Quiet and light. One year to send them back.",
      "“I wear them all day.”",
      "“The cord is short.”"
    ),
    item(
      "phones-cheap",
      "SuperMax headphones",
      "🎧",
      899,
      2.1,
      "The BEST headphones in the WORLD!!!",
      "“Good for a week.”",
      "“They broke. No one answered my email.”"
    ),
    item("lamp", "Reading lamp", "💡", 1850, 4.4, "Three kinds of light. No flicker.", "“Easy on my eyes.”", "“The switch is small.”"),
    item(
      "backpack",
      "Blue backpack",
      "🎒‍🟦",
      2999,
      4.5,
      "Two big pockets. Easy zippers.",
      "“Holds my lunch and my jacket.”",
      "“I wish it came in red.”"
    ),
    item("blanket", "Heavy blanket", "🛏️", 3900, 4.7, "12 pounds. You can wash it.", "“I sleep better.”", "“It’s warm in the summer.”"),
    item("mug", "Big mug with a lid", "☕", 1200, 4.3, "Keeps drinks warm. Hard to spill.", "“Easy to hold.”", "“It doesn’t fit my car.”")
  ]);
  const find = id => items.find(x => x.id === id);
  const fmt = cents => "$" + (cents / 100).toFixed(2);
  /** @param {string[]} cart Item ids. */
  function total(cart) {
    const goods = cart
        .map(find)
        .filter(Boolean)
        .reduce((sum, x) => sum + x.price, 0),
      shipping = goods === 0 || goods >= FREE_FROM ? 0 : SHIPPING;
    return { goods, shipping, total: goods + shipping };
  }
  /** Is it inside this budget? Says so in words. */
  function budget(cart, limit) {
    const t = total(cart).total;
    return t <= limit
      ? { ok: true, text: "This fits your " + fmt(limit) + " budget. You would have " + fmt(limit - t) + " left." }
      : { ok: false, text: "This is " + fmt(t - limit) + " over your " + fmt(limit) + " budget." };
  }
  /** Money back for one item: its price, and the shipping when the shop made the mistake. */
  function refund(cart, id, shopMistake) {
    const x = find(id);
    if (!x || !cart.includes(id)) return 0;
    return x.price + (shopMistake && cart.length === 1 ? total(cart).shipping : 0);
  }
  const checks = Object.freeze([
    "Do I need it, or do I just want it now?",
    "Do other buyers like it?",
    "What is the total with shipping?",
    "Can I send it back?"
  ]);
  const reasons = Object.freeze([
    ["wrong", "It’s not what I ordered", true],
    ["broken", "It came broken", true],
    ["mind", "I changed my mind", false]
  ]);
  return { SHIPPING, FREE_FROM, items, find, fmt, total, budget, refund, checks, reasons };
})();
if (typeof module === "object" && module.exports) module.exports = onlineShop;
