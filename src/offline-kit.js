/**
 * offline-kit.js — Which files an activity needs, and what to say about them when there is no internet (roadmap items 961 to 971).
 * Pure rules; offline-help.js and ui-offline-window.js ask the service worker and show the answers.
 */
const offlineKit = (() => {
  "use strict";
  // Two pictures start an older launcher, so their function doesn't say which files they need.
  const LAUNCHED = { "garden-beds": "pottedPlants", bowling: "bowling" };
  /**
   * The group of files behind a picture of the menu. The function it opens is the name of a door, and each door belongs to one group.
   * Null for the few that are always here.
   * @param {[string,string,string,string,Function][]} tiles @param {Object<string,string[]>} groups
   */
  function groupOf(id, tiles, groups) {
    if (Object.hasOwn(LAUNCHED, id)) return LAUNCHED[id];
    const tile = tiles.find(t => t[0] === id),
      door = tile && /\b(open[A-Z]\w*)\(/.exec(String(tile[4]))?.[1];
    return Object.keys(groups).find(group => groups[group].includes(door)) || null;
  }
  /** How much of an activity is here: "ready", "partly" or "missing" (961). */
  const standing = (files, lacking) => (!lacking.length ? "ready" : lacking.length < files.length ? "partly" : "missing");
  /** What to say about one activity. */
  const words = (label, state, online) =>
    ({
      ready: label + ": saved. It opens without internet.",
      partly: label + ": part of it is saved. It still needs internet.",
      missing: label + ": not saved yet. It needs internet."
    })[state] + (state === "ready" || online ? "" : " You can save it when you’re back online.");
  /** The activities that need one of these files, by name (980). */
  const affected = (missing, tiles, filesOf) =>
    tiles.filter(tile => filesOf(tile[0]).some(file => missing.includes(file))).map(tile => ({ id: tile[0], label: tile[1] }));
  /** A few names and how many more, for a line someone can read. */
  const some = (names, most = 3) =>
    names.length <= most ? names.join(", ") : names.slice(0, most).join(", ") + " and " + (names.length - most) + " more";
  /**
   * Is there room for a download? "yes", "no" or "unknown". A download needs a little more than its size (964).
   * @param {number|null} bytes What it needs. @param {number|null} left What is left.
   */
  const fits = (bytes, left) => (bytes === null || left === null ? "unknown" : left > bytes * 1.2 ? "yes" : "no");
  const size = bytes => (bytes < 1048576 ? Math.max(1, Math.round(bytes / 1024)) + " KB" : (bytes / 1048576).toFixed(1) + " MB");
  /** The other activities on the same page of the menu, in the order they are written there (968). */
  const sameTopic = (id, topics) => {
    const topic = topics.find(t => t.tiles.map(entry => (Array.isArray(entry) ? entry[0] : entry)).includes(id));
    return topic ? topic.tiles.map(entry => (Array.isArray(entry) ? entry[0] : entry)).filter(other => other !== id) : [];
  };
  return { groupOf, standing, words, affected, some, fits, size, sameTopic };
})();
if (typeof module === "object" && module.exports) module.exports = offlineKit;
