/** The day of my interview: every way through, no wrong answer, and what an employer may and may not ask. */
"use strict";
const test=require("node:test"), assert=require("node:assert/strict");
const {rounds,start,view,choose}=require("../src/interview-day.js");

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
    assert.ok(states.filter(s=>s.step==="done").length>=2);
  });
});
test("someone can leave, ask for another day, or go in after all",()=>{
  assert.equal(take(start(),"home left").ending,"left");
  assert.match(view(take(start(),"home day")).words,/Thursday/);
  assert.equal(take(start(),"outside home desk").step,"seat");
  assert.equal(take(start(),"outside desk").late,true); assert.equal(take(start(),"desk").late,undefined);
});
test("a minute to think comes back to the same question without a hurry, and it is asked for once",()=>{
  const waited=take(start(1),"minute");
  assert.equal(waited.step,"long"); assert.match(view(waited).words,/Nobody is in a hurry/);
  assert.ok(!view(waited).choices.some(([id])=>id==="minute"));
  assert.match(view(take(waited,"again")).words,/First/);
  // What someone did just now is what the next line says.
  for(const [how,line] of [["say",/Pat writes it down/],["pictures",/looks at each one/],["later",/come back to it/]]) assert.match(view(take(waited,"again "+how)).words,line);
});
test("nobody has to say if they have a disability, and nobody is told they got the job",()=>{
  for(const how of ["can","why","tell"]) {
    const boxes=take(start(2),how);
    assert.match(view(boxes).words,/move these boxes/);
    for(const end of ["show","need"]) assert.match(view(take(boxes,end)).words,/call you this week/);
  }
  assert.match(view(take(start(2),"why")).words,/shouldn’t ask/);
  assert.match(view(take(start(2),"tell")).words,/up to you/);
  for(let round=0;round<3;round++) for(const s of reach(round)) assert.doesNotMatch(view(s).words,/you got the job|you’re hired/i);
});
test("a press that isn’t offered changes nothing",()=>{
  const s=start(1), next=choose(s,"home");
  assert.equal(next.state,s); assert.equal(next.note,view(s).words);
});
test("the page says what the law says in one line, with the EEOC’s own page",()=>{
  const ui=require("node:fs").readFileSync(require("node:path").join(__dirname,"../src/ui-interview-day.js"),"utf8");
  assert.match(ui,/generally can’t ask this before a job offer/); assert.match(ui,/https:\/\/www\.eeoc\.gov\//);
});
