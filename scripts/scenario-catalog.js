"use strict";
/**
 * CI-only scenario inventory. Uses the same authored exports as the app, not a hand-maintained list of IDs.
 * Stateful adapters inspect actual forward transitions; they do not replace the participant-facing engines.
 */
const depth = require("../src/scenario-depth.js");
const adventures = require("../src/adventures.js");
const fix = require("../src/fix-it.js");
const recordings = require("../src/story-voice-index.js");
const { linesOf } = require("./story-voices.js");
const { find } = require("../src/story-voice.js");

/** Collapse choose/continue (or skip) into a forward edge. Back, change, pause and end remain controls in the UI. */
function adventureGraph(definition) {
  const nodes = {};
  function visit(state) {
    if (state.done) {
      const result = adventures.ending(state);
      nodes[result.id] = { text: result.text, end: true };
      return result.id;
    }
    const id = "step-" + state.index + "-" + state.history.map(h => h.step + "." + h.choice + (h.way ? "." + h.way : "")).join("-");
    if (Object.hasOwn(nodes, id)) return id;
    const scene = adventures.situation(state);
    const choices = scene.choices.map(([label, feedback], index) => {
      const picked = adventures.transition(state, { type: "choose", index });
      const next = visit(adventures.transition(picked, { type: "next" }));
      // Another response is offered before Continue, and changes the actual destination.
      const alternate = adventures.transition(picked, { type: "another" });
      const or =
        alternate === picked
          ? undefined
          : [{ feedback: alternate.feedback, next: visit(adventures.transition(alternate, { type: "next" })) }];
      return { label, feedback, next, ...(or ? { or } : {}) };
    });
    choices.push({
      label: "Skip this situation",
      feedback: "Continue without choosing.",
      next: visit(adventures.transition(state, { type: "skip" }))
    });
    nodes[id] = { text: scene.prompt, choices };
    return id;
  }
  const start = visit(adventures.start(definition.id));
  return { id: "adventure-" + definition.id, title: definition.title, start, nodes };
}

/** Model the two real answers using the existing fix-it transition function. */
function fixGraph(problem) {
  const nodes = {};
  for (const [index, step] of problem.steps.entries()) {
    const choices = [true, false].map(fixed => {
      const result = fix.answer(problem, index, fixed);
      if (result.end) nodes[result.end] = { text: result.text, end: true };
      return {
        label: fixed ? "Yes, it works" : "No, what’s next?",
        feedback: result.text || "Continue to the next step.",
        next: result.end || "step-" + result.step
      };
    });
    nodes["step-" + index] = { text: step[0], choices };
  }
  return { id: "fix-" + problem.id, title: problem.title, start: "step-0", nodes };
}

/** Inventory ownership, presentation dependencies, and exact recording matches. Never load participant data. */
function sources() {
  const items = [];
  function add(module, graphs, renderer, format = "graph", dependencies = []) {
    for (const graph of graphs) {
      const record = depth.catalog[graph.id];
      if (!record) throw Error("Missing continuation: " + graph.id);
      const packed = recordings[graph.id];
      const lines = packed ? linesOf(graph) : [];
      items.push({
        id: graph.id,
        graph,
        owner: "src/" + module + ".js",
        renderer: "src/" + renderer + ".js",
        dependencies: dependencies.map(name => "src/" + name + ".js"),
        domain: record.profile,
        format,
        title: graph.title || graph.id,
        art: graph.art || graph.setting || null,
        cast: graph.cast || null,
        vocabulary: graph.phrase || null,
        recording: packed
          ? { asset: "media/voices/stories/" + graph.id + ".mp3", matchingLines: lines.filter(line => find(packed, line.text)).length }
          : null
      });
    }
  }
  add("job-community", require("../src/job-community.js").stories, "ui-story-player", "graph", ["story-deep", "story-voice"]);
  add("student-situations", require("../src/student-situations.js").stories, "ui-lessons");
  add("role-practice", Object.values(require("../src/role-practice.js")).flat(), "ui-lessons");
  add(
    "chapters",
    require("../src/chapters.js").arcs.flatMap(arc => arc.chapters),
    "ui-chapters",
    "chapter",
    ["chapters-more", "ui-story-player"]
  );
  add("town-event-stories", Object.values(require("../src/town-event-stories.js")).flat(), "ui-chapters", "graph", ["ui-story-player"]);
  add("convo", require("../src/convo.js").list, "ui-talk");
  add("phone-sims", require("../src/phone-sims.js").all(), "ui-talk", "graph", ["ui-practice-phone"]);
  add("ai-smarts", [require("../src/ai-smarts.js").chat], "ui-phone-apps");
  add("pet-care", [require("../src/pet-care.js").vetVisit], "ui-chapters", "graph", ["ui-story-player"]);
  add("data", require("../src/data.js").scenarios, "ui-legacy");
  add("workplace", [require("../src/workplace.js").partner], "ui-legacy");
  add(
    "staff-academy",
    require("../src/staff-academy.js").courses.map(c => c.scenario),
    "ui-staff-academy",
    "graph",
    ["i18n", "staff-courses-more"]
  );
  add(
    "staff-talks",
    require("../src/staff-talks.js").talks.map(talk => ({ ...talk, id: "talk-" + talk.id })),
    "ui-staff-practice",
    "staff-talk"
  );
  add("adventures", adventures.adventures.map(adventureGraph), "ui-adventure", "adventure-forward");
  add("fix-it", fix.problems.map(fixGraph), "ui-phone-apps", "troubleshooting-forward");
  const ids = items.map(item => item.id);
  if (new Set(ids).size !== ids.length || ids.length !== depth.ids.length || depth.ids.some(id => !ids.includes(id))) {
    throw Error("Authored source / continuation inventory mismatch");
  }
  return items.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
}

module.exports = { sources, adventureGraph, fixGraph };
