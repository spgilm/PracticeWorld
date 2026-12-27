/** Let me try first: help can be stopped, shared or limited, and a yes to one thing is never a yes to the next. */
"use strict";
const test=require("node:test"), assert=require("node:assert/strict");
const trip=require("../src/let-me-try.js"), {start,view}=trip;
const walk=require("./trip-paths.js")(trip), {take,reach}=walk;

test("no choice is wrong, and every round ends more than one way",()=>walk.noWrongAnswer());
test("trying first never closes the way to help",()=>{
  const ids=view(take(start(),"try")).choices.map(([id])=>id);
  assert.ok(ids.includes("show")&&ids.includes("him"));
  assert.deepEqual(view(take(start(),"try show")).choices.map(([id])=>id),["copy","both","him"]);
  for(const [how,words] of [["try towel",/You did it with the towel/],["both",/you turn/],["him",/Kwame opens it/]]) assert.match(view(take(start(),how)).words,words);
});
test("someone who holds an arm can be stopped at every step until she lets go",()=>{
  for(const s of reach(1)) if(["arm","step","okay"].includes(s.step)) assert.ok(view(s).choices.some(([id])=>id==="stop"),s.step);
  assert.match(view(take(start(1),"okay stop")).words,/lets go.*don’t have to explain/);
  assert.match(view(take(start(1),"okay")).words,/change your mind/);
});
test("Omar asks again after a yes, and a yes to all of it still doesn’t cover the cups",()=>{
  for(const how of ["one fine","one swap","door"]) assert.match(view(take(start(2),how)).words,/Shall I put it all away/);
  assert.match(view(take(start(2),"one fine all")).words,/didn’t ask for that/);
  for(const end of ["return","why"]) assert.match(view(take(start(2),"door cold "+end)).words,/puts (the cups|them) back/);
});
test("nobody crosses the street in this activity",()=>{
  for(const s of reach(1)) assert.doesNotMatch(view(s).words,/you cross\b|walk across/i);
});
test("a press that isn’t offered changes nothing",()=>walk.strayPress(2,"stop"));

test("asking to be asked first does not answer another question for the player",()=>{
  for(const path of ["step stop ask","stop ask","okay stop ask"]){
    const text=view(take(start(1),path)).words;
    assert.match(text,/ask next time/);
    assert.doesNotMatch(text,/shake your head/);
  }
});
test("Kwame can show how on another jar, and the sauce stays with the player (511)",()=>{
  const shown=view(take(start(),"try show")).words;
  assert.match(shown,/jar of pickles/); assert.match(shown,/Your sauce is still in your hands/);
  assert.match(view(take(start(),"try show copy")).words,/You did it his way/);
  assert.match(view(take(start(),"try show him")).words,/Kwame opens it/);
});
test("a bag handed over can be swapped back, and only the other one stays with Omar (512)",()=>{
  assert.match(view(take(start(2),"one")).words,/your new phone/);
  const swapped=view(take(start(2),"one swap")).words;
  assert.match(swapped,/He carries the food, and you carry your phone/);
  assert.doesNotMatch(view(take(start(2),"one fine")).words,/phone/);
});
