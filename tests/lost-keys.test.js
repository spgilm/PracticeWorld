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
  assert.match(view(take(start(1),"omar extra come alone")).words,/can I see your ID/);
  const ends=reach(1).filter(s=>s.step==="done");
  assert.deepEqual([...new Set(ends.map(s=>s.ending))].sort(),["agree","held","id","keep","mine","no","stop","vouch"]);
  for(const end of ends) assert.match(view(end).words,["no","keep","stop"].includes(end.ending)?/pay nothing|don’t pay/:end.ending==="agree"?/\$150/:/\$95/);
});
test("the quote can be turned down or asked for in writing, and Andre’s ID comes first if asked (501–503)",()=>{
  for(const way of ["cost no","extra no","cost text no"]) { const end=take(start(1),"search "+way); assert.equal(end.ending,"no"); assert.match(view(end).words,/Nobody comes/); }
  assert.match(view(take(start(1),"search cost text")).words,/Andre texts.*\$95 in all/);
  assert.match(view(take(start(1),"search cost text come alone id")).words,/just like his text/);
  const door=view(take(start(1),"search cost come alone"));
  assert.equal(door.choices.find(([id])=>id==="his")[1],"Andre’s ID");
  const keep=take(start(1),"search cost come alone his keep");
  assert.equal(keep.ending,"keep"); assert.match(view(keep).words,/You keep your ID/);
});
test("when Andre changes the price at the door, the player holds him to it, stops or agrees first (504)",()=>{
  assert.equal(take(start(1),"search cost come alone id").step,"done");
  for(const way of ["come alone id","come alone his mine","come omar vouch","text come alone id"]) assert.equal(take(start(1),"search extra "+way).step,"change",way);
  assert.equal(view(take(start(1),"search extra come alone id")).choices[0][1],"You said $95");
  const written=view(take(start(1),"search extra text come alone id"));
  assert.equal(written.choices[0][1],"His text"); assert.match(written.words,/You still have his text/);
  assert.match(view(take(start(1),"search extra come alone id held")).words,/the bill says \$95/);
  assert.match(view(take(start(1),"search extra come alone id agree")).words,/\$150, the price you said yes to/);
  assert.match(view(take(start(1),"search extra come alone id stop")).words,/don’t pay anything/);
});
test("Omar waits with you only if you ask him, and vouches only if you choose (505)",()=>{
  assert.deepEqual(view(take(start(1),"search cost come alone")).choices.map(([id])=>id),["id","his"]);
  const asked=view(take(start(1),"search cost come omar"));
  assert.match(asked.words,/Omar comes out/); assert.deepEqual(asked.choices.map(([id])=>id),["id","his","vouch"]);
  assert.match(view(take(start(1),"search cost come omar his keep")).words,/at Omar’s/);
});
test("a new lock, no address on the ring, and a spare with someone trusted",()=>{
  for(const way of ["walt","robin","wait"]) assert.match(view(take(start(2),way)).words,/changes the lock.*address off the key ring/);
  assert.match(unsafe.spare.mat,/someone you trust/);
  for(const way of ["hook","clip","sign"]) assert.equal(take(start(2),"wait box "+way).step,"done");
});
test("a press that isn’t offered changes nothing",()=>walk.strayPress(1,"window"));
test("the key goes from Robin’s hand to the player, Walt uses the building key, and the key box shows no code (886)",()=>{
  assert.match(view(take(start(),"look robin step")).words,/Robin comes up the path and hands you your spare key/);
  assert.match(view(take(start(),"look walt step")).words,/Walt comes up the path and opens the door with the building key/);
  const steps=require("../scripts/draw-steps.js").walk("lostKeys");
  const handed=steps.find(s=>/hands you your spare key/.test(s.words));
  assert.ok(handed.art.includes("<!--prop:key-->"));
  const box=steps.find(s=>/A key box goes by the door/.test(s.words));
  assert.match(box.art,/By the/); assert.doesNotMatch(box.art,/>\s*\d{3,}\s*</);
});
