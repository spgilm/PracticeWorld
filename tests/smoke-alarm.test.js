/** Smoke alarm practice stays fictional and always allows getting outside. */
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { start, view, choose } = require("../src/smoke-alarm.js");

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

test("a known cooking alarm can be ventilated, with no need to silence it by taking the battery out",()=>{
  const toast=start();
  hint(toast,"battery",/Leave the battery in/);
  const ears=take(toast,"ears ears");
  assert.equal(ears.step,"toast");
  assert.match(view(ears).words,/cover your ears/);
  assert.match(view(ears,"right").words,/cover one ear/);
  assert.match(view(ears,"left").words,/cover one ear/);
  assert.match(view(ears,"none").words,/too loud.*unsure, get out/);
  assert.match(view(ears).words,/unsure, get out/);
  assert.match(view(take(ears,"window")).words,/battery stays in/);
  assert.deepEqual(take(ears,"window next"),start(1));
  assert.equal(take(ears,"out").step,"outside");
});
test("a clear way out, no detour for possessions and a call from outside only",()=>{
  const smoke=start(1);
  hint(smoke,"things",/Leave your things/);
  hint(smoke,"find",/Don’t look/);
  hint(smoke,"call",/way out is clear/);
  const out=take(smoke,"out");
  hint(out,"phone",/Never go back.*neighbor/);
  assert.match(view(out).message,/911 now/);
  assert.match(view(take(out,"call")).message,/outside.*address/);
  assert.match(view(take(out,"neighbor")).words,/stay outside/);
  for(const option of ["neighbor","call"]) assert.deepEqual(take(out,option+" next"),start(2));
});
test("a low replaceable battery needs attention and help is always a full choice",()=>{
  const home=start(2);
  assert.match(view(home).words,/can be changed/);
  hint(home,"ignore",/sealed alarm/);
  for(const action of ["change","help"]){
    const end=take(home,action);
    assert.match(view(end).words,/test the alarm/);
    assert.deepEqual(take(end,"next"),start());
  }
});
