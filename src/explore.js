/**
 * explore.js — Authored learner/staff location graphs and encounter selection. Movement follows connected locations, not unrestricted coordinates.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
(() => {
  "use strict";
  // Town and residence navigation and deterministic encounter generation.
  const L = typeof module !== "undefined" ? require("./life.js") : globalThis.lifeSim;
  const maps = {
    staff: [
      { id: "entry", label: "Entry hall", icon: "🚪", links: ["living", "kitchen"] },
      { id: "living", label: "Living room", icon: "🛋️", links: ["entry", "quiet"], place: "home", person: "Jordan" },
      { id: "kitchen", label: "Kitchen", icon: "🍽️", links: ["entry", "quiet"], place: "home", person: "Sam" },
      { id: "quiet", label: "Quiet area", icon: "🪑", links: ["living", "kitchen"] }
    ],
    learner: [
      { id: "home", label: "Home", icon: "🏠", links: ["street"], place: "daily", person: "Jordan" },
      { id: "street", label: "Town square", icon: "🌳", links: ["home", "store", "bus", "cafe"], place: "community", person: "Morgan" },
      { id: "store", label: "Grocery store", icon: "🛒", links: ["street", "stock", "checkout"], place: "work", person: "Casey" },
      { id: "stock", label: "Stockroom", icon: "📦", links: ["store"], place: "work", person: "Alex" },
      { id: "checkout", label: "Checkout", icon: "🧾", links: ["store"], place: "community", person: "Casey" },
      { id: "bus", label: "Bus stop", icon: "🚌", links: ["street"], place: "community", person: "Riley" },
      { id: "cafe", label: "Café meeting area", icon: "☕", links: ["street"], place: "work", person: "Morgan" }
    ]
  };
  /** The map of places for a role. Unknown roles throw. */
  function map(role) {
    if (!Object.hasOwn(maps, role)) throw Error("Invalid role");
    return maps[role];
  }
  /** A town walk for a role at its first place, with a repeatable seed. A bad seed throws. */
  function start(role, seed) {
    const nodes = map(role);
    if (!Number.isInteger(seed) || seed < 0 || seed > 4294967295) throw Error("Invalid seed");
    return { role, seed, location: nodes[0].id, paused: false, seen: {}, visits: [nodes[0].id], memory: {} };
  }
  /** The place the player is at. A state that points nowhere throws. */
  function current(s) {
    const n = map(s.role).find(x => x.id === s.location);
    if (!n) throw Error("Unknown location");
    return n;
  }
  /** Moves to a place joined to this one, remembering the last 50 visits. Paused, nothing moves; a place not joined throws. */
  function move(s, id) {
    if (s.paused) return s;
    const here = current(s);
    if (!here.links.includes(id) || !map(s.role).some(x => x.id === id)) throw Error("Location is not connected");
    return { ...s, location: id, visits: [...s.visits.slice(-49), id] };
  }
  /** Starts a conversation with the person here, choosing an event that differs from the last one with them. Throws when nobody is here. */
  function encounter(s) {
    if (s.paused) throw Error("Exploration is paused");
    const n = current(s);
    if (!n.person) throw Error("No conversation partner here");
    const all = L.pool(s.role, n.place).filter(e => e.name === n.person);
    if (!all.length) throw Error("No encounter available");
    const previous = s.seen[n.id];
    const eligible = all.filter(e => e.id !== previous);
    const candidates = eligible.length ? eligible : all;
    const seed = L.nextSeed(s.seed),
      e = candidates[seed % candidates.length];
    const initial = L.start(s.role, n.place, seed),
      prior = s.memory?.[n.id];
    const greeting = prior?.conversations > 0 ? "Hello again. " : "";
    return {
      world: { ...s, seed, seen: { ...s.seen, [n.id]: e.id } },
      conversation: { ...initial, eventId: e.id, seen: [e.id], reply: greeting + e.prompt, turn: 0, pose: "speaking" }
    };
  }
  /** Remembers how a conversation with the person here went, so the next one can pick up from it. Throws when it belongs elsewhere. */
  function remember(s, conversation) {
    const n = current(s);
    if (!n.person || conversation.role !== s.role || conversation.place !== n.place || L.current(conversation).name !== n.person)
      throw Error("Conversation does not belong to location");
    const prev = s.memory?.[n.id] || { conversations: 0, lastEvent: null, lastPose: null };
    const summary = {
      conversations: Math.min(prev.conversations + 1, 100),
      lastEvent: conversation.eventId,
      lastPose: ["speaking", "listening", "waiting", "thinking"].includes(conversation.pose) ? conversation.pose : "waiting"
    };
    if (conversation.contextId) summary.lastContext = conversation.contextId;
    return { ...s, memory: { ...s.memory, [n.id]: summary } };
  }
  /** Pauses the walk. */
  function pause(s) {
    return { ...s, paused: true };
  }
  /** Resumes the walk. */
  function resume(s) {
    return { ...s, paused: false };
  }
  const api = { maps, map, start, current, move, encounter, remember, pause, resume };
  if (typeof module !== "undefined") module.exports = api;
  else globalThis.exploreKit = api;
})();
