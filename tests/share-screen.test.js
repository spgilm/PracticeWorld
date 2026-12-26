/** Can they see my screen?: what gets shared, a private message, and a stranger who never sees the bank. */
"use strict";
const test=require("node:test"), assert=require("node:assert/strict");
const trip=require("../src/share-screen.js"), {start,view,choose}=trip;
const walk=require("./trip-paths.js")(trip), {take,reach}=walk;

test("every step has words, choices and a sentence to show, and every round ends more than one way",()=>{
  walk.everyStep();
  for(let round=0;round<3;round++) assert.ok(reach(round).filter(s=>s.step==="done").length>=2);
});
test("one window, everything or nothing: each leads to the movie, and everything can still be changed",()=>{
  for(const way of ["one","tell","all one","all stop","all fine"]) for(const movie of ["space","dogs"]) assert.equal(take(start(),way+" "+movie).ending,movie);
  assert.match(view(take(start(),"all")).words,/your bank, too/);
  assert.match(view(take(start(),"all one")).words,/nothing else/);
});
test("after a private message, sharing stops only if the player stops it, and nobody has to explain",()=>{
  for(const way of ["stop","close","on"]) {
    const s=take(start(1),way);
    assert.equal(s.off,way==="stop");
    assert.deepEqual(view(s).choices.map(([id])=>id),["private","fine","tell"]);
    for(const end of ["quiet","enough"]) assert.equal(take(s,"private "+end).ending,end);
  }
});
test("a stranger never sees the bank, and sharing with him can be stopped",()=>{
  for(const way of ["share","who share"]) {
    const s=take(start(2),way), open=choose(s,"bank");
    assert.equal(open.state,s); assert.match(open.note,/Keep your bank closed/);
    assert.match(view(take(s,"stop")).words,/can’t see your screen anymore/);
  }
  assert.match(view(take(start(2),"hang")).words,/never saw/);
  for(const end of ["dana","call","rest"]) assert.equal(take(start(2),"who hang "+end).ending,end);
});
test("a press that isn’t offered changes nothing",()=>walk.strayPress(0,"yes"));

test("the picture distinguishes hiding one message from ending the share",()=>{
  const popup=start(1);
  assert.deepEqual(view(popup).choices.map(([,tag])=>tag),["Stop sharing","Hide note","Go on"]);
  assert.match(view(take(popup,"close")).words,/still see your pictures/);
  assert.match(view(take(popup,"on")).words,/still sharing/);
  assert.match(view(take(popup,"stop")).words,/only your face/);
});
