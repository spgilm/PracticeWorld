/** Too loud at work: three things that can be too much, ideas that can be dropped or added to, and a break right now. */
"use strict";
const test=require("node:test"), assert=require("node:assert/strict");
const trip=require("../src/loud-work.js"), {ideas,things,start,view}=trip;
const walk=require("./trip-paths.js")(trip), {take}=walk;

test("every choice in every round moves on, and none of them is called wrong",()=>walk.noWrongAnswer());
test("each of the three things is a good answer, and someone can say that it was something else",()=>{
  for(const id of Object.keys(things)) {
    assert.match(view(take(start(),id+" say")).words,/I didn’t know/);
    assert.deepEqual(take(start(),id+" else"),start());
  }
  assert.match(view(take(start(),"light point")).words,/looks where you point/);
});
test("an idea can be kept, dropped or added to, and what was kept is what gets written down",()=>{
  assert.match(view(take(start(1),"phones keep")).words,/^Headphones\. /);
  assert.match(view(take(start(1),"phones more breaks keep")).words,/^Headphones and short breaks\. /);
  assert.match(view(take(start(1),"phones other breaks keep")).words,/^Short breaks\. /);
  assert.match(view(take(start(1),"corner other")).words,/first idea doesn’t have to be the last/);
  // A dropped idea isn't offered again, and asking for help is there from the second time on.
  const next=view(take(start(1),"corner other")).choices.map(([id])=>id);
  assert.deepEqual(next,["phones","breaks","ask"]);
});
test("when nothing on the list helps, there is still someone to ask",()=>{
  const none=take(start(1),"phones other corner other breaks other");
  assert.equal(none.ending,"ask"); assert.match(view(none).words,/free service/);
  assert.equal(Object.keys(ideas).length,3);
});
test("a break needs no reason, and going home is a fair answer",()=>{
  assert.match(view(take(start(2),"card")).words,/Nobody asks you anything/);
  assert.match(view(take(start(2),"go")).words,/Take your time/);
  assert.match(view(take(start(2),"card stay home")).words,/Of course/);
  assert.match(view(take(start(2),"go back")).words,/when you’re ready/);
});
test("a press that isn’t offered changes nothing",()=>walk.strayPress(2,"home"));

test("after trying all three, ask for help directly and keep only the ideas that helped",()=>{
  const last=take(start(1),"phones more corner other breaks");
  assert.deepEqual(view(last).choices.map(([id])=>id),["keep","ask","other"]);
  const asked=take(last,"ask");
  assert.equal(asked.ending,"ask");
  assert.deepEqual(asked.kept,["phones","breaks"]);
  assert.match(view(asked).words,/Headphones and short breaks can stay/);
  assert.match(view(take(last,"other")).words,/^Headphones\. /);
});

test("674 and 675: either person can stop, even after agreeing to a trial",()=>{
  for(const choice of ["same","stop","adjust"])assert.equal(take(start(3),"compare "+choice).ending,choice);
  const turns=take(start(4),"turns try");
  assert.match(view(turns).words,/I can’t do this/);
  assert.equal(trip.choose(turns,"agree").state,turns);
  assert.equal(take(turns,"apart try agree").ending,"agree");
  for(const path of ["decline","apart decline","turns other try decline","turns try decline"])
    assert.match(view(take(start(4),path)).words,/No plan agreed/);
});
