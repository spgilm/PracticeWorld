/** Door decisions are independent across visits. Permission must come from the player. */
"use strict";
const test=require("node:test"), assert=require("node:assert/strict");
const {start,view,choose}=require("../src/at-my-door.js");

/** Each step needs a real offered choice, words to read, and a new state. */
function take(state,path) {
  for(const id of path.split(" ")) {
    if(state.step!=="done") assert.ok(view(state).choices.some(([key])=>key===id),id);
    const next=choose(state,id);
    assert.equal(next.note,undefined,id);
    state=next.state;
    assert.ok(view(state).words);
  }
  return state;
}
/** A choice that gives a hint and stays on the same step. */
function hint(state,id,pattern){
  const next=choose(state,id);
  assert.equal(next.state,state);
  assert.match(next.note,pattern);
}
test("a quiet door, waiting outside, and a verified visit are different outcomes",()=>{
  const knock=start(), repair=take(knock,"ask");
  hint(knock,"open",/door can stay closed/);
  hint(repair,"let",/Check first/);
  assert.equal(take(knock,"quiet").ending,"quiet");
  assert.equal(take(repair,"wait later").ending,"later");
  for(const route of ["office","wait office"]){
    const checked=take(repair,route);
    assert.equal(checked.step,"checked");
    assert.match(view(checked).words,/still get to choose/);
    assert.equal(take(checked,"let").ending,"let");
    assert.deepEqual(take(checked,"later next"),start(1));
  }
});
test("Omar can visit, come another day, or hear no twice",()=>{
  const friend=start(1);
  for(const id of ["visit","tomorrow"]) assert.equal(take(friend,id).ending,id);
  assert.equal(take(friend,"no").step,"again");
  assert.equal(take(friend,"no five").ending,"five");
  assert.deepEqual(take(friend,"no no next"),start(2));
});
test("a bag outside does not give permission to stay, and help works in either order",()=>{
  const home=start(2);
  hint(home,"yes",/office first.*lease/);
  for(const answer of ["think","no"]){
    const bag=take(home,answer);
    assert.match(view(bag).words,/outside.*closed/);
    assert.equal(bag.answer,answer);
    for(const path of ["go trust","trust go","trust together"]){
      const done=take(bag,path);
      assert.equal(done.ending,"help");
      assert.deepEqual(take(done,"next"),start(3));
    }
    assert.equal(take(bag,"go rest").ending,"rest");
  }
});
test("Omar can visit on the porch, and the door stays closed behind them (550)",()=>{
  const porch=take(start(1),"no porch");
  assert.equal(porch.ending,"porch");
  assert.match(view(porch).words,/door stays closed behind you/);
  const art=require("../scripts/draw-steps.js").walk("myDoor").find(s=>s.words===view(porch).words).art;
  assert.doesNotMatch(art,/Come in\./);
});
test("someone else came: check with the door closed, no answer is not a yes, and the visit stays with the sink (546–548)",()=>{
  const worker=start(3);
  assert.match(view(worker).words,/Ines.*Harjit/);
  hint(worker,"open",/Check first/);
  assert.equal(take(worker,"another").ending,"another");
  const ring=take(worker,"office");
  assert.match(view(ring).words,/Nobody answers.*isn’t confirmed/);
  // Nothing on this step lets Harjit in.
  assert.ok(!view(ring).choices.some(([id])=>id==="let"));
  const unsure=take(ring,"unsure");
  assert.match(view(unsure).words,/isn’t confirmed.*again at 1:00/);
  const changed=take(ring,"wait");
  assert.match(view(changed).words,/Ines is sick.*We sent Harjit/);
  assert.equal(take(changed,"another").ending,"another");
  const sink=take(changed,"let");
  assert.match(view(sink).words,/bathroom/);
  for(const [id,end] of [["sink","sink"],["ask","asked"]]){
    const done=take(sink,id);
    assert.equal(done.ending,end);
    assert.match(view(done).words,/finishes the sink and goes/);
  }
});
test("a parcel for 4B goes on unopened (549)",()=>{
  const parcel=start(4);
  assert.match(view(parcel).words,/4A.*4B/);
  hint(parcel,"open",/isn’t yours/);
  for(const id of ["back","office"]) assert.match(view(take(parcel,id)).words,/never opened/);
  assert.deepEqual(take(parcel,"back next"),start());
  const art=require("../scripts/draw-steps.js").walk("myDoor").find(s=>s.words===view(parcel).words).art;
  assert.match(art,/>Door 4A</); assert.match(art,/>4B</);
});