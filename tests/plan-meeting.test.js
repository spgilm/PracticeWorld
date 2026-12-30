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
test("my item comes first, gets saved time or keeps its place, and always gets its turn (596)",()=>{
  assert.match(view(take(start(3),"first")).words,/to the top/);
  assert.match(view(take(start(3),"time")).words,/ten minutes/);
  for(const way of ["first","time","order"]) for(const say of ["say","card"]) assert.match(view(take(start(3),way+" "+say)).words,/Is that the same\?/);
});
test("one of two goals that sound alike goes on the plan, and the other doesn’t (597)",()=>{
  for(const ask of ["","ask "]){
    assert.match(view(take(start(3),"first say "+ask+"mine")).words,/More time with my friends.*Group events aren’t in it/);
    const group=view(take(start(3),"first say "+ask+"group")).words;
    assert.match(group,/More group events/); assert.doesNotMatch(group,/time with my friends/);
  }
});
test("a corrected word stays visible, a different view isn’t a yes, and an open job stays open (598–600)",()=>{
  for(const way of ["read again","read point","look again","look point"]) assert.match(view(take(start(4),way)).words,/crosses out Sunday and writes Saturday/);
  const note=take(start(4),"read again");
  assert.match(view(take(note,"leave")).words,/doesn’t mean you agree/);
  for(const mine of ["differ","own"]){
    assert.match(view(take(note,mine)).words,/what Drew says and what you say/);
    for(const who of ["jamie","me","nobody"]) assert.match(view(take(note,mine+" "+who)).words,/in two ways/);
  }
  assert.doesNotMatch(view(take(note,"leave jamie")).words,/in two ways/);
  assert.match(view(take(note,"leave nobody")).words,/stays open/);
  // The old word is on the page with a line through it, and in the close view too.
  const step=require("../scripts/draw-steps.js").walk("planMeeting").find(s=>s.words.includes("Everyone can see what changed"));
  for(const art of [step.art,step.near]) assert.match(art,/>Sunday<[\s\S]*A line through it: the old word[\s\S]*>Saturday</);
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
