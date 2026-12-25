/** Where is my phone?: two places to look, three ways to reach someone, and a PIN that stays with the player. */
"use strict";
const test=require("node:test"), assert=require("node:assert/strict");
const trip=require("../src/lost-phone.js"), {start,view,choose}=trip;
const walk=require("./trip-paths.js")(trip), {take,reach}=walk;

test("every step has words, choices and a sentence to show, and every round ends more than one way",()=>{
  walk.everyStep();
  for(let round=0;round<3;round++) assert.ok(reach(round).filter(s=>s.step==="done").length>=3);
});
test("the coat is empty, and the reason fits how someone looks",()=>{
  for(const [how,hint] of [["ring",/still shaking/],["think",/Try the sofa/]]) {
    const look=take(start(),how), note=choose(look,"coat");
    assert.equal(note.state,look); assert.match(note.note,/Only your keys/); assert.match(note.note,hint);
    assert.equal(take(look,"sofa").step,"found");
  }
});
test("nobody needs to know a number to get home",()=>{
  for(const way of ["back stay","minute back stay","desk none stay","desk none work"]) assert.equal(take(start(1),way).step,"done");
  for(const how of ["card","know"]) for(const end of ["lock","number","later"]) assert.equal(take(start(1),"desk "+how+" "+end).ending,end);
});
test("the PIN is never sent, and only the player types it",()=>{
  for(const s of [start(2),take(start(2),"who")]) {
    const sent=choose(s,"send");
    assert.equal(sent.state,s); assert.match(sent.note,/Keep your PIN/);
  }
  assert.match(view(take(start(2),"quiet wait tell pin")).words,/looked away/);
});
test("a phone may not come back, and that is an end, too",()=>{
  for(const way of ["quiet stop","who quiet stop","who block stop"]) assert.match(view(take(start(2),way)).words,/number is stopped/);
});
test("a press that isn’t offered changes nothing",()=>walk.strayPress(0,"yes"));

test("all three ways home without a number show Nia arriving, and Gus calls only on request",()=>{
  const desk=take(start(1),"desk none");
  assert.match(view(desk).choices.find(([id])=>id==="work")[2],/Ask Gus/);
  assert.match(view(desk).words,/look up your work.*show me a note.*wait here for Nia/);
  assert.match(view(desk).message,/Nia is coming at four/);
  const frames=require("../scripts/draw-steps.js").walk("lostPhone","power-chair");
  assert.match(view(take(desk,"note")).words,/show Rosa a note/);
  for(const path of ["work","stay","note"]) {
    const words=view(take(desk,path)).words;
    assert.match(words,/At four, Nia walks in/);
    assert.match(frames.find(s=>s.words===words).art,/There you are!/);
  }
  assert.match(view(take(start(1),"desk card lock")).words,/sign out/);
});
test("checking with Nia sends nothing to a stranger and both paths cover stopping service",()=>{
  const first=view(start(2));
  assert.match(first.message,/Nia, do you know/);
  assert.match(view(take(start(2),"who")).words,/Nia doesn’t know/);
  for(const path of ["who quiet","who block","quiet"]) assert.match(view(take(start(2),path)).words,/stop service/);
  for(const state of reach(2)) assert.doesNotMatch(view(state).message||"",/PIN|[0-9]{4}/);
});
