/**
 * come-back.js — Practice comes back later (roadmap item 119). After a story, "Try this today" offers another one that
 * practices the same thing: about 2 days later, then 7, then 21. It is one offer a day at most, "Not now" hides it, and
 * nothing is ever late or lost. It reads the activity log and saves nothing of its own.
 */
const comeBack = (() => {
  "use strict";
  const GAPS = Object.freeze([2, 7, 21]);
  /** Whole days between two dates written as year-month-day. */
  const days = (from, to) =>
    Math.round(
      (Date.UTC(...to.split("-").map((n, i) => (i === 1 ? n - 1 : +n))) -
        Date.UTC(...from.split("-").map((n, i) => (i === 1 ? n - 1 : +n)))) /
        86400000
    );
  /**
   * @param {object[]} log Activity log entries, oldest first.
   * @param {{id:string,title:string,group:string}[]} stories
   * @param {string} today YYYY-MM-DD
   * @returns {{id:string,title:string,of:string}|null} A story to offer and the one it follows up.
   */
  function due(log, stories, today) {
    const byId = new Map(stories.map(s => [s.id, s])),
      groups = new Map();
    // Group the finished stories by subject: on which days, the latest one, and which stories were done.
    for (const e of log) {
      const story = e.type === "story-ended" && byId.get(e.id);
      if (!story) continue;
      const g = groups.get(story.group) || { times: new Set(), last: "", done: new Set(), from: "" };
      g.times.add(e.date);
      if (e.date >= g.last) {
        g.last = e.date;
        g.from = story.title;
      }
      g.done.add(story.id);
      groups.set(story.group, g);
    }
    let best = null;
    // For each subject practiced once, twice or three times, offer it again when its gap (2, 7 or 21 days) has passed; the longest overdue wins.
    for (const [group, g] of groups) {
      const gap = GAPS[g.times.size - 1];
      if (gap === undefined) continue;
      const over = days(g.last, today) - gap;
      if (over < 0) continue;
      // Another story about the same thing first; the same one when they have all been tried.
      const all = stories.filter(s => s.group === group),
        next = all.find(s => !g.done.has(s.id)) || all[0];
      if (!best || over > best.over) best = { over, id: next.id, title: next.title, of: g.from };
    }
    return best && { id: best.id, title: best.title, of: best.of };
  }
  return { GAPS, days, due };
})();
if (typeof module === "object" && module.exports) module.exports = comeBack;
