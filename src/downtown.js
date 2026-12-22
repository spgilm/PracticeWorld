/**
 * downtown.js — Nine-position fictional street, direct building approaches and voluntary invitations. Entry requires proximity; pause blocks movement.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
(() => {
  "use strict";
  // Fictional downtown: deterministic footpath and voluntary venue/character interactions.
  const buildings = [
    { id: "home", label: "Apartment", x: 0 },
    { id: "store", label: "Market", x: 2 },
    { id: "cafe", label: "Café", x: 4 },
    { id: "bus", label: "Bus stop", x: 6 },
    { id: "center", label: "Recreation center", x: 8 }
  ];
  /**
   * Initialize downtown at the café position.
   * @returns {object} Independent path and invitation state.
   */
  function start() {
    return { x: 4, paused: false, invitation: null, visits: [] };
  }
  /**
   * Apply one bounded movement, entrance, invitation or pause action.
   * @param {object} s Current downtown state.
   * @param {{type:string,id?:string,delta?:number}} a Authored action.
   * @returns {object} New state or unchanged state if blocked.
   */
  function transition(s, a) {
    if (a.type === "pause") return { ...s, paused: true };
    if (a.type === "resume") return { ...s, paused: false };
    if (s.paused) return s;
    if (a.type === "step") {
      if (![-1, 1].includes(a.delta)) throw Error("Invalid direction");
      return { ...s, x: Math.max(0, Math.min(8, s.x + a.delta)) };
    }
    if (a.type === "approach") {
      const b = buildings.find(b => b.id === a.id);
      if (!b) throw Error("Unknown building");
      return { ...s, x: b.x };
    }
    if (a.type === "enter") {
      const b = buildings.find(b => b.id === a.id);
      if (!b) throw Error("Unknown building");
      if (s.x !== b.x) return s;
      return { ...s, visits: [...s.visits.slice(-29), b.id] };
    }
    if (a.type === "invite") {
      if (s.x !== 4) return s;
      if (!["join", "watch", "decline", null].includes(a.id)) throw Error("Unknown choice");
      return { ...s, invitation: a.id };
    }
    throw Error("Unknown action");
  }
  /**
   * Determine whether a venue may be entered.
   * @param {object} s Current downtown state.
   * @param {string} id Building identifier.
   * @returns {boolean} At the building and not paused.
   */
  function near(s, id) {
    return !s.paused && buildings.some(b => b.id === id && b.x === s.x);
  }
  const api = { buildings, start, transition, near };
  if (typeof module !== "undefined") module.exports = api;
  else globalThis.downtown = api;
})();
