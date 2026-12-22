/**
 * world.js — Fictional task/world state validation and transitions. Preserve role, inventory and voluntary exits.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
(() => {
  "use strict";
  // Grocery task primitives, fictional communication and scan navigation.
  const objects = [
    { id: "apples", label: "Apple display", zone: "Produce", symbol: "🍎", description: "Loose apples belong in the produce display." },
    { id: "cereal", label: "Cereal shelf", zone: "Dry goods", symbol: "🥣", description: "Cereal boxes belong on the dry goods shelf." },
    { id: "cart", label: "Stock cart", zone: "Stockroom", symbol: "🛒", description: "Two items are available to practice stocking." },
    { id: "desk", label: "Help desk", zone: "Front of store", symbol: "ℹ️", description: "Alex can help explain a task." },
    { id: "break", label: "Break area", zone: "Quiet space", symbol: "🪑", description: "You can rest here whenever you choose." }
  ];
  const items = [
    { id: "apple", label: "Apples", destination: "apples" },
    { id: "box", label: "Cereal box", destination: "cereal" }
  ];
  const people = [
    { id: "alex", label: "Alex · supervisor", text: "Would you like to try stocking, observe, or ask me something?" },
    { id: "morgan", label: "Morgan · coworker", text: "I'm here if you'd like to work together." },
    { id: "casey", label: "Casey · customer", text: "Excuse me, where are the apples?" }
  ];
  function start() {
    return { location: "cart", held: null, placed: [], person: "alex", notice: people[0].text, paused: false };
  }
  function transition(s, a) {
    if (!s || !a || typeof a.type !== "string") throw Error("Invalid action");
    if (a.type === "pause") return { ...s, paused: true, notice: "Take as much time as you need." };
    if (a.type === "resume") return { ...s, paused: false, notice: "Welcome back. You may continue or stop." };
    if (s.paused) return s;
    if (a.type === "visit") {
      if (!objects.some(o => o.id === a.id)) throw Error("Unknown location");
      return { ...s, location: a.id, notice: objects.find(o => o.id === a.id).description };
    }
    if (a.type === "talk") {
      const p = people.find(x => x.id === a.id);
      if (!p) throw Error("Unknown person");
      return { ...s, person: p.id, notice: p.text };
    }
    if (a.type === "pick") {
      const item = items.find(x => x.id === a.id);
      if (!item) throw Error("Unknown item");
      if (s.location !== "cart" || s.held || s.placed.includes(a.id))
        return { ...s, notice: "You can choose an available item at the cart, or keep exploring." };
      return { ...s, held: a.id, notice: "You selected " + item.label + ". Choose a display, ask for help or return it." };
    }
    if (a.type === "return") return { ...s, held: null, notice: "Item returned to the cart. You can choose another activity." };
    if (a.type === "place") {
      const item = items.find(x => x.id === s.held);
      if (!item) return { ...s, notice: "No item selected. You can explore without stocking." };
      if (s.location !== item.destination)
        return { ...s, notice: "This display is for another item. You can try a different display or ask for help." };
      return {
        ...s,
        held: null,
        placed: [...s.placed, item.id],
        notice: item.label + " is now on the display. Continue, observe or finish whenever you prefer."
      };
    }
    if (a.type === "message") {
      const result = respond(a.message, s);
      return { ...s, notice: result.text, paused: result.paused };
    }
    throw Error("Unknown action");
  }
  function respond(message, s) {
    if (typeof message !== "string" || !message.trim() || message.length > 600) throw Error("Invalid message");
    const t = message.toLowerCase().replace(/[’]/g, "'").trim();
    if (
      /^(no|stop|not now|leave me alone)[.! ]*$/.test(t) ||
      /\b(a break|more time|stop asking|need space|don't want to continue)\b/.test(t)
    )
      return { text: "Of course. I'll give you space. No response is required.", paused: true };
    if (/\b(you misunderstood|not what i meant|misunderstood|try again|clarify)\b/.test(t))
      return { text: "Thanks for letting me know. I may have misunderstood. You can try another way, or leave it there.", paused: false };
    if (/\b(help|show me|repeat|don't understand|explain)\b/.test(t)) {
      const item = items.find(i => i.id === s.held);
      return {
        text: item
          ? "We can look for " + objects.find(o => o.id === item.destination).label + " together, if you want."
          : "We can explore the cart or look around together, if you want.",
        paused: false
      };
    }
    if (/\bfinished\b/.test(t)) return { text: "Thanks for telling me. We can stop here.", paused: true };
    if (/\b(apples|produce)\b/.test(t) && s.person === "casey")
      return { text: "Thank you for the information. I can also ask the help desk.", paused: false };
    return {
      text: "Thank you for communicating. I may not understand every message in this practice simulation. You can clarify, change the subject or stop.",
      paused: false
    };
  }
  function addWord(list, word) {
    if (!Array.isArray(list) || typeof word !== "string") throw Error("Invalid word");
    const t = word.trim();
    if (!t || t.length > 40 || list.length >= 12 || list.some(x => x.toLowerCase() === t.toLowerCase()))
      throw Error("Word is empty, duplicated or exceeds the limit");
    return [...list, t];
  }
  function stepScan(index, count) {
    if (!Number.isInteger(count) || count < 1) return -1;
    return (index + 1) % count;
  }
  const api = { objects, items, people, start, transition, respond, addWord, stepScan };
  if (typeof module !== "undefined") module.exports = api;
  else globalThis.practiceWorld = api;
})();
