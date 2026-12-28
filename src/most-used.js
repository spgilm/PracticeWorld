/**
 * most-used.js — Puts what someone uses most first. It counts how often each activity is opened, on this device and for this
 * player only. A count fades, so an old habit makes room for a new one.
 *
 * Pictures that move are hard for people who learn where something is. So the order is worked out when the app is opened and then
 * stays put, one try changes nothing, and favorites that someone picked come before anything counted (ui-pages.js).
 */
const mostUsed = (() => {
  "use strict";
  const KEY = "practiceworld.used.v1",
    FLAG = "practiceworld.most-used.v1",
    /** After this many days without use, a count is worth half. */
    HALF = 30,
    /** Twice lately is a habit. Once is a look around. */
    HABIT = 1.5,
    MOST = 200;
  /** The day as a number, in the person's own time zone. */
  const dayOf = (date = new Date()) => Math.floor((date.getTime() - date.getTimezoneOffset() * 60000) / 86400000);
  /** What was saved, without anything that isn't an id with a count and a day. */
  function clean(data) {
    const out = {};
    if (!data || typeof data !== "object" || Array.isArray(data)) return out;
    // Keep each saved activity with a sensible use count and day, up to the most allowed.
    for (const [id, value] of Object.entries(data).slice(0, MOST)) {
      const [n, day] = Array.isArray(value) ? value : [];
      if (/^[a-z0-9-]{1,40}$/.test(id) && typeof n === "number" && n > 0 && n < 1e4 && Number.isInteger(day)) out[id] = [n, day];
    }
    return out;
  }
  /** How much an activity is used now, after fading. */
  const worth = (data, id, today) => (Object.hasOwn(data, id) ? data[id][0] * 0.5 ** (Math.max(0, today - data[id][1]) / HALF) : 0);
  /** One more use. Returns new data. */
  const add = (data, id, today) => clean({ ...data, [id]: [worth(data, id, today) + 1, today] });
  /** Only a habit moves a picture. */
  const habit = (data, id, today) => {
    const w = worth(data, id, today);
    return w >= HABIT ? w : 0;
  };
  /** Most used first. Whatever is used the same keeps the order it came in. */
  const order = (list, value) =>
    list
      .map((item, i) => ({ item, i, w: value(item) }))
      .sort((a, b) => b.w - a.w || a.i - b.i)
      .map(e => e.item);
  return { KEY, FLAG, HALF, HABIT, dayOf, clean, worth, add, habit, order };
})();
if (typeof module === "object" && module.exports) module.exports = mostUsed;

/** The counts of the person using this device. */
const myUse = (() => {
  if (typeof window === "undefined") return null;
  const AWAY = 5 * 60 * 1000,
    on = practiceSettings.flag(mostUsed.FLAG, true);
  /** How often each activity was used, from this device, cleaned. */
  const load = () => {
    try {
      return mostUsed.clean(JSON.parse(localStorage.getItem(mostUsed.KEY) || "{}"));
    } catch {
      return {};
    }
  };
  // What the order goes by. New uses are saved at once, but they only count from the next time the app is opened.
  let known = load(),
    today = mostUsed.dayOf(),
    left = 0;
  // A phone keeps a page open for days. Coming back after a while is opening the app, too.
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") left = Date.now();
    else if (left && Date.now() - left > AWAY) {
      known = load();
      today = mostUsed.dayOf();
    }
  });
  /** Call when an activity opens. */
  function note(id) {
    try {
      localStorage.setItem(mostUsed.KEY, JSON.stringify(mostUsed.add(load(), id, mostUsed.dayOf())));
    } catch {}
  }
  /** How much of a habit an activity is. Nothing is, when the setting is off. */
  const of = id => (on.get() ? mostUsed.habit(known, id, today) : 0);
  practiceSettings.register({
    id: "most-used",
    label: "Put what I use most first",
    type: "toggle",
    lockable: true,
    get: on.get,
    /** Turning this on or off redraws Home with the new order. */
    set: value => {
      on.set(value);
      if (mode === "home") home();
    }
  });
  return { note, of };
})();
