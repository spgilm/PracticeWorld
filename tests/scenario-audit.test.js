"use strict";
/** The scenario audit tells histories apart and catches impossible choices and feedback. */
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const E = require("../src/engine.js");
const D = require("../src/scenario-depth.js");
const { auditGraph, requireCoverage, inventory } = require("../scripts/scenario-audit.js");

// A small versioned fork: two histories converge at one node. Only the support route can ask a follow-up.
const choice = (id, next, more = {}) => ({ id, label: id, next, feedback: "A fictional response.", ...more });
/** An answer that stops the activity. */
const stop = id => choice(id, "stopped", { exit: true });
/** A step that ends the story. */
const end = outcomeId => ({ text: "A fictional outcome.", end: true, outcomeId });
/** A small story used to test the audit. */
function fork() {
  return {
    id: "fixture",
    schemaVersion: 1,
    start: "start",
    factRegistry: { own: { type: "boolean", group: "route" }, support: { type: "boolean", group: "route" } },
    nodes: {
      start: { text: "Choose how to start.", choices: [choice("by-myself", "gate", { sets: "own" }), choice("with-support", "gate", { sets: "support" }), stop("start-stop")] },
      gate: {
        text: "You can decide what to do.",
        when: [{ has: "support", text: "Someone is available if you wish." }],
        choices: [
          choice("finish", "done", { feedbackWhen: [{ has: "own", feedback: "You finished in your own way." }] }),
          choice("ask", "help", { needs: "support" }),
          stop("gate-stop")
        ]
      },
      done: end("complete"),
      help: end("asked"),
      stopped: end("stopped")
    }
  };
}

test("conditional coverage distinguishes two histories converging at the same node", () => {
  const g = fork(), report = requireCoverage(g);
  assert.deepEqual(report.endings, ["asked", "complete", "stopped"]);
  assert.deepEqual(report.steps, { min: 1, max: 2 });
  assert.equal(report.edgeCount, 6);
  assert.equal(report.edges.length, 6);
  assert.equal(report.variants.length, 1);
  assert.equal(report.responses.length, 1);
  assert.equal(report.states.filter(key => JSON.parse(key)[0] === "gate").length, 2);
  const start = E.begin(g), a = E.selectId(g, start, "by-myself"), b = E.selectId(g, start, "with-support");
  assert.equal(E.look(g, a).choices.some(c => c.id === "ask"), false);
  assert.equal(E.look(g, b).choices.some(c => c.id === "ask"), true);
  assert.throws(() => E.selectId(g, a, "ask"), /Invalid transition/);
  assert.equal(E.selectId(g, a, "finish").history.at(-1).feedback, "You finished in your own way.");
  assert.equal(E.selectId(g, b, "finish").history.at(-1).feedback, "A fictional response.");
  assert.deepEqual(a.facts, ["own"]);
  assert.deepEqual(b.facts, ["support"]);
  assert.equal(E.look(g, E.selectId(g, b, "ask")).outcomeId, "asked");
});

test("a structurally valid graph with an impossible choice is rejected by conditional coverage", () => {
  const g = fork();
  // Support never reaches the gate now, but its fact still appears in the graph and all structural links are intact.
  g.nodes.start.choices[1].next = "done";
  assert.equal(E.validate(g), true);
  const report = auditGraph(g);
  assert.ok(report.missing.edges.some(key => JSON.parse(key)[1] === "ask"));
  assert.deepEqual(report.missing.nodes, ["help"]);
  assert.equal(report.missing.variants.length, 1);
  assert.throws(() => requireCoverage(g, report), /Unreachable/);
});

test("an impossible conditional feedback clause is detected even if its edge and terminal are reachable", () => {
  const g = fork();
  g.nodes.start.choices[0].next = "done";
  const report = auditGraph(g);
  assert.deepEqual(report.missing.edges, []);
  assert.deepEqual(report.missing.nodes, []);
  assert.equal(report.missing.responses.length, 1);
  assert.throws(() => requireCoverage(g, report), /Unreachable responses/);
});

test("versioned identity survives reordering and changed wording while history and semantic ending stay interpretable", () => {
  const g = fork(), initial = E.begin(g);
  const a = E.selectId(g, initial, "with-support");
  const revised = structuredClone(g);
  revised.nodes.start.choices.reverse();
  revised.nodes.start.choices.find(c => c.id === "with-support").label = "Ask someone to join me";
  const b = E.selectId(revised, E.begin(revised), a.history[0].choiceId);
  assert.equal(a.node, b.node);
  assert.deepEqual(a.facts, b.facts);
  assert.equal(a.history[0].choiceId, b.history[0].choiceId);
  assert.notEqual(a.history[0].label, b.history[0].label);
  assert.equal(E.look(revised, E.selectId(revised, b, "ask")).outcomeId, "asked");
  assert.throws(() => E.selectId(revised, { ...b, id: "different" }, "ask"), /Scenario mismatch/);
  assert.throws(() => E.selectId(revised, b, "removed-choice"), /Invalid transition/);
});

test("unknown schemas, duplicate IDs, undeclared facts, contradictory guards, and missing exit are refused", () => {
  const cases = [
    [g => {g.schemaVersion = 2;}, /Unsupported scenario schema/],
    [g => {g.nodes.start.choices[1].id = "by-myself";}, /Invalid choice identity/],
    [g => {g.nodes.help.outcomeId = "complete";}, /Invalid outcome identity/],
    [g => {g.nodes.gate.choices[1].needs = "unregistered";}, /Undeclared fact/],
    [g => {g.nodes.gate.choices[1].unless = "support";}, /Contradictory choice conditions/],
    [g => {g.nodes.gate.choices[2].exit = false;}, /Missing voluntary exit/],
    [g => {g.factRegistry.unused = {type:"boolean"};}, /Unused or unset/]
  ];
  for (const [change, error] of cases) {
    const g = fork();
    change(g);
    assert.throws(() => E.begin(g), error);
  }
});

test("exclusive facts cannot both become true, including on a later transition", () => {
  const g = fork();
  g.nodes.gate.choices[0].sets = "support";
  const a = E.selectId(g, E.begin(g), "by-myself");
  assert.throws(() => E.selectId(g, a, "finish"), /Conflicting scenario facts/);
  assert.throws(() => auditGraph(g), /Conflicting scenario facts/);
});

test("node, state and depth budgets refuse a report instead of truncating reachable choices", () => {
  const g = fork();
  assert.throws(() => auditGraph(g, {nodes: 2}), /node budget/);
  assert.throws(() => auditGraph(g, {states: 2}), /state budget/);
  assert.throws(() => auditGraph(g, {depth: 1}), /depth budget/);
  assert.throws(() => auditGraph(g, {states: 0}), /Invalid scenario budget/);
  assert.equal(auditGraph(g, {nodes: 5, states: 20, depth: 2}).edgeCount, 6);
});

test("old unversioned graph history does not gain fields or change its label mapping", () => {
  const graph = require("../src/data.js").scenarios[0], before = JSON.stringify(graph);
  const start = E.begin(graph), next = E.select(graph, start, 0);
  assert.deepEqual(Object.keys(start).sort(), ["history", "id", "node"]);
  assert.deepEqual(next.history[0], {label: graph.nodes[start.node].choices[0].label, feedback: graph.nodes[start.node].choices[0].feedback});
  assert.equal(JSON.stringify(graph), before);
  assert.throws(() => E.selectId(graph, start, "new"), /requires schema 1/);
});

test("every catalog source, adapter and continuation is audited and the report is deterministic", () => {
  const report = inventory();
  assert.deepEqual(inventory(), report);
  assert.equal(report.totals.sources, D.ids.length);
  assert.equal(report.totals.continuations, D.ids.length);
  assert.equal(report.totals.pilots, 10);
  assert.deepEqual(report.legacyFindings, [], JSON.stringify(report.legacyFindings));
  for (const item of report.entries) {
    for (const file of [item.owner, item.renderer, ...item.dependencies, item.followup.owner, item.followup.renderer, item.recording?.asset].filter(Boolean)) {
      assert.ok(fs.existsSync(path.join(__dirname, "..", file)), item.id + ": " + file);
    }
    assert.ok(item.original.edgeCount > 0);
    assert.ok(item.original.endings.length);
    assert.equal(item.continuation.schemaVersion, 1);
    assert.deepEqual(item.continuation.withoutExplicitExit, []);
    assert.equal(item.continuation.edges.length, item.continuation.edgeCount);
  }
  assert.equal(report.entries.filter(e => e.format === "adventure-forward").length, 4);
  assert.equal(report.entries.filter(e => e.format === "troubleshooting-forward").length, 6);
});

for (const id of D.pilotIds) test("individualized immediate and later consequences: " + id, () => {
  const graph = D.build(id), initial = E.begin(graph);
  const a = E.selectId(graph, initial, "start-own"), b = E.selectId(graph, initial, "start-support");
  const checkA = E.selectId(graph, a, "own-check"), checkB = E.selectId(graph, b, "support-check");
  assert.notEqual(E.look(graph, a).text, "What if the first step is not enough?");
  assert.notEqual(E.look(graph, b).text, "What would you like to happen next?");
  assert.notEqual(E.look(graph, checkA).text, E.look(graph, checkB).text);
  const doneA = E.selectId(graph, checkA, "check-resolve"), doneB = E.selectId(graph, checkB, "check-resolve");
  assert.notEqual(doneA.history.at(-1).feedback, doneB.history.at(-1).feedback);
  assert.notEqual(doneA.history.at(-1).feedback, E.look(graph, doneA).text);
  assert.notEqual(doneB.history.at(-1).feedback, E.look(graph, doneB).text);
  assert.equal(E.look(graph, doneA).outcomeId, "resolved");
  assert.equal(E.look(graph, doneB).outcomeId, "resolved");
  assert.notEqual(E.look(graph, E.selectId(graph, E.selectId(graph, a, "own-alternative"), "alternative-change")).text, E.look(graph, doneA).text);
  const laterA = E.selectId(graph, checkA, "check-defer");
  const laterB = E.selectId(graph, E.selectId(graph, a, "own-alternative"), "alternative-defer");
  assert.equal(E.look(graph, laterA).outcomeId, "later");
  assert.equal(E.look(graph, laterB).outcomeId, "later");
  assert.notEqual(E.look(graph, laterA).text, "You chose to leave the decision open. You can revisit it whenever you want.");
  assert.notEqual(E.look(graph, laterA).text, E.look(graph, doneA).text);
  assert.equal(requireCoverage(graph).responses.length, 1);
});

test("changing a bus outing is a changed plan, not an unresolved decision", () => {
  const graph = D.build("skill-bus-late");
  const a = E.selectId(graph, E.begin(graph), "start-own");
  const alternative = E.selectId(graph, a, "own-alternative");
  const chosen = E.look(graph, alternative).choices.find(c => c.label === "Change my outing plan");
  const result = E.look(graph, E.selectId(graph, alternative, chosen.id));
  assert.equal(result.outcomeId, "changed");
  assert.match(result.text, /Later in the day/);
  const deferred = E.look(graph, E.selectId(graph, alternative, "alternative-defer"));
  assert.equal(deferred.outcomeId, "later");
  assert.match(deferred.text, /kept the trip decision open/);
});

const reviews=require("../scripts/scenario-reviews.js"), {defaults}=require("../scripts/scenario-audit.js");

test("the nearest blocked entrance has a shortest playable path even when a longer one was written first",()=>{
  const graph=fork();
  graph.nodes.start.choices[1].next="done";
  graph.nodes.start.choices.unshift(choice("long-way","detour"));
  graph.nodes.detour={text:"A detour.",choices:[choice("come-back","gate",{sets:"own"}),stop("detour-stop")]};
  const {witnesses}=auditGraph(graph);
  const blocked=witnesses.find(w=>w.target==="help");
  assert.deepEqual(blocked.path,["by-myself"]);
  assert.equal(blocked.node,"gate");
  assert.equal(blocked.step,"ask");
  assert.equal(blocked.reason,"needs support");
  assert.ok(witnesses.some(w=>w.kind==="variants"&&w.reason==="needs support"));
  assert.throws(()=>requireCoverage(graph),/help via by-myself at gate → ask \(needs support\)/);
});

test("the conflicting choice is named separately from the path to it",()=>{
  const graph=fork();
  graph.nodes.gate.choices[0].sets="support";
  assert.throws(()=>auditGraph(graph),/by-myself at gate → finish \(own conflicts with support\)/);
});

test("a changed claim, elapsed time or missing second reading reopens the check",()=>{
  const trip=require("../src/power-out.js"), current=reviews.claimStatus();
  assert.equal(current.status,"matches reviewed wording");
  assert.match(current.source,/cdc\.gov/);
  assert.notEqual(current.author,current.reader);
  /** The trip with one text changed, to see that the check notices. */
  const altered=(before,after)=>({...trip,view(state){
    const view=trip.view(state);
    return {...view,words:view.words.replace(before,after)};
  }});
  for (const [before,after] of [["four hours","four minutes"],["a night","a minute"]]){
    const review=reviews.claimStatus(altered(before,after));
    assert.equal(review.status,"stale");
    assert.equal(review.stale.length,6);
  }
  assert.equal(reviews.claimStatus(trip,{...current,reader:current.author}).status,"pending");
  assert.equal(reviews.claimStatus(trip,{...current,second:""}).status,"pending");
});

test("an unanswered travel question stays open through converging paths until the person decides",()=>{
  const graph=D.build("skill-bus-late"), check=()=>reviews.questionStatus(graph,reviews.busQuestion,defaults).contradiction;
  assert.equal(check(),null);
  const altered=structuredClone(graph);
  altered.nodes.later.text="Your route is confirmed.";
  const bad=reviews.questionStatus(altered,reviews.busQuestion,defaults).contradiction;
  assert.equal(bad.node,"later");
  assert.equal(bad.path.length,3);
  assert.match(bad.path.at(-1),/defer$/);
  const changed=structuredClone(graph);
  changed.nodes.alternative.choices.find(c=>c.id==="alternative-defer").next="changed";
  const contradiction=reviews.questionStatus(changed,reviews.busQuestion,defaults).contradiction;
  assert.equal(contradiction.node,"changed");
  assert.equal(contradiction.path.at(-1),"alternative-defer");
  const feedback=structuredClone(graph);
  feedback.nodes.check.choices.find(c=>c.id==="check-defer").feedback="You chose a route.";
  assert.equal(reviews.questionStatus(feedback,reviews.busQuestion,defaults).contradiction.step,"check-defer");
});

test("a desk picture needs an explicit earlier moment when the ending says Sofia is in the water",()=>{
  const words="Sofia is in the water.", earlier={scene:"desk",cue:"Later,",label:"Earlier, handing over the note."};
  assert.equal(reviews.sceneStatus(words,"desk",earlier).status,"mismatch");
  assert.equal(reviews.sceneStatus(words,"water").status,"consistent");
  assert.equal(reviews.sceneStatus("Later, "+words,"desk",{...earlier,label:""}).status,"mismatch");
  assert.equal(reviews.sceneStatus("Later, "+words,"desk",earlier).status,"earlier moment");
  const report=reviews.reviews(defaults);
  assert.deepEqual(report.facts.filter(r=>r.status!=="matches reviewed wording"),[],"Stale or pending claim. Read the source and request a second reading.");
  assert.deepEqual(report.questions.filter(q=>q.contradiction),[]);
  assert.deepEqual([...new Set(report.pictures.map(p=>p.ending))].sort(),["bench","note","say"]);
  for(const review of report.pictures){
    assert.equal(review.status,"earlier moment");
    assert.equal(review.scene,review.ending==="note"?"desk":"lift");
    assert.match(review.label,review.ending==="note"?/Sofia hands over her note/:/Sofia waves by the uncovered lift/);
  }
});

test("a wave by the lift is pictured before swimming, never from the water",()=>{
  const earlier={scene:"lift",cue:"by the lift. Then ",label:"Earlier by the lift."};
  for(const words of ["She waves to you from the water.","The cover comes off, and Sofia swims with you.",
    "She is in the water by the lift. Then she waves."])
    assert.equal(reviews.sceneStatus(words,"lift",earlier).status,"mismatch");
  const words="Sofia waves by the lift. Then you swim together.";
  assert.equal(reviews.sceneStatus(words,"lift",earlier).status,"earlier moment");
  assert.equal(reviews.sceneStatus(words,"desk",earlier).status,"mismatch");
  const drawings=require("../scripts/draw-steps.js").walk("poolDay");
  const withoutNote=drawings.map(s=>({...s,art:s.art.replace("The pool lift should be","")}));
  assert.equal(reviews.poolReview(withoutNote).find(p=>p.ending==="note").status,"mismatch");
  const withoutLift=drawings.map(s=>({...s,art:s.art.replace(/M\d+ 246V150H\d+/,"")}));
  for(const r of reviews.poolReview(withoutLift).filter(p=>p.ending!=="note")) assert.equal(r.status,"mismatch");
});
