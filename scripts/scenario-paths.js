"use strict";
/**
 * Explain a blocked outcome with a shortest playable path. Follow explicit questions separately on paths that meet again.
 * These helpers use authored choices and the same engine as the scenario ledger. They never inspect a player's history.
 */
const engine = require("../src/engine.js");
/** A name for one answer in a step. `way` tells apart answers that lead to more than one place. */
const keyOf = (node, choice, index, way = 0) => JSON.stringify([node, choice.id || index, ...(way ? [way] : [])]);
/** A name for one version of a text that changes with what happened before. */
const variant = (name, index) => JSON.stringify([name, index]);

/** A later variant can be hidden even if its own fact is true. */
function hidden(clauses, facts, i) {
  const first = clauses.findIndex(c => facts.includes(c.has));
  if (first === i) return "";
  return facts.includes(clauses[i].has) ? "earlier clause matches " + clauses[first].has : "needs " + clauses[i].has;
}

/** Each open question is tracked separately, so a decision on one branch cannot settle a different branch. */
function trace(graph, limits, question) {
  const queue = [],
    seen = new Set(),
    blocked = [],
    reached = new Set();
  /** Queues a state to explore, once, within the path budget. */
  const offer = (state, path, initial, unanswered) => {
    const pending = Boolean(question && (question.opens.includes(state.node) || unanswered));
    const key = JSON.stringify([state.node, [...new Set(state.facts || [])].sort(), pending]);
    if (seen.has(key)) return;
    if (seen.size >= limits.states || path.length > limits.depth) throw Error("Scenario path budget exceeded: " + graph.id);
    seen.add(key);
    queue.push({ state, path, initial, pending });
  };
  const carries = graph.carries || [];
  // Start with nothing carried along, with each thing on its own, and with all of them.
  for (const seed of [[], ...carries.map(f => [f]), ...(carries.length ? [carries] : [])])
    offer(engine.begin(graph, seed), [], seed, false);

  // A FIFO walk gives the shortest witness even when a longer branch is written first.
  for (let i = 0; i < queue.length; i++) {
    const { state, path, initial, pending } = queue[i],
      { node, facts = [] } = state;
    const raw = graph.nodes[node],
      view = engine.look(graph, state);
    reached.add(node);
    const at = { node, path, initial };
    if (pending && (question.settled.includes(node) || question.claim.test(view.text))) {
      return { contradiction: { ...at, reason: "unanswered " + question.id, line: view.text } };
    }
    // Texts that someone can't see here, and why.
    for (const [index] of (raw.when || []).entries()) {
      const reason = hidden(raw.when, facts, index);
      if (reason) blocked.push({ ...at, kind: "variants", id: variant(node, index), reason });
    }
    // Each answer, and whether something keeps it closed.
    for (const [index, choice] of (raw.choices || []).entries()) {
      const refused =
        choice.needs && !facts.includes(choice.needs)
          ? "needs " + choice.needs
          : choice.unless && facts.includes(choice.unless)
            ? "blocked by " + choice.unless
            : "";
      const edge = keyOf(node, choice, index);
      // Replies to this answer that can't be seen here.
      for (const [j] of (choice.feedbackWhen || []).entries()) {
        const reason = refused || hidden(choice.feedbackWhen, facts, j);
        if (reason) blocked.push({ ...at, kind: "responses", id: variant(edge, j), reason });
      }
      // Each place this answer can lead to.
      for (const [way, response] of engine.responses(choice).entries()) {
        const id = keyOf(node, choice, index, way),
          step = choice.id || node + "[" + index + "]" + (way ? "/" + way : "");
        if (refused) {
          blocked.push({ ...at, kind: "edges", id, step, to: response.next, reason: refused });
          continue;
        }
        let next;
        try {
          next = engine.select(graph, state, index, way);
        } catch (error) {
          if (!/Conflicting scenario facts/.test(error.message)) throw error;
          const group = graph.factRegistry[choice.sets].group;
          const prior = facts.find(f => f !== choice.sets && graph.factRegistry[f]?.group === group);
          return { contradiction: { ...at, step, reason: prior + " conflicts with " + choice.sets } };
        }
        const open = pending && !question.decisions.includes(choice.id);
        if (open && question.claim.test(next.history.at(-1).feedback)) {
          return { contradiction: { ...at, step, reason: "unanswered " + question.id, line: next.history.at(-1).feedback } };
        }
        offer(next, [...path, step], initial, open);
      }
    }
  }
  return { blocked, reached };
}

/** Find the closest blocked entrance to the unreachable part, then choose the shortest route to that entrance. */
function explain(graph, missing, limits) {
  const { blocked, reached } = trace(graph, limits);
  const parents = new Map();
  // Write down which steps lead to which.
  for (const [name, n] of Object.entries(graph.nodes))
    // Each answer of the step.
    for (const c of n.choices || [])
      // Each place it can lead to.
      for (const response of engine.responses(c)) {
        if (!parents.has(response.next)) parents.set(response.next, new Set());
        parents.get(response.next).add(name);
      }
  /** The nearest blocked edge that stops a path to `target`. */
  const nearest = target => {
    let frontier = new Set([target]);
    const used = new Set(frontier);
    // Go back one step at a time until something is found that is closed.
    while (frontier.size) {
      const stop = blocked.find(b => b.kind === "edges" && frontier.has(b.to));
      if (stop) return stop;
      const next = new Set();
      // The steps that come before these.
      for (const name of frontier)
        // Skip a step that was looked at or can be reached.
        for (const prior of parents.get(name) || []) {
          if (!used.has(prior) && !reached.has(prior)) {
            used.add(prior);
            next.add(prior);
          }
        }
      frontier = next;
    }
  };
  /** One missing node, edge or response, with the shortest path that gets close and what blocks it. */
  return Object.entries(missing).flatMap(([kind, items]) =>
    items.map(target => {
      const item = kind === "nodes" ? target : JSON.parse(target)[0];
      const node = kind === "responses" ? JSON.parse(item)[0] : item;
      const cause = blocked.find(b => b.kind === kind && b.id === target) || nearest(node);
      return {
        kind,
        target,
        node: cause?.node || node,
        path: cause?.path || [],
        initial: cause?.initial || [],
        step: cause?.step,
        reason: cause?.reason || "no incoming choice"
      };
    })
  );
}

/** Leave the destination of a failed choice outside the list of completed actions. */
function describe(w) {
  return (
    (w.initial.length ? "starting with " + w.initial.join(", ") + " · " : "") +
    (w.path.join(" → ") || "start") +
    " at " +
    w.node +
    (w.step ? " → " + w.step : "") +
    " (" +
    w.reason +
    ")"
  );
}
module.exports = { keyOf, variant, trace, explain, describe };
