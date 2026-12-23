/** source-register.js — How complete each staff translation is, who has reviewed it, and a sheet for a reviewer (roadmap items 441 and 442). */
const sourcesRegister = (() => {
  "use strict";
  /** Finished reviews by a fluent speaker: { es: [{ date, by, lines }], … }. `by` is a role, never a name. Empty means nobody has checked it. */
  const reviews = Object.freeze({ es: [], pt: [], ht: [] });
  const order = ["es", "pt", "ht"];
  /** What the rows of one language look like: how many, how many are empty, and how many a fluent speaker has read. */
  function count(rows, code, done = reviews) {
    const at = order.indexOf(code) + 1,
      keys = rows.map(r => r.split("|"));
    return {
      total: keys.length,
      missing: keys.filter(r => !r[at]?.trim()).length,
      double: keys.length - new Set(keys.map(r => r[0])).size,
      reviewed: (done[code] || []).reduce((n, r) => n + r.lines, 0)
    };
  }
  const cell = v => '"' + String(v ?? "").replaceAll('"', '""') + '"';
  /** A spreadsheet with an empty place for each answer. A cell never starts with a sign that a spreadsheet would run. */
  function csv(rows, code) {
    const at = order.indexOf(code) + 1,
      safe = v => (/^[=+\-@\t]/.test(v) ? "'" + v : v);
    return (
      "\ufeff" +
      [
        ["English", code, "OK? (yes / no)", "Better words", "Reviewer initials", "Date"],
        ...rows.map(r => r.split("|")).map(r => [safe(r[0]), safe(r[at] || ""), "", "", "", ""])
      ]
        .map(line => line.map(cell).join(","))
        .join("\r\n") +
      "\r\n"
    );
  }
  /** Loads every translation row, whatever language the staff pages use now. */
  async function rows() {
    await practiceLoader.loadGroup("staffLanguage");
    return globalThis.staffLanguageRows || [];
  }
  return { reviews, count, csv, coverage: async code => count(await rows(), code), sheet: async code => csv(await rows(), code) };
})();
if (typeof module === "object" && module.exports) module.exports = sourcesRegister;
