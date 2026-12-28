/** suggest.js — "Try this today": one suggestion a day from My day, interests, things not tried yet
 * and this week's event. The same day gives the same pick; anything dismissed today is skipped. */
const todaySuggestion = (() => {
  const KEY = "practiceworld.suggest.v1";
  /** A whole number from text that is always the same for the same text. */
  const hash = text => {
    let h = 2166136261;
    // Mix each character's code into the number, the FNV-1a way.
    for (const ch of text) {
      h ^= ch.codePointAt(0);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  };
  /** candidates: [{id, label, tried?}] in priority order. Untried and interest-matching ones go first. */
  function pick(candidates, dateKey, { dismissed = [], interests = [] } = {}) {
    const open = candidates.filter(c => !dismissed.includes(c.id));
    if (!open.length) return null;
    // Practice that is coming back goes first.
    const back = open.find(c => c.due);
    if (back) return back;
    const fresh = open.filter(c => !c.tried),
      pool = fresh.length ? fresh : open;
    const ranked = globalThis.interestTags ? interestTags.rank(pool, interests) : pool;
    const top = ranked.slice(0, Math.min(5, ranked.length));
    return top[hash(dateKey) % top.length];
  }
  /** Today's suggestion state, fresh when the saved one is from another day. */
  function cleanState(raw, dateKey) {
    if (!raw || raw.date !== dateKey) return { date: dateKey, dismissed: [], hidden: false };
    return {
      date: dateKey,
      dismissed: Array.isArray(raw.dismissed) ? raw.dismissed.filter(x => typeof x === "string").slice(0, 50) : [],
      hidden: raw.hidden === true
    };
  }
  /** Someone can turn the daily idea off for good (item 423). On unless they do. */
  const FLAG = "practiceworld.daily-idea.v1";
  /** One of these at random, and not the one shown before. */
  const shuffle = (list, last, random = Math.random) => {
    const open = list.filter(x => x.id !== last);
    return open.length ? open[Math.floor(random() * open.length)] : null;
  };
  return { KEY, FLAG, hash, pick, shuffle, cleanState };
})();
if (typeof module === "object" && module.exports) {
  globalThis.interestTags ||= require("./interests.js");
  module.exports = todaySuggestion;
} else globalThis.todaySuggestion = todaySuggestion;
