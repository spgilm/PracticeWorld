/**
 * daily.js — Independent living activity definitions and transitions. Review and voluntary confirmation precede applicable completion.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
(() => {
  "use strict";
  // Everyday practice definitions and deterministic transitions; pausing never forces completion.
  const defs = [
    {
      id: "laundry",
      title: "Do laundry",
      room: "home",
      person: "Jordan",
      intro: "Choose some clothes to wash. Put them in the washer, then start it when ready.",
      items: [
        ["shirt", "Shirt", "shirt"],
        ["socks", "Socks", "socks"]
      ],
      destination: "Washer",
      art: "washer"
    },
    {
      id: "tidy",
      title: "Tidy the room",
      room: "home",
      person: "Jordan",
      intro: "Choose an object and put it in its place. You can stop whenever you want.",
      items: [
        ["book", "Book", "book"],
        ["cup", "Cup", "cup"]
      ],
      destination: "Storage",
      art: "shelf"
    },
    {
      id: "shopping",
      title: "Shop with practice money",
      room: "store",
      person: "Casey",
      intro: "You have ten practice dollars. Choose what you want to buy, or leave without buying anything.",
      items: [
        ["apple", "Apples", "apple", 3],
        ["bread", "Bread", "bread", 4],
        ["milk", "Milk", "milk", 5]
      ],
      destination: "Basket",
      art: "basket"
    },
    {
      id: "travel",
      title: "Take a practice bus",
      room: "bus",
      person: "Riley",
      intro: "Choose where you want to go. Check the destination before boarding. You can change your plan.",
      items: [
        ["town", "Town square", "town"],
        ["library", "Library", "library"],
        ["home", "Home", "house"]
      ],
      destination: "Destination",
      art: "bus"
    },
    {
      id: "routine",
      title: "Get ready for the day",
      room: "home",
      person: "Jordan",
      intro: "Choose any personal routine you want to practice. You can change your choices.",
      items: [
        ["brush", "Brush teeth", "brush"],
        ["shirt", "Get dressed", "shirt"],
        ["bag", "Pack a bag", "bag"]
      ],
      destination: "My routine",
      art: "bag"
    }
  ];
  /** The daily skill with this id. Unknown ids throw. */
  function get(id) {
    const d = defs.find(d => d.id === id);
    if (!d) throw Error("Unknown life skill");
    return d;
  }
  /** A daily skill at its start: nothing chosen, choosing, with its introduction. */
  function start(id) {
    const d = get(id);
    return { id, chosen: [], paused: false, stage: "choosing", notice: d.intro };
  }
  /** The item with this id in the skill. Unknown items throw. */
  function item(d, id) {
    const i = d.items.find(i => i[0] === id);
    if (!i) throw Error("Unknown item");
    return i;
  }
  /** What the shopping basket costs. Other skills cost nothing. */
  function cost(s) {
    const d = get(s.id);
    return d.id === "shopping" ? s.chosen.reduce((n, id) => n + item(d, id)[3], 0) : 0;
  }
  /** The daily skills a learner can do in this room. Staff have none. */
  function available(role, room) {
    return role === "learner" ? defs.filter(d => d.room === room) : [];
  }
  /** One step of a daily living activity: choose, review and confirm. Unknown actions throw. */
  function transition(s, a) {
    const d = get(s.id);
    if (!a || typeof a.type !== "string") throw Error("Invalid action");
    if (a.type === "pause") return { ...s, paused: true, notice: "Take as much time as you need." };
    if (a.type === "resume") return { ...s, paused: false, notice: "Continue whenever you choose." };
    if (s.paused) return s;
    if (a.type === "reset") return start(s.id);
    if (a.type === "help") return { ...s, notice: d.person + ": " + d.intro };
    if (a.type === "back") {
      // A changed selection invalidates the old follow-up inventory, never the base activity history.
      const { followup, ...base } = s;
      return { ...base, stage: "choosing", notice: "You can change your choices." };
    }
    if (a.type === "select" || a.type === "remove") {
      const i = item(d, a.id);
      if (s.stage !== "choosing") return { ...s, notice: "Choose Change plan before changing your selections." };
      let chosen = a.type === "remove" ? s.chosen.filter(x => x !== a.id) : d.id === "travel" ? [a.id] : [...new Set([...s.chosen, a.id])];
      if (d.id === "shopping" && cost({ ...s, chosen }) > 10)
        return { ...s, notice: "That would cost more than your ten practice dollars. You can remove something or choose another item." };
      return { ...s, chosen, notice: i[1] + (a.type === "remove" ? " removed." : " selected.") };
    }
    if (a.type === "continue") {
      if (!s.chosen.length) return { ...s, notice: "Choose something first, or finish practice whenever you want." };
      if (s.stage === "done") return s;
      if (d.id === "travel" && s.stage === "choosing")
        return {
          ...s,
          stage: "review",
          notice: "The practice bus is going to " + item(d, s.chosen[0])[1] + ". Board only if that is where you want to go."
        };
      if (d.id === "shopping" && s.stage === "choosing")
        return {
          ...s,
          stage: "review",
          notice: "Your basket costs " + cost(s) + " practice dollars. Confirm checkout or change your basket."
        };
      const notice =
        d.id === "laundry"
          ? "The pretend washer has finished. You can choose another load."
          : d.id === "travel"
            ? "You have arrived at " + item(d, s.chosen[0])[1] + "."
            : d.id === "shopping"
              ? "Practice checkout complete. " + (10 - cost(s)) + " practice dollars remain."
              : "Your chosen activity is ready. You can change it or leave.";
      return { ...s, stage: "done", notice };
    }
    throw Error("Unknown action");
  }
  /** The words on the main button for where the skill is now, such as Review basket. */
  function actionLabel(s) {
    const d = get(s.id);
    if (s.stage === "done") return "Finished";
    if (d.id === "shopping") return s.stage === "review" ? "Confirm checkout" : "Review basket";
    if (d.id === "travel") return s.stage === "review" ? "Board practice bus" : "Check destination";
    return d.id === "laundry" ? "Start practice washer" : "Finish activity";
  }
  const api = { defs, get, start, transition, cost, available, actionLabel };
  if (typeof module !== "undefined") module.exports = api;
  else globalThis.dailyKit = api;
})();
