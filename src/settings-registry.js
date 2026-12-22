/** Extra settings that features add to Play preferences ("Fun and extras").
 * Each entry: {id, label, type:"toggle"|"select"|"action", get(), set(value), options?:[[value,label]], run?(), group?: heading in Play preferences} */
const practiceSettings = (() => {
  "use strict";
  const entries = [];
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
      get() {
        try {
          const v = localStorage.getItem(key);
          return v === null ? fallback : v === "true";
        } catch {
          return fallback;
        }
      },
      set(v) {
        try {
          localStorage.setItem(key, String(!!v));
        } catch {}
      }
    };
  }
  function choice(key, fallback, allowed) {
    return {
      get() {
        try {
          const v = localStorage.getItem(key);
          return allowed.includes(v) ? v : fallback;
        } catch {
          return fallback;
        }
      },
      set(v) {
        if (allowed.includes(v))
          try {
            localStorage.setItem(key, v);
          } catch {}
      }
    };
  }
  const api = { register, list: () => entries.slice(), flag, choice };
  if (typeof module !== "undefined") module.exports = api;
  globalThis.practiceSettings = api;
  return api;
})();
