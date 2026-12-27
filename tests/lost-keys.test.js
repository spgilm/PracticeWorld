/** I lost my keys: four choices only get a reason, everything else leads on, and every way through ends with the player back home. */
"use strict";
const test=require("node:test"), assert=require("node:assert/strict");
const trip=require("../src/lost-keys.js"), {start,view,choose,unsafe}=trip;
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
  assert.deepEqual([...reasons].sort(),["bag window","price yes","spare mat","who man"]);
});
test("Robin or Walt brings a key, and whoever comes is the one in the ending",()=>{
  for(const who of ["robin","walt"]) for(const where of ["omar","cafe","step"]){
    const end=take(start(),"look "+who+" "+where);
    assert.equal(end.step,"done");
    assert.match(view(end).words,who==="walt"?/Walt/:/Robin/);
  }
  assert.match(unsafe.who.man,/stranger/);
});
test("the locksmith says the price first, and ID goes both ways",()=>{
  assert.match(unsafe.price.yes,/price first/);
  assert.match(view(take(start(1),"search cost")).words,/\$95 in all/);
  assert.match(view(take(start(1),"omar extra")).words,/can I see your ID/);
  const ends=reach(1).filter(s=>s.step==="done");
  assert.deepEqual([...new Set(ends.map(s=>s.ending))].sort(),["his","id","vouch"]);
  for(const end of ends) assert.match(view(end).words,/\$95/);
});
test("a new lock, no address on the ring, and a spare with someone trusted",()=>{
  for(const way of ["walt","robin","wait"]) assert.match(view(take(start(2),way)).words,/changes the lock.*address off the key ring/);
  assert.match(unsafe.spare.mat,/someone you trust/);
  for(const way of ["hook","clip","sign"]) assert.equal(take(start(2),"wait box "+way).step,"done");
});
test("a press that isn’t offered changes nothing",()=>walk.strayPress(1,"window"));
