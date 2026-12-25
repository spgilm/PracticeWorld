/** At my plan meeting: every way through, no wrong answer, and a plan that can change before and after signing. */
"use strict";
const test=require("node:test"), assert=require("node:assert/strict");
const {rounds,start,view,choose}=require("../src/plan-meeting.js");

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
      if(state.step!=="done") { assert.ok(v.choices.length>=2&&v.choices.length<=3); assert.ok(v.message); }
      else assert.deepEqual(take(state,"next"),start((round+1)%3));
    }
    assert.ok(states.filter(s=>s.step==="done").length>=3);
  });
});
test("someone who listens first can still speak up, there or after the meeting",()=>{
  for(const way of ["ask","card","listen ask","listen card"]) assert.match(view(take(start(),way)).words,/This is your meeting/);
  assert.match(view(take(start(),"listen after")).words,/change the line together/);
});
test("what the person says about the bus is what counts, not what Drew said",()=>{
  assert.match(view(take(start(),"ask like")).words,/writes down what you said/);
  assert.match(view(take(start(),"ask loud")).words,/he asks you/);
  assert.match(view(take(start(),"ask unsure")).words,/line empty/);
});
test("asking twice is fine, and the plan gets the person’s own words",()=>{
  const still=take(start(1),"mean");
  assert.match(view(still).words,/You can ask again/);
  assert.ok(!view(still).choices.some(([id])=>id==="mean"));
  for(const way of ["easy","draw","mean easy","mean draw"]) for(const wish of ["films","friends","same"]) assert.match(view(take(start(1),way+" "+wish)).words,/writes Jamie/);
});
test("nobody has to sign today, and a signed plan can still change",()=>{
  assert.match(view(take(start(2),"read notyet")).words,/aren’t finished/);
  assert.match(view(take(start(2),"read change")).words,/sign when it’s right/);
  const signed=take(start(2),"now");
  assert.match(view(signed).words,/^You sign/); assert.match(view(take(signed,"call")).words,/still change it/);
  const unsigned=take(start(2),"home");
  assert.doesNotMatch(view(unsigned).words,/You sign/);
  // The same three things are open to both.
  assert.deepEqual(view(signed).choices,view(unsigned).choices);
});
test("a press that isn’t offered changes nothing",()=>{
  const s=start(2), next=choose(s,"change");
  assert.equal(next.state,s); assert.equal(next.note,view(s).words);
});
test("the page links the federal rule and says that a plan can change after signing",()=>{
  const ui=require("node:fs").readFileSync(require("node:path").join(__dirname,"../src/ui-plan-meeting.js"),"utf8");
  assert.match(ui,/also after you sign/); assert.match(ui,/cfr\/text\/42\/441\.301/);
});
