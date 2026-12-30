"use strict";
/**
 * Bounded CI-only state traversal. Coverage is about authored fictional decisions, not participant telemetry.
 * Chapters also start with what an earlier chapter left behind. Staff feelings affect presentation, not which choices show.
 */
const engine = require("../src/engine.js");
const depth = require("../src/scenario-depth.js");
const catalog = require("./scenario-catalog.js");

const defaults = Object.freeze({ nodes: 1000, states: 20000, depth: 64 });
/** The names in a set, in order. */
const sorted = set => [...set].sort();
const paths = require("./scenario-paths.js");
const { keyOf: edgeKey, variant: variantKey } = paths;

/** Enumerate actual available edges from node + fact state, not just links in the document. */
function auditGraph(graph, overrides = {}) {
  const limit = { ...defaults, ...overrides };
  if (Object.values(limit).some(value => !Number.isSafeInteger(value) || value < 1)) throw Error("Invalid scenario budget");
  if (Object.keys(graph.nodes || {}).length > limit.nodes) throw Error("Scenario node budget exceeded: " + graph.id);
  const initial = engine.begin(graph);
  const memo = new Map(),
    nodes = new Set(),
    edges = new Set(),
    endings = new Set(),
    variants = new Set(),
    responses = new Set(),
    withoutExplicitExit = new Set();
  const allEdges = new Set(),
    allVariants = new Set(),
    allResponses = new Set();
  // Count every step, answer and text there is, before looking at which can be reached.
  for (const [id, node] of Object.entries(graph.nodes)) {
    (node.when || []).forEach((_, index) => allVariants.add(variantKey(id, index)));
    (node.choices || []).forEach((choice, index) => {
      const edge = edgeKey(id, choice, index);
      engine.responses(choice).forEach((_, way) => allEdges.add(edgeKey(id, choice, index, way)));
      (choice.feedbackWhen || []).forEach((_, index) => allResponses.add(variantKey(edge, index)));
    });
  }

  /** Visits every state of a story once, within the depth and state budgets, and collects what it can reach. */
  function visit(state, atDepth) {
    if (atDepth > limit.depth) throw Error("Scenario depth budget exceeded: " + graph.id);
    const facts = sorted(new Set((state.facts || []).filter(fact => typeof fact === "string")));
    const key = JSON.stringify([state.node, facts]);
    if (memo.has(key)) return memo.get(key);
    if (memo.size >= limit.states) throw Error("Scenario state budget exceeded: " + graph.id);
    memo.set(key, null);
    const node = graph.nodes[state.node],
      view = engine.look(graph, state),
      active = (node.when || []).findIndex(variant => facts.includes(variant.has));
    nodes.add(state.node);
    if (active >= 0) variants.add(variantKey(state.node, active));
    if (view.end) {
      endings.add(view.outcomeId || state.node);
      const range = { min: 0, max: 0 };
      memo.set(key, range);
      return range;
    }
    if (!view.choices.length) throw Error("Dead-end state: " + graph.id + " " + key);
    if (!view.choices.some(choice => choice.exit === true)) withoutExplicitExit.add(state.node);
    let min = Infinity,
      max = 0;
    // Each answer someone can really pick here.
    for (const choice of view.choices) {
      const edge = edgeKey(state.node, choice, choice.index),
        response = (choice.feedbackWhen || []).findIndex(variant => facts.includes(variant.has));
      if (response >= 0) responses.add(variantKey(edge, response));
      /** Follows each way a choice can be answered, noting the edge. */
      engine.responses(choice).forEach((_, way) => {
        edges.add(edgeKey(state.node, choice, choice.index, way));
        let next;
        try {
          next = engine.select(graph, state, choice.index, way);
        } catch (error) {
          if (!/Conflicting scenario facts/.test(error.message)) throw error;
          const { contradiction } = paths.trace(graph, limit);
          throw Error(error.message + ": " + graph.id + " · " + paths.describe(contradiction), { cause: error });
        }
        const range = visit(next, atDepth + 1);
        min = Math.min(min, 1 + range.min);
        max = Math.max(max, 1 + range.max);
      });
    }
    const range = { min, max };
    memo.set(key, range);
    return range;
  }
  const range = visit(initial, 0);
  // A later chapter can start with any one thing remembered from before, or with all of it.
  const carries = graph.carries || [];
  // Again for someone who brings something from an earlier story.
  for (const facts of [...carries.map(fact => [fact]), carries]) if (facts.length) visit(engine.begin(graph, facts), 0);
  if (range.max > limit.depth) throw Error("Scenario depth budget exceeded: " + graph.id);
  const missing = {
    nodes: Object.keys(graph.nodes)
      .filter(id => !nodes.has(id))
      .sort(),
    edges: sorted(allEdges).filter(id => !edges.has(id)),
    variants: sorted(allVariants).filter(id => !variants.has(id)),
    responses: sorted(allResponses).filter(id => !responses.has(id))
  };
  return {
    schemaVersion: graph.schemaVersion || 0,
    nodeCount: Object.keys(graph.nodes).length,
    edgeCount: allEdges.size,
    stateCount: memo.size,
    steps: range,
    length: range.max <= 3 ? "short" : range.max <= 7 ? "medium" : "long",
    endings: sorted(endings),
    states: sorted(memo.keys()),
    edges: sorted(edges),
    variants: sorted(variants),
    responses: sorted(responses),
    missing,
    witnesses: Object.values(missing).some(items => items.length) ? paths.explain(graph, missing, limit) : [],
    withoutExplicitExit: sorted(withoutExplicitExit)
  };
}

/** A structurally reachable edge or conditional text is not adequate if it can never occur in play. */
function requireCoverage(graph, report = auditGraph(graph)) {
  // Stop when something can never be reached, and show what is in the way.
  for (const [kind, items] of Object.entries(report.missing)) {
    if (items.length) {
      const lines = report.witnesses.filter(w => w.kind === kind).map(w => w.target + " via " + paths.describe(w));
      throw Error("Unreachable " + kind + ": " + graph.id + " " + lines.join(", "));
    }
  }
  if (graph.schemaVersion === 1 && report.withoutExplicitExit.length) throw Error("Missing voluntary exit: " + graph.id);
  return report;
}

/** Build a deterministic report; original flow adapters expressly exclude back/pause/exit UI transitions. */
function inventory() {
  const entries = catalog.sources().map(({ graph, ...source }) => ({
    ...source,
    original: auditGraph(graph),
    continuation: requireCoverage(depth.build(source.id)),
    followup: {
      id: "depth-" + source.id,
      owner: "src/scenario-depth.js",
      renderer: "src/ui-scenario-depth.js",
      tools: ["Talk board", "Quiet space", "Read aloud", "Stop reading", "Return to original practice"],
      recording: null,
      speech: "authored text through existing audio route",
      pilot: depth.pilotIds.includes(source.id)
    }
  }));
  const legacyFindings = entries
    .filter(entry => Object.values(entry.original.missing).some(items => items.length))
    .map(entry => ({ id: entry.id, missing: entry.original.missing }));
  return {
    reportVersion: 1,
    reviews: require("./scenario-reviews.js").reviews(defaults),
    limits: defaults,
    entries,
    totals: {
      sources: entries.length,
      continuations: entries.length,
      pilots: entries.filter(item => item.followup.pilot).length,
      originalStates: entries.reduce((sum, item) => sum + item.original.stateCount, 0),
      continuationStates: entries.reduce((sum, item) => sum + item.continuation.stateCount, 0)
    },
    legacyFindings
  };
}
if (require.main === module) process.stdout.write(JSON.stringify(inventory(), null, 2) + "\n");
module.exports = { auditGraph, requireCoverage, inventory, defaults };
