/**
 * page-help.js — Rules for "Help with this page" (roadmap items 831–839): a few pictures at a time, the pages someone came from, and
 * why a picture is first. Pure. The window is in ui-page-help.js.
 */
const pageHelp = (() => {
  "use strict";
  /**
   * Which pictures show when a list is cut into equal parts (837). The last part may be shorter. It never repeats earlier pictures.
   * @param {number} count How many there are.
   * @param {number} at The part, from 0.
   * @param {number} size How many in a part.
   */
  function part(count, at, size) {
    const last = Math.max(0, Math.ceil(count / size) - 1),
      page = Math.min(Math.max(0, at), last),
      from = page * size;
    return { page, last, from, to: Math.min(count, from + size) };
  }
  /** Pages that never show in "Where was I?", because other people use them on this device. */
  const apart = new Set(["staff"]);
  /** The last two pages before this one, newest first, each once (836). */
  function before(trail, now) {
    const out = [];
    // Look back from the newest page.
    for (const key of [...trail].reverse()) if (key !== now && !apart.has(key) && !out.includes(key)) out.push(key);
    return out.slice(0, 2);
  }
  /**
   * Why a picture is where it is, in one short sentence without counts or dates (833).
   * @param {{id: string, pinned?: boolean, favorite?: boolean, used?: boolean, topic?: boolean}} what `topic` is a whole page.
   */
  function why({ id, pinned, favorite, used, topic }) {
    if (pinned) return "You keep it here.";
    if (favorite) return "It’s one of your favorites.";
    if (id === "again") return "It’s the last thing you did.";
    if (used) return topic ? "You’ve used what’s in it a lot lately." : "You’ve used it a lot lately.";
    return "This is its usual place.";
  }
  return { part, before, why };
})();
if (typeof module === "object" && module.exports) module.exports = pageHelp;
