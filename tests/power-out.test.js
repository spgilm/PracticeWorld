/** The power went out: two unsafe choices only get a reason, the rest lead on, and every round ends somewhere calm. */
"use strict";
const test=require("node:test"), assert=require("node:assert/strict");
const trip=require("../src/power-out.js"), {start,view,choose,unsafe}=trip;
const walk=require("./trip-paths.js")(trip), {take,reach}=walk;

test("every offered choice leads on, except candles and a stick, which keep the step and say why",()=>{
  const reasons=new Set();
  walk.everyStep(state=>{
    for(const [id] of view(state).choices||[]){
      const next=choose(state,id), why=unsafe[state.step]?.[id];
      if(why){ assert.equal(next.state,state); assert.equal(next.note,why); reasons.add(state.step+" "+id); }
      else { assert.equal(next.note,undefined,id+" at "+state.step); assert.notDeepEqual(next.state,state); }
    }
  });
  assert.deepEqual([...reasons].sort(),["dark candle","wire poke"]);
});
test("candles get a fire reason, and a fallen line is never touched",()=>{
  assert.match(unsafe.dark.candle,/fire/);
  assert.match(unsafe.wire.poke,/Never touch/);
  assert.match(unsafe.wire.poke,/wood can carry electricity.*911/);
  assert.equal(take(start(2),"back").step,"tell");
});
test("there is more than one way to tell the power company, with or without help",()=>{
  for(const way of ["call","help","robin"]) assert.equal(take(start(),"phone window "+way).step,"done");
  assert.match(view(take(start(),"torch omar help")).words,/holds the flashlight/);
});
test("the fridge lesson is in the words whatever you pick",()=>{
  for(const food of ["shelf","quick","ice"]){
    const plug=take(start(1),food);
    assert.match(view(plug).words,/closed fridge stays cold for about four hours/);
    assert.match(view(take(plug,"off")).words,/switch them off/);
  }
  assert.match(view(take(start(1),"ice ask")).words,/one lamp on/);
});
test("every report gets help and the overnight outage changes what is safe to eat",()=>{
  for(const way of ["nine","power","store"]){
    const back=take(start(2),"warn "+way);
    assert.match(view(back).words,/911.*throw out milk and eggs/);
    const food=view(take(back,"fridge")).words;
    assert.match(food,/over four hours.*Throw out.*Don’t taste/);
    assert.doesNotMatch(food,/still cold/);
  }
});
test("every round ends somewhere calm, with two or more endings",()=>{
  for(const r of [0,1,2]) assert.ok(new Set(reach(r).filter(s=>s.step==="done").map(s=>s.ending)).size>=2,"round "+(r+1));
  assert.match(view(take(start(2),"warn store robin")).words,/Great news/);
});
test("a press that isn’t offered changes nothing",()=>walk.strayPress(1,"candle"));
