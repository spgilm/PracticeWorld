/**
 * story-map.js — Lays out a small map of a story's branches (roadmap item 229): one row for each step, a dot for each
 * choice and a flag for each ending. It says which way you went, which endings you found and which are still open.
 * It only does the arithmetic. ui-story-player.js draws it.
 */
const storyMap = (() => {
  "use strict";
  const E = typeof module === "object" && module.exports ? require("./engine.js") : globalThis.practiceEngine;
  /** How far each step is from the start, going the longest way round, so a line never points back up. */
  function rowsOf(story) {
    const row = {},
      order = [],
      seen = new Set();
    /** Visit the steps depth first from the start, then list them so every step comes before the steps it leads to. */
    (function visit(id) {
      if (seen.has(id)) return;
      seen.add(id);
      // Visit every step a choice can lead to, by every way it can go.
      for (const choice of story.nodes[id].choices || []) for (const r of E.responses(choice)) visit(r.next);
      order.unshift(id);
    })(story.start);
    // Go through the steps in that order: each one pushes the steps it leads to at least one row further down.
    for (const id of order) {
      row[id] ??= 0;
      // Every choice of the step...
      for (const choice of story.nodes[id].choices || [])
        // ...and every step it can lead to.
        for (const r of E.responses(choice)) row[r.next] = Math.max(row[r.next] ?? 0, row[id] + 1);
    }
    return row;
  }
  /**
   * @param {object} story A story for engine.js.
   * @param {object[]} path States from the first to the last.
   * @param {string[]} seen Endings found so far.
   * @returns {{rows:number,width:number,dots:{id:string,row:number,x:number,end:boolean,state:string}[],lines:{from:string,to:string,taken:boolean}[]}}
   *   `x` goes from 0 to width - 1. `state` is "here", "taken", "found" or "open".
   */
  function layout(story, path, seen) {
    const row = rowsOf(story),
      walked = path.map(s => s.node),
      last = walked.at(-1),
      lines = new Map(),
      parents = {};
    // Every line in the story: from each step, through each choice, to each step it can lead to.
    for (const [id, node] of Object.entries(story.nodes))
      // Each choice of the step.
      for (const choice of node.choices || [])
        // Each way the choice can go. A line is taken when the path went that way.
        for (const r of E.responses(choice)) {
          const at = walked.indexOf(id);
          lines.set(id + ">" + r.next, { from: id, to: r.next, taken: at >= 0 && walked[at + 1] === r.next });
          (parents[r.next] ??= []).push(id);
        }
    const levels = [];
    // Put each step in its row.
    for (const id of Object.keys(story.nodes)) (levels[row[id]] ??= []).push(id);
    const width = Math.max(...levels.map(l => l.length)),
      x = {};
    /** Within each row, order the dots by the middle of the dots that lead to them, and center the row. */
    levels.forEach(ids => {
      // Each dot sits under the middle of what leads to it, so lines cross less.
      const pull = id => (parents[id]?.length ? parents[id].reduce((sum, p) => sum + x[p], 0) / parents[id].length : 0);
      ids
        .map((id, i) => [id, pull(id), i])
        .sort((a, b) => a[1] - b[1] || a[2] - b[2])
        .forEach(([id], i) => (x[id] = i + (width - ids.length) / 2));
    });
    const state = id => (id === last ? "here" : walked.includes(id) ? "taken" : seen.includes(id) ? "found" : "open");
    return {
      rows: levels.length,
      width,
      dots: Object.keys(story.nodes).map(id => ({ id, row: row[id], x: x[id], end: story.nodes[id].end === true, state: state(id) })),
      lines: [...lines.values()]
    };
  }
  return { layout };
})();
if (typeof module === "object" && module.exports) module.exports = storyMap;
