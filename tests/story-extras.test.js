"use strict";
/** Length, a start in the middle, what each choice takes, who helped, the journal, chapters, talks and the talk board (roadmap items 211–260). */
const test = require("node:test"),
  assert = require("node:assert/strict"),
  fs = require("node:fs"),
  path = require("node:path");
const X = require("../src/story-extras.js"),
  E = require("../src/engine.js"),
  C = require("../src/chapters.js"),
  A = require("../src/aac-boards.js"),
  T = require("../src/tone.js"),
  P = require("../src/story-places.js"),
  M = require("../scripts/story-manifest.js"),
  { stories } = require("../src/job-community.js");
/** The text of a file in the project. */
const read = f => fs.readFileSync(path.join(__dirname, "..", f), "utf8");

test("every story says how long it is in choices, never in minutes, and the numbers are true", () => {
  for (const s of stories) {
    const [least, most] = X.span(s);
    assert.ok(least >= 1 && least <= most, s.id);
    assert.match(X.length(s), /^(Short|Medium|Longer) · [\d a-z]+ choices$/);
    let state = E.begin(s),
      n = 0;
    while (!E.look(s, state).end && n < 30) {
      state = E.select(s, state, E.look(s, state).choices[0].index, 0);
      n++;
    }
    assert.ok(n >= least && n <= most, s.id + ": " + n);
  }
});
test("a start in the middle is a real place in the story, with what happened before it", () => {
  let some = 0;
  for (const s of stories) {
    const path = X.later(s, E);
    if (!path) continue;
    some++;
    const view = E.look(s, path.at(-1));
    assert.ok(!view.end && view.choices.length > 1, s.id);
    assert.ok(path.length >= 3 && path.at(-1).history.length === path.length - 1, s.id);
    assert.ok(path.at(-1).history.every(h => h.label && h.feedback), s.id);
  }
  assert.ok(some > 150, String(some));
});
test("what each choice takes: one line for each choice, and none says which is right", () => {
  for (const [key, row] of Object.entries(X.cost)) {
    const [id, node] = key.split("/"),
      s = stories.find(x => x.id === id),
      takes = X.takes(s, node);
    assert.equal(takes.length, row.length, key);
    for (const t of takes) assert.doesNotMatch(t.takes, /\b(best|better|right|wrong|should|good|bad)\b/i, key);
  }
  assert.deepEqual(X.takes(stories[0], "nope"), []);
});
test("who helped is read from the choices, and all three kinds are just named", () => {
  /** The stories that helped, by name. */
  const ids = (...l) => X.helped(l).map(h => h.id);
  assert.deepEqual(ids("Call the pharmacy before I take any"), ["job"]);
  assert.deepEqual(ids("Ask someone I trust to look"), ["someone"]);
  assert.deepEqual(ids("Look in my notebook"), ["me"]);
  assert.deepEqual(ids("Say no", "Go home"), []);
  assert.deepEqual(ids("Read the label", "Ask Rosa to look, too", "Call the clinic and ask"), ["job", "someone", "me"]);
});
test("the journal is off at first, keeps no words of anyone, and drops anything odd", () => {
  assert.equal(X.clean(null).on, false);
  assert.deepEqual(X.write({}, "a", "end", "2027-01-02").days, []);
  let j = X.write({ on: true }, "skill-a", "good", "2027-01-02");
  j = X.write(j, "skill-a", "good", "2027-01-02");
  assert.equal(j.days.length, 1);
  j = X.write(j, "skill-a", "good", "2027-01-03");
  assert.deepEqual(Object.keys(j.days[1]).sort(), ["day", "end", "id"]);
  assert.equal(X.drop(j, 0).days.length, 1);
  assert.deepEqual(X.clean({ on: "yes", days: [{ day: "x", id: "a", end: "b" }, 5, { day: "2027-01-02", id: "<b>", end: "b" }] }), { on: false, days: [] });
  for (let i = 0; i < 90; i++) j = X.write(j, "s" + i, "end", "2027-02-02");
  assert.equal(j.days.length, X.MOST);
});
test("going back to one chapter forgets that one and the later ones, and nothing else", () => {
  const arc = C.arcs.find(a => a.chapters.length > 2);
  let p = C.fresh();
  for (const ch of arc.chapters) {
    const sets = Object.assign({}, ...Object.values(ch.nodes).flatMap(n => (n.choices || []).map(c => c.sets || {})));
    p = C.finish(p, arc.id, ch.id, sets);
  }
  const other = C.arcs.find(a => a !== arc);
  p = C.finish(p, other.id, other.chapters[0].id, {});
  const back = C.rewind(p, arc.id, 1);
  assert.deepEqual(back[arc.id].done, [arc.chapters[0].id]);
  assert.ok(C.isOpen(back, arc.id, 1) && !C.isOpen(back, arc.id, 2));
  assert.deepEqual(back[other.id], p[other.id]);
  assert.equal(C.rewind(p, arc.id, 0)[arc.id], undefined);
});
test("an ending or place that no longer exists is let go, and the rest stays", () => {
  const s = stories.find(x => x.id === "skill-first-day") || stories[0],
    old = P.save({}, s, [E.begin(s), E.select(s, E.begin(s), 0, 0)], Date.now());
  assert.ok(P.open(old, s, Date.now()));
  const changed = { ...s, nodes: { ...s.nodes, [s.start]: { text: "New", choices: [{ label: "Only this", next: Object.keys(s.nodes).find(k => s.nodes[k].end), feedback: "Ok." }] } } };
  assert.equal(P.open(old, changed, Date.now()), null);
});
test("tone: a voice never proves a feeling, and there is always another meaning and a way to ask", () => {
  for (const item of T.items) {
    const yes = T.check(item, item.tone);
    assert.match(yes.message, /^It could be /);
    assert.match(yes.other, /It could also be .*How did you mean that\?/);
    for (const key of Object.keys(T.tones)) if (key !== item.tone) assert.doesNotMatch(T.check(item, key).message, /wrong|no\b/i);
  }
});
test("the talk board: a partner page only when asked for, a closing line, and names for each activity", () => {
  assert.deepEqual([A.cleanChoices(null).partner, A.cleanChoices(null).bye], [false, A.BYE]);
  assert.equal(A.cleanChoices({ bye: "  <b>Bye</b> " }).bye, "bBye/b");
  assert.equal(A.cleanChoices({ bye: "x".repeat(200) }).bye.length, 80);
  assert.ok(!A.pages.some(([id]) => id === "partner"));
  assert.ok(A.partner.length <= 12 && A.partner.every(c => c.text && c.pic));
  assert.ok(A.activities.every(n => n.length <= 30));
});
test("talks have no clock: nothing in the chat player waits, repeats or hurries", () => {
  const code = read("src/ui-talk.js").split("function conversationMap")[0];
  assert.doesNotMatch(code, /setTimeout|setInterval/);
});
test("the story manifest is up to date", () => assert.equal(fs.readFileSync(M.FILE, "utf8"), M.text(), "Run node scripts/story-manifest.js"));

/** Each answer comes from the live choices at that turn, in the first telling. */
function busRide(...answers) {
  const bus = require("../src/convo.js").find("cv-bus");
  let state = E.begin(bus);
  for (const label of ["It sure is!", "I get off at two", ...answers]) {
    const choice = E.look(bus, state).choices.find(c => c.label === label);
    assert.ok(choice, label);
    state = E.select(bus, state, choice.index, 0);
  }
  return { state, view: E.look(bus, state) };
}

test("correct only the stop and keep the friend's guess out of my answers", () => {
  assert.match(busRide().view.text, /friend said the mall at two/);
  assert.equal(busRide("The library at two").state.history.at(-1).feedback, "The library at two.");
  const ask = "No, ask me directly";
  assert.match(busRide(ask).view.text, /Where do you get off at two/);
  for (const place of ["park", "library"]) {
    const {state, view} = busRide(ask, "The "+place+" at two");
    assert.ok(view.end);
    assert.equal(state.node, place);
    assert.equal(state.history.at(-1).feedback, "The "+place+" at two.");
    assert.deepEqual(state.history.map(h=>h.label), ["It sure is!","I get off at two",ask,"The "+place+" at two"]);
  }
});

test("pictures carry the same destinations, neither stays open and a preview is not a turn", () => {
  const say = require("../src/say-it.js"), pictures = "Ask me with pictures";
  const {state, view} = busRide(pictures), before = JSON.stringify(state);
  assert.doesNotMatch(view.text, /\?/);
  assert.deepEqual(view.choices.map(c => c.symbol), ["book_shelf", "tree", undefined]);
  assert.equal(say.match(view.choices, "library park"), null);
  const both = say.maybe(view.choices, "library park");
  assert.deepEqual(both, [0,1]);
  for (const i of both) {
    const choice = view.choices[i];
    assert.match(choice.meaning, new RegExp("You get off at the "+choice.next+" at two. Kwame"));
    assert.ok(fs.existsSync(path.join(__dirname,"..","src","symbols",choice.symbol+".svg")));
    assert.equal(busRide(pictures, choice.label).state.node, choice.next);
  }
  assert.equal(JSON.stringify(state), before);
  for (const way of [[pictures,"Neither"],["No, ask me directly",pictures,"Neither"],["No, ask me directly","I’ll leave it open"]]) {
    const result = busRide(...way);
    assert.ok(result.view.end);
    assert.match(result.view.text, /haven’t picked a stop/);
    assert.doesNotMatch(JSON.stringify(result.state.history), /mall|library|park/);
  }
});
