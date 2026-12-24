/** Three rides: people get out first, a full one goes without you, and one that stops is waited for inside. */
"use strict";
const test=require("node:test"), assert=require("node:assert/strict");
const E=require("../src/elevator.js");

/** Presses that have to lead on, one after another. */
function follow(state,ids){
  for(const id of ids){
    const next=E.choose(state,id);
    assert.equal(next.note,undefined,id+": "+next.note);
    state=next.state;
  }
  return state;
}

test("the three rides, from the first button to the next round",()=>{
  let state=E.start();
  state=follow(state,["up","wait","in","3"]);
  assert.equal(E.view(state).floor,"2");
  state=follow(state,["stay"]);
  assert.equal(E.view(state).words,"Floor 3. The door opens. This is your floor.");
  state=follow(state,["off"]);
  assert.equal(E.view(state).words,"You’re on floor 3, at the library.");
  state=follow(state,["next","down","wait","in","1","off"]);
  assert.equal(E.view(state).words,"You’re on floor 1, in the lobby.");
  state=follow(state,["next","up","in","2"]);
  assert.equal(E.view(state).floor,"","between two floors");
  state=follow(state,["help"]);
  assert.match(E.view(state).words,/911.*No real call/);
  assert.ok(E.view(state).between);
  state=follow(state,["practice"]);
  assert.match(E.view(state).words,/between floors 1 and 2/);
  for(const how of ["say","board"]) assert.equal(follow(state,[how]).step,"help");
  state=follow(state,["board","wait","off","next"]);
  assert.deepEqual(state,E.start());
});

test("a choice that doesn't fit gets a reason and changes nothing",()=>{
  const says=(state,id,words)=>{
    const next=E.choose(state,id);
    assert.equal(next.state,state);
    assert.match(next.note,words);
  };
  const first=E.start(), door=follow(first,["up"]), panel=follow(door,["wait","in"]);
  says(first,"down",/Floor 3 is up/);
  says(door,"in",/Let them out first/);
  for(const id of E.order.filter(f=>f!=="3")) says(panel,id,/Press 3 for the library/);
  const earlier=follow(panel,["3","off"]);
  assert.equal(E.view(earlier).floor,"2");
  assert.match(E.view(earlier).words,/on floor 2.*floor 3/);
  assert.equal(follow(earlier,["up","in","3","off"]).step,"done");
  says(follow(door,["wait"]),"wait",/when you’re ready/);
  says(follow(E.start(1),["down"]),"in",/full.*next one/);
  says(follow(E.start(2),["up","in","2"]),"pull",/Leave the door closed/);
});

test("every ride starts on a floor that goes both ways, and going somewhere is really up or down",()=>{
  E.rides.forEach((ride,round)=>{
    const at=E.order.indexOf(ride.from);
    assert.ok(at>0&&at<E.order.length-1,ride.title);
    assert.equal(E.view(E.start(round)).up,E.order.indexOf(ride.to)>at);
    if(ride.stop) assert.ok((E.order.indexOf(ride.stop)-at)*(E.order.indexOf(ride.to)-E.order.indexOf(ride.stop))>0,"on the way");
  });
});
