/** pay-checkout.js — Three trips to Mei's checkout. All money is fictional and counted in cents. */
const checkoutTrip = (() => {
  "use strict";
  const rounds = ["A short line", "It costs too much", "Something is wrong"];
  const prices = { bread: 300, milk: 400, soup: 550, chicken: 900, coffee: 800, shampoo: 700 };
  const baskets = [
    ["bread", "milk", "soup"],
    ["chicken", "coffee", "shampoo"],
    ["milk", "bread"]
  ];
  const receipt = ["milk", "milk", "bread"],
    cash = 2000;
  const money = cents => "$" + (cents / 100).toFixed(cents % 100 ? 2 : 0);
  const sum = items => items.reduce((total, id) => total + prices[id], 0);
  const start = (round = 0) => ({ round, step: ["line", "budget", "receipt"][round] });
  /** The sign, receipt and spoken total all come from the same items. */
  function view({ round, step, removed, home, method }) {
    const items = baskets[round].filter(item => item !== removed);
    const total = sum(items),
      change = cash - total,
      refund = sum(receipt) - sum(baskets[2]);
    const list = ids => ids.map(id => id + " " + money(prices[id])).join(", ");
    const words = {
      line: "Two people are waiting. Where do you join the line?",
      belt: "It’s your turn. Put your things on the belt.",
      payment: "Your items are " + list(items) + ". That’s " + money(total) + ". How do you want to pay?",
      pin: "The reader asks for your PIN. Keep it private.",
      change: "You give Mei " + money(cash) + ". You get " + money(change) + " back.",
      bag: (method === "count" ? "You count " + money(change) + ". " : "") + "Take your bag and receipt.",
      budget: "You have " + money(cash) + ". Your things cost " + money(total) + ".",
      remove: "What do you want to take off? You have " + money(cash) + ".",
      pay: "“No problem,” says Mei. Now it’s " + money(total) + ".",
      receipt: "Your receipt says " + list(receipt) + ". You bought one milk.",
      refund: "Mei sees the extra milk. She gives you " + money(refund) + " back.",
      done: home
        ? "You went home. You can come back with the receipt another day."
        : round === 2
          ? "You got " + money(refund) + " back. You paid " + money(total) + "."
          : round === 1
            ? "You paid " + money(total) + ". You have " + money(change) + " left. You take your bag and receipt."
            : "You have your bag and receipt."
    }[step];
    return { items, total, change, refund, words, last: round === rounds.length - 1 };
  }
  /** A choice advances only its own step. No number or personal detail is ever requested. */
  function choose(state, id) {
    const { round, step } = state,
      { total, words, last } = view(state);
    const go = (step, extra = {}) => ({ state: { ...state, step, ...extra } }),
      stay = note => ({ state, note });
    if (step === "line") {
      if (id === "front") return stay("People are waiting. Go to the end of the line.");
      if (id === "end") return go("belt");
    }
    if (step === "belt" && id === "belt") return go("payment");
    if (step === "payment") {
      if (id === "card") return go("pin");
      if (id === "cash") return go("change");
    }
    if (step === "pin") {
      if (id === "loud") return stay("Your PIN is only for you. Cover your hand and press it.");
      if (id === "cover") return go("bag", { method: "card" });
    }
    if (step === "change" && ["put", "count"].includes(id)) return go("bag", { method: id });
    if (step === "budget") {
      if (id === "pay") return stay("It’s " + money(total) + ", and you have " + money(cash) + ". You can take something off.");
      if (id === "remove") return go("remove");
    }
    if (step === "remove" && baskets[1].includes(id)) return go("pay", { removed: id });
    if (step === "pay" && id === "pay" && total <= cash) return go("done");
    if (step === "receipt") {
      if (id === "show") return go("refund");
      if (id === "home") return go("done", { home: true });
    }
    if ((step === "bag" || step === "refund") && id === "take") return go("done");
    if (step === "done" && id === "next") return { state: start(last ? 0 : round + 1) };
    return stay(words);
  }
  return { rounds, prices, cash, receipt, sum, money, start, view, choose };
})();
if (typeof module === "object" && module.exports) module.exports = checkoutTrip;
