/** trip-paths.js — Walks through a conversation trip for the tests: along one path, or to everything someone can reach. */
"use strict";
const assert=require("node:assert/strict");

/** A trip can take something along to the next round, such as a song. `carries` says what, in the order `start` wants it. */
module.exports=({rounds,start,view,choose,carries=()=>[]})=>{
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
  /** What every step of every round keeps to: words, up to three choices, something to show, and an end that leads on. */
  function everyStep(extra=()=>{}) {
    rounds.forEach((_,round)=>{
      const states=reach(round), ends=states.filter(s=>s.step==="done");
      assert.ok(ends.length>0,"round "+round+" has an end");
      for(const state of states) {
        const v=view(state);
        assert.doesNotMatch(v.words,/undefined|wrong|should have/i);
        if(state.step!=="done") { assert.ok(v.choices.length>=1&&v.choices.length<=3); assert.ok(v.message,"something to show at "+state.step); }
        extra(state,round);
      }
      for(const state of ends) assert.deepEqual(take(state,"next"),start((round+1)%rounds.length,...carries(state)));
    });
  }
  /** Trips where every choice is a fair one: nothing gets a reason, and at least two ways end each round. */
  function noWrongAnswer() {
    everyStep(state=>{
      if(state.step!=="done") for(const [id] of view(state).choices) assert.equal(choose(state,id).note,undefined,id+" at "+state.step);
    });
    rounds.forEach((_,round)=>assert.ok(reach(round).filter(s=>s.step==="done").length>=2));
  }
  /** A press that isn't offered changes nothing and reads the step again. */
  function strayPress(round,id) {
    const state=start(round), next=choose(state,id);
    assert.equal(next.state,state); assert.equal(next.note,view(state).words);
  }
  return {take,reach,everyStep,noWrongAnswer,strayPress};
};
