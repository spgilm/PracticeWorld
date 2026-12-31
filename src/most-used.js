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
    /** For each page: a picture that keeps its place, and the counts it had when its order was started fresh (831 and 834). */
    PAGES = "practiceworld.page-order.v1",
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
  /** The same order, with one picture back in the place where someone keeps it. */
  function hold(list, idOf, pin) {
    const item = pin && list.find(x => idOf(x) === pin[0]);
    if (!item) return list;
    const rest = list.filter(x => x !== item);
    rest.splice(pin[1], 0, item);
    return rest;
  }
  /** What was saved about the pages, without anything that doesn't belong. */
  function cleanPages(data) {
    const out = {};
    if (!data || typeof data !== "object" || Array.isArray(data)) return out;
    // Keep a page's pin when it is an id and one of the first four places, and its old counts when they are counts.
    for (const [page, value] of Object.entries(data).slice(0, 40)) {
      const [id, slot] = Array.isArray(value?.pin) ? value.pin : [],
        from = clean(value?.from),
        kept = {};
      if (/^[a-z0-9-]{1,40}$/.test(id) && [0, 1, 2, 3].includes(slot)) kept.pin = [id, slot];
      if (Object.keys(from).length) kept.from = from;
      if (/^[a-z-]{1,40}$/.test(page) && Object.keys(kept).length) out[page] = kept;
    }
    return out;
  }
  return { KEY, FLAG, PAGES, HALF, HABIT, dayOf, clean, worth, add, habit, order, hold, cleanPages };
})();
if (typeof module === "object" && module.exports) module.exports = mostUsed;

/** The counts of the person using this device. */
const myUse = (() => {
  if (typeof window === "undefined") return null;
  const AWAY = 5 * 60 * 1000,
    on = practiceSettings.flag(mostUsed.FLAG, true);
  /** Something saved on this device, cleaned. */
  const read = (key, clean) => {
    try {
      return clean(JSON.parse(localStorage.getItem(key) || "{}"));
    } catch {
      return {};
    }
  };
  /** How often each activity was used, from this device. */
  const load = () => read(mostUsed.KEY, mostUsed.clean);
  // What the order goes by. New uses are saved at once, but they only count from the next time the app is opened.
  let known = load(),
    pages = read(mostUsed.PAGES, mostUsed.cleanPages),
    today = mostUsed.dayOf(),
    left = 0,
    // The usual order for this visit only (835). It is never saved.
    usual = false;
  // A phone keeps a page open for days. Coming back after a while is opening the app, too.
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") left = Date.now();
    else if (left && Date.now() - left > AWAY) {
      known = load();
      today = mostUsed.dayOf();
      usual = false;
    }
  });
  /** Call when an activity opens. */
  function note(id) {
    try {
      localStorage.setItem(mostUsed.KEY, JSON.stringify(mostUsed.add(load(), id, mostUsed.dayOf())));
    } catch {}
  }
  /**
   * How much of a habit an activity is. Nothing is, when the setting is off or someone wants the usual order for now.
   * @param {string} id An activity.
   * @param {string} [page] The page that asks. One that was started fresh counts only what came after.
   * @param {boolean} [next] Counts what is used now, as the next opening will.
   */
  function of(id, page, next) {
    if (!on.get() || (usual && !next)) return 0;
    const data = next ? load() : known,
      from = mostUsed.worth(pages[page]?.from || {}, id, today),
      worth = mostUsed.worth(data, id, today) - from;
    return worth >= mostUsed.HABIT ? worth : 0;
  }
  /** Changes what is saved about one page. Nothing at all leaves the page as it was made. */
  function setPage(page, change) {
    const value = { ...pages[page], ...change };
    pages = mostUsed.cleanPages({ ...pages, [page]: value });
    try {
      localStorage.setItem(mostUsed.PAGES, JSON.stringify(pages));
    } catch {}
  }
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
  return {
    note,
    of,
    load,
    on: on.get,
    page: key => pages[key] || {},
    setPage,
    /** The picture that keeps its place on a page. Not while the usual order is shown. */
    pin: (page, next) => (usual && !next ? null : pages[page]?.pin),
    usual: () => usual,
    setUsual: value => {
      usual = value;
    }
  };
})();
