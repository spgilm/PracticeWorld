/** A day at the fair: rides that can stop, tickets that add up, and two friends who may want different things. */
"use strict";
const test=require("node:test"), assert=require("node:assert/strict");
const trip=require("../src/fair-day.js"), {start,view,choose}=trip;
const walk=require("./trip-paths.js")(trip), {take,reach}=walk;

test("every step has words, choices and a sentence to show, and every round ends in five ways or more",()=>{
  walk.everyStep();
  for(let round=0;round<3;round++) assert.ok(new Set(reach(round).filter(s=>s.step==="done").map(s=>s.ending)).size>=5);
});
test("nothing here is a mistake: every choice leads on",()=>{
  for(let round=0;round<3;round++) for(const s of reach(round)) if(s.step!=="done")
    for(const [id] of view(s).choices) assert.equal(choose(s,id).note,undefined,s.step+" "+id);
});
test("watching is fine, and so is getting off at the top",()=>{
  for(const way of ["watch wave","watch photo","wheel down","carousel horse off"]) assert.equal(take(start(),way).step,"done");
  assert.equal(take(start(),"watch try").step,"rides");
});
test("a wheelchair stays with its player on both rides",()=>{
  assert.match(view(take(start(),"wheel"),true).words,/chair is locked/);
  const on=view(take(start(),"carousel"),true);
  assert.match(on.words,/room for your chair/); for(const [,,name] of on.choices) assert.match(name,/next to/);
});
test("tickets add up, are never less than none, and the words say how many are left",()=>{
  for(const s of reach(1)) assert.ok(s.tickets>=0&&s.tickets<=4&&s.tickets%2===0);
  assert.equal(take(start(1),"play top more low bear").tickets,0);
  assert.equal(take(start(1),"nia kite").tickets,2);
  assert.equal(take(start(1),"snack keep").tickets,4);
  assert.match(view(take(start(1),"snack lemonade")).words,/still have two/);
  assert.doesNotMatch(view(take(start(1),"play top snack lemonade")).words,/still have/);
});
test("someone tired can leave at every point of the evening, and the friend may stay",()=>{
  for(const way of ["home","rest home","stay home","rest stay home"]) assert.equal(take(start(2),way).step,"leaving");
  for(const end of ["nia","bus","wait"]) assert.equal(take(start(2),"home "+end).ending,end);
});
test("a press that isn’t offered changes nothing",()=>walk.strayPress(0,"yes"));

test("the quiet tent can be the plan, and asking Kwame to leave does not require another firework",()=>{
  const quiet=take(start(2),"rest quiet");
  assert.equal(quiet.ending,"quiet");
  assert.match(view(quiet).words,/stay in the tent.*Kwame watches/);
  for(const path of ["home wait","rest home wait","stay home wait"]){
    const text=view(take(start(2),path)).words;
    assert.match(text,/Let’s go.*home together/);
    assert.doesNotMatch(text,/One more/);
  }
});
