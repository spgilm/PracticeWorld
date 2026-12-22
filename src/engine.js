/**
 * engine.js — Deterministic branching scenario engine and graph validation. Validate authored choices and terminal paths before use.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
// Scenario graph validation, immutable transitions and bounded communication composition.
(() => {
  "use strict";
  const words = typeof module !== "undefined" ? require("./data.js").words : globalThis.practiceWords;

  /**
   * Validate a finite branching scenario before admitting it to practice.
   * @param {object} scenario - Authored graph with a stable ID, start node and node dictionary.
   * @returns {boolean} True for a complete reachable acyclic graph; throws on invalid input.
   */
  function validate(scenario) {
    if (!scenario || !scenario.id || !scenario.nodes || !Object.hasOwn(scenario.nodes, scenario.start)) {
      throw Error("Invalid start");
    }
    const seen = new Set();
    const active = new Set();
    // Facts a choice can set. A condition on a fact nobody sets would never come true.
    const facts = new Set(
      Object.values(scenario.nodes)
        .flatMap(node => node?.choices || [])
        .map(choice => choice.sets)
        .filter(Boolean)
    );
    const known = fact => {
      if (fact !== undefined && !facts.has(fact)) throw Error("Unknown fact");
    };

    // The active DFS path detects cycles; seen prevents revisiting shared branches.
    function visit(id) {
      if (active.has(id)) throw Error("Cycle");
      if (seen.has(id)) return;
      const node = scenario.nodes[id];
      if (!node || typeof node.text !== "string" || !node.text.trim()) throw Error("Invalid node");
      for (const variant of node.when || []) {
        known(variant.has);
        if (!variant.text?.trim()) throw Error("Invalid node");
      }
      active.add(id);
      if (node.end === true) {
        if (node.choices?.length) throw Error("Terminal choices");
      } else {
        if (!Array.isArray(node.choices) || node.choices.length < 2) throw Error("Missing choices");
        // Two choices are always there, whatever happened before.
        if (node.choices.filter(choice => !choice.needs && !choice.unless).length < 2) throw Error("Missing choices");
        for (const choice of node.choices) {
          known(choice.needs);
          known(choice.unless);
          if (!choice.label || !choice.feedback || !Object.hasOwn(scenario.nodes, choice.next)) {
            throw Error("Invalid choice");
          }
          visit(choice.next);
        }
      }
      active.delete(id);
      seen.add(id);
    }

    visit(scenario.start);
    if (seen.size !== Object.keys(scenario.nodes).length) throw Error("Unreachable node");
    return true;
  }

  /**
   * @param {object} scenario - Authored scenario; validated before use.
   * @returns {object} Fresh session state with an empty choice history.
   */
  function begin(scenario) {
    validate(scenario);
    return { id: scenario.id, node: scenario.start, history: [] };
  }

  /**
   * Advance by an authored choice; never mutate the previous state or graph.
   * @param {object} scenario
   * @param {object} state - State belonging to this scenario.
   * @param {number} index - Zero-based choice index.
   * @returns {object} Next session state with appended feedback.
   */
  function select(scenario, state, index) {
    if (state.id !== scenario.id || !Object.hasOwn(scenario.nodes, state.node)) throw Error("Scenario mismatch");
    const node = scenario.nodes[state.node];
    if (node.end || !Number.isInteger(index) || index < 0 || index >= node.choices.length) throw Error("Invalid transition");
    const choice = node.choices[index];
    if (!shows(choice, state.facts || [])) throw Error("Invalid transition");
    const facts = choice.sets ? [...new Set([...(state.facts || []), choice.sets])] : state.facts;
    return {
      id: scenario.id,
      node: choice.next,
      history: [...state.history, { label: choice.label, feedback: choice.feedback }],
      ...(facts ? { facts } : {}),
      ...(choice.mood ? { mood: choice.mood } : {})
    };
  }

  /** Whether a choice is offered, given what has happened so far. */
  const shows = (choice, facts) => (!choice.needs || facts.includes(choice.needs)) && (!choice.unless || !facts.includes(choice.unless));

  /**
   * What to show for a state: the line that fits what happened before, and the choices on offer.
   * @returns {{text:string,end:boolean,short?:string,choices:object[]}} Each choice keeps its original `index` for select().
   */
  function look(scenario, state) {
    const node = scenario.nodes[state.node],
      facts = state.facts || [];
    const variant = (node.when || []).find(w => facts.includes(w.has));
    return {
      text: variant ? variant.text : node.text,
      end: node.end === true,
      ...(!variant && node.short ? { short: node.short } : {}),
      choices: (node.choices || []).map((choice, index) => ({ ...choice, index })).filter(choice => shows(choice, facts))
    };
  }

  /** Every ending that can be reached from a state, in reading order. */
  function endings(scenario, state = begin(scenario)) {
    const found = new Set(),
      seen = new Set();
    (function walk(at) {
      const key = at.node + "|" + [...(at.facts || [])].sort().join();
      if (seen.has(key)) return;
      seen.add(key);
      const view = look(scenario, at);
      if (view.end) {
        found.add(at.node);
        return;
      }
      for (const choice of view.choices) walk(select(scenario, at, choice.index));
    })(state);
    return [...found];
  }

  /**
   * The latest step where another choice leads to an ending not seen yet.
   * @param {object[]} path States from the first to the last.
   * @param {string[]} seen Endings found so far.
   * @returns {number} A step in the path, or -1 when every ending has been found.
   */
  function otherWay(scenario, path, seen) {
    for (let i = path.length - 2; i >= 0; i--) {
      const taken = path[i + 1].history.at(-1).label;
      for (const choice of look(scenario, path[i]).choices) {
        if (choice.label !== taken && endings(scenario, select(scenario, path[i], choice.index)).some(end => !seen.includes(end))) return i;
      }
    }
    return -1;
  }

  /**
   * @param {string[]} tokens - Existing vocabulary selections (maximum 24).
   * @param {string} word - Authored vocabulary entry.
   * @returns {string[]} New selection array; rejects unknown or oversized input.
   */
  function compose(tokens, word) {
    if (!Array.isArray(tokens) || tokens.length >= 24 || !words.includes(word) || tokens.some(t => !words.includes(t))) {
      throw Error("Invalid board input");
    }
    return [...tokens, word];
  }

  /**
   * Deterministic fictional response, not a clinical interpretation or an AI service.
   * @param {string} message - Ephemeral participant message, at most 600 characters.
   * @returns {{text:string,paused:boolean}} Authored response and pause intent.
   */
  function reply(message) {
    if (typeof message !== "string" || !message.trim() || message.length > 600) throw Error("Invalid message");
    const text = message.toLowerCase().replace(/[’]/g, "'").trim();
    if (/\b(no|stop|not now|leave me alone)\b/.test(text)) {
      return { text: "Of course. I'll give you space. You don't need to respond.", paused: true };
    }
    if (/\b(a break|more time|pause|rest)\b/.test(text)) {
      return { text: "Of course. Take the time you need. You can continue whenever you choose.", paused: true };
    }
    if (/\b(help|show me|again|repeat|don't understand|clarify)\b/.test(text)) {
      return { text: "I can explain or show you another way. Let me know what works for you.", paused: false };
    }
    if (/\bfinished\b/.test(text)) {
      return { text: "Thanks for letting me know. We can stop here.", paused: true };
    }
    return { text: "Thank you for communicating with me. You can tell me more, change the subject or stop.", paused: false };
  }

  const api = { validate, begin, select, compose, reply, look, endings, otherWay };
  if (typeof module !== "undefined") module.exports = api;
  else globalThis.practiceEngine = api;
})();
