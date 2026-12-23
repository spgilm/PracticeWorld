/**
 * workplace.js — Fictional workplace state and explicit allowlisted storage. Never persist participant drafts or identifying records.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
(() => {
  "use strict";
  // Fictional workplace tasks, communication and explicitly requested local task-state persistence.
  const base = typeof module !== "undefined" ? require("./world.js") : globalThis.practiceWorld;
  const area = (id, label, zone, symbol, description) => ({ id, label, zone, symbol, description });
  const item = (id, label, destination) => ({ id, label, destination });
  const person = (id, label, text) => ({ id, label, text });
  const definitions = {
    grocery: { title: "Grocery store", source: "cart", objects: base.objects, items: base.items, people: base.people },
    cafe: {
      title: "Café",
      source: "cart",
      objects: [
        area("cart", "Supply cart", "Supplies", "🛒", "Choose a supply or observe."),
        area("cups", "Cup shelf", "Counter", "☕", "Clean cups can go here."),
        area("napkins", "Napkin station", "Dining area", "▤", "Napkins can go here."),
        area("desk", "Service counter", "Help", "ℹ️", "Ask the shift lead for support."),
        area("break", "Quiet seat", "Break area", "🪑", "Rest if you choose.")
      ],
      items: [item("cup", "Clean cup", "cups"), item("napkin", "Napkin bundle", "napkins")],
      people: [
        person("alex", "Riley · shift lead", "Would you like to organize supplies or observe?"),
        person("morgan", "Taylor · coworker", "We can work together if you want."),
        person("casey", "Jamie · customer", "Could you tell me where napkins are?")
      ]
    },
    library: {
      title: "Library",
      source: "cart",
      objects: [
        area("cart", "Return cart", "Returns", "🛒", "Choose a returned book or explore."),
        area("fiction", "Fiction shelf", "Books", "📚", "Fiction books belong here."),
        area("history", "History shelf", "Books", "📖", "History books belong here."),
        area("desk", "Information desk", "Help", "ℹ️", "Ask for help or directions."),
        area("break", "Reading nook", "Quiet area", "🪑", "Take a break if you wish.")
      ],
      items: [item("novel", "Fiction book", "fiction"), item("historybook", "History book", "history")],
      people: [
        person("alex", "Robin · librarian", "Would you like to shelve books or observe?"),
        person("morgan", "Drew · coworker", "Let me know if you want to work together."),
        person("casey", "Pat · visitor", "Could you tell me where the history books are?")
      ]
    }
  };
  function world(id) {
    if (!Object.hasOwn(definitions, id)) throw Error("Unknown workplace");
    const d = definitions[id];
    if (id === "grocery") return { ...base, ...d, id, respond: base.respond, transition: base.transition, start: base.start };
    const find = (list, id) => list.find(x => x.id === id);
    function start() {
      return { location: d.source, held: null, placed: [], person: d.people[0].id, notice: d.people[0].text, paused: false };
    }
    function respond(message, s) {
      if (typeof message !== "string" || !message.trim() || message.length > 600) throw Error("Invalid message");
      const t = message.toLowerCase().replace(/[’]/g, "'").trim();
      if (
        /^(no|stop|not now|leave me alone)[.! ]*$/.test(t) ||
        /\b(a break|more time|stop asking|need space|don't want to continue|finished)\b/.test(t)
      )
        return { text: "Of course. Take your time. No response is required.", paused: true };
      if (/\b(misunderstood|not what i meant|try again|clarify)\b/.test(t))
        return { text: "I may have misunderstood. You can clarify or stop.", paused: false };
      if (/\b(help|show me|repeat|don't understand|explain)\b/.test(t)) {
        const i = find(d.items, s.held);
        return {
          text: i
            ? "We can look for " + find(d.objects, i.destination).label + " together, if you want."
            : "We can look around together, if you want.",
          paused: false
        };
      }
      return { text: "Thank you. I may not understand every message. You can clarify or stop.", paused: false };
    }
    function transition(s, a) {
      if (!s || !a || typeof a.type !== "string") throw Error("Invalid action");
      if (a.type === "pause") return { ...s, paused: true, notice: "Take as much time as you need." };
      if (a.type === "resume") return { ...s, paused: false, notice: "Welcome back. Continue or stop whenever you prefer." };
      if (s.paused) return s;
      if (a.type === "visit") {
        const o = find(d.objects, a.id);
        if (!o) throw Error("Unknown location");
        return { ...s, location: o.id, notice: o.description };
      }
      if (a.type === "talk") {
        const p = find(d.people, a.id);
        if (!p) throw Error("Unknown person");
        return { ...s, person: p.id, notice: p.text };
      }
      if (a.type === "pick") {
        const i = find(d.items, a.id);
        if (!i) throw Error("Unknown item");
        if (s.location !== d.source || s.held || s.placed.includes(i.id))
          return { ...s, notice: "Choose an available item at the cart, or explore." };
        return { ...s, held: i.id, notice: "Selected " + i.label + ". Choose a destination or ask for help." };
      }
      if (a.type === "return") return { ...s, held: null, notice: "Item returned. You can explore or stop." };
      if (a.type === "place") {
        const i = find(d.items, s.held);
        if (!i || s.location !== i.destination) return { ...s, notice: "You can try another location or ask for help." };
        return { ...s, held: null, placed: [...s.placed, i.id], notice: i.label + " placed. Continue or finish whenever you prefer." };
      }
      if (a.type === "message") {
        const r = respond(a.message, s);
        return { ...s, notice: r.text, paused: r.paused };
      }
      throw Error("Unknown action");
    }
    return { ...d, id, start, transition, respond, addWord: base.addWord, stepScan: base.stepScan };
  }
  const key = "practiceworld:workplace:v1";
  function snapshot(id, s) {
    const w = world(id);
    if (
      !s ||
      !w.objects.some(o => o.id === s.location) ||
      !w.people.some(p => p.id === s.person) ||
      !Array.isArray(s.placed) ||
      s.placed.length > w.items.length ||
      new Set(s.placed).size !== s.placed.length ||
      s.placed.some(i => !w.items.some(x => x.id === i)) ||
      (s.held !== null && (!w.items.some(i => i.id === s.held) || s.placed.includes(s.held)))
    )
      throw Error("Invalid practice state");
    return { version: 1, world: id, location: s.location, person: s.person, held: s.held, placed: [...s.placed] };
  }
  function restore(raw) {
    if (typeof raw !== "string" || raw.length > 2048) throw Error("Invalid saved practice");
    const v = JSON.parse(raw);
    if (!v || v.version !== 1) throw Error("Unsupported practice version");
    const safe = snapshot(v.world, v);
    return {
      id: safe.world,
      state: {
        location: safe.location,
        person: safe.person,
        held: safe.held,
        placed: safe.placed,
        paused: true,
        notice: "Saved fictional practice restored. Resume whenever you choose."
      }
    };
  }
  function save(storage, id, s) {
    storage.setItem(key, JSON.stringify(snapshot(id, s)));
  }
  function load(storage) {
    const raw = storage.getItem(key);
    return raw === null ? null : restore(raw);
  }
  function forget(storage) {
    storage.removeItem(key);
  }
  const partner = {
    id: "partner-repair",
    title: "When communication is misunderstood",
    tag: "Communication partner practice",
    start: "start",
    nodes: {
      start: {
        text: "A coworker using AAC selects a phrase. You are unsure whether you understood.",
        choices: [
          {
            label: "Acknowledge uncertainty and give time.",
            next: "repair",
            feedback: "Communication repair is shared.",
            or: [{ next: "alternate", feedback: "Your coworker indicates the meaning is still wrong after a clarification." }]
          },
          { label: "Assume the intended message.", next: "repair", feedback: "Guessing can erase the intended meaning." }
        ]
      },
      repair: {
        text: "The coworker indicates that your interpretation was wrong.",
        choices: [
          { label: "Invite clarification without demanding a response.", next: "boundary", feedback: "Offer a chance to repair." },
          {
            label: "Ask whether they prefer another communication method.",
            next: "boundary",
            feedback: "Offer alternatives without replacing their device."
          }
        ]
      },
      boundary: {
        text: "The coworker selects 'not now'.",
        choices: [
          { label: "Respect the request and stop asking.", next: "end", feedback: "A refusal is valid communication." },
          { label: "Continue prompting.", next: "end", feedback: "Repeated prompting may undermine autonomy." }
        ]
      },
      end: { text: "Optional reflection: How can you share responsibility for communication without taking control?", end: true },
      alternate: {
        text: "Another coworker offers to interpret the message without being asked.",
        choices: [
          {
            label: "Ask the person whether they want that help or a different method.",
            next: "follow",
            feedback: "Only the communicator decides whether interpretation is wanted."
          },
          {
            label: "Offer a pause without requiring the person to explain.",
            next: "deferred",
            feedback: "The person can stop a conversation without justifying it."
          }
        ]
      },
      follow: {
        text: "The person chooses to try writing, then indicates they need more time.",
        choices: [
          {
            label: "Wait quietly and confirm the meaning only when invited.",
            next: "confirmed",
            feedback: "The person sets the pace of the repair."
          },
          {
            label: "Acknowledge that the meaning remains unclear and stop.",
            next: "unresolved",
            feedback: "Uncertainty can remain without putting pressure on the person."
          }
        ]
      },
      confirmed: { text: "The person confirms the meaning in their own time.", end: true },
      unresolved: { text: "The conversation ends with its meaning still open, without assumptions.", end: true },
      deferred: { text: "The conversation is paused at the person's request.", end: true }
    }
  };
  const api = { definitions, world, key, snapshot, restore, save, load, forget, partner };
  if (typeof module !== "undefined") module.exports = api;
  else globalThis.workplaceKit = api;
})();
