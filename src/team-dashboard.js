/** Local practice snapshots. Parse into fresh allowlisted objects, never merge arbitrary file fields. */
const teamDashboard = (() => {
  "use strict";
  const format = "practiceworld.team.v1";
  const maxFiles = 50;
  const historyLimit = 30;
  const codeOK = value => typeof value === "string" && /^[A-Z0-9][A-Z0-9-]{1,15}$/.test(value);
  /** Whether a day is written as year-month-day and is a real date. */
  const validDay = day =>
    typeof day === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(day) &&
    Number.isFinite(Date.parse(day)) &&
    new Date(day).toISOString().slice(0, 10) === day;
  /** One imported practice file made safe, or null when it isn’t one. Unknown courses are dropped. */
  function clean(record, catalog) {
    if (
      record?.format !== format ||
      !codeOK(record.code) ||
      !catalog.states.includes(record.state) ||
      !Number.isSafeInteger(record.created) ||
      record.created < 0 ||
      record.created > 8640000000000000 ||
      !Array.isArray(record.courses) ||
      !Array.isArray(record.history)
    )
      return null;
    const courses = [...new Set(record.courses.filter(id => catalog.courses.includes(id)))];
    const history = [];
    // Each practice shift in a file must be a known shift with sensible numbers; one bad row refuses the whole file.
    for (const row of record.history) {
      const total = catalog.shifts.find(s => s.id === row?.id)?.steps.length;
      if (!total || row.total !== total || !Number.isInteger(row.right) || row.right < 0 || row.right > total || !validDay(row.date))
        return null;
      history.push({ id: row.id, date: row.date, right: row.right, total });
    }
    history.sort((a, b) => a.date.localeCompare(b.date));
    return { format, code: record.code, created: record.created, state: record.state, courses, history: history.slice(-historyLimit) };
  }
  /** Adds up practice files: the newest file for each code counts, and it reports how many were rejected, repeated or named unknown courses. */
  function combine(inputs, catalog) {
    const latest = new Map();
    let rejected = 0,
      duplicates = 0,
      unknown = 0;
    // Read each file: a bad one is counted as refused; for each code, the newest file counts.
    for (const input of inputs) {
      const record = clean(input, catalog);
      if (!record) {
        rejected++;
        continue;
      }
      unknown += input.courses.filter(id => !catalog.courses.includes(id)).length;
      const previous = latest.get(record.code);
      if (previous) duplicates++;
      if (!previous || record.created >= previous.created) latest.set(record.code, record);
    }
    const people = [...latest.values()].sort((a, b) => a.code.localeCompare(b.code));
    const counts = catalog.courses.map(id => ({ id, count: people.filter(p => p.courses.includes(id)).length }));
    return { people, counts, rejected, duplicates, unknown };
  }
  /** Fictional examples never enter the imported set. */
  function examples() {
    return [
      ["DEMO-A", "MA", ["reporting", "communication", "privacy"]],
      ["DEMO-B", "RI", ["communication", "evv"]],
      ["DEMO-C", "NY", ["seizure", "privacy", "sensory", "evv"]]
      /** One fictional example file. */
    ].map(([code, state, courses], i) => ({
      format,
      code,
      state,
      courses,
      created: Date.UTC(2026, 11, 15),
      history: [
        { id: "overnight", date: "2026-12-02", right: i + 1, total: 3 },
        { id: "overnight", date: "2026-12-15", right: Math.min(3, i + 2), total: 3 }
      ]
    }));
  }
  return { format, codeOK, clean, combine, examples, maxFiles, historyLimit };
})();
if (typeof module === "object" && module.exports) module.exports = teamDashboard;
