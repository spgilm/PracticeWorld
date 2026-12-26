/** My talker is broken: every way of asking works, nobody answers for the player, and nothing needs a screen. */
"use strict";
const test=require("node:test"), assert=require("node:assert/strict");
const trip=require("../src/broken-talker.js"), {start,view}=trip;
const walk=require("./trip-paths.js")(trip), {take,reach}=walk;

test("no choice is wrong, and every round ends more than one way",()=>walk.noWrongAnswer());
test("how someone shows it is remembered",()=>{
  for(const [how,words] of [["card",/reads your card/],["me",/point to yourself/],["nia",/ask my friend/]]) assert.match(view(take(start(1),how)).words,words);
  assert.match(view(take(start(1),"me draw")).words,/shell/);
  assert.match(view(take(start(1),"me board")).words,/next to it/);
  assert.match(view(take(start(),"show yes")).words,/Nia holds the talker/);
  assert.match(view(take(start(),"show own")).words,/yourself/);
  assert.doesNotMatch(view(take(start(),"board plug")).words,/Nia holds|yourself/);
});
test("more time is offered wherever Casey asks when it began, and not knowing is an answer",()=>{
  for(const path of ["me yesno","me board again","me draw touch"]) {
    const asked=take(start(1),path);
    assert.match(view(take(asked,"time")).words,/Nobody answers for you/);
    for(const end of ["longer","unsure","time longer","time unsure"]) assert.equal(take(asked,end).step,"done");
  }
});
test("two weeks work with a borrowed talker or with paper",()=>{
  for(const way of ["maker borrow mine","nia private borrow few stop","maker use teach","maker private use copy"]) assert.equal(take(start(2),way).step,"done");
});
test("a sentence to show never holds a code or an address",()=>{
  for(const round of [0,1,2]) for(const s of reach(round)) assert.doesNotMatch(view(s).message||"",/PIN|@|\d{4}/);
});
test("a press that isn’t offered changes nothing",()=>walk.strayPress(0,"borrow"));
test("Getting help holds new things and stories that had no page, and nothing was taken from another page",()=>{
  const T=require("../src/topics.js"), page=T.find("getting-help");
  assert.equal(T.pageOf("broken-talker"),"getting-help"); assert.equal(T.parentOf("getting-help"),"practice");
  assert.equal(T.practice.length,10);
  for(const t of T.practice) if(t!==page) assert.equal(t.tiles.length,10,t.id);
});

test("the request card matches who holds the tablet and a borrower sees sample words",()=>{
  const s=take(start(),"show");
  assert.match(view(s).message,/hold it while I plug it in/);
  assert.match(view(take(s,"yes")).words,/Nia holds/);
  assert.match(view(take(start(2),"maker borrow")).words,/sample words/);
});
test("Casey asks how long, then offers the same duration before and after a pause",()=>{
  for(const path of ["nia yesno","me board touch","card draw again"]){
    const s=take(start(1),path);
    assert.match(view(s).words,/How long/);
    for(const at of [s,take(s,"time")]) assert.deepEqual(view(at).choices.slice(0,2).map(([,tag])=>tag),["3 days","Not sure"]);
  }
});
