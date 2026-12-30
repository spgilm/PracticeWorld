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
  assert.equal(take(start(1),"move swim float shallow").step,"done");
  assert.equal(take(start(1),"sam swim wave break").step,"done");
  assert.match(view(take(start(1),"sam swim wave")).words,/float/);
});
test("Sofia decides, and the lift should be ready while the pool is open",()=>{
  assert.match(unsafe.lift.steps,/ready while the pool is open/);
  assert.match(view(take(start(2),"out steps sofia")).words,/the lift should be ready/);
  const ends=new Set(reach(2).filter(s=>s.step==="done").map(s=>s.ending));
  assert.deepEqual([...ends].sort(),["bench","boss","lead","note","other","say"]);
});
test("Sofia can ask herself, and her note is hers to show or keep (506, 507)",()=>{
  const lead=take(start(2),"out lift sofia lead");
  assert.equal(lead.ending,"lead"); assert.match(view(lead).words,/Sofia says/); assert.match(view(lead).words,/You stay beside her/);
  const kept=take(start(2),"out lift sofia note");
  assert.equal(kept.step,"kept"); assert.match(view(kept).words,/I’ll keep it/);
  assert.deepEqual(view(kept).choices.map(([id])=>id),["lead","bench"]);
  assert.match(view(take(start(2),"out lift sofia note bench")).words,/Sofia talks to the desk herself/);
  assert.match(view(take(start(2),"out lift desk note")).words,/hands the worker her note herself/);
});
test("a break on the deck after the splash, and back in only if you like (509)",()=>{
  assert.equal(take(start(1),"move deck").step,"deck");
  for(const way of ["move","ask","sam"]) assert.deepEqual(view(take(start(1),way)).choices.map(([id])=>id),["swim","deck"]);
  assert.match(view(take(start(1),"ask deck back")).words,/back in where it’s calm/);
  assert.equal(take(start(1),"ask deck back wall break").ending,"break");
  assert.match(view(take(start(1),"sam deck stay")).words,/go back in any time/);
});
test("when the manager is out, Sofia chooses what to do instead (508)",()=>{
  assert.match(view(take(start(2),"out steps desk boss")).words,/back at four/);
  assert.match(view(take(start(2),"out steps desk boss wait")).words,/At four, the manager/);
  const other=view(take(start(2),"out steps desk boss ask")).words;
  assert.match(other,/says Sofia/); assert.match(other,/form/); assert.match(other,/Neither of you swims/);
});
test("there are three ways out of the water, and no ending asks the player to stand (510)",()=>{
  for(const way of ["steps","lift","help"]) for(const first of ["out","ask"]) assert.equal(take(start(2),first+" "+way).step,"lift");
  assert.match(view(take(start(2),"out lift")).words,/puts a cover on the lift/);
  for(const round of [0,1,2]) for(const end of reach(round).filter(s=>s.step==="done")) if(end.ending!=="steps") assert.doesNotMatch(view(end).words,/\bstand/,end.ending);
});
test("a press that isn’t offered changes nothing",()=>walk.strayPress(1,"dive"));
test("Sofia waves at the lift before getting into the water (995)",()=>{
  for(const way of ["out lift sofia bench","out help sofia note bench","out steps desk say"]){
    const ending=take(start(2),way);
    assert.equal(ending.step,"done");
    assert.match(view(ending).words,/wave(s to you)? by the lift\. Then (she gets in the water|you swim together)\./);
    assert.doesNotMatch(view(ending).words,/from the water/);
  }
});
test("Sofia's writing has a close view only once she has handed it over herself",()=>{
  const steps=require("../scripts/draw-steps.js").walk("poolDay"), near=steps.filter(s=>s.near);
  /** The words of this letter size in the picture. */
  const lines=(art,size)=>[...art.matchAll(new RegExp('font-size="'+size+'"[^>]*>([^<]+)<',"g"))].map(m=>m[1]);
  assert.equal(near.length,2);
  for(const s of near){
    assert.match(s.words,/hands the worker her note herself|writes on the desk’s form/);
    assert.equal(lines(s.art,16).length,3);
    assert.deepEqual(lines(s.near,44),lines(s.art,16));
  }
  // When she keeps her note, or speaks for herself, there is nothing to show up close.
  for(const s of steps.filter(s=>/I’ll keep it|Sofia says, “The lift should be ready/.test(s.words))) assert.equal(s.near,undefined,s.words);
});
