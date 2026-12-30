/** pay-checkout.js — Five trips to Mei's checkout: paying, a budget, a receipt, a price that doesn't match and a refund. All money is fictional and counted in cents. */
const checkoutTrip = (() => {
  "use strict";
  const rounds = ["A short line", "It costs too much", "Something is wrong", "Check the price", "My refund"];
  const prices = { bread: 300, milk: 400, soup: 550, chicken: 900, coffee: 800, shampoo: 700 };
  const baskets = [["bread", "milk", "soup"], ["chicken", "coffee", "shampoo"], ["milk", "bread"], ["milk", "bread", "soup"], ["coffee"]];
  const receipt = ["milk", "milk", "bread"],
    cash = 2000;
  /** Round 4: the price on the shelf, and a paper bag. A used box and no bag cost nothing. */
  const shelfPrice = 450,
    bagPrice = 10;
  /** Round 5: what is on the card today, and the refund that isn't there yet. They are never added up. */
  const onCard = 1600,
    pending = prices.shampoo;
  const money = cents => (cents > 0 && cents < 100 ? cents + "¢" : "$" + (cents / 100).toFixed(cents % 100 ? 2 : 0));
  const sum = items => items.reduce((total, id) => total + prices[id], 0);
  const start = (round = 0) => ({ round, step: ["line", "budget", "receipt", "tag", "late"][round] });
  /** The sign, receipt and spoken total all come from the same items. */
  function view({ round, step, removed, back, home, method, fixed, sack, bought }) {
    const items = baskets[round].filter(item => item !== removed);
    /** Each line of the bill with its price now. A corrected price or a paper bag is on it once. */
    const lines = items.map(id => [id, id === "soup" && fixed ? shelfPrice : prices[id]]);
    if (sack === "paper") lines.push(["bag", bagPrice]);
    const total = lines.reduce((all, [, cents]) => all + cents, 0),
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
      remove: (back ? "The " + back + " is back. " : "") + "What do you want to take off? You have " + money(cash) + ".",
      pay: "“No problem,” says Mei. Now it’s " + money(total) + ".",
      receipt: "Your receipt says " + list(receipt) + ". You bought one milk.",
      refund: "Mei sees the extra milk. She gives you " + money(refund) + " back.",
      tag: "Mei’s screen says the soup is " + money(prices.soup) + ". The tag on the shelf said " + money(shelfPrice) + ".",
      checked: "“You’re right,” says Mei. “It’s " + money(shelfPrice) + ".” Do you still want the soup?",
      sack: "“A paper bag is " + money(bagPrice) + ". A used box is free,” says Mei.",
      reader: "It’s " + money(total) + ". Hold your card to the reader.",
      stopped: "The reader stopped. It didn’t say “Paid.” Did the payment go through?",
      paid: "Mei looks at her screen. It says “Paid” one time, " + money(total) + ". You don’t need to pay again.",
      late:
        "You returned shampoo on Monday. It’s Friday. Your " +
        money(pending) +
        " refund isn’t on your card yet. You have " +
        money(onCard) +
        " to spend.",
      status: "“Your " + money(pending) + " refund is on its way,” says Mei. “It isn’t there yet.” You have " + money(onCard) + " today.",
      done:
        round === 3
          ? "You paid " +
            money(total) +
            " one time. Your receipt says " +
            lines.map(([id, cents]) => id + " " + money(cents)).join(", ") +
            "."
          : round === 4
            ? (bought
                ? "You paid " + money(total) + ". You have " + money(onCard - total) + " left. "
                : "You keep your receipt. You have " + money(onCard) + ". ") +
              "The " +
              money(pending) +
              " is still on its way. You can’t spend it yet."
            : home
              ? "You went home. You can come back with the receipt another day."
              : round === 2
                ? "You got " + money(refund) + " back. You paid " + money(total) + "."
                : round === 1
                  ? "You paid " + money(total) + ". You have " + money(change) + " left. You take your bag and receipt."
                  : "You have your bag and receipt."
    }[step];
    return {
      items,
      lines,
      total,
      change,
      refund,
      words,
      /** What the player has today in round 5. The refund on its way is not in it. */
      have: onCard - (bought ? total : 0),
      last: round === rounds.length - 1
    };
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
    if (step === "pay" && id === "swap") return go("remove", { removed: undefined, back: state.removed });
    if (step === "pay" && id === "pay" && total <= cash) return go("done");
    if (step === "receipt") {
      if (id === "show") return go("refund");
      if (id === "home") return go("done", { home: true });
    }
    if (step === "tag" || step === "checked") {
      if (id === "ask" && step === "tag") return go("checked", { fixed: true });
      if (id === "keep" && step === "checked") return go("sack");
      if (id === "skip") return go("sack", { removed: "soup" });
    }
    if (step === "sack" && ["paper", "box", "none"].includes(id)) return go("reader", { sack: id });
    if (step === "reader" && id === "card") return go("stopped");
    if (step === "stopped") {
      if (id === "again") return stay("Look first. Ask Mei what her screen says. If it says “Paid” and you pay again, you’d pay twice.");
      if (id === "look") return go("paid");
    }
    if (step === "late") {
      if (id === "ask") return go("status");
      if (id === "wait") return go("done");
    }
    if (step === "status") {
      const both = prices.coffee + prices.chicken;
      if (id === "both")
        return stay("That’s " + money(both) + ". You have " + money(onCard) + ". The " + money(pending) + " isn’t there yet.");
      if (id === "coffee") return go("done", { bought: true });
      if (id === "home") return go("done");
    }
    if (["bag", "refund", "paid"].includes(step) && id === "take") return go("done");
    if (step === "done" && id === "next") return { state: start(last ? 0 : round + 1) };
    return stay(words);
  }
  return { rounds, prices, shelfPrice, bagPrice, onCard, pending, cash, receipt, sum, money, start, view, choose };
})();
if (typeof module === "object" && module.exports) module.exports = checkoutTrip;
