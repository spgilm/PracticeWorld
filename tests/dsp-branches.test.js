"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const E = require("../src/engine.js");
const { scenarios } = require("../src/data.js");
const { partner } = require("../src/workplace.js");
const { requireCoverage } = require("../scripts/scenario-audit.js");

const originals = {
  choice: ["support", "done", "The schedule is not consent."],
  handoff: ["source", "done", "A missing record is not evidence."],
  access: ["settings", "done", "Start with the person's preferences."],
  support: ["scope", "done", "Gather relevant diagnostic evidence."],
  partner: ["clarify", "done", "Give communication time and attention."],
  "partner-repair": ["repair", "end", "Communication repair is shared."]
};

for (const graph of [...scenarios, partner]) {
  test(graph.id + ": original response and every alternate outcome remain reachable", () => {
    const original = JSON.stringify(graph);
    const start = E.begin(graph);
    const first = E.select(graph, start, 0);
    const alternate = E.select(graph, start, 0, 1);
    const [firstNode, oldEnding, firstFeedback] = originals[graph.id];
    assert.equal(first.node, firstNode);
    assert.equal(first.history[0].feedback, firstFeedback);
    assert.equal(alternate.node, "alternate");
    assert.equal(alternate.history[0].label, first.history[0].label);
    assert.equal(alternate.history[0].way, 1);
    assert.notEqual(alternate.history[0].feedback, firstFeedback);
    assert.deepEqual(E.select(graph, start, 0), first);
    assert.deepEqual(E.endings(graph, first), [oldEnding]);
    assert.deepEqual(new Set(E.endings(graph, alternate)), new Set(["confirmed", "unresolved", "deferred"]));
    assert.deepEqual(new Set(E.endings(graph)), new Set([oldEnding, "confirmed", "unresolved", "deferred"]));
    const report = requireCoverage(graph);
    assert.equal(report.endings.length, 4);
    const further = E.select(graph, alternate, 0);
    assert.equal(further.node, "follow");
    assert.equal(E.select(graph, further, 0).node, "confirmed");
    assert.equal(E.select(graph, further, 1).node, "unresolved");
    assert.equal(E.select(graph, alternate, 1).node, "deferred");
    for (const ending of E.endings(graph)) assert.equal(graph.nodes[ending].end, true);
    assert.equal(new Set(E.endings(graph).map(id => graph.nodes[id].text)).size, 4);
    assert.deepEqual(start.history, []);
    assert.equal(JSON.stringify(graph), original);
  });
}
