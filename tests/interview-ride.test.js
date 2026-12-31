/** My interview time changed. Trying a time, writing it down and asking for help do not commit the player. */
"use strict";
const test = require("node:test"), assert = require("node:assert/strict");
const trip = require("../src/interview-ride.js"), {start, view, choose} = trip;
const walk = require("./trip-paths.js")(trip), {take, reach} = walk;

test("every offered choice leads on, each situation can be restarted and unrelated presses do nothing", () => {
  walk.noWrongAnswer();
  for (const round of [0,1,2,3]) {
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
      assert.deepEqual(take(offer,"cancel next"),start(3));
      assert.deepEqual(take(offer,"cancel next defer next"),start());
    }
  }
});

test("a new place needs a new ride check even at the old time, with a genuine way to wait (656–658)",()=>{
  assert.match(view(start(3)).words,/10 AM.*2 PM/);
  for(const [slot,when,old] of [["morning","10 AM","2 PM"],["afternoon","2 PM","10 AM"]]){
    const building=take(start(3),slot); assert.ok(view(building).words.includes(when)); assert.ok(!view(building).words.includes(old));
    assert.match(view(building).words,/office.*library.*new check/);
    assert.equal(choose(building,"friends").state,building);
    const out=take(building,"check"); assert.match(view(out).words,/no ride home yet/);
    assert.match(view(take(out,"video")).words,/hasn’t replied.*No rides/);
    assert.match(view(take(out,"defer")).words,/No trip is booked/);
  }
});
test("one ride home, with the other offer declined, survives a request to leave early (659–660)",()=>{
  for(const [slot,back] of [["morning","11:15 AM"],["afternoon","3:15 PM"]]){
    const offers=take(start(3),slot+" check friends");
    for(const [id,name,other] of [["nia","Nia","Sam"],["sam","Sam","Nia"]]){
      const proposed=take(offers,id); assert.match(view(proposed).message,new RegExp(other));
      assert.deepEqual(take(proposed,"change"),offers);
      assert.equal(take(proposed,"defer").driver,undefined);
      for(const when of ["keep","earlier"]){
        const end=take(proposed,"yes "+when), words=view(end).words;
        assert.equal(end.driver,name); assert.ok(words.includes(name+" will pick you up at "+back)); assert.ok(!words.includes(other));
        assert.equal(words.includes("soonest"),when==="earlier");
        assert.deepEqual(take(end,"next"),start());
      }
    }
  }
});
