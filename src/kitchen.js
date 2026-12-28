/**
 * kitchen.js — Prepared-food recipe simulation with fictional ingredient selection; no actual equipment or real food-safety claim.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
(() => {
  "use strict";
  // Fictional no-heat, no-knife kitchen recipes and preparation state transitions.
  const recipes = [
    {
      id: "sandwich",
      name: "Make a sandwich",
      symbol: "🥪",
      ingredients: [
        ["bread", "Bread", "🍞"],
        ["cheese", "Cheese", "🧀"],
        ["lettuce", "Lettuce", "🥬"]
      ]
    },
    {
      id: "fruit",
      name: "Make a fruit bowl",
      symbol: "🍓",
      ingredients: [
        ["banana", "Banana pieces", "🍌"],
        ["berries", "Berries", "🫐"],
        ["apple", "Apple pieces", "🍎"]
      ]
    },
    {
      id: "cereal",
      name: "Make a bowl of cereal",
      symbol: "🥣",
      ingredients: [
        ["cereal", "Cereal", "🌾"],
        ["milk", "Milk", "🥛"],
        ["banana", "Banana slices", "🍌"]
      ]
    }
  ];
  /** The recipe with this id. Unknown ids throw. */
  function recipe(id) {
    const r = recipes.find(r => r.id === id);
    if (!r) throw Error("Unknown recipe");
    return r;
  }
  /** A recipe at its first step, with nothing done yet. */
  function start(id) {
    recipe(id);
    return {
      id,
      washed: false,
      items: [],
      finished: false,
      paused: false,
      notice: "Choose the sink to wash your hands before preparing food."
    };
  }
  /** Does one kitchen action. Pause and resume always work; while paused nothing else changes. Unknown actions throw. */
  function transition(s, a) {
    const r = recipe(s.id);
    if (!a || typeof a.type !== "string") throw Error("Unknown action");
    if (a.type === "pause") return { ...s, paused: true, notice: "Take as much time as you need." };
    if (a.type === "resume") return { ...s, paused: false, notice: "Continue whenever you want." };
    if (s.paused) return s;
    if (a.type === "reset") return start(s.id);
    if (a.type === "wash") return { ...s, washed: true, notice: "Hands washed. Choose the ingredients you want." };
    if (a.type === "finish")
      return s.washed && s.items.length
        ? { ...s, finished: true, notice: "Your practice food is ready. You can change it or finish." }
        : { ...s, notice: "Wash your hands and choose food first, or end practice." };
    if (a.type === "add" || a.type === "remove") {
      const item = r.ingredients.find(i => i[0] === a.id);
      if (!item) throw Error("Unknown ingredient");
      if (!s.washed) return { ...s, notice: "Use the sink to wash your hands first." };
      const items = a.type === "add" ? [...new Set([...s.items, a.id])] : s.items.filter(i => i !== a.id);
      return {
        ...s,
        items,
        finished: false,
        notice: item[1] + (a.type === "add" ? " selected." : " removed.") + " You can choose what to include."
      };
    }
    throw Error("Unknown action");
  }
  const api = { recipes, recipe, start, transition };
  if (typeof module !== "undefined") module.exports = api;
  else globalThis.kitchenKit = api;
})();
