/** Fly a kite: the spot goes along to every round, three unsafe choices only get a reason, and saying no to a stranger is fine. */
"use strict";
const test=require("node:test"), assert=require("node:assert/strict");
const trip=require("../src/fly-kite.js"), {start,view,choose,unsafe}=trip;
const walk=require("./trip-paths.js")(trip), {take,reach}=walk;

test("every offered choice leads on, except the three that aren’t safe, which keep the step and say why",()=>{
  const reasons=new Set();
  walk.everyStep(state=>{
    for(const [id] of view(state).choices||[]){
      const next=choose(state,id), why=unsafe[state.step]?.[id];
      if(why){ assert.equal(next.state,state); assert.equal(next.note,why); reasons.add(state.step+" "+id); }
      else { assert.equal(next.note,undefined,id+" at "+state.step); assert.notDeepEqual(next.state,state); }
    }
  });
  assert.deepEqual([...reasons].sort(),["shelter roof","spot wires","thunder more"]);
});
test("the field or the hill from the first round is where the others happen",()=>{
  for(const spot of ["field","hill"]){
    assert.equal(take(start(),spot+" wait nod more next").spot,spot);
    assert.equal(take(start(),spot+" try count hold next call down space next").spot,spot);
  }
  assert.match(view(take(start(),"hill")).words,/whole park/);
});
test("power lines get a reason, and open sky is the way on",()=>{
  assert.match(unsafe.spot.wires,/power lines/);
  assert.match(unsafe.spot.wires,/open sky/);
  assert.equal(take(start(),"field").step,"wind");
});
test("a nod is enough to send the kite up",()=>assert.equal(take(start(),"field wait nod").step,"up"));
test("saying no to Walt ends the round as well as saying yes",()=>{
  assert.match(view(take(start(1),"call still no")).words,/no problem/);
  for(const end of ["space","no","higher"]) assert.equal(take(start(1),"wave down "+end).step,"done");
});
test("thunder always means going inside, to a building or a car",()=>{
  assert.match(unsafe.thunder.more,/lightning/);
  assert.match(unsafe.shelter.roof,/building.*car/);
  const ends=reach(2).filter(s=>s.step==="done").map(s=>s.ending);
  assert.deepEqual([...new Set(ends)].sort(),["cafe","car"]);
  assert.match(view(take(start(2),"ask help cafe")).words,/half an hour/);
  assert.match(view(take(start(2),"down reel car")).words,/windows up/);
});
test("a press that isn’t offered changes nothing",()=>walk.strayPress(1,"wires"));
