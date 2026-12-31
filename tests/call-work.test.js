/** Telling work early, choosing what stays private and asking again for a day off. */
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { start, view, choose } = require("../src/call-work.js");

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

test("call, text or ask for support without giving medical details",()=>{
  const sick=start();
  hint(sick,"go",/Others could get sick.*Tell work first/);
  hint(sick,"rest",/Tell work first.*rest/);
  const methods=take(sick,"tell");
  assert.match(view(methods).words,/Each job has its own rules/);
  for (const [how,result] of [["call",/call Sofia/],["text",/text Sofia/],["with",/with you/]]){
    const what=take(methods,how);
    assert.match(view(what).words,result);
    assert.equal(view(what).message,"I’m sick today. I can’t come in.");
    hint(what,"all",/keep that private/);
    const reply=take(what,"sick");
    assert.match(view(reply).words,/Thanks for telling me/);
    assert.deepEqual(take(reply,"next"),start(1));
  }
});

test("Sofia can plan for the late bus, and there is no need to keep apologizing",()=>{
  const stop=start(1);
  assert.match(view(stop).message,/15 minutes/);
  hint(stop,"wait",/Sofia knows.*plan/);
  const work=take(stop,"text");
  hint(work,"sorry",/That’s enough.*Clock in/);
  assert.deepEqual(take(work,"clock next"),start(2));
});

test("Friday morning is an offer. Asking again, alone or with help, gets the whole day",()=>{
  const invite=start(2);
  hint(invite,"home",/Ask first.*cover for you/);
  const ask=take(invite,"ask");
  assert.match(view(ask).words,/work in the morning/);
  assert.match(view(ask).message,/whole day/);
  for (const answer of ["yes","again","help"]){
    const end=take(ask,answer);
    assert.match(view(end).words,answer==="yes"?/afternoon off/:/I’ll find someone/);
    assert.equal(view(end).last,true);
    assert.deepEqual(take(end,"next"),start());
  }
});

test("671–673: one message is not a conversation, and a coworker cannot confirm a swap",()=>{
  assert.match(view(take(start(3),"record wait")).words,/Reply pending.*haven’t spoken/);
  for(const path of ["pat","record pat"])assert.match(view(take(start(3),path)).words,/spoke with Pat/);
  const peer=take(start(4),"private");
  hint(peer,"yes",/Friday/);
  for(const state of [peer,...["wait","keep","manager","manager keep","manager yes"].map(p=>take(peer,p))]){
    const v=view(state);assert.doesNotMatch(v.words+v.message,/sick|reason|wedding|bus/);
    assert.match(v.words,state.confirmed?/Saturday at 10/:/Friday at 10/);
  }
  assert.equal(take(peer,"manager yes").confirmed,true);
});
