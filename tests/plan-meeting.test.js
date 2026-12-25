/** At my plan meeting: every way through, no wrong answer, and a plan that can change before and after signing. */
"use strict";
const test=require("node:test"), assert=require("node:assert/strict");
const trip=require("../src/plan-meeting.js"), {start,view}=trip;
const walk=require("./trip-paths.js")(trip), {take}=walk;

test("every choice in every round moves on, and none of them is called wrong",()=>walk.noWrongAnswer());
test("someone who listens first can still speak up, there or after the meeting",()=>{
  for(const way of ["ask","card","listen ask","listen card"]) assert.match(view(take(start(),way)).words,/This is your meeting/);
  assert.match(view(take(start(),"listen after")).words,/change the line together/);
});
test("what the person says about the bus is what counts, not what Drew said",()=>{
  assert.match(view(take(start(),"ask like")).words,/writes down what you said/);
  assert.match(view(take(start(),"ask loud")).words,/he asks you/);
  assert.match(view(take(start(),"ask unsure")).words,/line empty/);
});
test("asking twice is fine, and the plan gets the person’s own words",()=>{
  const still=take(start(1),"mean");
  assert.match(view(still).words,/You can ask again/);
  assert.ok(!view(still).choices.some(([id])=>id==="mean"));
  for(const way of ["easy","draw","mean easy","mean draw"]) for(const wish of ["films","friends","same"]) assert.match(view(take(start(1),way+" "+wish)).words,/writes Jamie/);
});
test("nobody has to sign today, and a signed plan can still change",()=>{
  assert.match(view(take(start(2),"read notyet")).words,/aren’t finished/);
  assert.match(view(take(start(2),"read change")).words,/sign when it’s right/);
  const signed=take(start(2),"now");
  assert.match(view(signed).words,/^You sign/); assert.match(view(take(signed,"call")).words,/still change it/);
  const unsigned=take(start(2),"home");
  assert.doesNotMatch(view(unsigned).words,/You sign/);
  // The same three things are open to both.
  assert.deepEqual(view(signed).choices,view(unsigned).choices);
});
test("a press that isn’t offered changes nothing",()=>walk.strayPress(2,"change"));
test("the page links the federal rule and says that a plan can change after signing",()=>{
  const ui=require("node:fs").readFileSync(require("node:path").join(__dirname,"../src/ui-plan-meeting.js"),"utf8");
  assert.match(ui,/also after you sign/); assert.match(ui,/cfr\/text\/42\/441\.301/);
});

test("listening and asking later leaves the bus open, and signing has a meaning",()=>{
  const after=require("../scripts/draw-steps.js").walk("planMeeting").find(s=>s.words.includes("change the line together"));
  assert.match(after.words,/decide about the bus later/);
  assert.match(after.art,/>[?]</);
  assert.match(view(start(2)).words,/Signing means you agree/);
});
