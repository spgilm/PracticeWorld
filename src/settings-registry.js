/** Extra settings that features add to Settings, and the group each one goes under.
 * Each entry: {id, label, type:"toggle"|"select"|"action", get(), set(value), options?:[[value,label]], run?(), group?: heading in Settings} */
const practiceSettings = (() => {
  "use strict";
  const entries = [];
  const DEVICE = "Saved things and this device",
    READING = "Reading and touch";
  // Groups in the order they appear. A setting that names its own group, or isn't listed, still gets a place.
  const places = {
    [READING]: [],
    Stories: ["reading", "choices", "story-help"],
    Sounds: ["sound-check", "sounds", "sound-taps", "sound-chimes", "sound-places", "sound-volume"],
    "Home and town": [
      "my-tiles",
      "most-used",
      "look-preview",
      "simple",
      "home-everything",
      "guide",
      "interests",
      "goals",
      "celebrate",
      "sky",
      "real-photos"
    ],
    "Keyboard, switch and eye gaze": [],
    [DEVICE]: ["players", "account", "share-setup", "no-count"],
    Supporters: ["supporter-corner", "supporter", "job-coach", "setup", "ai-partner"],
    "About PracticeWorld": ["tour", "demo", "build-notes"]
  };
  const order = Object.keys(places);
  /** The heading a setting goes under. */
  const placeOf = entry => entry.group || order.find(name => places[name].includes(entry.id)) || "Home and town";
  /** Settings of one group, in the order written above. */
  const inGroup = name => {
    const at = entry => places[name].indexOf(entry.id) + 1 || 99;
    return entries.filter(e => placeOf(e) === name).sort((a, b) => at(a) - at(b));
  };
  /** Add or replace a setting by id. */
  function register(entry) {
    if (!entry || typeof entry.id !== "string" || typeof entry.label !== "string") throw new Error("Setting needs an id and label");
    const i = entries.findIndex(e => e.id === entry.id);
    if (i >= 0) entries[i] = entry;
    else entries.push(entry);
  }
  /** Small saved-flag helper used by many features. */
  function flag(key, fallback) {
    return {
      /** The saved yes or no, or the fallback when nothing is saved or storage fails. */
      get() {
        try {
          const v = localStorage.getItem(key);
          return v === null ? fallback : v === "true";
        } catch {
          return fallback;
        }
      },
      /** Saves the yes or no. A browser that won't store it changes nothing. */
      set(v) {
        try {
          localStorage.setItem(key, String(!!v));
        } catch {}
      }
    };
  }
  /** A saved choice from a fixed list. Anything not on the list reads as the fallback. */
  function choice(key, fallback, allowed) {
    return {
      /** The saved choice when it is allowed, otherwise the fallback. */
      get() {
        try {
          const v = localStorage.getItem(key);
          return allowed.includes(v) ? v : fallback;
        } catch {
          return fallback;
        }
      },
      /** Saves the choice if it is on the list. */
      set(v) {
        if (allowed.includes(v))
          try {
            localStorage.setItem(key, v);
          } catch {}
      }
    };
  }
  const api = { register, list: () => entries.slice(), flag, choice, order, placeOf, inGroup, DEVICE, READING };
  if (typeof module !== "undefined") module.exports = api;
  globalThis.practiceSettings = api;
  return api;
})();
