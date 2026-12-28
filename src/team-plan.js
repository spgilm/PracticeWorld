/** team-plan.js — For supervisors: training for the next three months, a sign-in sheet and 15-minute huddles (roadmap item 190).
 * It works from the practice files the team dashboard reads. Plans hold team codes, never names. */
const teamPlan = (() => {
  "use strict";
  const KEY = "practiceworld.team-plan.v1",
    MONTHS = 3,
    EACH = 3;
  // What to cover first when several topics are equally new to a team.
  const first = [
    "person-centered",
    "reporting",
    "incidents",
    "communication",
    "privacy",
    "boundaries",
    "medication",
    "mealtime",
    "falls",
    "deescalation",
    "documentation",
    "decisions"
  ];
  /** The month `add` months after `date`, written as year-month. */
  const month = (date, add) => {
    const d = new Date(date.getFullYear(), date.getMonth() + add, 1);
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0");
  };
  /** The next three months: the courses the fewest people have finished, basics first, and one talk for a huddle each month. */
  function suggest(people, catalog, talks, now = new Date()) {
    const count = id => people.filter(p => p.courses.includes(id)).length,
      /** Where a course is in the list of basics; anything else comes after them. */
      rank = id => {
        const i = first.indexOf(id);
        return i < 0 ? first.length : i;
      };
    const order = [...catalog.courses].sort((a, b) => count(a) - count(b) || rank(a) - rank(b)),
      left = order.filter(id => !people.length || count(id) < people.length);
    return {
      /** Each of the next months: a share of the courses left, and one talk for the huddle. */
      months: Array.from({ length: MONTHS }, (_, i) => ({
        month: month(now, i + 1),
        courses: left.slice(i * EACH, i * EACH + EACH),
        huddle: talks.length ? talks[(now.getMonth() + 1 + i) % talks.length] : ""
      })),
      codes: people.map(p => p.code)
    };
  }
  /** Practice shifts, hardest first: the share of good choices across the team. */
  function hard(people) {
    const by = new Map();
    // Add up every practice shift run by everyone on the team...
    for (const p of people)
      // ...one shift at a time: good choices, choices and runs.
      for (const row of p.history) {
        const v = by.get(row.id) || { right: 0, total: 0, runs: 0 };
        v.right += row.right;
        v.total += row.total;
        v.runs++;
        by.set(row.id, v);
      }
    return [...by].map(([id, v]) => ({ id, runs: v.runs, share: Math.round((100 * v.right) / v.total) })).sort((a, b) => a.share - b.share);
  }
  /** Keeps only months, known ids and team codes. Anything else in a saved plan is dropped. */
  function clean(raw, catalog, talks, codeOK) {
    if (!raw || !Array.isArray(raw.months) || !Array.isArray(raw.codes)) return null;
    const months = raw.months
      .slice(0, MONTHS)
      .filter(m => typeof m?.month === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(m.month) && Array.isArray(m.courses))
      .map(m => ({
        month: m.month,
        courses: [...new Set(m.courses.filter(id => catalog.courses.includes(id)))].slice(0, 6),
        huddle: talks.includes(m.huddle) ? m.huddle : ""
      }));
    return months.length ? { months, codes: raw.codes.filter(codeOK).slice(0, 50) } : null;
  }
  /** Put a course in a month, or take it out. */
  const toggle = (plan, i, id) => ({
    ...plan,
    /** Change only month `i`: take the course out if it is there, otherwise add it. */
    months: plan.months.map((m, k) =>
      k !== i ? m : { ...m, courses: m.courses.includes(id) ? m.courses.filter(x => x !== id) : [...m.courses, id].slice(0, 6) }
    )
  });
  /** A huddle in four parts. It always adds up to 15 minutes. */
  const huddle = Object.freeze([
    [3, "Read the situation out loud. Ask what stands out."],
    [5, "In pairs: What would you say first? How does the person get to be part of it?"],
    [5, "Share one idea from each pair. Try it out loud."],
    [2, "Each person names one thing to try this week."]
  ]);
  return { KEY, MONTHS, suggest, hard, clean, toggle, huddle };
})();
if (typeof module === "object" && module.exports) module.exports = teamPlan;
