/** A day at the pool: four choices only get a reason, everything else leads on, and the pool lift is Sofia's to ask for. */
"use strict";
const test=require("node:test"), assert=require("node:assert/strict");
const trip=require("../src/pool-day.js"), {start,view,choose,unsafe}=trip;
const walk=require("./trip-paths.js")(trip), {take,reach}=walk;

test("every offered choice leads on, except four, which keep the step and say why",()=>{
  const reasons=new Set();
  walk.everyStep(state=>{
    for(const [id] of view(state).choices||[]){
      const next=choose(state,id), why=unsafe[state.step]?.[id];
      if(why){ assert.equal(next.state,state); assert.equal(next.note,why); reasons.add(state.step+" "+id); }
      else { assert.equal(next.note,undefined,id+" at "+state.step); assert.notDeepEqual(next.state,state); }
    }
  });
  assert.deepEqual([...reasons].sort(),["enter dive","lift steps","rules run","whistle one"]);
});
test("there are three private ways to change and three ways into the water",()=>{
  for(const way of ["stall","family","home"]) assert.equal(take(start(),way).step,"rules");
  for(const way of ["steps","lift"]) assert.equal(take(start(),"stall read "+way).step,"done");
  assert.match(unsafe.enter.dive,/feet first/);
});
test("a splash, tired arms and a rest can all be handled without speaking",()=>{
  assert.equal(take(start(1),"move float shallow").step,"done");
  assert.equal(take(start(1),"sam wave break").step,"done");
  assert.match(view(take(start(1),"sam wave")).words,/float/);
});
test("Sofia decides, and the lift should be ready while the pool is open",()=>{
  assert.match(unsafe.lift.steps,/ready while the pool is open/);
  assert.match(view(take(start(2),"out sofia")).words,/the lift should be ready/);
  const ends=new Set(reach(2).filter(s=>s.step==="done").map(s=>s.ending));
  assert.deepEqual([...ends].sort(),["boss","note","say"]);
});
test("a press that isn’t offered changes nothing",()=>walk.strayPress(1,"dive"));
