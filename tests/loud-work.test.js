/** Too loud at work: three things that can be too much, ideas that can be dropped or added to, and a break right now. */
"use strict";
const test=require("node:test"), assert=require("node:assert/strict");
const {rounds,ideas,things,start,view,choose}=require("../src/loud-work.js");

/** Follows choices that are really offered, and reads something at every step. */
function take(state,path) {
  for(const id of path.split(" ")) {
    if(state.step!=="done") assert.ok(view(state).choices.some(([key])=>key===id),id+" is offered at "+state.step);
    const next=choose(state,id);
    assert.equal(next.note,undefined,id);
    state=next.state;
    assert.ok(view(state).words);
  }
  return state;
}
/** Every state someone can reach from the start of a round. */
function reach(round) {
  const seen=new Map(), todo=[start(round)];
  while(todo.length) {
    const state=todo.pop(), key=JSON.stringify(state);
    if(seen.has(key)) continue;
    seen.set(key,state);
    if(state.step!=="done") for(const [id] of view(state).choices) todo.push(take(state,id));
  }
  return [...seen.values()];
}
test("every choice in every round moves on, and none of them is called wrong",()=>{
  rounds.forEach((_,round)=>{
    const states=reach(round);
    for(const state of states) {
      const v=view(state);
      assert.doesNotMatch(v.words,/undefined|wrong|should have|must/i);
      if(state.step!=="done") { assert.ok(v.choices.length>=1&&v.choices.length<=3); assert.ok(v.message); }
      else assert.deepEqual(take(state,"next"),start((round+1)%3));
    }
    assert.ok(states.filter(s=>s.step==="done").length>=3);
  });
});
test("each of the three things is a good answer, and someone can say that it was something else",()=>{
  for(const id of Object.keys(things)) {
    assert.match(view(take(start(),id+" say")).words,/I didn’t know/);
    assert.deepEqual(take(start(),id+" else"),start());
  }
  assert.match(view(take(start(),"light point")).words,/looks where you point/);
});
test("an idea can be kept, dropped or added to, and what was kept is what gets written down",()=>{
  assert.match(view(take(start(1),"phones keep")).words,/^Headphones\. /);
  assert.match(view(take(start(1),"phones more breaks keep")).words,/^Headphones and short breaks\. /);
  assert.match(view(take(start(1),"phones other breaks keep")).words,/^Short breaks\. /);
  assert.match(view(take(start(1),"corner other")).words,/first idea doesn’t have to be the last/);
  // A dropped idea isn't offered again, and asking for help is there from the second time on.
  const next=view(take(start(1),"corner other")).choices.map(([id])=>id);
  assert.deepEqual(next,["phones","breaks","ask"]);
});
test("when nothing on the list helps, there is still someone to ask",()=>{
  const none=take(start(1),"phones other corner other breaks other");
  assert.equal(none.ending,"ask"); assert.match(view(none).words,/free service/);
  assert.equal(Object.keys(ideas).length,3);
});
test("a break needs no reason, and going home is a fair answer",()=>{
  assert.match(view(take(start(2),"card")).words,/Nobody asks you anything/);
  assert.match(view(take(start(2),"go")).words,/Take your time/);
  assert.match(view(take(start(2),"card stay home")).words,/Of course/);
  assert.match(view(take(start(2),"go back")).words,/when you’re ready/);
});
test("a press that isn’t offered changes nothing",()=>{
  const s=start(2), next=choose(s,"home");
  assert.equal(next.state,s); assert.equal(next.note,view(s).words);
});
