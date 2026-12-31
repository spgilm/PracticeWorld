/** The day of my interview: every way through, no wrong answer, and what an employer may and may not ask. */
"use strict";
const test=require("node:test"), assert=require("node:assert/strict");
const trip=require("../src/interview-day.js"), {start,view}=trip;
const walk=require("./trip-paths.js")(trip), {take,reach}=walk;

test("every choice in every round moves on, and none of them is called wrong",()=>walk.noWrongAnswer());
test("someone can leave, ask for another day, or go in after all",()=>{
  assert.equal(take(start(),"home left").ending,"left");
  assert.match(view(take(start(),"home day")).words,/Thursday/);
  assert.equal(take(start(),"outside home desk").step,"seat");
  assert.equal(take(start(),"outside desk").late,true); assert.equal(take(start(),"desk").late,undefined);
});
test("a minute to think comes back to the same question without a hurry, and it is asked for once",()=>{
  const waited=take(start(1),"minute");
  assert.equal(waited.step,"long"); assert.match(view(waited).words,/Nobody is in a hurry/);
  assert.ok(!view(waited).choices.some(([id])=>id==="minute"));
  assert.match(view(take(waited,"again")).words,/First/);
  // What someone did just now is what the next line says.
  for(const [how,line] of [["say",/Pat writes it down/],["pictures",/looks at each one/],["later",/come back to it/]]) assert.match(view(take(waited,"again "+how)).words,line);
});
test("nobody has to say if they have a disability, and nobody is told they got the job",()=>{
  for(const how of ["can","why","tell"]) {
    const boxes=take(start(2),how);
    assert.match(view(boxes).words,/This job includes moving boxes/);
    assert.match(view(boxes).words,/move these boxes/);
    for(const end of ["show","need"]) assert.match(view(take(boxes,end)).words,/call you this week/);
  }
  assert.match(view(take(start(2),"why")).words,/shouldn’t ask/);
  assert.match(view(take(start(2),"tell")).words,/up to you/);
  for(let round=0;round<trip.rounds.length;round++) for(const s of reach(round)) assert.doesNotMatch(view(s).words,/you got the job|you’re hired/i);
});
test("a press that isn’t offered changes nothing",()=>walk.strayPress(1,"home"));
test("the page says what the law says in one line, with the EEOC’s own page",()=>{
  const ui=require("node:fs").readFileSync(require("node:path").join(__dirname,"../src/ui-interview-day.js"),"utf8");
  assert.match(ui,/generally can’t ask this before a job offer/); assert.match(ui,/https:\/\/www\.eeoc\.gov\//);
});

test("a second person can listen, and the person who asks responds to the exact sample (651–652)",()=>{
  for(const [choice,person] of [["names","Amina"],["one","Pat"]]){
    const asked=take(start(3),choice);
    assert.equal(asked.speaker,person); assert.ok(view(asked).words.includes("asks "+person));
    for(const [id,detail] of [["towels","folded"],["shelf","straight rows"],["skip","leave that one out"]]){
      const said=view(take(asked,id)).words;
      assert.ok(said.includes(detail)&&said.includes("says "+person));
    }
  }
  assert.equal(take(start(3),"pause").step,"done");
});
test("Pat comes back to the parked question exactly once, including when it stays open (653)",()=>{
  for(const ask of ["hours","help","none"]){
    const later=take(start(1),"again later "+ask); assert.equal(later.step,"return");
    assert.ok(view(later).words.includes(view(take(start(1),"pictures "+ask)).words));
    assert.match(view(take(later,"leave")).words,/leave that question open/);
    assert.match(view(take(later,"showWork")).words,/towels/);
    assert.deepEqual(take(later,"answer next"),start(2));
  }
});
