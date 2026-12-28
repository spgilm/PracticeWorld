"use strict";
/** Phone fixes branch the way they are written. */

const { test } = require("node:test");
const assert = require("node:assert/strict");
const fix = require("../src/fix-it.js");
const E = require("../src/engine.js");
const { requireCoverage } = require("../scripts/scenario-audit.js");

for (const problem of fix.problems) {
  test(problem.id + ": all seven endings and both original routes are reachable", () => {
    const graph = fix.graph(problem);
    const start = E.begin(graph);
    const initial = JSON.stringify(start);
    assert.equal(E.select(graph, start, 0).node, "fixed");
    let at = start;
    for (let index = 0; index < problem.steps.length; index++) {
      assert.equal(at.node, "step-" + index);
      assert.equal(E.select(graph, at, 0).node, "fixed");
      assert.equal(E.select(graph, at, E.look(graph, at).choices.find(c => c.next === "deferred").index).node, "deferred");
      assert.equal(E.select(graph, at, E.look(graph, at).choices.find(c => c.next === "help").index).node, "help");
      at = E.select(graph, at, 1);
    }
    assert.equal(at.node, "help");
    const endings = requireCoverage(graph).endings;
    assert.equal(endings.length, 7);
    assert.equal(endings.filter(id => id.endsWith("-resolved")).length, 2);
    assert.equal(endings.filter(id => id.endsWith("-open")).length, 2);
    assert.equal(new Set(endings.map(id => graph.nodes[id].text)).size, 7);
    assert.equal(JSON.stringify(start), initial);
  });

  test(problem.id + ": both complication paths retain context and allow voluntary deferral", () => {
    const graph = fix.graph(problem);
    let step = E.begin(graph);
    for (let index = 0; index < 2; index++) {
      const observation = E.look(graph, step).choices[2];
      const other = E.select(graph, step, observation.index);
      const confirm = E.select(graph, other, 0);
      assert.equal(confirm.node, other.node + "-check");
      assert.equal(E.select(graph, confirm, 0).node, other.node + "-resolved");
      assert.equal(E.select(graph, confirm, 1).node, other.node + "-open");
      assert.equal(E.select(graph, other, 1).node, other.node + "-open");
      assert.equal(E.select(graph, confirm, 2).node, "deferred");
      assert.equal(E.select(graph, other, 2).node, "deferred");
      assert.equal(confirm.history.at(-2).label, observation.label);
      assert.equal(other.history.length, step.history.length + 1);
      step = E.select(graph, step, 1);
    }
    const checklist = fix.checklist(problem);
    assert.equal(checklist.length, problem.steps.length);
    assert.ok(checklist.every(item => item.label.length > 0 && item.label.length <= 40 && item.emoji));
  });
}
