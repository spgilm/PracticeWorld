/** Is this my ride?: the plate, the name and the seat belt, the wrong van, and what someone keeps to themselves on the way. */
"use strict";
const test=require("node:test"), assert=require("node:assert/strict");
const trip=require("../src/my-ride.js"), {mine,other,start,view,choose}=trip;
const walk=require("./trip-paths.js")(trip), {take,reach}=walk;

test("every step has words, choices and a sentence to show, with a wheelchair and without",()=>{
  walk.everyStep(state=>assert.doesNotMatch(view(state,true).words,/undefined|wrong/i));
});
test("the plate tells two blue vans apart, and the reason names both",()=>{
  const s=start(), miss=choose(s,"other");
  assert.equal(miss.state,s); assert.ok(miss.note.includes(other)&&miss.note.includes(mine.plate));
  assert.equal(take(s,"mine").step,"ask");
});
test("the driver says the name first, whether someone asks or shows a card",()=>{
  const asking=take(start(),"mine");
  assert.match(choose(asking,"in").note,/Ask first/);
  for(const way of ["who","card"]) assert.match(view(take(asking,way)).words,/says your name/);
  // The words never tell a player to give their own name away.
  for(let round=0;round<3;round++) for(const s of reach(round)) assert.doesNotMatch(JSON.stringify(view(s)),/my name is|I’m called/i);
});
test("someone can take more time before they get in",()=>{
  const named=take(start(),"mine who"), wait=choose(named,"time");
  assert.equal(wait.state,named); assert.match(wait.note,/Take your time/);
});
test("a wheelchair is tied down with four straps, and everyone gets a seat belt",()=>{
  const belt=take(start(),"mine who in");
  assert.match(view(belt,true).words,/four straps/); assert.doesNotMatch(view(belt).words,/straps/);
  assert.match(view(take(belt,"buckle")).words,/on your way/);
});
test("nobody can get into the wrong van, and every no is respected in the end",()=>{
  for(const s of reach(1)) if(s.step!=="done") assert.ok(!view(s).choices.some(([id])=>id==="in"));
  for(const way of ["no inside","no tell","check inside","who inside","who check no tell"]) {
    const words=view(take(start(1),way)).words;
    assert.match(words,/van drives away/); assert.ok(words.includes(mine.plate));
  }
});
test("a private question can stay unanswered, and the way there can be asked about, shared or stopped",()=>{
  for(const sound of ["down","phones"]) for(const say of ["keep","talk","quiet"]) {
    const turn=take(start(2),sound+" "+say);
    assert.match(view(turn).words,/You always go right here/);
    for(const end of ["ask","share","out"]) assert.ok(view(take(turn,end)).words);
  }
});
test("a press that isn’t offered changes nothing",()=>walk.strayPress(1,"buckle"));

test("the two replies look different, and even a confirmed ride can be declined",()=>{
  const frames=require("../scripts/draw-steps.js").walk("myRide","power-chair");
  /** The picture of the step with these words. */
  const picture=words=>frames.find(frame=>frame.words.includes(words)).art;
  assert.match(picture("says your name"),/>For Jo!</);
  assert.match(picture("doesn’t say your name"),/>For you!</);
  assert.match(picture("you’re Jo"),/ride-photo/);
  for(const way of ["who","card"]) {
    const declined=take(start(),"mine "+way+" skip");
    assert.equal(declined.step,"done");
    assert.match(view(declined).words,/stay on the sidewalk/);
  }
});
test("a private question does not take away the headphones",()=>{
  for(const answer of ["talk","keep","quiet"]) {
    const turn=take(start(2),"phones "+answer);
    assert.equal(turn.sound,"phones");
    assert.equal(take(turn,"share").sound,"phones");
  }
});
test("the plan changed: today’s door, an early van that never makes the rider late, and the entrance they choose (531, 534, 535)",()=>{
  const notice=start(3);
  assert.equal(notice.step,"notice");
  const front=choose(notice,"front");
  assert.equal(front.state,notice); assert.match(front.note,/yesterday’s.*side door/);
  const early=take(notice,"side");
  assert.match(view(early).words,/15 minutes early\. You aren’t late/);
  // The driver check stays: no getting in before Riley says the name.
  assert.match(choose(early,"in").note,/Ask first/);
  const named=take(early,"who");
  assert.match(view(named).words,/For Jo/);
  assert.match(choose(named,"wait").note,/waits until your pickup time/);
  for(const way of ["side rebook","side who rebook"]) assert.equal(view(take(notice,way)).words,"You book a later ride. Riley drives away. Nobody says you were late.");
  // Nothing in this round ever calls the rider late.
  for(const s of reach(3)){
    const words=(view(s,true).words||"").replace("You aren’t late.","").replace("Nobody says you were late.","");
    assert.doesNotMatch(words,/\blate\b/i,words);
  }
  const stopped=take(named,"in");
  assert.match(view(stopped).words,/back entrance\. You booked the front door/);
  const frames=require("../scripts/draw-steps.js").walk("myRide");
  for(const [door,sign] of [["front","Front door"],["back","Back entrance"]]){
    const words=view(take(stopped,door)).words;
    assert.ok(words.endsWith("The sign says Library · "+sign+"."),words);
    assert.match(frames.find(f=>f.words===words).art,new RegExp('data-sign="Library · '+sign+'\\."'));
  }
});