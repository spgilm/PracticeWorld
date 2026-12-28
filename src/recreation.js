/**
 * recreation.js — Untimed transit, music and accessibility state. Fishing, golf and bowling are in hobby-rules.js, mosaics in mosaic.js. Collections are bounded and actions optional.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
(() => {
  "use strict";
  // Untimed recreational state, with no personal data, compulsory goals or economic rewards.
  const stops = ["Town square", "Garden", "Lakeside", "Arts center"],
    notes = ["C", "D", "E", "G", "A"];
  /** A bus ride before it starts: no stop chosen yet. */
  function start() {
    return {
      destination: null,
      stop: 0,
      riding: false,
      music: [],
      accessory: "none",
      access: { motion: true, density: "full", help: true, contrast: false }
    };
  }
  /** One step of the bus ride: choose a stop, get on, ride stop by stop and get off. Wrong moves change nothing. */
  function transition(s, a) {
    switch (a.type) {
      case "destination":
        if (!stops.includes(a.id)) throw Error("Unknown stop");
        if (s.riding) return s;
        return { ...s, destination: a.id };
      case "board":
        if (s.riding || s.destination === null || s.destination === stops[s.stop]) return s;
        return { ...s, riding: true };
      case "advance":
        if (!s.riding) return s;
        {
          const stop = (s.stop + 1) % stops.length;
          return { ...s, stop, riding: stops[stop] !== s.destination };
        }
      case "leave":
        return { ...s, riding: false, destination: null };
      case "note":
        if (!notes.includes(a.id)) throw Error("Unknown note");
        return { ...s, music: [...s.music.slice(-15), a.id] };
      case "clearMusic":
        return { ...s, music: [] };
      case "accessory":
        if (!["none", "hat", "scarf", "bag", "headphones", "cane", "device"].includes(a.id)) throw Error("Unknown accessory");
        return { ...s, accessory: a.id };
      case "access":
        if (!Object.hasOwn(s.access, a.key) || (a.key === "density" ? !["full", "simple"].includes(a.value) : typeof a.value !== "boolean"))
          throw Error("Invalid preference");
        return { ...s, access: { ...s.access, [a.key]: a.value } };
      default:
        throw Error("Unknown recreation action");
    }
  }
  const api = { start, transition, stops, notes };
  if (typeof module !== "undefined") module.exports = api;
  else globalThis.recreation = api;
})();
