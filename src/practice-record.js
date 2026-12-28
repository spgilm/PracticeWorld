/** Staff practice record: what this browser has practiced in the Staff academy.
 * Pure. It never claims a certification. Text goes through an optional translator. */
const practiceRecord = (() => {
  "use strict";
  const notice =
    "Training practice only. This is not a certification, a license or proof of required training. Your agency decides what training counts.";
  /** Puts the values in `vars` into the text's {name} places. Names without a value stay as they are. */
  const fill = (text, vars) =>
    vars ? String(text).replace(/\{(\w+)\}/g, (all, name) => (Object.hasOwn(vars, name) ? String(vars[name]) : all)) : String(text);
  /** A saved date written short in the reader's language, such as Dec 28, 2026, or empty when it isn't a date. */
  const fmt = (iso, locale) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(iso || "")) return "";
    return new Date(iso + "T12:00:00").toLocaleDateString(locale || "en-US", { month: "short", day: "numeric", year: "numeric" });
  };
  /** A line about the practice shift: not tried yet, or how many runs, the best number of good choices and the last date. */
  function shiftSummary(s, t = fill, locale = "en-US") {
    let shift = t("Practice shift: not tried yet.");
    if (s && s.runs > 0) {
      const last = fmt(s.last, locale);
      shift =
        t(
          s.runs === 1
            ? "Practice shift: 1 run, best {best} of {total} good choices."
            : "Practice shift: {runs} runs, best {best} of {total} good choices.",
          { runs: s.runs, best: s.best, total: s.total }
        ) + (last ? " " + t("Last practiced {date}.", { date: last }) : "");
    }
    return shift;
  }
  /**
   * Build the record.
   * @param {{courses:{id:string,title:string}[],completed:Iterable<string>,dates?:Object<string,string>,shift?:{runs:number,best:number,total:number,last:string}|null,stateName?:string}} input
   * @param {{t?:(text:string,vars?:object)=>string,locale?:string}} [options] Translator and date locale.
   * @returns {{title:string,notice:string,rows:{id:string,title:string,done:boolean,date:string}[],summary:string,shift:string}}
   */
  function build(input, options = {}) {
    const t = options.t || fill,
      locale = options.locale || "en-US";
    const done = new Set(input.completed || []),
      dates = input.dates || {};
    /** Each course: its title in the chosen language, whether it is done, and when. */
    const rows = (input.courses || []).map(c => ({
      id: c.id,
      title: t(c.title),
      done: done.has(c.id),
      date: done.has(c.id) ? fmt(dates[c.id], locale) : ""
    }));
    const count = rows.filter(r => r.done).length;
    const shift = shiftSummary(input.shift, t, locale);
    let summary = t("{count} of {total} courses practiced.", { count, total: rows.length });
    if (input.stateName) summary += " " + t("State rules: {state}.", { state: t(input.stateName) });
    return { title: t("Staff practice record"), notice: t(notice), rows, shift, summary };
  }
  /** Today as year-month-day. */
  const today = (now = new Date()) =>
    now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0") + "-" + String(now.getDate()).padStart(2, "0");
  const api = { build, notice, today, shiftSummary };
  if (typeof module !== "undefined") module.exports = api;
  return api;
})();
