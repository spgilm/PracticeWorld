/** A night of camping: a bag that is remembered, a raccoon that keeps its distance, and a fire that has to be cold. */
"use strict";
const test=require("node:test"), assert=require("node:assert/strict");
const trip=require("../src/camping.js"), {start,view,choose,things}=trip;
const walk=require("./trip-paths.js")(trip), {take,reach}=walk;

test("every step has words, choices and a sentence to show, and every round ends more than one way",()=>{
  walk.everyStep();
  for(let round=0;round<3;round++) assert.ok(new Set(reach(round).filter(s=>s.step==="done").map(s=>s.ending)).size>=3);
});
test("all 27 bags lead to an evening, and a new game starts with an empty one",()=>{
  let n=0;
  for(const [a] of things[0]) for(const [b] of things[1]) for(const [c] of things[2]) {
    const s=take(start(),[a,b,c].join(" "));
    assert.equal(s.step,"evening"); assert.deepEqual(s.bag,[a,b,c]); n++;
  }
  assert.equal(n,27); assert.deepEqual(start().bag,[]);
});
test("what is in the bag changes the evening, and friends share the rest",()=>{
  /** What the trip says after these answers. */
  const words=path=>view(take(start(),path)).words;
  assert.match(words("cards jacket bear sit"),/take out your cards/); assert.match(words("light book bear sit"),/long story/);
  assert.match(words("light jacket bear path"),/Your flashlight/); assert.match(words("cards jacket bear path"),/brings her light/);
  assert.match(words("light jacket bear"),/Your jacket is warm/); assert.match(words("light plugs bear"),/gives you a blanket/);
  assert.match(words("pillow plugs bear tent"),/Your own pillow.*don’t hear Omar/);
});
test("a wild animal gets space, and the food is locked up or guarded",()=>{
  const s=take(start(1),"listen look"), out=choose(s,"out");
  assert.equal(out.state,s); assert.match(out.note,/wild animal/);
  for(const way of ["clap","watch"]) for(const end of ["lock","omar","car"]) assert.equal(take(s,way+" "+end).ending,end);
});
test("nobody goes to bed before the fire is cold",()=>{
  const red=start(2), bed=choose(red,"bed");
  assert.equal(bed.state,red); assert.match(bed.note,/Water first/);
  assert.equal(take(red,"water feel").step,"still");
  for(const way of ["water feel more feel","water more feel","ask more feel"]) for(const end of ["stars","sleep","home"]) assert.equal(take(red,way+" "+end).ending,end);
});
test("a press that isn’t offered changes nothing",()=>walk.strayPress(0,"yes"));

test("this campsite uses a food locker after the animal leaves, even if I sleep in the car",()=>{
  for(const path of ["look watch","wake clap"]){
    const gone=take(start(1),path);
    assert.match(view(gone).words,/wait until it’s gone/);
    for(const end of ["lock","omar","car"]) assert.match(view(take(gone,end)).words,/locker/);
  }
});
