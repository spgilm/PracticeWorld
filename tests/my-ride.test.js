/** Is this my ride?: the plate, the name and the seat belt, the wrong van, and what someone keeps to themselves on the way. */
"use strict";
const test=require("node:test"), assert=require("node:assert/strict");
const {rounds,mine,other,start,view,choose}=require("../src/my-ride.js");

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
/** Every state someone can reach from the start of a round. A choice that only gets a reason stays where it is. */
function reach(round) {
  const seen=new Map(), todo=[start(round)];
  while(todo.length) {
    const state=todo.pop(), key=JSON.stringify(state);
    if(seen.has(key)) continue;
    seen.set(key,state);
    if(state.step!=="done") for(const [id] of view(state).choices) todo.push(choose(state,id).state);
  }
  return [...seen.values()];
}
test("every step has words, choices and a sentence to show, with a wheelchair and without",()=>{
  rounds.forEach((_,round)=>{
    const states=reach(round);
    assert.ok(states.some(s=>s.step==="done"));
    for(const state of states) for(const wheels of [false,true]) {
      const v=view(state,wheels);
      assert.doesNotMatch(v.words,/undefined|wrong|should have/i);
      if(state.step!=="done") { assert.ok(v.choices.length>=1&&v.choices.length<=3); assert.ok(v.message); }
    }
    for(const state of states.filter(s=>s.step==="done")) assert.deepEqual(take(state,"next"),start((round+1)%3));
  });
});
test("the plate tells two blue vans apart, and the reason names both",()=>{
  const s=start(), miss=choose(s,"other");
  assert.equal(miss.state,s); assert.ok(miss.note.includes(other)&&miss.note.includes(mine.plate));
  assert.equal(take(s,"mine").step,"ask");
});
test("the driver says the name first, whether someone asks or shows a card",()=>{
  const asking=take(start(),"mine");
  assert.match(choose(asking,"in").note,/Ask first/);
  for(const way of ["who","card"]) assert.match(view(take(asking,way)).words,/says your name/);
  // The words never tell a player to give their own name away.
  for(let round=0;round<3;round++) for(const s of reach(round)) assert.doesNotMatch(JSON.stringify(view(s)),/my name is|I’m called/i);
});
test("someone can take more time before they get in",()=>{
  const named=take(start(),"mine who"), wait=choose(named,"time");
  assert.equal(wait.state,named); assert.match(wait.note,/Take your time/);
});
test("a wheelchair is tied down with four straps, and everyone gets a seat belt",()=>{
  const belt=take(start(),"mine who in");
  assert.match(view(belt,true).words,/four straps/); assert.doesNotMatch(view(belt).words,/straps/);
  assert.match(view(take(belt,"buckle")).words,/on your way/);
});
test("nobody can get into the wrong van, and every no is respected in the end",()=>{
  for(const s of reach(1)) if(s.step!=="done") assert.ok(!view(s).choices.some(([id])=>id==="in"));
  for(const way of ["no inside","no tell","check inside","who inside","who check no tell"]) {
    const words=view(take(start(1),way)).words;
    assert.match(words,/van drives away/); assert.ok(words.includes(mine.plate));
  }
});
test("a private question can stay unanswered, and the way there can be asked about, shared or stopped",()=>{
  for(const sound of ["down","phones"]) for(const say of ["keep","talk","quiet"]) {
    const turn=take(start(2),sound+" "+say);
    assert.match(view(turn).words,/You always go right here/);
    for(const end of ["ask","share","out"]) assert.ok(view(take(turn,end)).words);
  }
});
test("a press that isn’t offered changes nothing",()=>{
  const s=start(1), next=choose(s,"buckle");
  assert.equal(next.state,s); assert.equal(next.note,view(s).words);
});
