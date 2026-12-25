/** Should I answer?: a parcel nobody ordered, a code that stays with the player, and a picture they decide about. */
"use strict";
const test=require("node:test"), assert=require("node:assert/strict");
const trip=require("../src/should-answer.js"), {start,view,choose}=trip;
const walk=require("./trip-paths.js")(trip), {take,reach}=walk;

test("every step has words, choices and a sentence to show, and every round ends more than one way",()=>{
  walk.everyStep();
  for(let round=0;round<3;round++) assert.ok(reach(round).filter(s=>s.step==="done").length>=2);
});
test("the link can be pressed, and nothing after it takes a payment or a card number",()=>{
  const page=take(start(),"link");
  assert.match(view(page).words,/bank card/);
  assert.deepEqual(view(page).choices.map(([id])=>id),["close","ask"]);
  assert.match(view(take(page,"close")).words,/didn’t pay/);
  for(const way of ["link close","link ask","look","ask"]) for(const end of ["report","delete"]) assert.equal(take(start(),way+" "+end).ending,end);
});
test("a code is never sent, and the reason says why",()=>{
  const s=start(1), sent=choose(s,"send");
  assert.equal(sent.state,s); assert.match(sent.note,/like a key/);
  // Whoever asks again gets the same answer, and calling the real friend clears it up.
  assert.ok(!view(take(s,"no")).choices.some(([id])=>id==="send"));
  assert.match(view(take(s,"no call")).words,/That isn’t me/);
  assert.equal(take(s,"no quiet").ending,"quiet");
});
test("a picture can be refused before, during and after it is posted",()=>{
  for(const way of ["no","other no","yes mind","yes friends down","yes all down","other yes all down"]) assert.equal(take(start(2),way).step,"done");
  assert.ok(!view(take(start(2),"other")).choices.some(([id])=>id==="other"));
  assert.match(view(take(start(2),"yes all")).words,/something mean/); assert.doesNotMatch(view(take(start(2),"yes friends")).words,/mean/);
  assert.match(view(take(start(2),"yes friends leave")).words,/ask her another day/);
});
test("a press that isn’t offered changes nothing",()=>walk.strayPress(0,"yes"));

test("the player can ignore both messages or call a number they already have",()=>{
  assert.match(view(take(start(1),"no")).words,/don’t reply/);
  for(const path of ["call","no call"]) assert.match(view(take(start(1),path)).words,/number you already have/);
  const again=require("../scripts/draw-steps.js").walk("shouldAnswer").find(s=>s.words.includes("don’t reply"));
  assert.match(again.art,/>Send the code[?]</);
  assert.doesNotMatch(again.art,/No, sorry/);
  assert.match(view(take(start(2),"yes friends")).words,/Do you still want it up/);
});
