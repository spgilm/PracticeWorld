/**
 * town-leisure.js — Earlier hands-on café, grocery, furnishing and picnic tasks. Pick/place/review/confirm transitions and optional dining; the shell owns actual fictional wallet debit.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
(() => {
  "use strict";
  // Session-only leisure activities. No real payment, scores, or required participation.
  const places = [
    {
      id: "cafe",
      title: "Order at the café",
      person: "Morgan",
      icon: "☕",
      budget: 10,
      items: [
        ["tea", "Tea", "🍵", 2],
        ["sandwich", "Sandwich", "🥪", 5],
        ["fruit", "Fruit", "🍎", 3]
      ],
      target: "Order tray"
    },
    {
      id: "store",
      title: "Choose groceries",
      person: "Casey",
      icon: "🛒",
      budget: 10,
      items: [
        ["bread", "Bread", "🍞", 4],
        ["milk", "Milk", "🥛", 5],
        ["apple", "Apples", "🍎", 3]
      ],
      target: "Shopping basket"
    },
    {
      id: "home",
      title: "Decorate your room",
      person: "Jordan",
      icon: "🏠",
      items: [
        ["plant", "Plant", "🪴", 0],
        ["picture", "Wall art", "🖼️", 0],
        ["lamp", "Lamp", "💡", 0]
      ],
      target: "Your room"
    },
    {
      id: "street",
      title: "Pack for a picnic",
      person: "Morgan",
      icon: "🌳",
      items: [
        ["book", "Book", "📚", 0],
        ["water", "Water", "💧", 0],
        ["snack", "Snack", "🥪", 0]
      ],
      target: "Picnic bag"
    }
  ];
  const phrases = ["Help, please.", "More time, please.", "No, thank you.", "I want to try myself."];
  /** The town task with this id. Unknown ids throw. */
  function get(id) {
    const d = places.find(x => x.id === id);
    if (!d) throw Error("Unknown leisure activity");
    return d;
  }
  /** A town task at its start: nothing picked, placed or confirmed yet. */
  function start(id) {
    get(id);
    return {
      id,
      held: null,
      placed: [],
      level: "guided",
      stage: "choose",
      table: "counter",
      arrival: "entrance",
      seatChoice: "window",
      served: [],
      paused: false,
      notice: "Choose something to explore."
    };
  }
  /** What the things placed so far cost. */
  function cost(s) {
    return get(s.id)
      .items.filter(i => s.placed.includes(i[0]))
      .reduce((n, i) => n + i[3], 0);
  }
  /** One step of a town task: pick, place, review, confirm, and dining when it is offered. Pause and resume always work. */
  function transition(s, a) {
    const d = get(s.id);
    if (a.type === "pause") return { ...s, paused: true };
    if (a.type === "resume") return { ...s, paused: false };
    if (s.paused) return s;
    const result = (notice, changes = {}) => ({ ...s, ...changes, notice });
    if (a.type === "browseMenu") {
      if (s.id !== "cafe" || s.stage !== "choose") return s;
      return result("Take your time looking at the menu.", { arrival: "menu" });
    }
    if (a.type === "approachCounter") {
      if (s.id !== "cafe" || s.stage !== "choose") return s;
      return result("Morgan: What would you like to order?", { arrival: "counter" });
    }
    if (a.type === "seatChoice") {
      if (s.id !== "cafe" || s.stage !== "done" || s.table !== "seated") return s;
      if (!["window", "quiet"].includes(a.id)) throw Error("Unknown table");
      return result(a.id === "quiet" ? "You chose a quieter table." : "You chose a window table.", { seatChoice: a.id });
    }
    if (["seat", "serve", "finishMeal", "leaveTable"].includes(a.type)) {
      if (s.id !== "cafe" || s.stage !== "done") return s;
      if (a.type === "seat") return result("Choose what to do at your table.", { table: "seated" });
      if (a.type === "serve") {
        if (s.table !== "seated" || !s.placed.includes(a.id) || s.served.includes(a.id)) return s;
        return result("Your " + d.items.find(i => i[0] === a.id)[1].toLowerCase() + " is on the table.", { served: [...s.served, a.id] });
      }
      if (a.type === "finishMeal") {
        if (s.table !== "seated") return s;
        return result("You can stay, leave, or order something else.", { table: "finished" });
      }
      return result("You left the table. You can return or explore.", { table: "counter" });
    }
    if (a.type === "level") {
      if (!["guided", "independent"].includes(a.level)) throw Error("Unknown support level");
      return result("Support level changed.", { level: a.level });
    }
    if (a.type === "communicate") {
      if (!phrases.includes(a.value)) throw Error("Unknown phrase");
      return result(
        a.value === "Help, please."
          ? "Choose an item, then place it in " + d.target + "."
          : a.value === "I want to try myself."
            ? "You can try on your own."
            : "Of course. You can return whenever you choose.",
        { paused: ["More time, please.", "No, thank you."].includes(a.value) }
      );
    }
    if (a.type === "reset") return { ...start(s.id), level: s.level };
    if (a.type === "back") return result("You can change your choices.", { stage: "choose", table: "counter", served: [] });
    if (a.type === "review") {
      if (s.held) return result("Place or return the item first.");
      if (s.stage !== "choose") return s;
      return result("Review your choices. Continue only if you want.", { stage: "review" });
    }
    if (a.type === "confirm") {
      if (s.stage !== "review") return s;
      return result(
        d.budget !== undefined
          ? "Practice purchase complete. " + (d.budget - cost(s)) + " practice dollars remain."
          : "Your choices are ready. You can change them anytime.",
        { stage: "done" }
      );
    }
    if (s.stage !== "choose") return s;
    if (a.type === "return") return result("Item returned.", { held: null });
    if (a.type === "place") {
      if (!s.held) return result("Choose an item first.");
      const i = d.items.find(i => i[0] === s.held);
      if (d.budget !== undefined && cost(s) + i[3] > d.budget)
        return result("That is more than your practice money. Return the item or remove another.");
      return result(i[1] + " placed.", { held: null, placed: [...s.placed, i[0]] });
    }
    if (!["pick", "remove"].includes(a.type)) throw Error("Unknown action");
    const i = d.items.find(i => i[0] === a.id);
    if (!i) throw Error("Unknown item");
    if (s.held) return result("Place or return the carried item first.");
    if (a.type === "pick" && !s.placed.includes(i[0])) return result("Carrying " + i[1] + ".", { held: i[0] });
    if (a.type === "remove" && s.placed.includes(i[0]))
      return result(i[1] + " retrieved.", { held: i[0], placed: s.placed.filter(x => x !== i[0]) });
    return s;
  }
  const api = { places, phrases, get, start, cost, transition };
  if (typeof module !== "undefined") module.exports = api;
  else globalThis.townLeisure = api;
})();
