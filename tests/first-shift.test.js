/** Start my shift — guidance, repeated requests, both ways to report a spill and an untimed pause. */
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { start, view, choose } = require("../src/first-shift.js");

/** Follow an accepted path and guard against accidentally treating a hint as progress. */
function take(state, ids) {
  for (const id of ids.split(" ")) {
    const next = choose(state, id);
    assert.equal(next.note, undefined, state.step + " / " + id);
    state = next.state;
    assert.ok(view(state).words);
  }
  return state;
}

/** A hint keeps the same picture and the same choices. */
function hint(state, id, reason) {
  const next = choose(state, id);
  assert.equal(next.state, state);
  assert.match(next.note, reason);
}

test("clock in before starting, then read or ask as often as needed", () => {
  const first = start();
  hint(first, "floor", /Clock in first.*hours count/);
  const list = take(first, "clock wear");
  assert.match(view(list).words, /Fill the shelf.*Sweep.*Break at 10/);
  const read = take(list, "read read");
  assert.equal(read.step, "list");
  const ask = take(read, "ask ask");
  assert.match(view(ask).words, /Sofia.*shelf first/);
  assert.equal(view(ask).message, "What do I do first?");
  assert.match(view(take(ask, "start")).words, /ready.*shelf is first/);
  assert.deepEqual(take(list, "start next"), start(1));
});

test("asking twice still lets me try and either fix the label or show it to Sofia", () => {
  hint(start(1), "guess", /Everyone asks at a new job/);
  const shown = take(start(1), "ask again again");
  assert.match(view(shown).words, /again.*Print.*Peel/);
  const label = take(shown, "try");
  assert.match(view(label).words, /crooked/);
  for (const [id, result] of [["retry", /straight/], ["show", /together/]]) {
    const done = take(label, id);
    assert.match(view(done).words, result);
    assert.match(view(done).words, /Good that you checked/);
    assert.deepEqual(take(done, "next"), start(2));
  }
});

test("reporting first brings a sign, and posting a sign first still needs a report", () => {
  const spill = start(2);
  hint(spill, "leave", /Someone could slip.*sign.*tell Sofia/);
  const sign = take(spill, "sign");
  assert.equal(sign.step, "warn");
  hint(sign, "broom", /Let Sofia know/);
  assert.match(view(take(sign, "tell")).words, /sees the sign/);
  assert.match(view(take(spill, "tell")).words, /puts up a sign/);
  for (const path of ["sign tell", "tell"]) {
    const check = take(spill, path);
    assert.match(view(check).words, /Are you OK/);
    const rest = take(check, "minute");
    assert.equal(rest.step, "break");
    hint(rest, "next", /time you need/);
    hint(rest, "broom", /time you need/);
    const clean = take(rest, "ready");
    assert.deepEqual(clean, take(check, "ok"));
    hint(clean, "hands", /Glass can cut you.*broom/);
    const end = take(clean, "broom");
    assert.match(view(end).words, /Things break. It’s OK/);
    assert.equal(view(end).last, true);
    assert.deepEqual(take(end, "next"), start());
  }
});
