/** events.js — A tiny publish/subscribe hub. Features announce what happened (a place visited, a
 * story ended); stickers, the album and town growth listen. A listener's error never stops others. */
const practiceEvents = (() => {
  const listeners = new Map();
  const types = [
    "place-visited",
    "routine-done",
    "story-ended",
    "game-tried",
    "course-done",
    "event-joined",
    "chapter-done",
    "sticker-earned"
  ];
  /** Adds a listener for an event type (or "*" for every type). Returns a function that removes it. */
  function on(type, fn) {
    if (!listeners.has(type)) listeners.set(type, new Set());
    listeners.get(type).add(fn);
    return () => listeners.get(type)?.delete(fn);
  }
  /** Tells every listener for this event type, and those listening to all events. Unknown types throw. */
  function emit(type, detail = {}) {
    if (!types.includes(type)) throw new Error("Unknown event " + type);
    // Call every listener for this type and every listener for all types. One that breaks doesn't stop the others.
    for (const fn of [...(listeners.get(type) || []), ...(listeners.get("*") || [])]) {
      try {
        fn(detail, type);
      } catch (error) {
        if (typeof console !== "undefined") console.error(error);
      }
    }
  }
  return { types, on, emit };
})();
if (typeof module === "object" && module.exports) module.exports = practiceEvents;
else globalThis.practiceEvents = practiceEvents;
