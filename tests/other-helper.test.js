/** I need a different helper: nobody has to say why, a no from the office isn't the end, and the player meets someone before they pick. */
"use strict";
const test=require("node:test"), assert=require("node:assert/strict");
const trip=require("../src/other-helper.js"), {start,view}=trip;
const walk=require("./trip-paths.js")(trip), {take,reach}=walk;

test("no choice is wrong, and every round ends more than one way",()=>walk.noWrongAnswer());
test("Robin comes whether or not someone says why, and Drew isn’t angry",()=>{
  for(const path of ["say reason","say private","note reason","note private","pause say private"]) assert.match(view(take(start(),path)).words,/Robin can come at 11 AM/);
  assert.match(view(take(start(),"say private")).words,/isn’t angry/);
  assert.match(view(take(start(),"note")).words,/reads your note.*don’t have to/);
});
test("when only Drew is free, there is still a time, one thing, or someone else to ask",()=>{
  assert.deepEqual(view(start(1)).choices.map(([id])=>id),["when","part","boss"]);
  assert.match(view(take(start(1),"when")).words,/tomorrow at 9 AM/);
  assert.match(view(take(start(1),"boss")).words,/Taylor/);
  assert.match(view(take(start(1),"when part lunch")).words,/one thing/);
});
test("whoever the player meets is the one who answers, and the one who comes",()=>{
  for(const [who,name,other] of [["bea","Bea","Kofi"],["kofi","Kofi","Bea"]]) for(const ask of ["no","fun","days"]) {
    const met=take(start(2),who+" "+ask);
    assert.ok(view(met).words.includes(name)); assert.ok(!view(met).words.includes(other));
    assert.match(view(take(met,"try")).words,new RegExp("^"+name+" helps you for a week"));
  }
  for(const [who,name] of [["bea","Bea"],["kofi","Kofi"]]) assert.match(view(take(start(2),"both fun "+who)).words,new RegExp("^"+name));
});
test("a new helper is never promised right away",()=>{
  for(const end of ["more","none"]) assert.match(view(take(start(2),"bea no "+end)).words,/until then/);
  for(const s of reach(2)) assert.doesNotMatch(view(s).words,/undefined|promise/);
});
test("a press that isn’t offered changes nothing",()=>walk.strayPress(0,"kofi"));

test("after hearing when Robin can come, Drew is a choice and Taylor is still available",()=>{
  const when=take(start(1),"when");
  assert.match(view(when).choices.find(([id])=>id==="part")[2],/Drew.*lunch/);
  assert.equal(take(when,"boss").step,"boss");
});
test("after meeting both people, either can be chosen and both can be declined",()=>{
  for(const ask of ["no","fun","days"]){
    const s=take(start(2),"both "+ask);
    for(const id of ["bea","kofi"]) assert.equal(take(s,id).who,id);
    assert.equal(take(s,"later more").ending,"more");
    assert.match(view(take(s,"later none")).words,/keep looking/);
  }
});
test("after one shoe, the player can wait for Robin, who asks before she ties the other (514)",()=>{
  assert.equal(take(start(),"say reason shoes").step,"first");
  const robin=view(take(start(),"say reason shoes robin")).words;
  assert.match(robin,/one shoe tied, one to go/); assert.match(robin,/Do you want me to do this one\?/);
  assert.match(view(take(start(),"note private shoes me")).words,/yourself/);
});
test("Robin tells a new helper only what the player allows, there and at the end (515)",()=>{
  for(const [share,said,recap] of [["socks",/socks/,/socks/],["quiet",/quiet morning/,/mornings were quiet/]]){
    assert.match(view(take(start(2),"bea no try "+share)).words,said);
    assert.match(view(take(start(2),"bea no try "+share+" keep")).words,recap);
  }
  for(const s of [take(start(2),"bea no try nothing"),take(start(2),"bea no try nothing keep")]) assert.doesNotMatch(view(s).words,/socks|quiet/);
});
test("a trial week can stop early with no reason, and the next visit can stay open (513)",()=>{
  const stopped=view(take(start(2),"kofi fun try quiet stop"));
  assert.match(stopped.words,/don’t have to tell me why/);
  assert.deepEqual(stopped.choices.map(([id])=>id),["none","unsure"]);
  assert.match(view(take(start(2),"kofi fun try quiet stop unsure")).words,/Tell me when you know/);
  assert.match(view(take(start(2),"both no bea socks stop none")).words,/keep looking/);
});
