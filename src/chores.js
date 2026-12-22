/** chores.js — Weekly chore chart: which chore on which day. Chores are My day routines. */
const choreChart = (() => {
  const KEY = "practiceworld.chores.v1";
  const days = Object.freeze([
    ["mon", "Monday"],
    ["tue", "Tuesday"],
    ["wed", "Wednesday"],
    ["thu", "Thursday"],
    ["fri", "Friday"],
    ["sat", "Saturday"],
    ["sun", "Sunday"]
  ]);
  const chores = Object.freeze(["dishes", "clean-table", "bathroom-clean", "vacuum", "trash", "make-bed", "laundry", "water-plants"]);
  /** {day:[choreIds]} with known days and chores only, no repeats, at most 6 a day. */
  function clean(raw) {
    const out = {};
    for (const [d] of days) out[d] = [...new Set(Array.isArray(raw?.[d]) ? raw[d].filter(c => chores.includes(c)) : [])].slice(0, 6);
    return out;
  }
  const toggle = (chart, day, chore) => {
    const c = clean(chart);
    if (!c[day] || !chores.includes(chore)) return c;
    c[day] = c[day].includes(chore) ? c[day].filter(x => x !== chore) : [...c[day], chore];
    return clean(c);
  };
  const load = () => {
    try {
      return clean(JSON.parse(localStorage.getItem(KEY) || "null"));
    } catch {
      return clean(null);
    }
  };
  const save = chart => {
    try {
      localStorage.setItem(KEY, JSON.stringify(clean(chart)));
    } catch {}
  };
  return { KEY, days, chores, clean, toggle, load, save };
})();
if (typeof module === "object" && module.exports) module.exports = choreChart;
else globalThis.choreChart = choreChart;
