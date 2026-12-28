/**
 * engine.js — Deterministic branching scenario engine and graph validation. Validate authored choices and terminal paths before use.
 * See docs/ARCHITECTURE.md and docs/MODULE_REFERENCE.md for ownership.
 */
// Scenario graph validation, immutable transitions and bounded communication composition.
(() => {
  "use strict";
  const words = typeof module !== "undefined" ? require("./data.js").words : globalThis.practiceWords;

  // Unversioned stories retain their original format, recordings and history shape.
  // Version 1 is opt-in for new authored graphs; facts are bounded boolean flags (absent = false).
  const token = value => typeof value === "string" && /^[a-z][a-z0-9-]{0,63}$/.test(value);
  const text = value => typeof value === "string" && Boolean(value.trim());
  const isV1 = scenario => scenario.schemaVersion === 1;

  /** Everything that can follow one choice. The first is how it goes the first time; `or` holds how else it can go. */
  const responses = choice => [choice, ...(choice.or || [])];
  /** The facts a response makes true. Chapters write {name: true}, and {name: false} takes a fact back. */
  const setsOf = sets => (typeof sets === "string" ? [sets] : Object.keys(sets || {}).filter(name => sets[name]));
  const undoes = sets => (typeof sets === "string" ? [] : Object.keys(sets || {}).filter(name => sets[name] === false));

  /** Check stable author-supplied identities, declared facts and explicit voluntary exits. */
  function validateVersion(scenario) {
    if (scenario.schemaVersion === undefined) return;
    if (!isV1(scenario)) throw Error("Unsupported scenario schema");
    const registry = scenario.factRegistry;
    if (!token(scenario.id) || !registry || typeof registry !== "object" || Array.isArray(registry)) throw Error("Invalid schema");
    const facts = Object.keys(registry);
    if (facts.length > 16) throw Error("Fact budget exceeded");
    // Each fact the story can remember must have a simple name, be yes or no, and belong to a named group if it has one.
    for (const [key, fact] of Object.entries(registry)) {
      if (!token(key) || fact?.type !== "boolean" || (fact.group !== undefined && !token(fact.group))) {
        throw Error("Invalid fact declaration");
      }
    }
    const set = new Set(),
      used = new Set(),
      ids = new Set(),
      outcomes = new Set();
    /** Marks a fact as used. A name that isn't declared is an error. */
    function read(fact) {
      if (fact === undefined) return;
      if (!token(fact) || !Object.hasOwn(registry, fact)) throw Error("Undeclared fact");
      used.add(fact);
    }
    /** Checks a node's versions that depend on facts: each needs a declared fact, used once, and its own text. Throws when one is wrong. */
    function variants(list, field) {
      if (list === undefined) return;
      if (!Array.isArray(list)) throw Error("Invalid conditional variant");
      const guards = new Set();
      // Each version of the text needs a declared fact, one that no other version of this node uses, and words of its own.
      for (const variant of list) {
        if (!variant || !token(variant.has) || guards.has(variant.has) || !text(variant[field])) throw Error("Invalid conditional variant");
        guards.add(variant.has);
        read(variant.has);
      }
    }
    // Check every node: it has words, its versions are right, an ending has its own outcome, and every choice is well formed.
    for (const [key, node] of Object.entries(scenario.nodes || {})) {
      if (!token(key) || !node || !text(node.text)) throw Error("Invalid versioned node");
      variants(node.when, "text");
      if (node.end === true) {
        if (!token(node.outcomeId) || outcomes.has(node.outcomeId)) throw Error("Invalid outcome identity");
        outcomes.add(node.outcomeId);
        continue;
      }
      if (!Array.isArray(node.choices)) throw Error("Missing choices");
      let canStop = false;
      // Each choice has an id no other choice uses, one response, and conditions that don't contradict each other.
      for (const choice of node.choices) {
        if (!choice || !token(choice.id) || ids.has(choice.id)) throw Error("Invalid choice identity");
        ids.add(choice.id);
        if (choice.or) throw Error("Versioned choices keep one response");
        if (choice.needs && choice.needs === choice.unless) throw Error("Contradictory choice conditions");
        read(choice.needs);
        read(choice.unless);
        if (choice.sets !== undefined) {
          if (!token(choice.sets) || !Object.hasOwn(registry, choice.sets)) throw Error("Undeclared fact");
          set.add(choice.sets);
        }
        variants(choice.feedbackWhen, "feedback");
        if (choice.exit === true) {
          const target = scenario.nodes[choice.next];
          if (choice.needs || choice.unless || !target?.end || target.outcomeId !== "stopped") throw Error("Invalid voluntary exit");
          canStop = true;
        }
      }
      if (!canStop) throw Error("Missing voluntary exit");
    }
    if (facts.some(fact => !set.has(fact) || !used.has(fact))) throw Error("Unused or unset declared fact");
  }

  /**
   * Validate a finite branching scenario before admitting it to practice.
   * @param {object} scenario - Authored graph with a stable ID, start node and node dictionary.
   * @returns {boolean} True for a complete reachable acyclic graph; throws on invalid input.
   */
  function validate(scenario) {
    if (!scenario || !scenario.id || !scenario.nodes || !Object.hasOwn(scenario.nodes, scenario.start)) {
      throw Error("Invalid start");
    }
    validateVersion(scenario);
    const seen = new Set();
    const active = new Set();
    // Facts a choice can set. A condition on a fact nobody sets would never come true.
    const facts = new Set(
      Object.values(scenario.nodes)
        .flatMap(node => node?.choices || [])
        .flatMap(responses)
        .flatMap(response => setsOf(response.sets))
        // What an earlier chapter can have set (chapters.js fills this in).
        .concat(scenario.carries || [])
    );
    /** Checks that a fact is one this story sets somewhere. */
    const known = fact => {
      if (fact !== undefined && !facts.has(fact)) throw Error("Unknown fact");
    };

    // The active DFS path detects cycles; seen prevents revisiting shared branches.
    function visit(id) {
      if (active.has(id)) throw Error("Cycle");
      if (seen.has(id)) return;
      const node = scenario.nodes[id];
      if (!node || typeof node.text !== "string" || !node.text.trim()) throw Error("Invalid node");
      // Each version of the text depends on a fact the story knows, and has words.
      for (const variant of node.when || []) {
        known(variant.has);
        if (!variant.text?.trim()) throw Error("Invalid node");
      }
      // Later in the story: a time ("The next day"), an hour of the day, another place, other weather and other people. All optional.
      for (const key of ["time", "at", "season", "hour"]) if (node[key] !== undefined && !text(node[key])) throw Error("Invalid node");
      if (node.with !== undefined && !(Array.isArray(node.with) && node.with.length && node.with.every(text))) throw Error("Invalid node");
      active.add(id);
      if (node.end === true) {
        if (node.choices?.length) throw Error("Terminal choices");
      } else {
        if (!Array.isArray(node.choices) || node.choices.length < 2) throw Error("Missing choices");
        // Two choices are always there, whatever happened before.
        if (node.choices.filter(choice => !choice.needs && !choice.unless).length < 2) throw Error("Missing choices");
        // Every choice: its conditions use known facts, and each of its responses has feedback and leads to a node that exists.
        for (const choice of node.choices) {
          known(choice.needs);
          known(choice.unless);
          if (!choice.label || (choice.or !== undefined && !(Array.isArray(choice.or) && choice.or.length))) throw Error("Invalid choice");
          // Follow each way the choice can go, so every node reachable from here is checked too.
          for (const response of responses(choice)) {
            if (!response.feedback || !Object.hasOwn(scenario.nodes, response.next)) throw Error("Invalid choice");
            visit(response.next);
          }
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
   * @param {string[]} [facts] - What is already true, such as choices from an earlier chapter.
   * @returns {object} Fresh session state with an empty choice history.
   */
  function begin(scenario, facts = []) {
    validate(scenario);
    const known = facts.filter(fact => (scenario.carries || []).includes(fact));
    return { id: scenario.id, node: scenario.start, history: [], ...(known.length ? { facts: known } : {}) };
  }

  /**
   * Advance by an authored choice; never mutate the previous state or graph.
   * @param {object} scenario
   * @param {object} state - State belonging to this scenario.
   * @param {number} index - Zero-based choice index.
   * @param {number} [way] - Which response follows when a choice can go more than one way. 0 is the first.
   * @returns {object} Next session state with appended feedback.
   */
  function select(scenario, state, index, way = 0) {
    if (state.id !== scenario.id || !Object.hasOwn(scenario.nodes, state.node)) throw Error("Scenario mismatch");
    const node = scenario.nodes[state.node];
    if (node.end || !Number.isInteger(index) || index < 0 || index >= node.choices.length) throw Error("Invalid transition");
    const choice = node.choices[index];
    if (!shows(choice, state.facts || [])) throw Error("Invalid transition");
    const response = Number.isInteger(way) ? responses(choice)[way] : undefined;
    if (!response) throw Error("Invalid transition");
    const before = state.facts || [];
    if (isV1(scenario) && choice.sets) {
      const group = scenario.factRegistry[choice.sets]?.group;
      if (group && before.some(fact => fact !== choice.sets && scenario.factRegistry[fact]?.group === group)) {
        throw Error("Conflicting scenario facts");
      }
    }
    const facts = response.sets
      ? [...new Set([...before.filter(fact => !undoes(response.sets).includes(fact)), ...setsOf(response.sets)])]
      : state.facts;
    const feedback = isV1(scenario) ? (choice.feedbackWhen || []).find(variant => before.includes(variant.has))?.feedback : undefined;
    const entry = {
      label: choice.label,
      feedback: feedback || response.feedback,
      ...(way ? { way } : {}),
      ...(isV1(scenario) ? { choiceId: choice.id } : {})
    };
    return {
      id: scenario.id,
      node: response.next,
      history: [...state.history, entry],
      ...(facts ? { facts } : {}),
      ...(response.mood ? { mood: response.mood } : {})
    };
  }

  /** Select a versioned choice by identity rather than by its position or translated label. */
  function selectId(scenario, state, id) {
    if (!isV1(scenario)) throw Error("Choice identity requires schema 1");
    if (state.id !== scenario.id || !Object.hasOwn(scenario.nodes, state.node)) throw Error("Scenario mismatch");
    const index = (scenario.nodes[state.node].choices || []).findIndex(choice => choice.id === id);
    return select(scenario, state, index);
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
      ...(isV1(scenario) && node.end === true ? { outcomeId: node.outcomeId } : {}),
      ...(!variant && node.short ? { short: node.short } : {}),
      choices: (node.choices || []).map((choice, index) => ({ ...choice, index })).filter(choice => shows(choice, facts))
    };
  }

  /** Every ending that can be reached from a state, in reading order. */
  function endings(scenario, state = begin(scenario)) {
    const found = new Set(),
      seen = new Set();
    /** Visits each state once and collects the endings it reaches. */
    (function walk(at) {
      const key = at.node + "|" + [...(at.facts || [])].sort().join();
      if (seen.has(key)) return;
      seen.add(key);
      const view = look(scenario, at);
      if (view.end) {
        found.add(at.node);
        return;
      }
      // Try every choice, and every way each choice can go.
      for (const choice of view.choices) responses(choice).forEach((_, way) => walk(select(scenario, at, choice.index, way)));
    })(state);
    return [...found];
  }

  /**
   * The latest step where another choice, or the same choice going another way, leads to an ending not seen yet.
   * @param {object[]} path States from the first to the last.
   * @param {string[]} seen Endings found so far.
   * @returns {number} A step in the path, or -1 when every ending has been found.
   */
  function otherWay(scenario, path, seen) {
    // Go back from the last step to the first, looking for the latest step where something else could have happened.
    for (let i = path.length - 2; i >= 0; i--) {
      const taken = path[i + 1].history.at(-1);
      // Try every choice at that step.
      for (const choice of look(scenario, path[i]).choices) {
        const same = taken.choiceId ? choice.id === taken.choiceId : choice.label === taken.label;
        // Every way the choice can go, except the one actually taken.
        for (let way = 0; way < responses(choice).length; way++) {
          if (same && way === (taken.way || 0)) continue;
          if (endings(scenario, select(scenario, path[i], choice.index, way)).some(end => !seen.includes(end))) return i;
        }
      }
    }
    return -1;
  }

  /**
   * How a choice goes this time. The first time it goes as written. After that it goes a way that can still end
   * somewhere new, so picking the same thing again is worth it. The same input always gives the same answer.
   * @param {string[]} seen Endings found so far.
   * @param {number[]} taken Ways this choice already went in this sitting, oldest first.
   * @returns {number} A way for select().
   */
  function wayFor(scenario, state, index, seen = [], taken = []) {
    const all = responses(scenario.nodes[state.node].choices[index]).map((_, way) => way);
    if (all.length < 2) return 0;
    const fresh = all.filter(way => endings(scenario, select(scenario, state, index, way)).some(end => !seen.includes(end)));
    if (!taken.length && (!fresh.length || fresh.includes(0))) return 0;
    const pool = (fresh.length ? fresh : all).filter((way, _, list) => list.length < 2 || way !== taken.at(-1));
    // The one that has waited longest.
    return pool.sort((a, b) => taken.lastIndexOf(a) - taken.lastIndexOf(b) || a - b)[0];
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

  const api = { validate, begin, select, selectId, compose, reply, look, responses, endings, otherWay, wayFor };
  if (typeof module !== "undefined") module.exports = api;
  else globalThis.practiceEngine = api;
})();
