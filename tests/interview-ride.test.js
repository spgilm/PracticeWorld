/** My interview time changed. Trying a time, writing it down and asking for help do not commit the player. */
"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const trip = require("../src/interview-ride.js"), {start, view, choose} = trip;
const walk = require("./trip-paths.js")(trip), {take, reach} = walk;

test("every offered choice leads on, each situation can be restarted and unrelated presses do nothing", () => {
  walk.noWrongAnswer();
  for (const round of [0,1,2]) {
    walk.strayPress(round, "book");
    for (const state of reach(round)) {
      const v=view(state);
      assert.ok(v.words);
      assert.equal(choose(state, "unknown").state, state);
      if(state.step!=="done") for(const [id] of v.choices) assert.notDeepEqual(choose(state,id).state,state);
    }
  }
});
test("a written time, a ride check and a different day all leave the decision open", () => {
  assert.match(view(start()).message,/in writing/);
  assert.match(view(take(start(),"write")).words,/Tomorrow at 2 PM/);
  for(const prefix of ["check","write check"]) {
    const noRide=take(start(),prefix);
    assert.match(view(noRide).words,/only drive you in the morning/);
    assert.match(view(take(noRide,"wait")).words,/haven’t agreed/);
    assert.match(view(take(noRide,"day think")).words,/Friday is still your choice/);
    assert.match(view(take(noRide,"day pass")).words,/turn down/);
    assert.equal(take(noRide,"pass").ending,"pass");
  }
});
test("the van’s pickup time is different from arrival and a late pickup is only a question", () => {
  for(const how of ["alone","together"]) {
    const asked=take(start(1),how);
    assert.equal(view(asked).words.includes("Nia"),how==="together");
    assert.match(view(take(asked,"pickup")).words,/2 PM pickup.*2:40/);
    assert.deepEqual(take(asked,"pickup arrive"),take(asked,"arrive"));
    assert.match(view(take(asked,"arrive")).words,/1 PM.*1:40/);
    assert.match(view(take(asked,"pickup day think")).words,/Friday is still your choice/);
  }
});
test("changing a ride replaces the old time and only Book rides confirms both ways", () => {
  for(const [first,second,time] of [["soon","later","4 PM"],["later","soon","3:15 PM"]]) {
    const back=take(start(1),"together arrive");
    const plan=take(back,first+" change "+second);
    assert.deepEqual(plan,take(back,second));
    assert.equal(plan.home,time);
    assert.ok(view(plan).words.includes("Ride home at "+time+". Book both rides"));
    assert.ok(view(take(plan,"book")).words.endsWith("Ride home at "+time+"."));
    assert.match(view(take(plan,"hold")).words,/No rides are booked/);
    assert.deepEqual(take(plan,"book next"),start(2));
  }
});
test("tell Amina three ways, keep the original van, change it, or cancel both trips explicitly", () => {
  for(const [how,words] of [["call",/call Amina/],["text",/You text Amina/],["help",/Nia helps you text/]]) {
    const clash=take(start(2),how);
    assert.match(view(clash).words,words);
    assert.match(view(clash).words,/3:30.*3:15/);
    assert.match(view(take(clash,"van switch")).words,/3:30.*4 PM/);
    assert.deepEqual(take(clash,"short"),take(clash,"van short"));
    assert.match(view(take(clash,"van short meet")).words,/finish at 3.*keep your 3:15/);
    for(const path of ["reschedule","van reschedule","short reschedule"]) {
      const offer=take(clash,path);
      assert.match(view(offer).words,/cancel.*both rides\?/);
      assert.deepEqual(take(offer,"keep"),clash);
      assert.match(view(take(offer,"cancel")).words,/cancel.*both rides.*before you say yes/);
      assert.deepEqual(take(offer,"cancel next"),start());
    }
  }
});
