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
      assert.deepEqual(take(done,"next"),start());
    }
    assert.equal(take(bag,"go rest").ending,"rest");
  }
});
