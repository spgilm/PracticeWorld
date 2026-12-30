"use strict";
/** Small made-up stories, good and broken, to try the engine and the audit on shapes nobody wrote by hand (roadmap item 486). */
const test = require("node:test"),
  assert = require("node:assert/strict");
const E = require("../src/engine.js"),
  X = require("../src/story-extras.js"),
  { auditGraph } = require("../scripts/scenario-audit.js");
/** A dice that rolls the same numbers every time, so a failure can be repeated. */
const dice = seed => () => {
  seed = (seed * 9301 + 49297) % 233280;
  return seed / 233280;
};
/** A graph with no loops: each step leads only to later ones. */
function graph(seed) {
  const r = dice(seed),
    n = 3 + Math.floor(r() * 7),
    nodes = {};
  for (let i = 0; i < n; i++) {
    /** A step that comes after this one. */
    const later = () => "n" + (i + 1 + Math.floor(r() * (n - i - 1)));
    nodes["n" + i] =
      i === n - 1 || (i > 1 && r() < 0.2)
        ? { text: "End " + i + ".", end: true }
        : {
            text: "Step " + i + ".",
            choices: Array.from({ length: 2 + Math.floor(r() * 3) }, (_, k) => ({
              label: "Choice " + i + "-" + k,
              next: later(),
              feedback: "Then.",
              ...(r() < 0.3 ? { or: [{ next: later(), feedback: "Or this." }] } : {})
            }))
          };
  }
  return { id: "random-" + seed, title: "Random", start: "n0", nodes };
}
/** Keeps only the steps that can be reached, because the engine refuses a story with a loose step. */
function tidy(g) {
  const seen = new Set();
  (function walk(id) {
    if (seen.has(id)) return;
    seen.add(id);
    for (const c of g.nodes[id].choices || []) for (const w of [c, ...(c.or || [])]) walk(w.next);
  })(g.start);
  return { ...g, nodes: Object.fromEntries(Object.entries(g.nodes).filter(([id]) => seen.has(id))) };
}
test("400 random stories: every play ends, inside the range the audit and the story card give", () => {
  for (let seed = 1; seed <= 400; seed++) {
    const g = tidy(graph(seed)),
      report = auditGraph(g),
      [least, most] = X.span(g);
    assert.deepEqual([least, most], [report.steps.min, report.steps.max], g.id);
    const r = dice(seed + 7);
    for (let play = 0; play < 5; play++) {
      let s = E.begin(g),
        n = 0;
      while (!E.look(g, s).end) {
        const view = E.look(g, s),
          c = view.choices[Math.floor(r() * view.choices.length)],
          ways = E.responses(g.nodes[s.node].choices[c.index]).length;
        s = E.select(g, s, c.index, Math.floor(r() * ways));
        assert.ok(++n <= most, g.id);
      }
      assert.ok(n >= least, g.id);
      assert.equal(s.history.length, n);
    }
  }
});
test("broken stories are refused, and never quietly fixed", () => {
  let tried = 0;
  for (let seed = 1; seed <= 120; seed++) {
    const good = tidy(graph(seed)),
      r = dice(seed + 3),
      steps = Object.keys(good.nodes).filter(id => good.nodes[id].choices),
      at = steps[Math.floor(r() * steps.length)];
    const breaks = [
      g => (g.nodes[at].choices[0].next = "nowhere"),
      g => delete g.nodes[g.start],
      g => (g.nodes[at].choices = []),
      g => (g.schemaVersion = 99)
    ];
    for (const spoil of breaks) {
      const g = structuredClone(good);
      spoil(g);
      assert.throws(() => auditGraph(g), Error, g.id);
      tried++;
    }
  }
  assert.equal(tried, 480);
});
test("a pick that isn’t there is refused, and the state before it doesn’t change", () => {
  for (let seed = 1; seed <= 60; seed++) {
    const g = tidy(graph(seed)),
      s = E.begin(g),
      copy = structuredClone(s);
    for (const bad of [-1, 99, 1.5, "0", null]) assert.throws(() => E.select(g, s, bad), Error);
    assert.deepEqual(s, copy);
  }
});
test("scanning: answers can come first, every control stays, and each part keeps its order", () => {
  const { answersFirst } = require("../src/scanner.js"),
    groups = [[0, 1], [2], [3, 4], [5], [6]],
    answers = new Set([2, 5]);
  assert.deepEqual(answersFirst(groups, i => answers.has(i)), [[2], [5], [0, 1], [3, 4], [6]]);
  assert.deepEqual(answersFirst(groups, () => false), groups);
});
