/**
 * cafe-play.js — Independent free-play snack assembly. Ingredients, drinks and serving history are fictional and do not debit the wallet or consume pantry stock.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
(() => {
  "use strict";
  // Free-play café: fictional food only; no real appliance or food safety claims.
  const ingredients = [
    ["bread", "Bread"],
    ["cheese", "Cheese"],
    ["lettuce", "Lettuce"],
    ["tomato", "Tomato"],
    ["cucumber", "Cucumber"]
  ];
  const drinks = [
    ["water", "Water"],
    ["tea", "Tea"],
    ["juice", "Juice"]
  ];
  /**
   * Initialize a fresh snack session.
   * @returns {object} Empty layers, drink, serving history and pause flag.
   */
  function start() {
    return { layers: [], drink: null, served: [], paused: false };
  }
  /**
   * Apply a fictional snack action; no shared wallet or pantry effects.
   * @param {object} s Current snack state.
   * @param {{type:string,id?:string,index?:number}} a Authored action and optional item/index.
   * @returns {object} New state, or the original state when blocked.
   * @throws {Error} Unknown action or ingredient/drink.
   */
  function transition(s, a) {
    if (a.type === "pause") return { ...s, paused: true };
    if (a.type === "resume") return { ...s, paused: false };
    if (s.paused) return s;
    if (a.type === "add") {
      if (!ingredients.some(i => i[0] === a.id)) throw Error("Unknown ingredient");
      if (s.layers.length >= 8) return s;
      return { ...s, layers: [...s.layers, a.id] };
    }
    if (a.type === "undo") return { ...s, layers: s.layers.slice(0, -1) };
    if (a.type === "drink") {
      if (a.id !== null && !drinks.some(i => i[0] === a.id)) throw Error("Unknown drink");
      return { ...s, drink: a.id };
    }
    if (a.type === "clear") return { ...s, layers: [], drink: null };
    if (a.type === "serve") {
      if (!s.layers.length && !s.drink) return s;
      return { ...s, layers: [], drink: null, served: [...s.served.slice(-7), { layers: [...s.layers], drink: s.drink }] };
    }
    if (a.type === "removeServing") {
      if (!Number.isInteger(a.index) || a.index < 0 || a.index >= s.served.length) return s;
      return { ...s, served: s.served.filter((_, i) => i !== a.index) };
    }
    throw Error("Unknown café action");
  }
  const api = { ingredients, drinks, start, transition };
  if (typeof module !== "undefined") module.exports = api;
  else globalThis.cafePlay = api;
})();
