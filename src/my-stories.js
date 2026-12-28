/**
 * my-stories.js — "My stories": a list someone makes for themselves, notes to themselves, and two ways of one story side by side
 * (roadmap items 229, 233, 241 and 242). Everything stays on this device, and only what they put there is kept.
 */
const myStories = (() => {
  "use strict";
  const KEY = "practiceworld.my-stories.v1",
    MOST = 12,
    NOTES = 40,
    LONG = 300;
  const isId = id => typeof id === "string" && /^[\w-]{1,80}$/.test(id);
  /** Whatever was stored, as a list of ids and notes by story id. */
  function clean(raw) {
    const data = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {},
      notes = data.notes && typeof data.notes === "object" && !Array.isArray(data.notes) ? Object.entries(data.notes) : [];
    return {
      list: [...new Set(Array.isArray(data.list) ? data.list.filter(isId) : [])].slice(0, MOST),
      notes: Object.fromEntries(
        notes
          .filter(([id, text]) => isId(id) && typeof text === "string" && text.trim())
          .slice(-NOTES)
          .map(([id, text]) => [id, text.slice(0, LONG)])
      )
    };
  }
  const has = (data, id) => clean(data).list.includes(id);
  const isFull = data => clean(data).list.length >= MOST;
  /** Puts a story at the end of the list. A full list stays as it is. */
  function add(data, id) {
    const now = clean(data);
    return isId(id) ? { ...now, list: [...new Set([...now.list, id])].slice(0, MOST) } : now;
  }
  /** Takes a story off my list. */
  function take(data, id) {
    const now = clean(data);
    return { ...now, list: now.list.filter(x => x !== id) };
  }
  /** One place earlier in the list. */
  function up(data, id) {
    const now = clean(data),
      list = [...now.list],
      at = list.indexOf(id);
    if (at > 0) [list[at - 1], list[at]] = [list[at], list[at - 1]];
    return { ...now, list };
  }
  /** The story after this one, or null at the end of the list. */
  function after(data, id) {
    const list = clean(data).list,
      at = list.indexOf(id);
    return at < 0 ? null : list[at + 1] || null;
  }
  /** Keeps a note, or lets go of it when it is empty. */
  function note(data, id, text) {
    const now = clean(data),
      notes = Object.fromEntries(Object.entries(now.notes).filter(([key]) => key !== id));
    return clean({ ...now, notes: String(text || "").trim() && isId(id) ? { ...notes, [id]: String(text).trim() } : notes });
  }
  /**
   * Where two times through one story went apart.
   * @param {object[]} one States from the first to the last.
   * @param {object[]} two
   * @returns {{same:object[],one:object[],two:object[],sameChoice:boolean}|null} History lines. Null when nothing was different.
   */
  function compare(one, two) {
    const [a, b] = [one.at(-1).history, two.at(-1).history];
    let at = 0;
    // Find the first step where the two ways differ.
    while (at < a.length && at < b.length && a[at].label === b[at].label && a[at].feedback === b[at].feedback) at++;
    if (at === a.length && at === b.length) return null;
    return { same: a.slice(0, at), one: a.slice(at), two: b.slice(at), sameChoice: Boolean(a[at] && b[at] && a[at].label === b[at].label) };
  }
  return { KEY, MOST, LONG, clean, has, isFull, add, take, up, after, note, compare };
})();
if (typeof module === "object" && module.exports) module.exports = myStories;
