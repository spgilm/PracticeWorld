/** practice-phone.js — The practice phone (roadmap item 131): its apps, and small messages that arrive. Everything on it is pretend. */
const practicePhone = (() => {
  "use strict";
  const KEY = "practiceworld.practice-phone.v1";
  /** id, name, icon, color. Each one opens something: see phoneApps in ui-phone-apps.js. */
  const apps = Object.freeze([
    ["calls", "Calls", "audio", "green"],
    ["texts", "Texts", "talk", "green"],
    ["video", "Video", "play", "blue"],
    ["mail", "Real or scam", "note", "blue"],
    ["passwords", "Passwords", "yes", "slate"],
    ["bank", "Bank", "bag", "slate"],
    ["bills", "What I pay for", "calendar", "rose"],
    ["shop", "Shop", "shop", "rose"],
    ["sharing", "Who sees it", "heart", "plum"],
    ["helper", "AI helper", "quiet", "plum"],
    ["fix", "Fix it", "adjust", "gold"],
    ["maps", "Maps", "bus", "gold"]
  ]);
  /** The saved practice phone made safe: the messages seen (the last 60) and anything waiting. */
  const clean = raw => ({
    seen: Array.isArray(raw?.seen)
      ? [...new Set(raw.seen.filter(x => typeof x === "string" && /^[a-z0-9-]{2,30}$/.test(x)))].slice(-60)
      : [],
    waiting: typeof raw?.waiting === "string" && /^[a-z0-9-]{2,30}$/.test(raw.waiting) ? raw.waiting : ""
  });
  /** The next message to arrive: one not seen yet, in an order that mixes real ones with tricks. Starts over when all are seen. */
  function arrive(state, messages) {
    const s = clean(state),
      left = messages.filter(m => !s.seen.includes(m.id)),
      pool = left.length ? left : messages,
      seen = left.length ? s.seen : [];
    const next = pool[(seen.length * 7 + 3) % pool.length];
    return { seen: [...seen, next.id], waiting: next.id };
  }
  /** The practice phone from this device, cleaned, or a fresh one. */
  const load = storage => {
    try {
      return clean(JSON.parse(storage.getItem(KEY) || "null"));
    } catch {
      return clean(null);
    }
  };
  /** Saves the practice phone after cleaning it. Returns false when the browser won't store it. */
  const save = (storage, state) => {
    try {
      storage.setItem(KEY, JSON.stringify(clean(state)));
    } catch {}
  };
  return { KEY, apps, clean, arrive, load, save };
})();
if (typeof module === "object" && module.exports) module.exports = practicePhone;
