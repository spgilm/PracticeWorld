/** Walk the dog: a street that may be too hot, a no for someone who can't say it, and a dog who always comes back. */
"use strict";
const test=require("node:test"), assert=require("node:assert/strict");
const trip=require("../src/dog-walk.js"), {start,view,choose}=trip;
const walk=require("./trip-paths.js")(trip), {take,reach}=walk;

test("every step has words, choices and a sentence to show, and every round ends more than one way",()=>{
  walk.everyStep();
  for(let round=0;round<3;round++) assert.ok(new Set(reach(round).filter(s=>s.step==="done").map(s=>s.ending)).size>=3);
});
test("only the hot street gets a reason, and it says why",()=>{
  const hot=take(start(),"leash"), street=choose(hot,"street");
  assert.equal(street.state,hot); assert.match(street.note,/too hot for his paws/);
  for(let round=0;round<3;round++) for(const s of reach(round)) if(s.step!=="done")
    for(const [id] of view(s).choices) if(id!=="street") assert.equal(choose(s,id).note,undefined,s.step+" "+id);
});
test("a no is fine before the walk and for Pickle, and nobody pets him before he sniffs",()=>{
  for(const way of ["no","ask no"]) assert.equal(take(start(),way).ending,"no");
  for(const way of ["no","look no"]) assert.equal(take(start(1),way).ending,"refuse");
  for(const s of reach(1)) if(["stranger","shy"].includes(s.step)) assert.ok(!view(s).choices.some(([id])=>id==="side"));
});
test("he comes back whatever someone does first, and telling Ray can wait",()=>{
  for(const first of ["call","help","chase call","chase help"]) for(const then of ["treat","slow"]) assert.equal(take(start(2),first+" "+then).step,"back");
  for(const end of ["tell","later"]) assert.equal(take(start(2),"call treat home "+end).ending,end);
});
test("a press that isn’t offered changes nothing",()=>walk.strayPress(0,"yes"));

test("Pickle gets to approach by himself, even when the player says yes right away",()=>{
  assert.match(view(start(1)).message,/give him space/);
  for(const path of ["yes","look time"]){
    const sniff=take(start(1),path);
    assert.match(view(sniff).words,/on his own.*sniffs.*relaxes/);
    assert.equal(take(sniff,"enough").ending,"enough");
  }
});
