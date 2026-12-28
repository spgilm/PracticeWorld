/**
 * story-places.js — "Save my place" in a story (roadmap items 231, 232 and 234). It keeps which choices were picked, never
 * what someone typed or said, and only when they press the button. A place is let go when the story has changed, when it is
 * finished, or after 60 days.
 */
const storyPlaces = (() => {
  "use strict";
  const E = typeof module === "object" && module.exports ? require("./engine.js") : globalThis.practiceEngine;
  const KEY = "practiceworld.story-places.v1",
    DAYS = 60,
    MOST = 20,
    DAY = 86400000;
  const clean = raw => (raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {});
  /**
   * @param {object} all Saved places by story id.
   * @param {object} story
   * @param {object[]} path States from the first to the last.
   * @param {number} now Milliseconds.
   * @returns {object} All places with this one added. The newest 20 stay.
   */
  function save(all, story, path, now) {
    /** Each step taken, as [which choice, which way], so the place can be replayed later. */
    const picks = path.slice(1).map((state, i) => {
      const taken = state.history.at(-1);
      return [story.nodes[path[i].node].choices.findIndex(choice => choice.label === taken.label), taken.way || 0];
    });
    const rest = Object.entries(clean(all)).filter(([id]) => id !== story.id);
    return Object.fromEntries([
      ...rest.slice(-(MOST - 1)),
      [story.id, { picks, at: path.at(-1).node, facts: path[0].facts || [], day: Math.floor(now / DAY) }]
    ]);
  }
  const drop = (all, id) => Object.fromEntries(Object.entries(clean(all)).filter(([key]) => key !== id));
  /** A saved place that isn't too old, or null. Whether it still fits the story, only open() can tell. */
  function kept(all, id, now) {
    const place = Object.hasOwn(clean(all), id) ? all[id] : null;
    if (!place || !Array.isArray(place.picks) || !place.picks.length || place.picks.length > 40) return null;
    return Math.floor(now / DAY) - place.day <= DAYS ? place : null;
  }
  /** Walks the saved choices again. Gives the path back, or null when there is no place, it is old, or the story has changed. */
  function open(all, story, now) {
    const place = kept(all, story.id, now);
    if (!place) return null;
    try {
      const facts = Array.isArray(place.facts) ? place.facts.filter(fact => typeof fact === "string") : [],
        path = [E.begin(story, facts)];
      // Replay the saved choices from the start; the place still counts only if it lands on the same step and that step isn't an ending.
      for (const [index, way] of place.picks) path.push(E.select(story, path.at(-1), index, way));
      const last = path.at(-1);
      return last.node === place.at && !E.look(story, last).end ? path : null;
    } catch {
      return null;
    }
  }
  return { KEY, DAYS, MOST, save, drop, kept, open };
})();
if (typeof module === "object" && module.exports) module.exports = storyPlaces;
