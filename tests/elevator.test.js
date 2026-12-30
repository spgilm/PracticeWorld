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
  // 537: at the library the door behind the player opens, and the words say so.
  assert.equal(E.view(state).words,"Floor 3. The door behind you opens. This is your floor.");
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
  assert.deepEqual(state,E.start(3));
});

test("down to parking: a closed car, a friend who doesn’t fit, a button out of reach and the lobby on the way (536, 538–540)",()=>{
  /** A choice that gives a hint and stays on the same step. */
  const says=(state,id,words)=>{ const next=E.choose(state,id); assert.equal(next.state,state); assert.match(next.note,words); };
  const cars=E.start(3);
  assert.equal(cars.step,"cars");
  // 536: the closed car never opens. The working one or the ramp both reach parking.
  says(cars,"left",/closed\. It won’t open/);
  assert.match(E.view(follow(cars,["ask"])).words,/ramp/);
  assert.equal(E.view(follow(cars,["ask","ramp"])).words,"You and Kofi take the ramp by the east door down to parking.");
  const door=follow(cars,["right","down"]);
  assert.match(E.view(door).words,/room for one more.*Kofi can’t fit/);
  for(const [way,ending] of [["go",/Kofi comes out of the next elevator/],["together",/with Kofi/]]){
    let state=follow(door,[way,"in"]);
    // 539: the buttons are out of reach. Only the floor asked for lights up.
    assert.equal(state.step,"reach"); assert.match(E.view(state).words,/out of your reach/);
    for(const how of ["card","ask"]) assert.equal(follow(state,[how]).step,"lit");
    state=follow(state,["card"]);
    assert.equal(E.view(state).words,"Mei presses P. Only P lights up.");
    // 538: the lobby goes by without ending the ride.
    state=follow(state,["ride"]);
    assert.equal(E.view(state).floor,"1");
    says(state,"off",/Parking is P, one more floor down/);
    state=follow(state,["stay"]);
    assert.equal(E.view(state).floor,"P");
    // 540: Kofi is only there after his own ride, or because he came in the same car.
    state=follow(state,["off"]);
    assert.match(E.view(state).words,ending);
    assert.deepEqual(follow(state,["next"]),E.start());
  }
});

test("a choice that doesn't fit gets a reason and changes nothing",()=>{
  /** A choice that gives a hint and stays on the same step. */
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
test("Kofi is drawn on floor P only after his own ride or when he rode along, and the library's back door is where to get out (537, 540)",()=>{
  const frames=require("../scripts/draw-steps.js").walk("elevator"), kofi=s=>/<!--who:Kofi-->/.test(s.art);
  assert.deepEqual(frames.filter(s=>/Floor P\. The door opens/.test(s.words)).map(kofi).sort(),[false,true]);
  for(const s of frames.filter(s=>/Kofi comes out of the next elevator/.test(s.words))) assert.ok(kofi(s));
  const library=frames.find(s=>/door behind you opens/.test(s.words));
  assert.ok(library.targets.some(t=>t.id==="off"&&t.x>=280&&t.x+t.w<=440));
});
