/**
 * activity-log.js — What was practiced, for the supporter view and goals: {date, type, id, group}
 * for each practice event, newest last, at most 1,000 entries per player. Counts, never scores.
 */
const activityLog = (() => {
  const KEY = "practiceworld.activity.v1",
    MAX = 1000;
  const types = ["place-visited", "routine-done", "story-ended", "game-tried", "course-done", "event-joined", "chapter-done"];
  const pad = n => String(n).padStart(2, "0");
  const dayKey = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  /** Saved log entries made safe: known types, ids and dates only. */
  const clean = list =>
    (Array.isArray(list) ? list : [])
      .filter(e => e && types.includes(e.type) && typeof e.id === "string" && /^\d{4}-\d{2}-\d{2}$/.test(e.date))
      .map(e => ({
        date: e.date,
        type: e.type,
        id: e.id.slice(0, 60),
        ...(typeof e.group === "string" ? { group: e.group.slice(0, 30) } : {})
      }))
      .slice(-MAX);
  /** Adds an entry for today. An unknown type or missing id leaves the log as it was. */
  function add(list, type, detail, date = new Date()) {
    const now = clean(list);
    if (!types.includes(type) || typeof detail?.id !== "string") return now;
    const entry = { date: dayKey(date), type, id: detail.id, ...(detail.group ? { group: detail.group } : {}) };
    // The same thing twice in a row is one practice; a place counts once a day (walking past it again isn't new).
    const last = now.at(-1);
    if (last && last.date === entry.date && last.type === type && last.id === entry.id) return now;
    if (type === "place-visited" && now.some(e => e.date === entry.date && e.type === type && e.id === entry.id)) return now;
    return clean([...now, entry]);
  }
  /** Monday of the week that holds `key` (YYYY-MM-DD), as YYYY-MM-DD. Works across month and year ends. */
  function weekOf(key) {
    const [y, m, d] = key.split("-").map(Number),
      date = new Date(y, m - 1, d);
    const back = (date.getDay() + 6) % 7;
    return dayKey(new Date(y, m - 1, d - back));
  }
  const areas = Object.freeze({
    "story-ended": "Stories",
    "chapter-done": "Stories",
    "routine-done": "Routines",
    "game-tried": "Games",
    "place-visited": "Places",
    "course-done": "Staff training",
    "event-joined": "Town events"
  });
  /** Counts by area for each week, newest week first: [{week, total, areas:{Stories:3,…}}] */
  function weekly(list, weeks = 4, today = new Date()) {
    const out = [],
      start = weekOf(dayKey(today));
    // Make a row for each of the last `weeks` weeks, newest first.
    for (let i = 0; i < weeks; i++) {
      const [y, m, d] = start.split("-").map(Number);
      out.push({ week: dayKey(new Date(y, m - 1, d - 7 * i)), total: 0, areas: {} });
    }
    // Add each logged thing to the row of its week and its area.
    for (const e of clean(list)) {
      const row = out.find(r => r.week === weekOf(e.date));
      if (!row) continue;
      const a = areas[e.type];
      row.areas[a] = (row.areas[a] || 0) + 1;
      row.total++;
    }
    return out;
  }
  /** The activity log from this device, cleaned, or none. */
  const load = () => {
    try {
      return clean(JSON.parse(localStorage.getItem(KEY) || "null"));
    } catch {
      return [];
    }
  };
  /** Saves the activity log after cleaning it. Returns false when the browser won't store it. */
  const save = list => {
    try {
      localStorage.setItem(KEY, JSON.stringify(clean(list)));
    } catch {}
  };
  return { KEY, MAX, types, dayKey, clean, add, weekOf, areas, weekly, load, save };
})();
if (typeof module === "object" && module.exports) module.exports = activityLog;
else globalThis.activityLog = activityLog;
if (typeof window !== "undefined" && globalThis.practiceEvents)
  /** Every event of a kind the log keeps is added to it. */
  practiceEvents.on("*", (detail, type) => {
    if (activityLog.types.includes(type)) activityLog.save(activityLog.add(activityLog.load(), type, detail));
  });
